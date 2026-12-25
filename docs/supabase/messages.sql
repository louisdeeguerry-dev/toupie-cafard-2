-- Toupie Cafard 2 : « Mot aux développeurs » (25/12/2026). À coller dans Supabase : SQL Editor → New query → Run,
-- APRÈS schema.sql. Rejouable. Contrôles : docs/supabase/messages-tests.sql (lancés en local par outils/messages-pglite.mjs).
-- Données gardées : le joueur (son identifiant de compte), le texte, la version du jeu, la langue, la date. Rien d'autre :
-- ni e-mail, ni appareil, ni adresse IP. Compte supprimé = ses messages supprimés (on delete cascade).
-- Personne ne peut lire ni écrire la table depuis le jeu : RLS activée sans aucune règle, aucun droit pour anon et
-- authenticated. Les messages se lisent dans le tableau de bord Supabase (Table Editor), par le propriétaire du projet.
-- Le seul accès du jeu : la fonction envoyer_message, pour un joueur connecté, 3 messages par jour (heure de Paris).

create table if not exists public.message_dev (
  id bigint generated always as identity primary key,
  joueur uuid not null references auth.users (id) on delete cascade,
  texte text not null check (char_length(texte) between 5 and 1000),
  version text check (char_length(version) <= 40),
  langue text check (char_length(langue) <= 10),
  cree_le timestamptz not null default now()
);
create index if not exists message_dev_joueur_date on public.message_dev (joueur, cree_le);
alter table public.message_dev enable row level security; -- aucune règle (policy) : aucune ligne visible ni modifiable par l'API
revoke all on table public.message_dev from public, anon, authenticated;
revoke all on sequence public.message_dev_id_seq from public, anon, authenticated;

-- Envoi d'un message. Réponse : 'ok', 'trop_court', 'trop_long' ou 'limite' (3 messages aujourd'hui, heure de Paris).
-- Texte nettoyé avant le contrôle de longueur : caractères de contrôle retirés (sauf le retour à la ligne), fins de ligne
-- unifiées, 3 retours à la ligne au plus d'affilée, espaces du début et de la fin retirés.
-- Appels simultanés d'un même joueur : verrou par joueur (pg_advisory_xact_lock), puis comptage : la limite tient.
create or replace function public.envoyer_message(p_texte text, p_version text default null, p_langue text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_moi uuid := auth.uid();
  v_texte text;
  v_jour timestamptz := date_trunc('day', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris';
begin
  if v_moi is null then raise exception 'non_connecte'; end if;
  v_texte := replace(replace(coalesce(p_texte, ''), E'\r\n', E'\n'), E'\r', E'\n');
  v_texte := regexp_replace(v_texte, E'[\\x01-\\x09\\x0B-\\x1F\\x7F\\u200B-\\u200F\\u2028-\\u202E\\u2066-\\u2069\\uFEFF]', '', 'g');
  v_texte := regexp_replace(v_texte, E'\\n{4,}', E'\n\n\n', 'g');
  v_texte := btrim(v_texte, E' \n\t');
  if char_length(v_texte) < 5 then return 'trop_court'; end if;
  if char_length(v_texte) > 1000 then return 'trop_long'; end if;
  perform pg_advisory_xact_lock(hashtext('message_dev'), hashtext(v_moi::text));
  if (select count(*) from public.message_dev where joueur = v_moi and cree_le >= v_jour) >= 3 then return 'limite'; end if;
  insert into public.message_dev (joueur, texte, version, langue)
  values (v_moi, v_texte,
          nullif(left(regexp_replace(coalesce(p_version, ''), '[^0-9A-Za-z._+-]', '', 'g'), 40), ''),
          nullif(left(regexp_replace(coalesce(p_langue, ''), '[^A-Za-z-]', '', 'g'), 10), ''));
  return 'ok';
end; $$;
revoke all on function public.envoyer_message(text, text, text) from public, anon, authenticated;
grant execute on function public.envoyer_message(text, text, text) to authenticated; -- joueurs connectés seulement
