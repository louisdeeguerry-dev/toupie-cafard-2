-- Retrait de partie-trouvee.sql (30/12/2026), rejouable : remet les 4 fonctions de recherche.sql, puis supprime ce qui a été ajouté.
-- Les joueurs en attente restent dans la file ; les parties commencées continuent. Le jeu revient seul à l'ancienne recherche.
begin;
create or replace function public.classe_apparier() returns void
language plpgsql security definer set search_path = '' as $$
declare p record; v_f public.classe_file; v_m uuid; v_groupe uuid[]; v_n integer; v_age interval;
begin
  for p in select joueur from public.classe_file where match is null order by entre_le, joueur loop
    select * into v_f from public.classe_file where joueur = p.joueur and match is null;
    if not found then continue; end if; -- parti entre-temps dans un match
    select array_agg(t.joueur) into v_groupe from (
      select f.joueur from public.classe_file f
       where f.match is null
         and abs(f.points - v_f.points) <= greatest(public.classe_fenetre(v_f.entre_le), public.classe_fenetre(f.entre_le))
       order by (f.joueur = v_f.joueur) desc, f.entre_le, f.joueur
       limit 8) t;
    v_n := coalesce(array_length(v_groupe, 1), 0);
    select now() - min(entre_le) into v_age from public.classe_file where joueur = any (v_groupe);
    if v_n = 8 or v_age >= interval '30 seconds' then
      insert into public.classe_match (reference, depart_le, etat, humains, points_bots)
        values (v_f.points, now(), 'en_cours', v_n, (select round(avg(f.points))::integer from public.classe_file f where f.joueur = any (v_groupe)))
        returning id into v_m;
      insert into public.classe_match_joueur (match, place, joueur, entre_le, vu_le)
        select v_m, (row_number() over (order by f.entre_le, f.joueur))::smallint, f.joueur, f.entre_le, f.vu_le
          from public.classe_file f where f.joueur = any (v_groupe);
      insert into public.classe_match_joueur (match, place, joueur, bot, entre_le)
        select v_m, g::smallint, null, true, now() from generate_series(v_n + 1, 8) as g;
      delete from public.classe_file where joueur = any (v_groupe);
    end if;
  end loop;
end; $$;

create or replace function public.classe_etat_de(p_joueur uuid) returns jsonb
language plpgsql security definer set search_path = '' stable as $$
declare v_m public.classe_match; v_id uuid; v_place smallint; v_f public.classe_file; v_points integer; v_meilleur integer; v_dernier jsonb; v_rendu boolean;
begin
  select points, meilleur into v_points, v_meilleur from public.classe_rang where joueur = p_joueur;
  select mj.match, mj.place, exists (select 1 from public.classe_vote v where v.match = mj.match and v.place = mj.place) into v_id, v_place, v_rendu
    from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = p_joueur and m.etat = 'en_cours' and mj.abandon_le is null and mj.sorti_le is null
   order by exists (select 1 from public.classe_vote v where v.match = mj.match and v.place = mj.place), m.depart_le desc
   limit 1;
  if v_place is not null and v_rendu and exists (select 1 from public.classe_file where joueur = p_joueur) then v_place := null; end if;
  if v_place is not null then
    select * into v_m from public.classe_match where id = v_id;
    return jsonb_build_object('etat', 'partie', 'match', v_m.id, 'code', v_m.code, 'moi', v_place, 'mes_points', v_points, 'mon_meilleur', v_meilleur,
      'compte', coalesce(v_m.humains, 8) >= public.classe_min_humains(),
      'debut', v_m.depart_le, 'decision_des', v_m.depart_le + interval '3 minutes',
      'points_bots', coalesce(v_m.points_bots, v_m.reference),
      'joueurs', (select jsonb_agg(jsonb_build_object('place', mj.place, 'bot', mj.bot,
                                                      'id', case when mj.bot then 'bot-' || (mj.place - (select count(*) from public.classe_match_joueur h where h.match = mj.match and not h.bot)) else 'joueur-' || mj.place end,
                                                      'pseudo', case when mj.bot then null else coalesce(pr.pseudo, '—') end,
                                                      'points', case when mj.bot then coalesce(v_m.points_bots, v_m.reference) end,
                                                      'parti', not mj.bot and (mj.abandon_le is not null or mj.joueur is null)) order by mj.place)
                    from public.classe_match_joueur mj left join public.profil pr on pr.id = mj.joueur
                   where mj.match = v_m.id),
      'mon_envoi', (select v.places from public.classe_vote v where v.match = v_m.id and v.place = v_place),
      'si_je_pars', case when not v_rendu then (select jsonb_build_object('place', x, 'points', public.classe_bareme(x))
                                                  from public.classe_place_si_depart(v_m.id, v_place) as x) end);
  end if;
  select * into v_f from public.classe_file where joueur = p_joueur;
  if found then
    if v_f.match is not null then
      select * into v_m from public.classe_match where id = v_f.match;
      return jsonb_build_object('etat', 'file', 'mes_points', v_points, 'mon_meilleur', v_meilleur, 'max', 8,
        'joueurs', (select count(*) from public.classe_file where match = v_f.match),
        'attente', floor(extract(epoch from now() - v_f.entre_le))::integer);
    end if;
    return (with g as (select f.entre_le from public.classe_file f
                        where f.match is null
                          and (f.joueur = p_joueur or abs(f.points - v_f.points) <= greatest(public.classe_fenetre(v_f.entre_le), public.classe_fenetre(f.entre_le)))
                        order by (f.joueur = p_joueur) desc, f.entre_le, f.joueur limit 8)
      select jsonb_build_object('etat', 'file', 'mes_points', v_points, 'mon_meilleur', v_meilleur, 'max', 8,
        'attente', floor(extract(epoch from now() - (select min(entre_le) from g)))::integer,
        'joueurs', (select count(*) from g)));
  end if;
  select jsonb_build_object('match', m.id, 'etat', m.etat, 'compte', m.compte, 'rang', mj.rang_final, 'points', mj.points_gagnes,
                            'parti', mj.abandon_le is not null)
    into v_dernier
    from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = p_joueur and (m.etat in ('fini', 'conteste', 'annule') and m.fini_le > now() - interval '15 minutes'
                                   or m.etat = 'en_cours' and mj.abandon_le is not null)
   order by coalesce(m.fini_le, m.depart_le) desc limit 1;
  return jsonb_build_object('etat', 'aucun', 'mes_points', v_points, 'mon_meilleur', v_meilleur, 'dernier', v_dernier);
end; $$;

create or replace function public.normale_apparier() returns void
language plpgsql security definer set search_path = '' as $$
declare v_groupe text[]; v_n integer; v_age interval; v_m uuid;
begin
  loop
    select array_agg(jeton order by entre_le, jeton), count(*), now() - min(entre_le) into v_groupe, v_n, v_age
      from (select jeton, entre_le from public.normale_file order by entre_le, jeton limit 8) t;
    exit when v_n = 0 or not (v_n = 8 or v_age >= interval '30 seconds');
    insert into public.normale_match (humains) values (v_n) returning id into v_m;
    insert into public.normale_match_joueur (match, place, jeton, pseudo)
      select v_m, (row_number() over (order by f.entre_le, f.jeton))::smallint, f.jeton, f.pseudo
        from public.normale_file f where f.jeton = any (v_groupe);
    insert into public.normale_match_joueur (match, place) select v_m, g::smallint from generate_series(v_n + 1, 8) as g;
    delete from public.normale_file where jeton = any (v_groupe);
  end loop;
end; $$;

create or replace function public.normale_etat_de(p_jeton text) returns jsonb
language plpgsql security definer set search_path = '' stable as $$
declare v_rang integer; v_m public.normale_match; v_id uuid; v_place smallint;
begin
  select r into v_rang from (select jeton, row_number() over (order by entre_le, jeton) - 1 as r from public.normale_file) t where t.jeton = p_jeton;
  if v_rang is not null then
    return (with g as (select entre_le from (select entre_le, row_number() over (order by entre_le, jeton) - 1 as r from public.normale_file) t
                        where t.r / 8 = v_rang / 8)
      select jsonb_build_object('etat', 'file', 'max', 8, 'joueurs', (select count(*) from g),
                                'attente', floor(extract(epoch from now() - (select min(entre_le) from g)))::integer));
  end if;
  select mj.match, mj.place into v_id, v_place
    from public.normale_match_joueur mj join public.normale_match m on m.id = mj.match
   where mj.jeton = p_jeton and m.depart_le > now() - interval '2 minutes'
   order by m.depart_le desc limit 1;
  if v_place is null then return jsonb_build_object('etat', 'aucun'); end if;
  select * into v_m from public.normale_match where id = v_id;
  return jsonb_build_object('etat', 'partie', 'match', v_m.id, 'code', v_m.code, 'moi', v_place, 'debut', v_m.depart_le,
    'joueurs', (select jsonb_agg(jsonb_build_object('place', mj.place, 'bot', mj.jeton is null, 'pseudo', mj.pseudo) order by mj.place)
                  from public.normale_match_joueur mj where mj.match = v_m.id));
end; $$;

drop function if exists public.classe_chercher();
drop function if exists public.classe_repondre(uuid, boolean);
drop function if exists public.normale_chercher(text, text);
drop function if exists public.normale_repondre(text, uuid, boolean);
drop function if exists public.classe_propositions();
drop function if exists public.classe_proposer(uuid[], integer);
drop function if exists public.classe_relacher(uuid);
drop function if exists public.classe_partir(uuid[], integer);
drop function if exists public.classe_ecart(timestamptz, double precision);
drop function if exists public.normale_propositions();
drop function if exists public.normale_proposer(text[], integer);
drop function if exists public.normale_relacher(uuid);
drop function if exists public.normale_partir(text[], integer);
drop function if exists public.partie_attente(boolean, timestamptz, double precision);
drop function if exists public.partie_rate(uuid, text);
drop function if exists public.partie_trouvee_de(uuid, boolean);
drop function if exists public.partie_numero_de(uuid);
drop function if exists public.partie_proposer(text, integer, integer);
drop function if exists public.partie_delai();
alter table public.classe_file drop column if exists accord, drop column if exists tirage, drop column if exists a_part, drop column if exists proposition, drop column if exists reponse;
alter table public.normale_file drop column if exists accord, drop column if exists tirage, drop column if exists a_part, drop column if exists proposition, drop column if exists reponse;
drop table if exists public.partie_proposition;
drop table if exists public.partie_refus;
notify pgrst, 'reload schema';
commit;
