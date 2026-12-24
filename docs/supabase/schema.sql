-- Toupie Cafard 2 : comptes joueurs et sauvegarde en ligne (23/12/2026)
-- À coller dans Supabase : SQL Editor → New query → Run. Mode d'emploi : docs/supabase/LISEZ-MOI.md
-- NON VÉRIFIÉ sur un vrai projet Supabase (le projet n'existait pas encore) : à exécuter puis tester à la création du projet.
-- Données gardées : e-mail (géré par Supabase Auth), pseudo, progression. Rien d'autre.
-- Sécurité par ligne (RLS) partout : chaque joueur ne lit et n'écrit que SES lignes.
-- Le projet n'ouvre PAS automatiquement les nouvelles tables à l'API : ce fichier donne lui-même chaque droit (GRANT), au rôle
-- authenticated (joueur connecté) seulement. Le rôle anon (visiteur pas encore connecté) n'a qu'un droit, prouvé nécessaire :
-- appeler pseudo_libre() avant de créer son compte. Aucune table n'est accessible à anon.

grant usage on schema public to anon, authenticated;

-- ---------------------------------------------------------------- Profil (pseudo unique)
create table if not exists public.profil (
  id uuid primary key references auth.users (id) on delete cascade,
  pseudo text not null check (char_length(pseudo) between 3 and 20 and pseudo ~ '^[A-Za-z0-9_À-ÖØ-öø-ÿ-]+$'),
  cree_le timestamptz not null default now()
);
create unique index if not exists profil_pseudo_unique on public.profil (lower(pseudo)); -- « Louis » et « louis » : le même pseudo
alter table public.profil enable row level security;
revoke all on table public.profil from anon, authenticated;
grant select on table public.profil to authenticated; -- lecture de SON profil (règle ci-dessous) ; écriture : déclencheur seulement
drop policy if exists "profil : lire le sien" on public.profil;
create policy "profil : lire le sien" on public.profil for select to authenticated using ((select auth.uid()) = id);
-- Pas d'écriture directe : le profil est créé à l'inscription (déclencheur ci-dessous), avec le pseudo choisi.

-- Création du profil à l'inscription : pseudo pris dans les métadonnées de signUp ({ data: { pseudo } }).
-- Pseudo invalide ou déjà pris : l'inscription échoue (le jeu vérifie d'abord avec pseudo_libre).
create or replace function public.creer_profil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profil (id, pseudo) values (new.id, new.raw_user_meta_data ->> 'pseudo');
  return new;
end; $$;
revoke all on function public.creer_profil() from public, anon, authenticated; -- appelée par le déclencheur seulement
drop trigger if exists a_l_inscription on auth.users;
create trigger a_l_inscription after insert on auth.users for each row execute function public.creer_profil();

-- Le jeu demande si un pseudo est libre AVANT de créer le compte (réponse oui / non seulement).
create or replace function public.pseudo_libre(p_pseudo text) returns boolean
language sql security definer set search_path = '' stable as $$
  select char_length(p_pseudo) between 3 and 20 and p_pseudo ~ '^[A-Za-z0-9_À-ÖØ-öø-ÿ-]+$'
     and not exists (select 1 from public.profil where lower(pseudo) = lower(p_pseudo));
$$;
revoke all on function public.pseudo_libre(text) from public;
grant execute on function public.pseudo_libre(text) to anon, authenticated; -- anon : nécessaire, on vérifie le pseudo AVANT d'avoir un compte

-- ---------------------------------------------------------------- Sauvegarde (une par joueur, numéro de version)
create table if not exists public.sauvegarde (
  joueur uuid primary key references auth.users (id) on delete cascade,
  donnees jsonb not null check (octet_length(donnees::text) <= 262144), -- 256 Ko au plus (une sauvegarde fait quelques Ko)
  version integer not null default 1 check (version >= 1),
  maj_le timestamptz not null default now()
);
alter table public.sauvegarde enable row level security;
revoke all on table public.sauvegarde from anon, authenticated;
grant select, insert, update on table public.sauvegarde to authenticated; -- SA ligne seulement (règles ci-dessous) ; pas de delete (suppression du compte)
drop policy if exists "sauvegarde : lire la sienne" on public.sauvegarde;
create policy "sauvegarde : lire la sienne" on public.sauvegarde for select to authenticated using ((select auth.uid()) = joueur);
drop policy if exists "sauvegarde : créer la sienne" on public.sauvegarde;
create policy "sauvegarde : créer la sienne" on public.sauvegarde for insert to authenticated with check ((select auth.uid()) = joueur);
drop policy if exists "sauvegarde : changer la sienne" on public.sauvegarde;
create policy "sauvegarde : changer la sienne" on public.sauvegarde for update to authenticated
  using ((select auth.uid()) = joueur) with check ((select auth.uid()) = joueur);

-- Écriture avec contrôle de version : on n'écrase JAMAIS une sauvegarde plus récente (autre appareil).
-- p_version_attendue = la version en ligne sur laquelle s'appuie la copie de l'appareil (0 = pas encore de sauvegarde en ligne).
-- Réponse : { ok: true, version: nouvelle } ou { ok: false, version: celle en ligne } (le jeu demande alors au joueur laquelle garder).
create or replace function public.enregistrer_sauvegarde(p_donnees jsonb, p_version_attendue integer) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare v integer; moi uuid := auth.uid();
begin
  if moi is null then raise exception 'non_connecte'; end if;
  if octet_length(p_donnees::text) > 262144 then raise exception 'trop_gros'; end if;
  if p_version_attendue = 0 then
    insert into public.sauvegarde (joueur, donnees, version) values (moi, p_donnees, 1) on conflict (joueur) do nothing returning version into v;
  else
    update public.sauvegarde set donnees = p_donnees, version = version + 1, maj_le = now()
      where joueur = moi and version = p_version_attendue returning version into v;
  end if;
  if v is null then
    select version into v from public.sauvegarde where joueur = moi;
    return jsonb_build_object('ok', false, 'version', coalesce(v, 0));
  end if;
  return jsonb_build_object('ok', true, 'version', v);
end; $$;
revoke all on function public.enregistrer_sauvegarde(jsonb, integer) from public, anon;
grant execute on function public.enregistrer_sauvegarde(jsonb, integer) to authenticated;

-- ---------------------------------------------------------------- Archive des sauvegardes (24/12, créée par le chef de projet en base)
-- Sauvegarde mise de côté avant une remise à zéro (24/12 : celle de Louis, à sa demande). Aucun droit pour les joueurs (RLS
-- active, aucune règle, aucun GRANT) : seuls l'éditeur SQL et la clé secrète y accèdent.
-- À VÉRIFIER : colonnes reprises de la description du chef, pas relues dans la base (create if not exists ne change pas une
-- table déjà là).
create table if not exists public.sauvegarde_archive (
  id bigint generated always as identity primary key,
  joueur uuid references auth.users (id) on delete cascade,
  donnees jsonb not null,
  version integer,
  raison text,
  archive_le timestamptz not null default now()
);
alter table public.sauvegarde_archive enable row level security;
revoke all on table public.sauvegarde_archive from public, anon, authenticated;

-- ---------------------------------------------------------------- Achats (préparé, la boutique n'est pas codée)
-- Le joueur peut LIRE ses achats, jamais les écrire : seules les écritures avec la clé secrète (serveur de paiement,
-- webhook) passent, car aucune règle n'autorise insert / update / delete aux joueurs.
create table if not exists public.achats (
  id bigint generated always as identity primary key,
  joueur uuid not null references auth.users (id) on delete cascade,
  produit text not null,
  montant_centimes integer not null check (montant_centimes >= 0),
  devise text not null default 'EUR',
  fournisseur text not null,              -- ex. 'stripe'
  reference_fournisseur text not null unique, -- identifiant du paiement chez le fournisseur (évite les doublons)
  cree_le timestamptz not null default now()
);
alter table public.achats enable row level security;
drop policy if exists "achats : lire les siens" on public.achats;
create policy "achats : lire les siens" on public.achats for select to authenticated using ((select auth.uid()) = joueur);
revoke all on table public.achats from anon, authenticated;
grant select on table public.achats to authenticated; -- SELECT seulement, et ses lignes seulement

-- ---------------------------------------------------------------- Suppression du compte (Réglages du jeu)
-- Efface le compte (e-mail) ; profil, sauvegarde et achats partent avec (on delete cascade).
-- À revoir avant la vraie boutique : les factures légales sont gardées chez le fournisseur de paiement, pas ici.
create or replace function public.supprimer_mon_compte() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'non_connecte'; end if;
  delete from auth.users where id = auth.uid();
end; $$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;
