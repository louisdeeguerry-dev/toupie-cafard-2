-- Retrait de amis.sql (28/12/2026), rejouable. Le jeu cache alors les amis tout seul (fonctions absentes).
-- Remet pseudo_libre et normale_rejoindre comme dans schema.sql et recherche.sql, enlève les fonctions des amis et la réserve
-- « Joueur » + chiffres. Les tables sont GARDÉES (listes d'amis), illisibles depuis le jeu ; pour tout effacer, enlever les
-- « -- » de la dernière ligne.
drop trigger if exists profil_pseudo_reserve on public.profil;
create or replace function public.pseudo_libre(p_pseudo text) returns boolean
language sql security definer set search_path = '' stable as $$
  select char_length(p_pseudo) between 3 and 20 and p_pseudo ~ '^[A-Za-z0-9_À-ÖØ-öø-ÿ-]+$'
     and not exists (select 1 from public.profil where lower(pseudo) = lower(p_pseudo));
$$;
create or replace function public.normale_rejoindre(p_jeton text, p_pseudo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_pseudo text := left(coalesce(nullif(btrim(regexp_replace(coalesce(p_pseudo, ''), '[[:cntrl:]<>]', '', 'g')), ''), 'Joueur'), 20);
begin
  if p_jeton is null or p_jeton !~ '^[a-z0-9]{24,64}$' then raise exception 'jeton_invalide'; end if;
  perform pg_advisory_xact_lock(7024122602);
  perform public.normale_nettoyer();
  if not exists (select 1 from public.normale_file where jeton = p_jeton)
     and (select count(*) from public.normale_file) >= public.normale_max_file() then raise exception 'file_pleine'; end if;
  insert into public.normale_file (jeton, pseudo) values (p_jeton, v_pseudo)
    on conflict (jeton) do update set vu_le = now(), pseudo = excluded.pseudo;
  perform public.normale_apparier();
  return public.normale_etat_de(p_jeton);
end; $$;
drop function if exists public.profil_pseudo_reserve();
drop function if exists public.pseudo_reserve(text);
drop function if exists public.ami_etat();
drop function if exists public.ami_nouvelles();
drop function if exists public.ami_demander(text);
drop function if exists public.ami_repondre(text, boolean);
drop function if exists public.ami_retirer(text);
drop function if exists public.ami_bloquer(text, boolean);
drop function if exists public.ami_inviter(text, text);
drop function if exists public.ami_invitation_finie(text);
drop function if exists public.ami_invitations_de(uuid);
drop function if exists public.ami_nombre(uuid);
drop function if exists public.ami_compter(uuid, text);
drop function if exists public.ami_verrou(uuid, uuid);
drop function if exists public.ami_id(text);
drop function if exists public.ami_moi();
drop function if exists public.ami_max(text);
-- drop table if exists public.ami_invitation, public.ami_blocage, public.ami_lien, public.ami_quota;
