-- Amis en ligne / hors ligne (30/12/2026, Louis : « voir aussi le statut en ligne ou hors ligne de nos amis »). Rejouable.
-- APRÈS amis.sql et communaute.sql. Si l'un des deux est rejoué plus tard, rejouer aussi ce fichier (ils remettent leurs fonctions sans la présence).
-- Retrait : amis-presence-retrait.sql (à passer AVANT communaute-retrait.sql). Contrôles : outils/amis-presence-pglite.mjs.
-- Gardé : l'heure du dernier appel, UNE ligne par joueur, écrasée, sans historique, effacée au bout d'un jour ou avec le compte.
-- Vu par qui : les amis acceptés seulement, et seulement « en ligne » ou non : l'heure ne sort jamais de la base.
-- Aucune fonction de plus à appeler régulièrement : les 5 lectures qui existent déjà notent la présence et rendent en plus « en_ligne » (pseudos des amis en ligne).
begin;
do $$ begin
  if to_regprocedure('public.commu_non_lus(uuid)') is null then raise exception 'Installer amis.sql et communaute.sql d''abord'; end if;
end $$;

-- ================================================================ 1. Tables
create table if not exists public.ami_presence_vu (
  joueur uuid primary key references auth.users (id) on delete cascade,
  vu_le timestamptz not null default now()
);
create table if not exists public.ami_presence_refus ( -- case « Montrer à mes amis que je suis en ligne » décochée
  joueur uuid primary key references auth.users (id) on delete cascade
);
alter table public.ami_presence_vu enable row level security; -- aucune règle : personne ne lit ni n'écrit directement
alter table public.ami_presence_refus enable row level security;
revoke all on public.ami_presence_vu, public.ami_presence_refus from public, anon, authenticated;

-- ================================================================ 2. Outils internes
create or replace function public.ami_presence_purger() returns void language sql set search_path = '' as $$
  delete from public.ami_presence_vu where joueur in (select joueur from public.ami_presence_vu where vu_le < now() - interval '1 day' for update skip locked) $$;
-- Note que je suis là (une écriture par minute au plus), puis rend mes amis en ligne.
-- 2 minutes : le jeu appelle toutes les 45 s au plus, l'heure notée a donc 90 s au plus tant qu'on joue ; onglet caché ou fermé : hors ligne en 2 minutes.
create or replace function public.ami_presence(p_moi uuid) returns jsonb language plpgsql set search_path = '' as $$
declare v_vu timestamptz;
begin
  select vu_le into v_vu from public.ami_presence_vu where joueur = p_moi;
  if (v_vu is null or v_vu <= now() - interval '1 minute') and current_setting('transaction_read_only') = 'off' -- (l'API peut croire quelques instants encore que la fonction ne fait que lire)
     and not exists (select 1 from public.ami_presence_refus where joueur = p_moi) then
    perform public.ami_verrou(p_moi); -- la case peut être décochée au même instant : le refus est relu après le verrou
    insert into public.ami_presence_vu as v (joueur, vu_le)
      select p.id, now() from public.profil p where p.id = p_moi and not exists (select 1 from public.ami_presence_refus r where r.joueur = p.id)
      on conflict (joueur) do update set vu_le = excluded.vu_le where v.vu_le <= excluded.vu_le - interval '1 minute';
    if v_vu is null or v_vu < now() - interval '1 hour' then perform public.ami_presence_purger(); end if; -- début de session
  end if;
  return jsonb_build_object('en_ligne', (select coalesce(jsonb_agg(p.pseudo order by lower(p.pseudo)), '[]'::jsonb)
    from public.ami_lien l
    join public.ami_presence_vu v on v.joueur = case when l.de = p_moi then l.vers else l.de end and v.vu_le > now() - interval '2 minutes'
    join public.profil p on p.id = v.joueur
   where l.accepte and (l.de = p_moi or l.vers = p_moi)
     and not exists (select 1 from public.ami_presence_refus r where r.joueur = v.joueur)
     and not exists (select 1 from public.ami_blocage b where (b.joueur = p_moi and b.bloque = v.joueur) or (b.joueur = v.joueur and b.bloque = p_moi))));
end; $$;
revoke all on function public.ami_presence_purger() from public, anon, authenticated;
revoke all on function public.ami_presence(uuid) from public, anon, authenticated;

-- ================================================================ 3. La case à cocher : rend le nouveau réglage. Décochée : la ligne est effacée tout de suite.
create or replace function public.ami_presence_regler(p_montrer boolean) returns boolean language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  perform public.ami_verrou(v_moi);
  if coalesce(p_montrer, true) then
    delete from public.ami_presence_refus where joueur = v_moi; perform public.ami_presence(v_moi); return true;
  end if;
  insert into public.ami_presence_refus (joueur) values (v_moi) on conflict do nothing;
  delete from public.ami_presence_vu where joueur = v_moi;
  return false;
end; $$;
revoke all on function public.ami_presence_regler(boolean) from public, anon, authenticated;
grant execute on function public.ami_presence_regler(boolean) to authenticated;

-- ================================================================ 4. Les 5 lectures du jeu : mêmes réponses qu'avant, plus « en_ligne » (et « montre » pour la case)
-- Copies de amis.sql (ami_etat) et de communaute.sql (les 4 autres). Elles ne sont plus « stable » : elles peuvent écrire une ligne.
create or replace function public.ami_etat() returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_p jsonb := public.ami_presence(v_moi);
begin
  return v_p || jsonb_build_object(
    'montre', not exists (select 1 from public.ami_presence_refus where joueur = v_moi),
    'amis', (select coalesce(jsonb_agg(p.pseudo order by lower(p.pseudo)), '[]'::jsonb) from public.ami_lien l
               join public.profil p on p.id = case when l.de = v_moi then l.vers else l.de end
              where l.accepte and (l.de = v_moi or l.vers = v_moi)),
    'recues', (select coalesce(jsonb_agg(p.pseudo order by l.cree_le), '[]'::jsonb) from public.ami_lien l
                 join public.profil p on p.id = l.de where l.vers = v_moi and not l.accepte and not l.masque),
    'envoyees', (select coalesce(jsonb_agg(p.pseudo order by l.cree_le), '[]'::jsonb) from public.ami_lien l
                   join public.profil p on p.id = l.vers where l.de = v_moi and not l.accepte),
    'bloques', (select coalesce(jsonb_agg(p.pseudo order by lower(p.pseudo)), '[]'::jsonb) from public.ami_blocage b
                  join public.profil p on p.id = b.bloque where b.joueur = v_moi),
    'invitations', public.ami_invitations_de(v_moi));
end; $$;

create or replace function public.ami_nouvelles() returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_p jsonb := public.ami_presence(v_moi);
begin
  return v_p || jsonb_build_object('demandes', (select count(*) from public.ami_lien where vers = v_moi and not accepte and not masque),
                            'invitations', public.ami_invitations_de(v_moi),
                            'messages', public.commu_non_lus(v_moi));
end; $$;

create or replace function public.commu_general(p_depuis bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_r jsonb; v_p jsonb := public.ami_presence(v_moi);
begin
  if not public.commu_ouvert('ouvert_general') then return jsonb_build_object('ferme', true); end if;
  perform public.commu_purger();
  select jsonb_build_object('messages', coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('i', x.id, 'p', x.pseudo, 't', case when x.cache_le is null then x.texte end,
           'h', extract(epoch from x.cree_le)::bigint, 'm', case when x.de = v_moi then 1 end, 'c', case when x.cache_le is not null then 1 end)) order by x.id), '[]'::jsonb)) into v_r
    from (select g.*, p.pseudo from public.commu_message g join public.profil p on p.id = g.de
           where g.id > coalesce(p_depuis, 0) and g.cree_le > now() - make_interval(hours => public.commu_r('garde_general_h')::integer)
             and (g.cache_le is null or g.de = v_moi)
             and not exists (select 1 from public.ami_blocage b where b.joueur = v_moi and b.bloque = g.de)
             and not exists (select 1 from public.commu_signalement s where s.genre = 'general' and s.message = g.id and s.par = v_moi)
           order by g.id desc limit 50) x;
  v_r := v_r || v_p || jsonb_strip_nulls(jsonb_build_object('n', public.commu_non_lus(v_moi), 'muet', nullif(public.commu_muet_reste(v_moi), 0)));
  if coalesce(p_depuis, 0) > 0 then
    return v_r || coalesce((select jsonb_build_object('caches', jsonb_agg(id)) from public.commu_message where cache_le > now() - interval '3 minutes' having count(*) > 0), '{}'::jsonb);
  end if;
  return v_r || jsonb_build_object('max', public.commu_r('longueur'));
end; $$;

create or replace function public.commu_conversations() returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_p jsonb := public.ami_presence(v_moi);
begin
  if not public.commu_ouvert('ouvert_prive') then return jsonb_build_object('ferme', true); end if;
  return v_p || jsonb_build_object('amis', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('p', p.pseudo, 't', d.texte, 'h', extract(epoch from d.cree_le)::bigint,
           'm', case when d.de = v_moi then 1 end, 'n', nullif((select count(*) from public.commu_prive n where n.vers = v_moi and n.de = p.id and not n.lu and n.cache_le is null), 0)))
           order by d.id desc nulls last, lower(p.pseudo)), '[]'::jsonb)
    from public.ami_lien l join public.profil p on p.id = case when l.de = v_moi then l.vers else l.de end
    left join lateral (select m.* from public.commu_prive m where least(m.de, m.vers) = least(v_moi, p.id) and greatest(m.de, m.vers) = greatest(v_moi, p.id)
        and m.cache_le is null and m.cree_le > now() - make_interval(days => public.commu_r('garde_prive_j')::integer)
        and not exists (select 1 from public.commu_signalement s where s.genre = 'prive' and s.message = m.id and s.par = v_moi) order by m.id desc limit 1) d on true
    where l.accepte and (l.de = v_moi or l.vers = v_moi)));
end; $$;

create or replace function public.commu_prives(p_ami text, p_depuis bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := public.ami_id(p_ami); v_r jsonb; v_p jsonb := public.ami_presence(v_moi);
begin
  if not public.commu_ouvert('ouvert_prive') then return jsonb_build_object('ferme', true); end if;
  if v_lui is null or v_lui = v_moi or not public.commu_amis(v_moi, v_lui) then return jsonb_build_object('r', 'pas_ami'); end if;
  perform public.commu_purger();
  update public.commu_prive set lu = true where vers = v_moi and de = v_lui and not lu;
  select jsonb_build_object('messages', coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('i', x.id, 't', case when x.cache_le is null then x.texte end, 'h', extract(epoch from x.cree_le)::bigint,
           'm', case when x.de = v_moi then 1 end, 'c', case when x.cache_le is not null then 1 end)) order by x.id), '[]'::jsonb)) into v_r
    from (select m.* from public.commu_prive m where least(m.de, m.vers) = least(v_moi, v_lui) and greatest(m.de, m.vers) = greatest(v_moi, v_lui)
             and m.id > coalesce(p_depuis, 0) and m.cree_le > now() - make_interval(days => public.commu_r('garde_prive_j')::integer) and (m.cache_le is null or m.de = v_moi)
             and not exists (select 1 from public.commu_signalement s where s.genre = 'prive' and s.message = m.id and s.par = v_moi)
           order by m.id desc limit 50) x;
  v_r := v_r || v_p || jsonb_strip_nulls(jsonb_build_object('n', public.commu_non_lus(v_moi), 'muet', nullif(public.commu_muet_reste(v_moi), 0)));
  if coalesce(p_depuis, 0) > 0 then return v_r; end if;
  return v_r || jsonb_build_object('max', public.commu_r('longueur'));
end; $$;
revoke all on function public.ami_etat() from public, anon, authenticated; grant execute on function public.ami_etat() to authenticated;
revoke all on function public.ami_nouvelles() from public, anon, authenticated; grant execute on function public.ami_nouvelles() to authenticated;
revoke all on function public.commu_general(bigint) from public, anon, authenticated; grant execute on function public.commu_general(bigint) to authenticated;
revoke all on function public.commu_conversations() from public, anon, authenticated; grant execute on function public.commu_conversations() to authenticated;
revoke all on function public.commu_prives(text, bigint) from public, anon, authenticated; grant execute on function public.commu_prives(text, bigint) to authenticated;

-- ================================================================ 5. Purge toutes les heures (comme commu-purge) ; sans pg_cron, au début de chaque session de jeu
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    execute $c$select cron.schedule('presence-purge', '23 * * * *', 'select public.ami_presence_purger()')$c$;
  end if;
end $$;
commit;
notify pgrst, 'reload schema'; -- l'API relit les fonctions tout de suite
