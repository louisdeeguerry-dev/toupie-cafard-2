-- Notifications sur téléphone (27/12/2026, demande de Louis : « regarder si on peut envoyer des notifications une fois que les gens
-- installent le jeu sur leur téléphone. Si c'est le cas, mets des notifications. »). PRÉPARÉ, PAS INSTALLÉ.
-- À coller dans Supabase → SQL Editor → New query → Run, APRÈS schema.sql. Mode d'emploi : docs/NOTIFICATIONS.md.
-- Testé en local par outils/notifications-pglite.mjs (PGlite), jamais sur la vraie base.
--
-- Principe : la fonction serveur « notifications » (supabase/functions/notifications) est la SEULE à lire ou écrire ces tables,
-- avec la clé secrète de la base (rôle service_role). Les joueurs (rôles anon et authenticated) n'y ont AUCUN droit : RLS allumée,
-- aucune règle d'accès, droits retirés, fonctions réservées à service_role.

-- ------------------------------------------------------------------ 1. Abonnements (le minimum)
-- adresse d'abonnement (endpoint + ses deux clés publiques, sans elles on ne peut pas chiffrer), langue, fuseau, dernier jour joué.
-- Le reste ne sert qu'aux règles d'envoi : dernier jour où on a écrit, nombre de notifications restées sans retour.
create table if not exists public.notif_abonnements (
  endpoint text primary key check (length(endpoint) between 20 and 1000 and endpoint like 'https://%'),
  p256dh text not null check (length(p256dh) between 80 and 100),
  auth text not null check (length(auth) between 16 and 32),
  langue text not null default 'fr' check (langue in ('fr', 'en')),
  fuseau text not null check (length(fuseau) <= 64),
  dernier_jour date not null,            -- dernier jour où le jeu a été ouvert, dans le fuseau du joueur
  dernier_envoi date,                    -- dernier jour (fuseau du joueur) où une notification est partie
  silences smallint not null default 0,  -- notifications envoyées depuis le dernier retour dans le jeu
  joueur uuid references auth.users (id) on delete cascade, -- seulement si le joueur était connecté : effacé avec son compte
  cree timestamptz not null default now()
);
create index if not exists notif_abonnements_joueur on public.notif_abonnements (joueur);
alter table public.notif_abonnements enable row level security;
revoke all on public.notif_abonnements from anon, authenticated, public;

-- ------------------------------------------------------------------ 2. Réglages serveur (clés d'envoi, secret de la planification)
-- vapid_publique / vapid_privee : créées par la fonction serveur elle-même à son premier appel (personne ne les copie).
-- envoi : secret tiré au hasard ICI, à l'installation ; la planification (partie 5) l'envoie, la fonction le vérifie.
create table if not exists public.notif_reglages (cle text primary key, valeur text not null);
alter table public.notif_reglages enable row level security;
revoke all on public.notif_reglages from anon, authenticated, public;
insert into public.notif_reglages (cle, valeur)
  values ('envoi', replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
         ('sel', replace(gen_random_uuid()::text, '-', '')) -- sel du hachage des adresses IP
  on conflict (cle) do nothing;

-- Anti-abonnements en masse : compteur par heure et par adresse IP (hachée par la fonction, jamais en clair), effacé après 2 h.
create table if not exists public.notif_limites (
  ip text not null, heure timestamptz not null, n int not null default 0, primary key (ip, heure));
alter table public.notif_limites enable row level security;
revoke all on public.notif_limites from anon, authenticated, public;

-- ------------------------------------------------------------------ 3. Fonctions (service_role seulement)
-- Clés d'envoi : première pose gagnante (deux premiers appels en même temps : une seule paire gardée, l'autre jetée).
create or replace function public.notif_cles(p_publique text default null, p_privee text default null)
returns table (publique text, privee text) language plpgsql security definer set search_path = public as $$
begin
  if p_publique is not null and p_privee is not null then
    insert into notif_reglages (cle, valeur) values ('vapid', jsonb_build_object('publique', p_publique, 'privee', p_privee)::text)
      on conflict (cle) do nothing;
  end if;
  return query select (valeur::jsonb)->>'publique', (valeur::jsonb)->>'privee' from notif_reglages where cle = 'vapid';
end $$;

create or replace function public.notif_sel()
returns table (valeur text) language sql security definer set search_path = public as $$
  select valeur from notif_reglages where cle = 'sel';
$$;

-- Abonner (ou mettre à jour le même appareil). Refus : fuseau inconnu, trop d'abonnements depuis la même IP dans l'heure,
-- trop d'abonnements en tout (garde-fou). Renvoie 'ok', 'limite', 'plein' ou 'fuseau'.
create or replace function public.notif_abonner(p_endpoint text, p_p256dh text, p_auth text, p_langue text, p_fuseau text,
  p_jour date, p_joueur uuid, p_ip text, p_max_ip int default 10, p_max_total int default 100000)
returns text language plpgsql security definer set search_path = public as $$
declare n int; local date;
begin
  if not exists (select 1 from pg_timezone_names where name = p_fuseau) then return 'fuseau'; end if;
  local := (now() at time zone p_fuseau)::date;
  if p_jour is null or p_jour > local + 1 or p_jour < local - 1 then p_jour := local; end if; -- horloge du téléphone fausse : jour du serveur
  delete from notif_limites where heure < now() - interval '2 hours';
  insert into notif_limites (ip, heure, n) values (coalesce(p_ip, 'inconnue'), date_trunc('hour', now()), 1)
    on conflict (ip, heure) do update set n = notif_limites.n + 1 returning notif_limites.n into n;
  if n > (case when p_ip is null then p_max_ip * 20 else p_max_ip end) then return 'limite'; end if;
  if not exists (select 1 from notif_abonnements where endpoint = p_endpoint)
     and (select count(*) from notif_abonnements) >= p_max_total then return 'plein'; end if;
  insert into notif_abonnements (endpoint, p256dh, auth, langue, fuseau, dernier_jour, joueur)
    values (p_endpoint, p_p256dh, p_auth, p_langue, p_fuseau, p_jour, p_joueur)
    on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, langue = excluded.langue,
      fuseau = excluded.fuseau, dernier_jour = greatest(notif_abonnements.dernier_jour, excluded.dernier_jour), silences = 0,
      joueur = coalesce(excluded.joueur, notif_abonnements.joueur);
  return 'ok';
end $$;

-- Le joueur a ouvert le jeu : dernier jour joué, compteur de silences remis à zéro (et langue, si elle a changé).
create or replace function public.notif_joue(p_endpoint text, p_jour date, p_langue text)
returns boolean language plpgsql security definer set search_path = public as $$
declare local date;
begin
  select (now() at time zone fuseau)::date into local from notif_abonnements where endpoint = p_endpoint;
  if local is null then return false; end if;
  if p_jour is null or p_jour > local + 1 or p_jour < local - 1 then p_jour := local; end if;
  update notif_abonnements set dernier_jour = greatest(dernier_jour, p_jour), silences = 0,
    langue = case when p_langue in ('fr', 'en') then p_langue else langue end where endpoint = p_endpoint;
  return true;
end $$;

-- Désactivation par le joueur, ou abonnement mort (le service de notifications répond 404 / 410) : effacé tout de suite.
create or replace function public.notif_effacer(p_endpoint text)
returns boolean language sql security definer set search_path = public as $$
  with e as (delete from notif_abonnements where endpoint = p_endpoint returning 1) select exists (select 1 from e);
$$;

-- À qui écrire MAINTENANT (appelée chaque heure par la planification, à travers la fonction serveur) :
-- il est 18 h chez le joueur, il n'a pas ouvert le jeu aujourd'hui (son jour), on ne lui a pas déjà écrit aujourd'hui,
-- et moins de 3 notifications sont restées sans retour (ensuite on se tait jusqu'à son retour).
-- Au passage (premier groupe) : effacés les abonnements sans retour depuis 30 jours (le minimum de données). Mauvais secret : erreur.
-- Par groupes (Supabase coupe une réponse à 1 000 lignes) : triés par adresse, p_limite au plus (500 par défaut, 1 000 au plus),
-- et seulement après p_apres (dernière adresse du groupe précédent). On avance toujours : jamais deux fois le même, jamais de
-- boucle sur un abonnement en échec.
drop function if exists public.notif_a_envoyer(text, int, int, int, text);
create or replace function public.notif_a_envoyer(p_secret text, p_heure int default 18, p_max_silences int default 3,
  p_limite int default 500, p_apres text default null)
returns table (endpoint text, p256dh text, auth text, langue text, jour date)
language plpgsql security definer set search_path = public as $$
begin
  if p_secret is null or p_secret is distinct from (select valeur from notif_reglages where cle = 'envoi') then
    raise exception 'secret_invalide';
  end if;
  if p_apres is null then
    delete from notif_abonnements a where a.dernier_jour < (now() at time zone a.fuseau)::date - 30;
  end if;
  return query select a.endpoint, a.p256dh, a.auth, a.langue, (now() at time zone a.fuseau)::date
    from notif_abonnements a
    where extract(hour from now() at time zone a.fuseau) = p_heure
      and a.dernier_jour < (now() at time zone a.fuseau)::date
      and (a.dernier_envoi is null or a.dernier_envoi < (now() at time zone a.fuseau)::date)
      and a.silences < p_max_silences
      and (p_apres is null or a.endpoint > p_apres)
    order by a.endpoint
    limit least(greatest(coalesce(p_limite, 500), 1), 1000);
end $$;

-- Notification partie : noter le jour (au plus une par jour) et un silence de plus. Renvoie un booléen (trouvé ou non) :
-- PostgREST répond 204 sans corps pour une fonction « void », que la fonction serveur ne saurait pas lire.
drop function if exists public.notif_envoye(text, date);
create or replace function public.notif_envoye(p_endpoint text, p_jour date)
returns boolean language sql security definer set search_path = public as $$
  with m as (update notif_abonnements set dernier_envoi = p_jour, silences = silences + 1 where endpoint = p_endpoint returning 1)
  select exists (select 1 from m);
$$;

revoke all on function public.notif_cles(text, text), public.notif_abonner(text, text, text, text, text, date, uuid, text, int, int),
  public.notif_joue(text, date, text), public.notif_effacer(text), public.notif_a_envoyer(text, int, int, int, text),
  public.notif_envoye(text, date), public.notif_sel() from public, anon, authenticated;
grant execute on function public.notif_cles(text, text), public.notif_abonner(text, text, text, text, text, date, uuid, text, int, int),
  public.notif_joue(text, date, text), public.notif_effacer(text), public.notif_a_envoyer(text, int, int, int, text),
  public.notif_envoye(text, date), public.notif_sel() to service_role;

-- ------------------------------------------------------------------ 4. Suppression du compte
-- Rien à faire : la colonne joueur pointe sur auth.users avec « on delete cascade » ; supprimer_compte() (schema.sql) efface
-- auth.users, donc l'abonnement lié part avec. Un abonnement pris sans compte n'est lié à personne (effacé à la désactivation,
-- quand il meurt, ou après 30 jours sans retour).

-- ------------------------------------------------------------------ 5. Planification : chaque heure pile (Supabase Cron)
-- https://supabase.com/docs/guides/functions/schedule-functions (pg_cron + pg_net). La fonction n'envoie qu'aux joueurs chez qui il
-- est 18 h : un seul appel par heure couvre tous les fuseaux. Le secret est relu dans notif_reglages à chaque appel (personne ne
-- le copie). Limite connue (doc Supabase) : pg_net garde les en-têtes de ses requêtes un moment dans net.http_request_queue,
-- table interne que les joueurs ne peuvent pas lire.
-- Cette partie ne marche que sur Supabase (pas dans le test local) : l'adresse ci-dessous est celle du projet du jeu
-- (la même que dans src/comptes-config.js, publique).
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule('notifications-quotidiennes') where exists (select 1 from cron.job where jobname = 'notifications-quotidiennes');
select cron.schedule('notifications-quotidiennes', '0 * * * *', $$
  select net.http_post(
    url := 'https://cvnlvhjzbcvlxeohwdhr.supabase.co/functions/v1/notifications',
    headers := jsonb_build_object('content-type', 'application/json',
      'x-envoi', (select valeur from public.notif_reglages where cle = 'envoi')),
    body := '{"action":"envoyer"}'::jsonb,
    timeout_milliseconds := 60000);
$$);
