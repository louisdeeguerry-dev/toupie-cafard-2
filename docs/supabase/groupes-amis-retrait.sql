-- Retrait de groupes-amis.sql (31/12/2026), rejouable, AVANT communaute-retrait.sql. Le jeu cache alors les groupes tout seul ; amis et Communauté restent.
-- Pour seulement FERMER (urgence), sans rien retirer : select public.commu_admin_regler('ouvert_groupes', 0);
-- Les 3 tables sont GARDÉES, illisibles depuis le jeu : réinstaller rend tout. Mais la purge ne passe plus dessus : pour tenir la durée annoncée aux
-- joueurs, tout effacer en enlevant les « -- » de la ligne « drop table ».
begin;
do $$ begin
  if to_regprocedure('public.commu_non_lus(uuid)') is null then raise exception 'Communauté absente : remettre communaute.sql, puis ce retrait'; end if;
end $$;
-- Les fonctions de communaute.sql, à l'identique
create or replace function public.commu_ecrire(p_texte text, p_ami text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid; v_p public.profil; v_t text := public.commu_nettoyer(p_texte); v_general boolean := p_ami is null; v_id bigint; v_n1 integer; v_nj integer; v_dernier timestamptz;
begin
  if not public.commu_ouvert(case when v_general then 'ouvert_general' else 'ouvert_prive' end) then return jsonb_build_object('r', 'ferme'); end if;
  select * into v_p from public.profil where id = v_moi;
  if v_p.id is null then return jsonb_build_object('r', 'ferme'); end if;
  if public.commu_muet_reste(v_moi) > 0 then return jsonb_build_object('r', 'muet', 'reste', public.commu_muet_reste(v_moi)); end if;
  if not v_general then
    v_lui := public.ami_id(p_ami);
    if v_lui is null or v_lui = v_moi or not public.commu_amis(v_moi, v_lui) then return jsonb_build_object('r', 'pas_ami'); end if;
  end if;
  if v_t = '' then return jsonb_build_object('r', 'vide'); end if;
  if char_length(v_t) > least(500, public.commu_r('longueur')) then return jsonb_build_object('r', 'long'); end if;
  if v_general and v_p.cree_le > now() - make_interval(mins => public.commu_r('age_compte_min')::integer) then return jsonb_build_object('r', 'compte_recent'); end if;
  if public.commu_lien(v_t) then return jsonb_build_object('r', 'lien'); end if;
  if public.commu_coordonnees(v_t) then return jsonb_build_object('r', 'coordonnees'); end if;
  if public.commu_mot_interdit(v_t) then return jsonb_build_object('r', 'mot'); end if;
  if v_general and public.commu_mot_interdit(v_p.pseudo) then return jsonb_build_object('r', 'pseudo'); end if;
  perform pg_advisory_xact_lock(hashtext('commu'), hashtext(v_moi::text)); -- deux envois au même instant : l'un après l'autre
  select count(*) filter (where cree_le > now() - interval '1 minute'), count(*), max(cree_le) into v_n1, v_nj, v_dernier from
    (select cree_le from public.commu_message where de = v_moi and cree_le > now() - interval '1 day'
     union all select cree_le from public.commu_prive where de = v_moi and cree_le > now() - interval '1 day') x;
  if v_nj >= public.commu_r('par_jour') then return jsonb_build_object('r', 'limite_jour'); end if;
  if v_n1 >= public.commu_r('par_minute') or v_dernier > now() - make_interval(secs => public.commu_r('ecart_s')) then return jsonb_build_object('r', 'vite'); end if;
  if v_general then
    if exists (select 1 from public.commu_message where de = v_moi and cree_le > now() - interval '10 minutes' and public.commu_normal(texte) = public.commu_normal(v_t) and lower(texte) = lower(v_t)) then
      return jsonb_build_object('r', 'repete');
    end if;
    perform pg_advisory_xact_lock(hashtext('commu_general')); -- numéros dans l'ordre d'arrivée : « depuis le n° X » ne saute aucun message
    insert into public.commu_message (de, texte) values (v_moi, v_t) returning id into v_id;
  else
    perform pg_advisory_xact_lock(hashtext('commu_prive'), hashtext(least(v_moi, v_lui)::text || greatest(v_moi, v_lui)::text));
    insert into public.commu_prive (de, vers, texte) values (v_moi, v_lui, v_t) returning id into v_id;
  end if;
  return jsonb_build_object('r', 'ok', 'id', v_id);
end; $$;
create or replace function public.commu_signaler(p_genre text, p_id bigint, p_motif text) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_de uuid; v_texte text;
begin
  if p_genre = 'general' then select de, texte into v_de, v_texte from public.commu_message where id = p_id and (cache_le is null or de = v_moi) for update;
  elsif p_genre = 'prive' then select de, texte into v_de, v_texte from public.commu_prive where id = p_id and (vers = v_moi or de = v_moi); end if;
  if v_de is null then return 'introuvable'; end if;
  if v_de = v_moi then return 'soi'; end if;
  perform pg_advisory_xact_lock(hashtext('commu_signaler'), hashtext(v_moi::text));
  if exists (select 1 from public.commu_signalement where genre = p_genre and message = p_id and par = v_moi) then return 'ok'; end if;
  if (select count(*) from public.commu_signalement where par = v_moi and cree_le > now() - interval '1 day') >= coalesce(public.commu_r('signalements_jour'), 0) then return 'limite_jour'; end if;
  insert into public.commu_signalement (genre, message, par, auteur, texte, motif)
    values (p_genre, p_id, v_moi, v_de, v_texte, case when p_motif in ('insulte', 'harcelement', 'arnaque') then p_motif else 'autre' end);
  if p_genre = 'general' then
    update public.commu_message set cache_le = now() where id = p_id and cache_le is null and not verifie
      and (select count(*) from public.commu_signalement s join public.profil p on p.id = s.par where s.genre = 'general' and s.message = p_id
             and p.cree_le < now() - make_interval(mins => public.commu_r('age_signaleur_min')::integer)) >= public.commu_r('masque_apres');
  end if;
  return 'ok';
end; $$;
create or replace function public.commu_purger(p_force boolean default false) returns void language plpgsql set search_path = '' as $$
declare v_t bigint := extract(epoch from now())::bigint; v_n integer;
begin
  insert into public.commu_reglage (cle, valeur) values ('purge_le', 0) on conflict do nothing;
  if not p_force and v_t - public.commu_r('purge_le') < 3600 then return; end if;
  update public.commu_reglage set valeur = v_t where cle = 'purge_le' and (p_force or valeur <= v_t - 3600);
  get diagnostics v_n = row_count;
  if v_n = 0 then return; end if; -- un autre appel vient de la faire
  delete from public.commu_message where cree_le < now() - make_interval(hours => public.commu_r('garde_general_h')::integer);
  delete from public.commu_prive where cree_le < now() - make_interval(days => public.commu_r('garde_prive_j')::integer);
  delete from public.commu_signalement where cree_le < now() - make_interval(days => public.commu_r('garde_signalement_j')::integer);
  delete from public.commu_muet where fin < now() - interval '30 days';
end; $$;
create or replace view public.commu_a_moderer as
  select s.genre, s.message, p.pseudo as auteur, max(s.texte) as texte, count(*) as signalements, string_agg(distinct s.motif, ', ') as motifs, min(s.cree_le) as premier,
         coalesce(bool_or(g.cache_le is not null), bool_or(v.cache_le is not null), true) as deja_masque
    from public.commu_signalement s join public.profil p on p.id = s.auteur
    left join public.commu_message g on s.genre = 'general' and g.id = s.message left join public.commu_prive v on s.genre = 'prive' and v.id = s.message
   where not s.traite group by s.genre, s.message, p.pseudo order by count(*) desc, min(s.cree_le);
create or replace function public.commu_admin_retirer(p_genre text, p_id bigint) returns text language plpgsql set search_path = '' as $$
begin
  if p_genre = 'general' then update public.commu_message set cache_le = now(), verifie = false where id = p_id;
  else update public.commu_prive set cache_le = now() where id = p_id; end if;
  update public.commu_signalement set traite = true where genre = p_genre and message = p_id;
  return 'retiré';
end; $$;
create or replace function public.commu_admin_garder(p_genre text, p_id bigint) returns text language plpgsql set search_path = '' as $$
begin -- le message reste (ou revient), et les signalements ne le masqueront plus
  if p_genre = 'general' then update public.commu_message set cache_le = null, verifie = true where id = p_id;
  else update public.commu_prive set cache_le = null where id = p_id; end if;
  update public.commu_signalement set traite = true where genre = p_genre and message = p_id;
  return 'gardé';
end; $$;
revoke all on public.commu_a_moderer from public, anon, authenticated;
revoke all on function public.commu_purger(boolean) from public, anon, authenticated;
revoke all on function public.commu_admin_retirer(text, bigint) from public, anon, authenticated;
revoke all on function public.commu_admin_garder(text, bigint) from public, anon, authenticated;
revoke all on function public.commu_ecrire(text, text) from public, anon, authenticated; grant execute on function public.commu_ecrire(text, text) to authenticated;
revoke all on function public.commu_signaler(text, bigint, text) from public, anon, authenticated; grant execute on function public.commu_signaler(text, bigint, text) to authenticated;
update public.commu_signalement set traite = true where genre = 'groupe' and not traite; -- plus rien à retirer ; la copie s'efface à sa date
do $$ declare f record; begin
  for f in select p.oid::regprocedure as s from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'groupe\_%' loop execute format('drop function %s', f.s); end loop;
end $$;
-- drop table if exists public.commu_groupe_message, public.commu_groupe_membre, public.commu_groupe;
commit;
notify pgrst, 'reload schema';
