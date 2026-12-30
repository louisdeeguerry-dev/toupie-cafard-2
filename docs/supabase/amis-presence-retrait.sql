-- Retrait de amis-presence.sql (30/12/2026), rejouable. Le jeu n'affiche alors plus aucun statut, tout seul ; amis et Communauté restent.
-- À passer AVANT communaute-retrait.sql. Tout ce qui a été noté est effacé (heures et cases décochées).
begin;
do $$ begin
  if to_regprocedure('public.commu_non_lus(uuid)') is null then raise exception 'Communauté absente : remettre communaute.sql, puis ce retrait'; end if;
end $$;
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    execute $c$select cron.unschedule('presence-purge') where exists (select 1 from cron.job where jobname = 'presence-purge')$c$;
  end if;
end $$;
-- Les 5 lectures d'origine, copiées de amis.sql et communaute.sql
create or replace function public.ami_etat() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  return jsonb_build_object(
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

create or replace function public.ami_nouvelles() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  return jsonb_build_object('demandes', (select count(*) from public.ami_lien where vers = v_moi and not accepte and not masque),
                            'invitations', public.ami_invitations_de(v_moi),
                            'messages', public.commu_non_lus(v_moi));
end; $$;

create or replace function public.commu_general(p_depuis bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_r jsonb;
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
  v_r := v_r || jsonb_strip_nulls(jsonb_build_object('n', public.commu_non_lus(v_moi), 'muet', nullif(public.commu_muet_reste(v_moi), 0)));
  if coalesce(p_depuis, 0) > 0 then
    return v_r || coalesce((select jsonb_build_object('caches', jsonb_agg(id)) from public.commu_message where cache_le > now() - interval '3 minutes' having count(*) > 0), '{}'::jsonb);
  end if;
  return v_r || jsonb_build_object('max', public.commu_r('longueur'));
end; $$;

create or replace function public.commu_conversations() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  if not public.commu_ouvert('ouvert_prive') then return jsonb_build_object('ferme', true); end if;
  return jsonb_build_object('amis', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('p', p.pseudo, 't', d.texte, 'h', extract(epoch from d.cree_le)::bigint,
           'm', case when d.de = v_moi then 1 end, 'n', nullif((select count(*) from public.commu_prive n where n.vers = v_moi and n.de = p.id and not n.lu and n.cache_le is null), 0)))
           order by d.id desc nulls last, lower(p.pseudo)), '[]'::jsonb)
    from public.ami_lien l join public.profil p on p.id = case when l.de = v_moi then l.vers else l.de end
    left join lateral (select m.* from public.commu_prive m where least(m.de, m.vers) = least(v_moi, p.id) and greatest(m.de, m.vers) = greatest(v_moi, p.id)
        and m.cache_le is null and m.cree_le > now() - make_interval(days => public.commu_r('garde_prive_j')::integer)
        and not exists (select 1 from public.commu_signalement s where s.genre = 'prive' and s.message = m.id and s.par = v_moi) order by m.id desc limit 1) d on true
    where l.accepte and (l.de = v_moi or l.vers = v_moi)));
end; $$;

create or replace function public.commu_prives(p_ami text, p_depuis bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := public.ami_id(p_ami); v_r jsonb;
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
  v_r := v_r || jsonb_strip_nulls(jsonb_build_object('n', public.commu_non_lus(v_moi), 'muet', nullif(public.commu_muet_reste(v_moi), 0)));
  if coalesce(p_depuis, 0) > 0 then return v_r; end if;
  return v_r || jsonb_build_object('max', public.commu_r('longueur'));
end; $$;
revoke all on function public.ami_etat() from public, anon, authenticated; grant execute on function public.ami_etat() to authenticated;
revoke all on function public.ami_nouvelles() from public, anon, authenticated; grant execute on function public.ami_nouvelles() to authenticated;
revoke all on function public.commu_general(bigint) from public, anon, authenticated; grant execute on function public.commu_general(bigint) to authenticated;
revoke all on function public.commu_conversations() from public, anon, authenticated; grant execute on function public.commu_conversations() to authenticated;
revoke all on function public.commu_prives(text, bigint) from public, anon, authenticated; grant execute on function public.commu_prives(text, bigint) to authenticated;
drop function if exists public.ami_presence_regler(boolean);
drop function if exists public.ami_presence(uuid);
drop function if exists public.ami_presence_purger();
drop table if exists public.ami_presence_vu, public.ami_presence_refus;
commit;
notify pgrst, 'reload schema';
