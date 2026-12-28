-- Toupie Cafard 2 : amis par pseudo, invitation dans un salon, pseudos réservés (28/12/2026).
-- À coller dans Supabase : SQL Editor → New query → Run, APRÈS schema.sql et recherche.sql. Rejouable. Retrait : amis-retrait.sql.
-- Contrôles : amis-tests.sql (lancés en local par outils/amis-pglite.mjs).
-- ORDRE : publier d'abord le jeu, puis ce fichier. L'ancien jeu appelle la file normale sans dire qui il est : avec ce fichier,
-- un joueur à compte y serait appelé « Joueur » tant qu'il n'a pas rechargé le jeu.
-- Données gardées : qui a demandé qui en ami (et si c'est accepté), qui a bloqué qui, les invitations en cours (10 min), et le
-- nombre de demandes et d'invitations du jour. Compte supprimé = tout effacé (on delete cascade).
-- Aucune table n'est lisible par le jeu (RLS sans règle, aucun droit) : tout passe par les fonctions ci-dessous, réservées aux
-- joueurs connectés. Elles ne rendent que des pseudos : jamais un identifiant de compte ni un e-mail.

-- ================================================================ 1. Pseudos réservés aux joueurs sans compte
-- « Joueur » suivi de chiffres = nom donné par le jeu à un joueur sans compte. Refusé pour les NOUVEAUX comptes seulement
-- (déclencheur avant insertion) : les comptes déjà créés ne changent pas.
create or replace function public.pseudo_reserve(p_pseudo text) returns boolean
language sql immutable set search_path = '' as $$ select coalesce(p_pseudo ~* '^joueur[0-9]*$', false) $$;
create or replace function public.profil_pseudo_reserve() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.pseudo_reserve(new.pseudo) then raise exception 'pseudo_reserve'; end if;
  return new;
end; $$;
revoke all on function public.pseudo_reserve(text) from public, anon, authenticated;
revoke all on function public.profil_pseudo_reserve() from public, anon, authenticated;
drop trigger if exists profil_pseudo_reserve on public.profil;
create trigger profil_pseudo_reserve before insert on public.profil for each row execute function public.profil_pseudo_reserve();

-- Même fonction que schema.sql, plus le pseudo réservé
create or replace function public.pseudo_libre(p_pseudo text) returns boolean
language sql security definer set search_path = '' stable as $$
  select char_length(p_pseudo) between 3 and 20 and p_pseudo ~ '^[A-Za-z0-9_À-ÖØ-öø-ÿ-]+$'
     and not public.pseudo_reserve(p_pseudo)
     and not exists (select 1 from public.profil where lower(pseudo) = lower(p_pseudo));
$$;
revoke all on function public.pseudo_libre(text) from public;
grant execute on function public.pseudo_libre(text) to anon, authenticated;

-- ================================================================ 2. File normale : on ne prend plus le pseudo d'un compte
-- Même fonction que recherche.sql, plus : le pseudo d'un compte n'est gardé que si l'appelant EST ce compte ; sinon « Joueur ».
-- Pareil pour un nom écrit avec des caractères interdits dans un pseudo (lettres d'un autre alphabet, espaces invisibles).
create or replace function public.normale_rejoindre(p_jeton text, p_pseudo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_pseudo text := left(coalesce(nullif(btrim(regexp_replace(coalesce(p_pseudo, ''), '[[:cntrl:]<>]', '', 'g')), ''), 'Joueur'), 20);
begin
  if p_jeton is null or p_jeton !~ '^[a-z0-9]{24,64}$' then raise exception 'jeton_invalide'; end if;
  if v_pseudo ~ '[^A-Za-z0-9_À-ÖØ-öø-ÿ -]'
     or exists (select 1 from public.profil where lower(pseudo) = lower(replace(v_pseudo, ' ', '')) and id is distinct from auth.uid()) then
    v_pseudo := 'Joueur';
  end if;
  perform pg_advisory_xact_lock(7024122602);
  perform public.normale_nettoyer();
  if not exists (select 1 from public.normale_file where jeton = p_jeton)
     and (select count(*) from public.normale_file) >= public.normale_max_file() then raise exception 'file_pleine'; end if;
  insert into public.normale_file (jeton, pseudo) values (p_jeton, v_pseudo)
    on conflict (jeton) do update set vu_le = now(), pseudo = excluded.pseudo;
  perform public.normale_apparier();
  return public.normale_etat_de(p_jeton);
end; $$;
revoke all on function public.normale_rejoindre(text, text) from public;
grant execute on function public.normale_rejoindre(text, text) to anon, authenticated;

-- ================================================================ 3. Amis : tables
-- Une seule ligne par paire de joueurs. masque : la demande vient d'un joueur bloqué ; il la voit « envoyée », l'autre ne la voit pas.
create table if not exists public.ami_lien (
  de uuid not null references auth.users (id) on delete cascade,
  vers uuid not null references auth.users (id) on delete cascade,
  accepte boolean not null default false,
  masque boolean not null default false,
  cree_le timestamptz not null default now(),
  primary key (de, vers),
  check (de <> vers), check (not (accepte and masque))
);
create unique index if not exists ami_lien_paire on public.ami_lien (least(de, vers), greatest(de, vers));
create index if not exists ami_lien_vers on public.ami_lien (vers);
create table if not exists public.ami_blocage (
  joueur uuid not null references auth.users (id) on delete cascade,
  bloque uuid not null references auth.users (id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (joueur, bloque), check (joueur <> bloque)
);
create index if not exists ami_blocage_bloque on public.ami_blocage (bloque);
create table if not exists public.ami_invitation (
  de uuid not null references auth.users (id) on delete cascade,
  vers uuid not null references auth.users (id) on delete cascade,
  code text not null check (code ~ '^[A-Z0-9]{5}$'),
  cree_le timestamptz not null default now(),
  primary key (de, vers)
);
create index if not exists ami_invitation_vers on public.ami_invitation (vers);
create table if not exists public.ami_quota (
  joueur uuid primary key references auth.users (id) on delete cascade,
  jour date not null,
  demandes integer not null default 0,
  invitations integer not null default 0
);
alter table public.ami_lien enable row level security; -- aucune règle : personne ne lit ni n'écrit directement
alter table public.ami_blocage enable row level security;
alter table public.ami_invitation enable row level security;
alter table public.ami_quota enable row level security;
revoke all on public.ami_lien, public.ami_blocage, public.ami_invitation, public.ami_quota from public, anon, authenticated;

-- ================================================================ 4. Limites et outils internes
create or replace function public.ami_max(p_quoi text) returns integer language sql immutable set search_path = '' as $$
  select case p_quoi when 'amis' then 100         -- amis par joueur
                     when 'envoyees' then 20      -- demandes envoyées sans réponse
                     when 'recues' then 50        -- demandes reçues sans réponse
                     when 'bloques' then 200
                     when 'demandes_jour' then 30 -- essais de demande par jour (pseudos inconnus compris)
                     when 'invitations_jour' then 100 end $$;
create or replace function public.ami_moi() returns uuid language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'non_connecte'; end if;
  return auth.uid();
end; $$;
create or replace function public.ami_id(p_pseudo text) returns uuid language sql stable set search_path = '' as $$
  select id from public.profil where lower(pseudo) = lower(btrim(coalesce(p_pseudo, ''))) $$;
-- Un verrou par joueur, toujours dans le même ordre : deux demandes croisées au même instant passent l'une après l'autre
create or replace function public.ami_verrou(p_a uuid, p_b uuid default null) returns void language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('ami'), hashtext(least(p_a, p_b)::text));
  if p_b is not null and p_a <> p_b then perform pg_advisory_xact_lock(hashtext('ami'), hashtext(greatest(p_a, p_b)::text)); end if;
end; $$;
-- Compte un essai du jour (heure de Paris) ; false si la limite est atteinte
create or replace function public.ami_compter(p_moi uuid, p_quoi text) returns boolean language plpgsql set search_path = '' as $$
declare v_jour date := (now() at time zone 'Europe/Paris')::date; v public.ami_quota;
begin
  insert into public.ami_quota as q (joueur, jour) values (p_moi, v_jour)
    on conflict (joueur) do update set demandes = case when q.jour = v_jour then q.demandes else 0 end,
                                       invitations = case when q.jour = v_jour then q.invitations else 0 end, jour = v_jour
    returning * into v;
  if p_quoi = 'demandes' then
    if v.demandes >= public.ami_max('demandes_jour') then return false; end if;
    update public.ami_quota set demandes = demandes + 1 where joueur = p_moi;
  else
    if v.invitations >= public.ami_max('invitations_jour') then return false; end if;
    update public.ami_quota set invitations = invitations + 1 where joueur = p_moi;
  end if;
  return true;
end; $$;
create or replace function public.ami_nombre(p_qui uuid) returns integer language sql stable set search_path = '' as $$
  select count(*)::integer from public.ami_lien where accepte and (de = p_qui or vers = p_qui) $$;
-- Invitations encore valables reçues par un joueur : pseudo de l'ami, code du salon, secondes restantes
create or replace function public.ami_invitations_de(p_qui uuid) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('pseudo', p.pseudo, 'code', i.code,
           'reste', ceil(extract(epoch from i.cree_le + interval '10 minutes' - now()))::integer) order by i.cree_le desc), '[]'::jsonb)
    from public.ami_invitation i join public.profil p on p.id = i.de
   where i.vers = p_qui and i.cree_le > now() - interval '10 minutes' $$;
revoke all on function public.ami_max(text) from public, anon, authenticated;
revoke all on function public.ami_moi() from public, anon, authenticated;
revoke all on function public.ami_id(text) from public, anon, authenticated;
revoke all on function public.ami_verrou(uuid, uuid) from public, anon, authenticated;
revoke all on function public.ami_compter(uuid, text) from public, anon, authenticated;
revoke all on function public.ami_nombre(uuid) from public, anon, authenticated;
revoke all on function public.ami_invitations_de(uuid) from public, anon, authenticated;

-- ================================================================ 5. Fonctions du jeu (joueur connecté)
-- L'écran amis : amis, demandes reçues, demandes envoyées, joueurs bloqués (pseudos), invitations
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

-- L'accueil, toutes les 20 s au plus : nombre de demandes reçues et invitations (rien d'autre)
create or replace function public.ami_nouvelles() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  return jsonb_build_object('demandes', (select count(*) from public.ami_lien where vers = v_moi and not accepte and not masque),
                            'invitations', public.ami_invitations_de(v_moi));
end; $$;

-- Demande d'ami. Réponses : 'envoyee', 'ami' (il m'avait déjà demandé : amis tout de suite), 'deja_ami', 'deja_envoyee', 'inconnu',
-- 'soi', 'bloque_par_toi', 'limite_jour', 'trop_envoyees', 'trop_amis', 'boite_pleine', 'ami_complet'.
-- Bloqué par l'autre : exactement la réponse d'une demande normale (la ligne est masquée).
create or replace function public.ami_demander(p_pseudo text) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := public.ami_id(p_pseudo); v_l public.ami_lien;
begin
  if v_lui = v_moi then return 'soi'; end if;
  perform public.ami_verrou(v_moi, v_lui);
  if v_lui is null then
    return case when public.ami_compter(v_moi, 'demandes') then 'inconnu' else 'limite_jour' end;
  end if;
  if exists (select 1 from public.ami_blocage where joueur = v_moi and bloque = v_lui) then return 'bloque_par_toi'; end if;
  select * into v_l from public.ami_lien where (de = v_moi and vers = v_lui) or (de = v_lui and vers = v_moi);
  if v_l.accepte then return 'deja_ami'; end if;
  if v_l.de = v_moi then return 'deja_envoyee'; end if;
  if public.ami_nombre(v_moi) >= public.ami_max('amis') then return 'trop_amis'; end if;
  if v_l.de = v_lui then -- demandes croisées
    if public.ami_nombre(v_lui) >= public.ami_max('amis') then return 'ami_complet'; end if;
    update public.ami_lien set accepte = true where de = v_lui and vers = v_moi;
    return 'ami';
  end if;
  if (select count(*) from public.ami_lien where de = v_moi and not accepte) >= public.ami_max('envoyees') then return 'trop_envoyees'; end if;
  if not public.ami_compter(v_moi, 'demandes') then return 'limite_jour'; end if;
  if (select count(*) from public.ami_lien where vers = v_lui and not accepte and not masque) >= public.ami_max('recues') then return 'boite_pleine'; end if;
  insert into public.ami_lien (de, vers, masque)
    values (v_moi, v_lui, exists (select 1 from public.ami_blocage where joueur = v_lui and bloque = v_moi));
  return 'envoyee';
end; $$;

-- Répondre à une demande reçue : 'ami', 'refusee', 'aucune' (plus de demande), 'trop_amis', 'ami_complet'
create or replace function public.ami_repondre(p_pseudo text, p_accepter boolean) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := public.ami_id(p_pseudo);
begin
  if v_lui is null or v_lui = v_moi then return 'aucune'; end if;
  perform public.ami_verrou(v_moi, v_lui);
  if not exists (select 1 from public.ami_lien where de = v_lui and vers = v_moi and not accepte and not masque) then return 'aucune'; end if;
  if p_accepter is not true then
    delete from public.ami_lien where de = v_lui and vers = v_moi and not accepte;
    return 'refusee';
  end if;
  if public.ami_nombre(v_moi) >= public.ami_max('amis') then return 'trop_amis'; end if;
  if public.ami_nombre(v_lui) >= public.ami_max('amis') then return 'ami_complet'; end if;
  update public.ami_lien set accepte = true where de = v_lui and vers = v_moi;
  return 'ami';
end; $$;

-- Retirer un ami, ou annuler une demande que j'ai envoyée (rejouable : toujours 'ok')
create or replace function public.ami_retirer(p_pseudo text) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := public.ami_id(p_pseudo);
begin
  if v_lui is null then return 'ok'; end if;
  perform public.ami_verrou(v_moi, v_lui);
  delete from public.ami_lien where (de = v_moi and vers = v_lui) or (de = v_lui and vers = v_moi and accepte);
  delete from public.ami_invitation where (de = v_moi and vers = v_lui) or (de = v_lui and vers = v_moi);
  return 'ok';
end; $$;

-- Bloquer (ami, demandeur ou pseudo quelconque) / débloquer : 'ok', 'inconnu', 'soi', 'trop_bloques'
create or replace function public.ami_bloquer(p_pseudo text, p_bloquer boolean default true) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := public.ami_id(p_pseudo);
begin
  if v_lui is null then return 'inconnu'; end if;
  if v_lui = v_moi then return 'soi'; end if;
  perform public.ami_verrou(v_moi, v_lui);
  if p_bloquer is not true then
    delete from public.ami_blocage where joueur = v_moi and bloque = v_lui;
    delete from public.ami_lien where de = v_lui and vers = v_moi and masque; -- il pourra redemander, et je verrai sa demande
    return 'ok';
  end if;
  if not exists (select 1 from public.ami_blocage where joueur = v_moi and bloque = v_lui)
     and (select count(*) from public.ami_blocage where joueur = v_moi) >= public.ami_max('bloques') then return 'trop_bloques'; end if;
  insert into public.ami_blocage (joueur, bloque) values (v_moi, v_lui) on conflict do nothing;
  delete from public.ami_lien where (de = v_moi and vers = v_lui) or (de = v_lui and vers = v_moi and accepte);
  update public.ami_lien set masque = true where de = v_lui and vers = v_moi; -- sa demande lui paraît toujours envoyée
  delete from public.ami_invitation where (de = v_moi and vers = v_lui) or (de = v_lui and vers = v_moi);
  return 'ok';
end; $$;

-- Inviter un ami dans mon salon (code de 5 lettres et chiffres) : 'ok', 'pas_ami', 'code_invalide', 'limite_jour'. Valable 10 min.
create or replace function public.ami_inviter(p_pseudo text, p_code text) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := public.ami_id(p_pseudo); v_code text := upper(btrim(coalesce(p_code, '')));
begin
  if v_code !~ '^[A-Z0-9]{5}$' then return 'code_invalide'; end if;
  if v_lui is null or v_lui = v_moi then return 'pas_ami'; end if;
  perform public.ami_verrou(v_moi, v_lui);
  if not exists (select 1 from public.ami_lien where accepte and ((de = v_moi and vers = v_lui) or (de = v_lui and vers = v_moi))) then return 'pas_ami'; end if;
  if not public.ami_compter(v_moi, 'invitations') then return 'limite_jour'; end if;
  delete from public.ami_invitation where (de = v_moi or vers = v_moi) and cree_le <= now() - interval '10 minutes';
  insert into public.ami_invitation (de, vers, code) values (v_moi, v_lui, v_code)
    on conflict (de, vers) do update set code = excluded.code, cree_le = now();
  return 'ok';
end; $$;

-- Invitation reçue : prise ou ignorée → effacée. Sans pseudo : j'efface celles que J'AI envoyées (salon fermé ou partie lancée).
create or replace function public.ami_invitation_finie(p_pseudo text default null) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  if p_pseudo is null then delete from public.ami_invitation where de = v_moi;
  else delete from public.ami_invitation where vers = v_moi and de = public.ami_id(p_pseudo); end if;
  return 'ok';
end; $$;

revoke all on function public.ami_etat() from public, anon, authenticated;
revoke all on function public.ami_nouvelles() from public, anon, authenticated;
revoke all on function public.ami_demander(text) from public, anon, authenticated;
revoke all on function public.ami_repondre(text, boolean) from public, anon, authenticated;
revoke all on function public.ami_retirer(text) from public, anon, authenticated;
revoke all on function public.ami_bloquer(text, boolean) from public, anon, authenticated;
revoke all on function public.ami_inviter(text, text) from public, anon, authenticated;
revoke all on function public.ami_invitation_finie(text) from public, anon, authenticated;
grant execute on function public.ami_etat() to authenticated;
grant execute on function public.ami_nouvelles() to authenticated;
grant execute on function public.ami_demander(text) to authenticated;
grant execute on function public.ami_repondre(text, boolean) to authenticated;
grant execute on function public.ami_retirer(text) to authenticated;
grant execute on function public.ami_bloquer(text, boolean) to authenticated;
grant execute on function public.ami_inviter(text, text) to authenticated;
grant execute on function public.ami_invitation_finie(text) to authenticated;
