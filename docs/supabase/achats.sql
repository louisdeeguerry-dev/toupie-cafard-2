-- Paiements Stripe (26/12/2026, MODE TEST) : NON INSTALLÉ. À coller dans le SQL Editor de Supabase APRÈS schema.sql,
-- seulement quand Louis l'aura décidé (voir docs/ACHATS-INTEGRES.md, « Ce que Louis devra faire »). Rejouable sans danger.
-- Principe : seul le serveur (fonctions supabase/functions/*, avec la clé secrète = rôle service_role) écrit ;
-- chaque joueur ne LIT que ses propres lignes (RLS) et ne lance que deux fonctions : ma_fin_de_pass() et recuperer_mes_boites().
-- Les prix et les quantités viennent de supabase/functions/_partage/achats.js (PRODUITS), jamais du jeu.

-- ---------------------------------------------------------------- Tables
-- Un paiement = une page de paiement Stripe (Checkout Session). États : en_attente → livre → rembourse | conteste ;
-- en_attente → abandonne (page expirée ou paiement refusé) ; en_attente → montant_faux (montant reçu ≠ prix noté : rien livré).
create table if not exists public.paiements (
  session text primary key,                       -- identifiant de la Checkout Session (cs_test_…)
  joueur uuid not null references auth.users (id) on delete cascade,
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

-- Boîtes payées pas encore passées dans la sauvegarde du joueur, et boîtes remboursées à retirer de sa sauvegarde.
create table if not exists public.boites_serveur (
  joueur uuid primary key references auth.users (id) on delete cascade,
  a_recuperer integer not null default 0 check (a_recuperer >= 0),
  a_reprendre integer not null default 0 check (a_reprendre >= 0)
);

-- Journal des événements Stripe reçus (un même événement peut arriver plusieurs fois : il n'est noté qu'une fois).
create table if not exists public.evenements_stripe (
  id text primary key,                             -- evt_…
  type text not null,
  resultat text,
  recu_le timestamptz not null default now()
);

alter table public.paiements enable row level security;
alter table public.pass_combat enable row level security;
alter table public.boites_serveur enable row level security;
alter table public.evenements_stripe enable row level security;
revoke all on table public.paiements, public.pass_combat, public.boites_serveur, public.evenements_stripe from public, anon, authenticated;
grant select on table public.paiements, public.pass_combat, public.boites_serveur to authenticated; -- lecture, et ses lignes seulement :
drop policy if exists "paiements : lire les siens" on public.paiements;
create policy "paiements : lire les siens" on public.paiements for select to authenticated using ((select auth.uid()) = joueur);
drop policy if exists "pass : lire le sien" on public.pass_combat;
create policy "pass : lire le sien" on public.pass_combat for select to authenticated using ((select auth.uid()) = joueur);
drop policy if exists "boites : lire les siennes" on public.boites_serveur;
create policy "boites : lire les siennes" on public.boites_serveur for select to authenticated using ((select auth.uid()) = joueur);
-- evenements_stripe : aucune règle = aucun joueur n'y lit ni n'y écrit.

-- ---------------------------------------------------------------- Fonctions du serveur (service_role seulement)
-- Noter un paiement avant d'envoyer le joueur sur Stripe.
create or replace function public.achat_noter(p_session text, p_joueur uuid, p_produit text, p_centimes integer,
  p_jours integer, p_boites integer) returns text
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.paiements (session, joueur, produit, centimes, jours, boites)
  values (p_session, p_joueur, p_produit, p_centimes, p_jours, p_boites)
  on conflict (session) do nothing;
  return 'note';
end; $$;

-- Livrer un paiement reçu : une seule fois (verrou de ligne + état en_attente), et seulement si le montant est le bon.
create or replace function public.achat_livrer(p_session text, p_intent text, p_centimes integer, p_devise text) returns text
language plpgsql security definer set search_path = '' as $$
declare v public.paiements;
begin
  select * into v from public.paiements where session = p_session for update;
  if not found then return 'inconnu'; end if;
  if v.etat <> 'en_attente' then return 'deja'; end if;
  if p_centimes is distinct from v.centimes or lower(coalesce(p_devise, '')) <> 'eur' then
    update public.paiements set etat = 'montant_faux', intent = p_intent where session = p_session;
    return 'montant';
  end if;
  update public.paiements set etat = 'livre', intent = p_intent, livre_le = now() where session = p_session;
  if v.jours > 0 then -- le pass s'ajoute à celui en cours (ou part de maintenant s'il est fini)
    insert into public.pass_combat (joueur, fin) values (v.joueur, now() + make_interval(days => v.jours))
    on conflict (joueur) do update set fin = greatest(public.pass_combat.fin, now()) + make_interval(days => v.jours);
  end if;
  if v.boites > 0 then
    insert into public.boites_serveur (joueur, a_recuperer) values (v.joueur, v.boites)
    on conflict (joueur) do update set a_recuperer = public.boites_serveur.a_recuperer + v.boites;
  end if;
  -- Historique lisible par le joueur (table achats de schema.sql).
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

-- Remboursement total ou contestation : le pass perd les jours de CE paiement (sans finir avant maintenant) ;
-- les boîtes pas encore récupérées sont annulées, les autres sont à retirer de la sauvegarde à la prochaine connexion.
create or replace function public.achat_rembourser(p_intent text, p_raison text) returns text
language plpgsql security definer set search_path = '' as $$
declare v public.paiements; v_dispo integer;
begin
  if p_raison not in ('rembourse', 'conteste') then raise exception 'raison'; end if;
  select * into v from public.paiements where intent = p_intent for update;
  if not found then return 'inconnu'; end if;
  if v.etat in ('rembourse', 'conteste') then return 'deja'; end if;
  if v.etat <> 'livre' then return 'pas_livre'; end if;
  update public.paiements set etat = p_raison, repris_le = now() where session = v.session;
  if v.jours > 0 then
    update public.pass_combat set fin = greatest(now(), fin - make_interval(days => v.jours)) where joueur = v.joueur;
  end if;
  if v.boites > 0 then
    select a_recuperer into v_dispo from public.boites_serveur where joueur = v.joueur for update;
    update public.boites_serveur set a_recuperer = a_recuperer - least(coalesce(v_dispo, 0), v.boites),
      a_reprendre = a_reprendre + (v.boites - least(coalesce(v_dispo, 0), v.boites)) where joueur = v.joueur;
  end if;
  return 'repris';
end; $$;

create or replace function public.achat_evenement(p_id text, p_type text, p_resultat text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.evenements_stripe (id, type, resultat) values (p_id, p_type, p_resultat) on conflict (id) do nothing;
  return found;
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

-- Boîtes à ajouter et à retirer de la sauvegarde ; remises à zéro dans la même opération (un seul passage).
create or replace function public.recuperer_mes_boites() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_ajout integer := 0; v_retrait integer := 0;
begin
  if auth.uid() is null then raise exception 'non_connecte'; end if;
  select a_recuperer, a_reprendre into v_ajout, v_retrait from public.boites_serveur where joueur = auth.uid() for update;
  if found then update public.boites_serveur set a_recuperer = 0, a_reprendre = 0 where joueur = auth.uid(); end if;
  return jsonb_build_object('ajout', coalesce(v_ajout, 0), 'retrait', coalesce(v_retrait, 0));
end; $$;

revoke all on function public.ma_fin_de_pass() from public, anon;
revoke all on function public.recuperer_mes_boites() from public, anon;
grant execute on function public.ma_fin_de_pass() to authenticated;
grant execute on function public.recuperer_mes_boites() to authenticated;
