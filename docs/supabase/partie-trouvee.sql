-- « Partie trouvée » : accepter ou refuser, en normale et en classée (30/12/2026). À installer APRÈS recherche.sql et amis.sql.
-- Rejouable. À REJOUER si classe.sql ou recherche.sql est rejoué. Retrait : partie-trouvee-retrait.sql. PAS INSTALLÉ : attend l'accord de Louis.
-- Contrôles : partie-trouvee-tests.sql (outils/partie-trouvee-pglite.mjs). Fichier écrit à partir des versions de recherche.sql.
--
-- 1. Départ : 8 vrais joueurs = tout de suite ; sinon un temps tiré au hasard ici (15 à 40 s), celui du plus ancien du groupe.
-- 2. Partie trouvée : 10 s pour répondre, heure du serveur. Tous les vrais joueurs acceptent : la partie est créée aussitôt.
-- 3. Refus, silence, onglet fermé : ce joueur sort de la file ; les autres y retournent avec leur ancienneté. Aucune partie n'existe
--    encore : rien n'est écrit dans classe_match ni classe_rang, donc aucun point gagné ni perdu.
-- 4. Numéro à 4 chiffres, au hasard, unique parmi les parties des 2 dernières heures. Aucune fonction ne le prend en entrée.
-- 5. Ancien jeu encore ouvert (il appelle ..._rejoindre) : compté comme d'accord, il attend sans rien voir de nouveau. Le nouveau jeu
--    appelle classe_chercher / normale_chercher ; les anciennes fonctions restent les mêmes.
-- 6. Trois refus ou silences en 10 min : ce joueur n'est plus réuni qu'avec d'autres dans son cas, pour ne pas faire attendre les autres.

-- ================================================================ Tables
create table if not exists public.partie_proposition (
  id uuid primary key default gen_random_uuid(),
  genre text not null check (genre in ('classe', 'normale')),
  numero smallint unique check (numero between 1000 and 9999),  -- vide seulement si les 9000 numéros sont pris
  humains smallint not null,
  reference integer,                     -- classée : points du joueur qui a formé le groupe
  trouvee_le timestamptz not null default now(),
  match uuid, depart_le timestamptz      -- remplis au départ ; la ligne garde le numéro 2 h
);
create index if not exists partie_proposition_match on public.partie_proposition (match);
create table if not exists public.partie_refus (  -- 10 min seulement
  id bigint generated always as identity primary key,
  joueur uuid references auth.users (id) on delete cascade,
  jeton text,
  le timestamptz not null default now(),
  dit boolean not null default false     -- le jeu le sait déjà
);
alter table public.partie_proposition enable row level security;
alter table public.partie_refus enable row level security;
revoke all on table public.partie_proposition, public.partie_refus from public, anon, authenticated;
-- Dans les deux files. Les valeurs de départ viennent de ..._chercher (réglages de la transaction) ; sans elles : ancien jeu, 30 s.
alter table public.classe_file add column if not exists accord boolean not null default (coalesce(current_setting('tc2.accord', true), '') = '1');
alter table public.classe_file add column if not exists tirage double precision not null default (case when coalesce(current_setting('tc2.accord', true), '') = '1' then 15 + random() * 25 else 30 end);
alter table public.classe_file add column if not exists a_part boolean not null default (coalesce(current_setting('tc2.a_part', true), '') = '1');
alter table public.classe_file add column if not exists proposition uuid;
alter table public.classe_file add column if not exists reponse boolean;
create index if not exists classe_file_proposition on public.classe_file (proposition);
alter table public.normale_file add column if not exists accord boolean not null default (coalesce(current_setting('tc2.accord', true), '') = '1');
alter table public.normale_file add column if not exists tirage double precision not null default (case when coalesce(current_setting('tc2.accord', true), '') = '1' then 15 + random() * 25 else 30 end);
alter table public.normale_file add column if not exists a_part boolean not null default (coalesce(current_setting('tc2.a_part', true), '') = '1');
alter table public.normale_file add column if not exists proposition uuid;
alter table public.normale_file add column if not exists reponse boolean;
create index if not exists normale_file_proposition on public.normale_file (proposition);

-- ================================================================ Outils communs
create or replace function public.partie_delai() returns interval language sql immutable set search_path = '' as $$ select interval '10 seconds' $$;

create or replace function public.partie_proposer(p_genre text, p_humains integer, p_reference integer) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  for i in 1..40 loop
    insert into public.partie_proposition (genre, humains, reference, numero) values (p_genre, p_humains, p_reference, 1000 + floor(random() * 9000)::integer)
      on conflict (numero) do nothing returning id into v_id;
    if v_id is not null then return v_id; end if;
  end loop;
  insert into public.partie_proposition (genre, humains, reference) values (p_genre, p_humains, p_reference) returning id into v_id;
  return v_id;
end; $$;

create or replace function public.partie_numero_de(p_match uuid) returns integer
language sql stable security definer set search_path = '' as $$ select numero::integer from public.partie_proposition where match = p_match limit 1 $$;

-- Ce que voit un joueur à qui on propose une partie. Jamais le nombre de joueurs ni de réponses.
create or replace function public.partie_trouvee_de(p_proposition uuid, p_reponse boolean) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('etat', 'trouvee', 'proposition', id, 'numero', numero, 'repondu', p_reponse is true,
                            'reste', round(greatest(0, extract(epoch from trouvee_le + public.partie_delai() - now()))::numeric, 2))
    from public.partie_proposition where id = p_proposition $$;

-- Attente affichée. Nouveau jeu : « rappel » = secondes avant son prochain appel, pour que tout le groupe voie la partie en même temps.
-- Ancien jeu : au plus 30 s, sinon il se croirait oublié et lancerait une partie contre l'ordinateur.
create or replace function public.partie_attente(p_accord boolean, p_ancien timestamptz, p_tirage double precision) returns jsonb
language sql stable set search_path = '' as $$
  select case when p_accord then jsonb_build_object('attente', floor(a)::integer, 'accepter', true, 'rappel', round(least(3, greatest(0.3, p_tirage - a + 0.1))::numeric, 2))
              else jsonb_build_object('attente', least(30, floor(a)::integer)) end
    from (select extract(epoch from now() - p_ancien)::double precision as a) t $$;

-- Sorti de la file faute de réponse, et son jeu ne le sait pas encore (onglet en veille, réseau coupé)
create or replace function public.partie_rate(p_joueur uuid, p_jeton text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.partie_refus where (joueur = p_joueur or jeton = p_jeton) and not dit and le > now() - interval '2 minutes') $$;

-- Écart de rang accepté : comme classe_fenetre, et plus aucune limite dès que l'heure du départ est venue (avant : toujours à 30 s)
create or replace function public.classe_ecart(p_entre timestamptz, p_tirage double precision) returns integer
language sql stable set search_path = '' as $$
  select case when now() - p_entre >= make_interval(secs => p_tirage) then 1000000 else public.classe_fenetre(p_entre) end $$;

-- ================================================================ Création de la partie (mêmes lignes que recherche.sql)
create or replace function public.classe_partir(p_groupe uuid[], p_reference integer) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_m uuid; v_n integer := array_length(p_groupe, 1);
begin
  insert into public.classe_match (reference, depart_le, etat, humains, points_bots)
    values (p_reference, now(), 'en_cours', v_n, (select round(avg(f.points))::integer from public.classe_file f where f.joueur = any (p_groupe)))
    returning id into v_m;
  insert into public.classe_match_joueur (match, place, joueur, entre_le, vu_le)
    select v_m, (row_number() over (order by f.entre_le, f.joueur))::smallint, f.joueur, f.entre_le, f.vu_le
      from public.classe_file f where f.joueur = any (p_groupe);
  insert into public.classe_match_joueur (match, place, joueur, bot, entre_le)
    select v_m, g::smallint, null, true, now() from generate_series(v_n + 1, 8) as g;
  delete from public.classe_file where joueur = any (p_groupe);
  return v_m;
end; $$;

create or replace function public.normale_partir(p_groupe text[], p_reference integer default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_m uuid; v_n integer := array_length(p_groupe, 1);
begin
  insert into public.normale_match (humains) values (v_n) returning id into v_m;
  insert into public.normale_match_joueur (match, place, jeton, pseudo)
    select v_m, (row_number() over (order by f.entre_le, f.jeton))::smallint, f.jeton, f.pseudo
      from public.normale_file f where f.jeton = any (p_groupe);
  insert into public.normale_match_joueur (match, place) select v_m, g::smallint from generate_series(v_n + 1, 8) as g;
  delete from public.normale_file where jeton = any (p_groupe);
  return v_m;
end; $$;

-- ================================================================ Classée
-- Remet en recherche les joueurs d'une proposition ratée : ancienneté gardée (donc prioritaires), 5 à 10 s avant la suivante
-- (à 8 vrais joueurs, tout de suite).
create or replace function public.classe_relacher(p_proposition uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.classe_file set proposition = null, reponse = null,
         tirage = greatest(tirage, extract(epoch from now() - entre_le) + 5 + random() * 5) where proposition = p_proposition;
  delete from public.partie_proposition where id = p_proposition;
end; $$;

-- Propositions en cours : tous d'accord : la partie part ; un joueur sorti (refus, onglet fermé) : les autres repartent en recherche ;
-- 10 s passées (et 2 s de marge pour une réponse en route) : ceux qui n'ont pas répondu sortent de la file, les autres y retournent.
create or replace function public.classe_propositions() returns void
language plpgsql security definer set search_path = '' as $$
declare q public.partie_proposition; v_n integer; v_oui integer; v_m uuid;
begin
  delete from public.partie_proposition where genre = 'classe' and depart_le < now() - interval '2 hours';
  delete from public.partie_refus where joueur is not null and le < now() - interval '10 minutes';
  for q in select * from public.partie_proposition where genre = 'classe' and match is null order by trouvee_le, id loop
    select count(*), count(*) filter (where reponse) into v_n, v_oui from public.classe_file where proposition = q.id;
    if v_n = q.humains and v_oui = v_n then
      v_m := public.classe_partir((select array_agg(joueur) from public.classe_file where proposition = q.id), q.reference);
      update public.partie_proposition set match = v_m, depart_le = now() where id = q.id;
    elsif v_n < q.humains then
      perform public.classe_relacher(q.id);
    elsif now() >= q.trouvee_le + public.partie_delai() + interval '2 seconds' then
      insert into public.partie_refus (joueur) select joueur from public.classe_file where proposition = q.id and reponse is not true;
      delete from public.classe_file where proposition = q.id and reponse is not true;
      perform public.classe_relacher(q.id);
    end if;
  end loop;
end; $$;

-- Un groupe est prêt : proposition si au moins un joueur a le nouveau jeu, sinon départ direct (anciens jeux : comme avant).
create or replace function public.classe_proposer(p_groupe uuid[], p_reference integer) returns void
language plpgsql security definer set search_path = '' as $$
declare v_p uuid := public.partie_proposer('classe', array_length(p_groupe, 1), p_reference); v_m uuid;
begin
  if exists (select 1 from public.classe_file where joueur = any (p_groupe) and accord) then
    update public.classe_file set proposition = v_p, reponse = case when accord then null else true end where joueur = any (p_groupe);
  else
    v_m := public.classe_partir(p_groupe, p_reference);
    update public.partie_proposition set match = v_m, depart_le = now() where id = v_p;
  end if;
end; $$;

create or replace function public.classe_apparier() returns void
language plpgsql security definer set search_path = '' as $$
declare p record; v_f public.classe_file; v_groupe uuid[]; v_n integer; v_pret boolean;
begin
  perform public.classe_propositions();
  for p in select joueur from public.classe_file where match is null and proposition is null and (not accord or vu_le > now() - interval '10 seconds') order by entre_le, joueur loop -- (muet depuis 10 s : pas proposé)
    select * into v_f from public.classe_file where joueur = p.joueur and match is null and proposition is null;
    if not found then continue; end if; -- parti entre-temps dans un groupe
    select array_agg(t.joueur) into v_groupe from (
      select f.joueur from public.classe_file f
       where f.match is null and f.proposition is null and f.a_part = v_f.a_part and (not f.accord or f.vu_le > now() - interval '10 seconds')
         and abs(f.points - v_f.points) <= greatest(public.classe_ecart(v_f.entre_le, v_f.tirage), public.classe_ecart(f.entre_le, f.tirage))
       order by (f.joueur = v_f.joueur) desc, f.entre_le, f.joueur
       limit 8) t;
    v_n := coalesce(array_length(v_groupe, 1), 0);
    select now() - entre_le >= make_interval(secs => tirage) into v_pret from public.classe_file where joueur = any (v_groupe) order by entre_le, joueur::text limit 1;
    if v_n = 8 or v_pret then perform public.classe_proposer(v_groupe, v_f.points); end if;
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
      'debut', v_m.depart_le, 'numero', public.partie_numero_de(v_m.id), 'decision_des', v_m.depart_le + interval '3 minutes',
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
    if v_f.proposition is not null and v_f.accord then return public.partie_trouvee_de(v_f.proposition, v_f.reponse) || jsonb_build_object('mes_points', v_points, 'mon_meilleur', v_meilleur); end if;
    if v_f.match is not null then
      select * into v_m from public.classe_match where id = v_f.match;
      return jsonb_build_object('etat', 'file', 'mes_points', v_points, 'mon_meilleur', v_meilleur, 'max', 8,
        'joueurs', (select count(*) from public.classe_file where match = v_f.match),
        'attente', floor(extract(epoch from now() - v_f.entre_le))::integer);
    end if;
    return (with g as (select f.entre_le, f.joueur::text as cle, f.tirage from public.classe_file f
                        where f.match is null and f.proposition is not distinct from v_f.proposition and f.a_part = v_f.a_part
                          and (f.joueur = p_joueur or abs(f.points - v_f.points) <= greatest(public.classe_ecart(v_f.entre_le, v_f.tirage), public.classe_ecart(f.entre_le, f.tirage)))
                        order by (f.joueur = p_joueur) desc, f.entre_le, f.joueur limit 8)
      select jsonb_build_object('etat', 'file', 'mes_points', v_points, 'mon_meilleur', v_meilleur, 'max', 8,
        'joueurs', (select count(*) from g))
        || public.partie_attente(v_f.accord, (select min(entre_le) from g), (select tirage from g order by entre_le, cle limit 1)));
  end if;
  select jsonb_build_object('match', m.id, 'etat', m.etat, 'compte', m.compte, 'rang', mj.rang_final, 'points', mj.points_gagnes,
                            'parti', mj.abandon_le is not null)
    into v_dernier
    from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = p_joueur and (m.etat in ('fini', 'conteste', 'annule') and m.fini_le > now() - interval '15 minutes'
                                   or m.etat = 'en_cours' and mj.abandon_le is not null)
   order by coalesce(m.fini_le, m.depart_le) desc limit 1;
  return jsonb_build_object('etat', 'aucun', 'mes_points', v_points, 'mon_meilleur', v_meilleur, 'dernier', v_dernier, 'rate', public.partie_rate(p_joueur, null));
end; $$;

-- ================================================================ Normale
-- Remet en recherche les joueurs d'une proposition ratée : ancienneté gardée (donc prioritaires), 5 à 10 s avant la suivante
-- (à 8 vrais joueurs, tout de suite).
create or replace function public.normale_relacher(p_proposition uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.normale_file set proposition = null, reponse = null,
         tirage = greatest(tirage, extract(epoch from now() - entre_le) + 5 + random() * 5) where proposition = p_proposition;
  delete from public.partie_proposition where id = p_proposition;
end; $$;

-- Propositions en cours : tous d'accord : la partie part ; un joueur sorti (refus, onglet fermé) : les autres repartent en recherche ;
-- 10 s passées (et 2 s de marge pour une réponse en route) : ceux qui n'ont pas répondu sortent de la file, les autres y retournent.
create or replace function public.normale_propositions() returns void
language plpgsql security definer set search_path = '' as $$
declare q public.partie_proposition; v_n integer; v_oui integer; v_m uuid;
begin
  delete from public.partie_proposition where genre = 'normale' and depart_le < now() - interval '2 hours';
  delete from public.partie_refus where jeton is not null and le < now() - interval '10 minutes';
  for q in select * from public.partie_proposition where genre = 'normale' and match is null order by trouvee_le, id loop
    select count(*), count(*) filter (where reponse) into v_n, v_oui from public.normale_file where proposition = q.id;
    if v_n = q.humains and v_oui = v_n then
      v_m := public.normale_partir((select array_agg(jeton) from public.normale_file where proposition = q.id), q.reference);
      update public.partie_proposition set match = v_m, depart_le = now() where id = q.id;
    elsif v_n < q.humains then
      perform public.normale_relacher(q.id);
    elsif now() >= q.trouvee_le + public.partie_delai() + interval '2 seconds' then
      insert into public.partie_refus (jeton) select jeton from public.normale_file where proposition = q.id and reponse is not true;
      delete from public.normale_file where proposition = q.id and reponse is not true;
      perform public.normale_relacher(q.id);
    end if;
  end loop;
end; $$;

-- Un groupe est prêt : proposition si au moins un joueur a le nouveau jeu, sinon départ direct (anciens jeux : comme avant).
create or replace function public.normale_proposer(p_groupe text[], p_reference integer) returns void
language plpgsql security definer set search_path = '' as $$
declare v_p uuid := public.partie_proposer('normale', array_length(p_groupe, 1), p_reference); v_m uuid;
begin
  if exists (select 1 from public.normale_file where jeton = any (p_groupe) and accord) then
    update public.normale_file set proposition = v_p, reponse = case when accord then null else true end where jeton = any (p_groupe);
  else
    v_m := public.normale_partir(p_groupe, p_reference);
    update public.partie_proposition set match = v_m, depart_le = now() where id = v_p;
  end if;
end; $$;

create or replace function public.normale_apparier() returns void
language plpgsql security definer set search_path = '' as $$
declare v_groupe text[]; v_n integer; v_pret boolean; v_part boolean;
begin
  perform public.normale_propositions();
  foreach v_part in array array[false, true] loop
    loop
      select array_agg(jeton order by entre_le, jeton), count(*), (array_agg(now() - entre_le >= make_interval(secs => tirage) order by entre_le, jeton))[1]
        into v_groupe, v_n, v_pret
        from (select jeton, entre_le, tirage from public.normale_file where proposition is null and a_part = v_part and (not accord or vu_le > now() - interval '10 seconds') order by entre_le, jeton limit 8) t;
      exit when v_n = 0 or not (v_n = 8 or v_pret);
      perform public.normale_proposer(v_groupe, null);
    end loop;
  end loop;
end; $$;

create or replace function public.normale_etat_de(p_jeton text) returns jsonb
language plpgsql security definer set search_path = '' stable as $$
declare v_rang integer; v_f public.normale_file; v_m public.normale_match; v_id uuid; v_place smallint;
begin
  select * into v_f from public.normale_file where jeton = p_jeton;
  if v_f.proposition is not null and v_f.accord then return public.partie_trouvee_de(v_f.proposition, v_f.reponse); end if;
  select r into v_rang from (select jeton, row_number() over (order by entre_le, jeton) - 1 as r from public.normale_file
                              where proposition is not distinct from v_f.proposition and a_part = v_f.a_part) t where t.jeton = p_jeton;
  if v_rang is not null then
    return (with g as (select entre_le, jeton, tirage from (select entre_le, jeton, tirage, row_number() over (order by entre_le, jeton) - 1 as r from public.normale_file
                                                                where proposition is not distinct from v_f.proposition and a_part = v_f.a_part) t
                        where t.r / 8 = v_rang / 8)
      select jsonb_build_object('etat', 'file', 'max', 8, 'joueurs', (select count(*) from g))
        || public.partie_attente(v_f.accord, (select min(entre_le) from g), (select tirage from g order by entre_le, jeton limit 1)));
  end if;
  if public.partie_rate(null, p_jeton) then return jsonb_build_object('etat', 'aucun', 'rate', true); end if;
  select mj.match, mj.place into v_id, v_place
    from public.normale_match_joueur mj join public.normale_match m on m.id = mj.match
   where mj.jeton = p_jeton and m.depart_le > now() - interval '2 minutes'
   order by m.depart_le desc limit 1;
  if v_place is null then return jsonb_build_object('etat', 'aucun'); end if;
  select * into v_m from public.normale_match where id = v_id;
  return jsonb_build_object('etat', 'partie', 'match', v_m.id, 'code', v_m.code, 'moi', v_place, 'debut', v_m.depart_le, 'numero', public.partie_numero_de(v_m.id),
    'joueurs', (select jsonb_agg(jsonb_build_object('place', mj.place, 'bot', mj.jeton is null, 'pseudo', mj.pseudo) order by mj.place)
                  from public.normale_match_joueur mj where mj.match = v_m.id));
end; $$;

-- ================================================================ Fonctions du nouveau jeu
-- Chercher = ..._rejoindre, en disant « je sais répondre à une partie trouvée »
create or replace function public.classe_chercher() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_r jsonb;
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  perform public.classe_propositions(); -- une ancienne proposition restée sans réponse (coupure) est réglée d'abord
  perform set_config('tc2.accord', '1', true);
  perform set_config('tc2.a_part', case when (select count(*) from public.partie_refus where joueur = v_uid and le > now() - interval '10 minutes') >= 3 then '1' else '' end, true);
  update public.partie_refus set dit = true where joueur = v_uid and not dit;
  update public.classe_file set accord = true where joueur = v_uid and proposition is null and not accord;
  v_r := public.classe_rejoindre();
  perform set_config('tc2.accord', '', true); perform set_config('tc2.a_part', '', true);
  return v_r;
end; $$;

create or replace function public.normale_chercher(p_jeton text, p_pseudo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_r jsonb;
begin
  if p_jeton is null or p_jeton !~ '^[a-z0-9]{24,64}$' then raise exception 'jeton_invalide'; end if;
  perform pg_advisory_xact_lock(7024122602);
  perform public.normale_propositions(); -- une ancienne proposition restée sans réponse (coupure) est réglée d'abord
  perform set_config('tc2.accord', '1', true);
  perform set_config('tc2.a_part', case when (select count(*) from public.partie_refus where jeton = p_jeton and le > now() - interval '10 minutes') >= 3 then '1' else '' end, true);
  update public.partie_refus set dit = true where jeton = p_jeton and not dit;
  update public.normale_file set accord = true where jeton = p_jeton and proposition is null and not accord;
  v_r := public.normale_rejoindre(p_jeton, p_pseudo);
  perform set_config('tc2.accord', '', true); perform set_config('tc2.a_part', '', true);
  return v_r;
end; $$;

-- Répondre à CETTE proposition : une réponse en retard ou en double ne touche jamais une autre partie ; « oui » ne se reprend pas
create or replace function public.classe_repondre(p_proposition uuid, p_oui boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  if p_oui then
    update public.classe_file f set reponse = true, vu_le = now() from public.partie_proposition q
     where f.joueur = v_uid and f.proposition = p_proposition and q.id = p_proposition and now() < q.trouvee_le + public.partie_delai() + interval '2 seconds';
  else
    delete from public.classe_file where joueur = v_uid and proposition = p_proposition and reponse is not true;
    if found then insert into public.partie_refus (joueur, dit) values (v_uid, true); end if;
  end if;
  perform public.classe_nettoyer();
  perform public.classe_apparier();
  return public.classe_etat_de(v_uid);
end; $$;

create or replace function public.normale_repondre(p_jeton text, p_proposition uuid, p_oui boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if p_jeton is null or p_jeton !~ '^[a-z0-9]{24,64}$' then raise exception 'jeton_invalide'; end if;
  perform pg_advisory_xact_lock(7024122602);
  if p_oui then
    update public.normale_file f set reponse = true, vu_le = now() from public.partie_proposition q
     where f.jeton = p_jeton and f.proposition = p_proposition and q.id = p_proposition and now() < q.trouvee_le + public.partie_delai() + interval '2 seconds';
  else
    delete from public.normale_file where jeton = p_jeton and proposition = p_proposition and reponse is not true;
    if found then insert into public.partie_refus (jeton, dit) values (p_jeton, true); end if;
  end if;
  perform public.normale_nettoyer();
  perform public.normale_apparier();
  return public.normale_etat_de(p_jeton);
end; $$;

-- ================================================================ Droits
do $$ declare f record; begin
  for f in select p.oid::regprocedure as nom, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace
             and p.proname in ('partie_delai', 'partie_proposer', 'partie_numero_de', 'partie_trouvee_de', 'partie_attente', 'partie_rate', 'classe_ecart', 'classe_partir', 'classe_relacher', 'classe_propositions', 'classe_proposer', 'classe_apparier', 'classe_etat_de', 'normale_partir', 'normale_relacher', 'normale_propositions', 'normale_proposer', 'normale_apparier', 'normale_etat_de') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.nom);
  end loop;
end $$;
revoke all on function public.classe_chercher() from public, anon;
revoke all on function public.classe_repondre(uuid, boolean) from public, anon;
revoke all on function public.normale_chercher(text, text) from public;
revoke all on function public.normale_repondre(text, uuid, boolean) from public;
grant execute on function public.classe_chercher() to authenticated;
grant execute on function public.classe_repondre(uuid, boolean) to authenticated;
grant execute on function public.normale_chercher(text, text) to anon, authenticated;
grant execute on function public.normale_repondre(text, uuid, boolean) to anon, authenticated;
notify pgrst, 'reload schema';
