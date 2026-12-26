-- Paiements Stripe (26/12/2026, MODE TEST) : INSTALLÉ le 26/12/2026 sur Supabase, en mode test (collé dans le SQL Editor APRÈS
-- schema.sql). Rejouable sans danger. À compléter par docs/supabase/achats-accord.sql (accord « achat définitif », PAS encore
-- installé : attend l'accord de Louis) ; si on rejoue ce fichier, rejouer achats-accord.sql juste après.
-- Principe : seul le serveur (fonctions supabase/functions/*, avec la clé secrète = rôle service_role) écrit ;
-- chaque joueur ne LIT que ses propres lignes (RLS) et ne lance que deux fonctions : ma_fin_de_pass() et mes_achats().
-- Les prix et les quantités viennent de supabase/functions/_partage/achats.js (PRODUITS), jamais du jeu.

-- ---------------------------------------------------------------- Tables
-- Un paiement = une page de paiement Stripe (Checkout Session). États : en_attente → livre → rembourse | conteste ;
-- en_attente → abandonne (page expirée ou paiement refusé) → livre si l'argent arrive quand même ;
-- en_attente → montant_faux (montant reçu ≠ prix noté : rien livré, à traiter à la main).
-- C'est la PREUVE des paiements : elle reste si le compte est supprimé (joueur passe à null), contrairement à public.achats
-- (schema.sql), qui part avec le compte (on delete cascade).
create table if not exists public.paiements (
  session text primary key,                       -- identifiant de la Checkout Session (cs_test_…)
  joueur uuid references auth.users (id) on delete set null,
  produit text not null check (produit in ('pass', 'petite', 'grosse')),
  centimes integer not null check (centimes > 0),
  jours integer not null default 0 check (jours >= 0),     -- jours de pass livrés par ce paiement
  boites integer not null default 0 check (boites >= 0),   -- boîtes livrées par ce paiement
  etat text not null default 'en_attente'
    check (etat in ('en_attente', 'livre', 'abandonne', 'montant_faux', 'rembourse', 'conteste')),
  intent text unique,                              -- PaymentIntent (pi_…), pour retrouver le paiement au remboursement
  cree_le timestamptz not null default now(),
  livre_le timestamptz,
  repris_le timestamptz
);
create index if not exists paiements_joueur on public.paiements (joueur);

-- Fin du pass de combat : une ligne par joueur.
create table if not exists public.pass_combat (
  joueur uuid primary key references auth.users (id) on delete cascade,
  fin timestamptz not null
);

-- Remboursement ou contestation reçu AVANT la livraison (Stripe ne garantit pas l'ordre des événements) : noté ici,
-- et achat_livrer ne livre pas un paiement dont l'intent y figure.
create table if not exists public.reprises_anticipees (
  intent text primary key,
  raison text not null check (raison in ('rembourse', 'conteste')),
  recu_le timestamptz not null default now()
);

-- Journal des événements Stripe reçus (un même événement peut arriver plusieurs fois : une ligne, dernier résultat gardé).
create table if not exists public.evenements_stripe (
  id text primary key,                             -- evt_…
  type text not null,
  resultat text,
  recu_le timestamptz not null default now()
);

alter table public.paiements enable row level security;
alter table public.pass_combat enable row level security;
alter table public.reprises_anticipees enable row level security;
alter table public.evenements_stripe enable row level security;
revoke all on table public.paiements, public.pass_combat, public.reprises_anticipees, public.evenements_stripe
  from public, anon, authenticated;
grant select on table public.paiements, public.pass_combat to authenticated; -- lecture, et ses lignes seulement :
drop policy if exists "paiements : lire les siens" on public.paiements;
create policy "paiements : lire les siens" on public.paiements for select to authenticated using ((select auth.uid()) = joueur);
drop policy if exists "pass : lire le sien" on public.pass_combat;
create policy "pass : lire le sien" on public.pass_combat for select to authenticated using ((select auth.uid()) = joueur);
-- reprises_anticipees, evenements_stripe : aucune règle = aucun joueur n'y lit ni n'y écrit.

-- ---------------------------------------------------------------- Fonctions du serveur (service_role seulement)
-- Noter un paiement avant d'envoyer le joueur sur Stripe (ou le reconstruire au webhook depuis ses metadata).
-- Un joueur qui n'existe plus est noté null : le paiement reste prouvé.
create or replace function public.achat_noter(p_session text, p_joueur uuid, p_produit text, p_centimes integer,
  p_jours integer, p_boites integer) returns text
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.paiements (session, joueur, produit, centimes, jours, boites)
  values (p_session, (select id from auth.users where id = p_joueur), p_produit, p_centimes, p_jours, p_boites)
  on conflict (session) do nothing;
  return 'note';
end; $$;

-- Livrer un paiement reçu : une seule fois (verrou de ligne + état), et seulement si le montant est le bon.
-- Résultats : livre | deja | montant | inconnu | repris_avant (remboursé avant d'être livré) | sans_joueur (compte supprimé).
create or replace function public.achat_livrer(p_session text, p_intent text, p_centimes integer, p_devise text) returns text
language plpgsql security definer set search_path = '' as $$
declare v public.paiements; v_reprise text;
begin
  select * into v from public.paiements where session = p_session for update;
  if not found then return 'inconnu'; end if;
  if v.etat not in ('en_attente', 'abandonne') then return 'deja'; end if; -- argent reçu après abandon : on livre quand même
  if p_centimes is distinct from v.centimes or lower(coalesce(p_devise, '')) <> 'eur' then
    update public.paiements set etat = 'montant_faux', intent = p_intent where session = p_session;
    return 'montant';
  end if;
  select raison into v_reprise from public.reprises_anticipees where intent = p_intent;
  if v_reprise is not null then
    update public.paiements set etat = v_reprise, intent = p_intent, repris_le = now() where session = p_session;
    return 'repris_avant';
  end if;
  update public.paiements set etat = 'livre', intent = p_intent, livre_le = now() where session = p_session;
  if v.joueur is null then return 'sans_joueur'; end if;
  if v.jours > 0 then -- le pass s'ajoute à celui en cours (ou part de maintenant s'il est fini)
    insert into public.pass_combat (joueur, fin) values (v.joueur, now() + make_interval(days => v.jours))
    on conflict (joueur) do update set fin = greatest(public.pass_combat.fin, now()) + make_interval(days => v.jours);
  end if;
  -- Historique lisible par le joueur (table achats de schema.sql, effacée avec le compte).
  insert into public.achats (joueur, produit, montant_centimes, devise, fournisseur, reference_fournisseur)
  values (v.joueur, v.produit, v.centimes, 'EUR', 'stripe', p_session) on conflict (reference_fournisseur) do nothing;
  return 'livre';
end; $$;

-- Page de paiement expirée ou paiement lent refusé : rien n'est livré.
create or replace function public.achat_abandonner(p_session text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  update public.paiements set etat = 'abandonne' where session = p_session and etat = 'en_attente';
  if found then return 'abandonne'; end if;
  if exists (select 1 from public.paiements where session = p_session) then return 'deja'; end if;
  return 'inconnu';
end; $$;

-- Remboursement total ou contestation : le pass perd les jours de CE paiement (sans finir avant maintenant) ; les boîtes
-- sortent du total livré (mes_achats), le jeu les retire de la sauvegarde. Paiement pas encore livré : noté pour plus tard.
create or replace function public.achat_rembourser(p_intent text, p_raison text) returns text
language plpgsql security definer set search_path = '' as $$
declare v public.paiements;
begin
  if p_raison not in ('rembourse', 'conteste') then raise exception 'raison'; end if;
  if p_intent is null then return 'inconnu'; end if;
  select * into v from public.paiements where intent = p_intent for update;
  if not found then
    insert into public.reprises_anticipees (intent, raison) values (p_intent, p_raison) on conflict (intent) do nothing;
    return 'note_avant';
  end if;
  if v.etat in ('rembourse', 'conteste') then return 'deja'; end if;
  if v.etat <> 'livre' then return 'pas_livre'; end if;
  update public.paiements set etat = p_raison, repris_le = now() where session = v.session;
  if v.jours > 0 and v.joueur is not null then
    update public.pass_combat set fin = greatest(now(), fin - make_interval(days => v.jours)) where joueur = v.joueur;
  end if;
  return 'repris';
end; $$;

-- Trace d'un événement : une ligne par événement, le dernier résultat gardé. Vrai si c'est la première fois.
create or replace function public.achat_evenement(p_id text, p_type text, p_resultat text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_nouveau boolean;
begin
  insert into public.evenements_stripe (id, type, resultat) values (p_id, p_type, p_resultat)
  on conflict (id) do update set resultat = excluded.resultat, recu_le = now()
  returning (xmax = 0) into v_nouveau;
  return v_nouveau;
end; $$;

revoke all on function public.achat_noter(text, uuid, text, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.achat_livrer(text, text, integer, text) from public, anon, authenticated;
revoke all on function public.achat_abandonner(text) from public, anon, authenticated;
revoke all on function public.achat_rembourser(text, text) from public, anon, authenticated;
revoke all on function public.achat_evenement(text, text, text) from public, anon, authenticated;
grant execute on function public.achat_noter(text, uuid, text, integer, integer, integer) to service_role;
grant execute on function public.achat_livrer(text, text, integer, text) to service_role;
grant execute on function public.achat_abandonner(text) to service_role;
grant execute on function public.achat_rembourser(text, text) to service_role;
grant execute on function public.achat_evenement(text, text, text) to service_role;

-- ---------------------------------------------------------------- Fonctions du joueur (connecté)
-- Fin du pass (null = jamais acheté). Le jeu la met dans finServeur (src/pass.js).
create or replace function public.ma_fin_de_pass() returns timestamptz
language sql security definer set search_path = '' stable as $$
  select fin from public.pass_combat where joueur = auth.uid();
$$;

-- Fin du pass et TOTAL des boîtes livrées et non reprises, depuis toujours. Rien n'est remis à zéro : la sauvegarde garde le
-- total déjà pris en compte et applique la différence (réponse perdue, page fermée, deux lectures : rien de perdu ni de doublé).
create or replace function public.mes_achats() returns jsonb
language sql security definer set search_path = '' stable as $$
  select jsonb_build_object(
    'fin', (select fin from public.pass_combat where joueur = auth.uid()),
    'boites', (select coalesce(sum(boites), 0) from public.paiements where joueur = auth.uid() and etat = 'livre'));
$$;
-- Ancienne version (remise à zéro à la lecture : une réponse perdue faisait perdre des boîtes payées) : retirée.
drop function if exists public.recuperer_mes_boites();

revoke all on function public.ma_fin_de_pass() from public, anon;
revoke all on function public.mes_achats() from public, anon;
grant execute on function public.ma_fin_de_pass() to authenticated;
grant execute on function public.mes_achats() to authenticated;
