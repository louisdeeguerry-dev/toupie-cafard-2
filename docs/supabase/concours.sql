-- Toupie Royale : concours « 100 € au premier du classement » (saison jusqu'au 28 février 2027, 23 h 59, heure de Paris) — 27/12/2026
-- À coller dans Supabase : SQL Editor → New query → Run, APRÈS schema.sql et classe.sql. Rejouable (if not exists,
-- create or replace) ; ne remplace AUCUNE fonction de classe.sql : des déclencheurs s'ajoutent à côté.
-- Retrait : concours-retrait.sql. Contrôles : concours-tests.sql, lancés en local par outils/concours-pglite.mjs (PGlite).
--
-- Ce que fait ce fichier
-- 1. Fin de saison (concours_clore) : à l'heure de fin, le classement (joueur, pseudo, points, place) est recopié dans
--    concours_classement, PUIS les points de tous repartent à 0 — dans la même transaction : si la recopie échoue, rien n'est
--    remis à 0. Une seule fois par saison (verrou + clos_le), même si l'opération est relancée. L'historique n'est jamais effacé.
--    Égalité de points : le premier arrivé à ce score passe devant (classe_rang.points_le, heure du dernier changement de points).
--    Aucun e-mail n'est copié : seulement l'identifiant du compte (pour que Louis retrouve l'adresse) et le pseudo.
-- 2. Déclenchement automatique, sans pg_cron : le premier appel du classé après l'heure de fin (battement, recherche, résultat)
--    ferme la saison avant tout changement de points. Optionnel : pg_cron (voir tout en bas) pour la fermer même si personne
--    ne joue.
-- 3. Parties en cours à l'heure de fin : elles continuent normalement (rien n'est bloqué) mais ne comptent dans aucune des deux
--    saisons : leur résultat s'affiche à 0 point et ne change ni les points, ni le meilleur total, ni le nombre de parties.
-- 4. Les matchs finis de la saison ne sont plus effacés après 7 jours (classe_nettoyer) tant que Louis n'a pas noté la saison
--    vérifiée : update public.concours_saison set verifie_le = now() where id = '2027-02';
-- 5. Boîtes de rang : la remise à 0 ne touche pas classe_rang.meilleur (meilleur total jamais atteint) : aucun rang n'est
--    redonné après la remise à 0 (et le jeu garde de son côté la liste des boîtes déjà reçues, save.boitesRang).
-- Compte supprimé : son classement d'une saison close reste (place, points), sans identifiant ni pseudo.

-- ---------------------------------------------------------------- Tables
create table if not exists public.concours_saison (
  id text primary key,
  fin timestamptz not null,        -- premier instant qui ne compte plus
  prix_euros integer not null,
  clos_le timestamptz,             -- classement enregistré et points remis à 0 (une seule fois)
  verifie_le timestamptz           -- gagnant vérifié par Louis : les matchs de la saison peuvent de nouveau s'effacer après 7 jours
);
-- 28 février 2027, 23 h 59 (heure de Paris) compris : fin = 1er mars 2027 à 0 h, heure de Paris
insert into public.concours_saison (id, fin, prix_euros)
values ('2027-02', timestamp '2027-03-01 00:00' at time zone 'Europe/Paris', 100)
on conflict (id) do nothing;

create table if not exists public.concours_classement (
  saison text not null references public.concours_saison (id),
  place integer not null check (place >= 1),
  joueur uuid references auth.users (id) on delete set null,   -- NULL : compte supprimé depuis
  pseudo text,                                                  -- NULL : compte supprimé depuis
  points integer not null,
  parties integer not null,
  atteint_le timestamptz not null,                              -- heure où il a atteint ce total (départage des égalités)
  primary key (saison, place)
);
create unique index if not exists concours_classement_joueur on public.concours_classement (saison, joueur) where joueur is not null;

alter table public.concours_saison enable row level security;
alter table public.concours_classement enable row level security;
revoke all on table public.concours_saison, public.concours_classement from public, anon, authenticated;

-- Heure du dernier changement de points (départage des égalités). Base déjà installée : l'heure du dernier changement connu.
alter table public.classe_rang add column if not exists points_le timestamptz;
update public.classe_rang set points_le = maj_le where points_le is null;
alter table public.classe_rang alter column points_le set default clock_timestamp();

-- ---------------------------------------------------------------- Fin de saison
create or replace function public.concours_clore() returns integer
language plpgsql security definer set search_path = '' as $$
declare s record; v_n integer := 0;
begin
  perform pg_advisory_xact_lock(7024122601); -- le verrou du classé : aucun résultat ne s'applique pendant la fermeture
  for s in select * from public.concours_saison where clos_le is null and fin <= now() order by fin for update loop
    -- 1. Enregistrement (si une ligne échoue, toute la fermeture est annulée : pas de remise à 0)
    insert into public.concours_classement (saison, place, joueur, pseudo, points, parties, atteint_le)
    select s.id, row_number() over (order by r.points desc, r.points_le, r.joueur), r.joueur, coalesce(p.pseudo, '—'),
           r.points, r.parties, r.points_le
      from public.classe_rang r left join public.profil p on p.id = r.joueur
     where r.parties > 0;
    update public.concours_saison set clos_le = now() where id = s.id;
    -- 2. Remise à 0 (meilleur, parties et compteurs gardés)
    perform set_config('concours.hors_saison', '0', true);
    update public.classe_rang set points = 0 where points <> 0;
    v_n := v_n + 1;
  end loop;
  return v_n; -- nombre de saisons fermées par cet appel (0 : rien à faire)
end; $$;
revoke all on function public.concours_clore() from public, anon, authenticated;

-- Fermeture automatique au premier appel du classé après l'heure de fin. Une erreur ne bloque pas le jeu : la fermeture est
-- annulée en entier (sous-transaction) et retentée au prochain appel ; d'ici là aucun point ne change (voir concours_match_joueur).
create or replace function public.concours_si_fini() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.concours_saison where clos_le is null and fin <= now()) then
    begin
      perform public.concours_clore();
    exception when others then
      raise warning 'concours_clore : %', sqlerrm;
    end;
  end if;
end; $$;
revoke all on function public.concours_si_fini() from public, anon, authenticated;

-- Sur chaque ligne de match (départ, battement, résultat) : ferme la saison si l'heure est passée, puis, quand un résultat
-- s'écrit, dit à classe_rang si ce match compte. Il ne compte pas s'il a commencé avant une fin de saison déjà passée, ou si une
-- saison finie n'a pas encore pu être fermée (les points restent figés jusqu'à la fermeture).
create or replace function public.concours_match_joueur() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_depart timestamptz; v_hors boolean;
begin
  perform public.concours_si_fini();
  if tg_op = 'UPDATE' and new.points_gagnes is distinct from old.points_gagnes then
    select depart_le into v_depart from public.classe_match where id = new.match;
    v_hors := exists (select 1 from public.concours_saison s
                       where s.fin <= now() and (s.clos_le is null or s.fin > v_depart));
    perform set_config('concours.hors_saison', case when v_hors then '1' else '0' end, true);
    if v_hors and new.points_gagnes is not null then new.points_gagnes := 0; end if; -- le joueur voit 0 point
  end if;
  return new;
end; $$;
revoke all on function public.concours_match_joueur() from public, anon, authenticated;
drop trigger if exists concours_match_joueur on public.classe_match_joueur;
create trigger concours_match_joueur before insert or update on public.classe_match_joueur
  for each row execute function public.concours_match_joueur();

-- Recherche de partie : ferme aussi la saison (un joueur qui cherche une partie juste après l'heure de fin)
create or replace function public.concours_file() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.concours_si_fini();
  return null;
end; $$;
revoke all on function public.concours_file() from public, anon, authenticated;
drop trigger if exists concours_file on public.classe_file;
create trigger concours_file after insert or update on public.classe_file
  for each statement execute function public.concours_file();

-- classe_rang : heure du dernier changement de points ; match hors saison : rien ne change (points, meilleur, parties, cumuls)
create or replace function public.concours_rang() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if current_setting('concours.hors_saison', true) = '1' then
    new.points := old.points; new.meilleur := old.meilleur; new.parties := old.parties;
    new.points_solo := old.points_solo; new.points_seul := old.points_seul; new.parties_seul := old.parties_seul;
  end if;
  if new.points is distinct from old.points then new.points_le := clock_timestamp(); end if;
  return new;
end; $$;
revoke all on function public.concours_rang() from public, anon, authenticated;
drop trigger if exists concours_rang on public.classe_rang;
create trigger concours_rang before update on public.classe_rang
  for each row execute function public.concours_rang();

-- Les matchs finis d'une saison pas encore vérifiée restent (classe_nettoyer les effacerait après 7 jours)
create or replace function public.concours_garder_match() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.etat in ('fini', 'conteste', 'annule')
     and exists (select 1 from public.concours_saison s where s.verifie_le is null and old.depart_le < s.fin) then
    return null; -- pas effacé
  end if;
  return old;
end; $$;
revoke all on function public.concours_garder_match() from public, anon, authenticated;
drop trigger if exists concours_garder_match on public.classe_match;
create trigger concours_garder_match before delete on public.classe_match
  for each row execute function public.concours_garder_match();

-- Compte supprimé après la fin : sa ligne reste (place, points), sans identifiant (on delete set null) ni pseudo
create or replace function public.concours_anonymiser() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.joueur is null and old.joueur is not null then new.pseudo := null; end if;
  return new;
end; $$;
revoke all on function public.concours_anonymiser() from public, anon, authenticated;
drop trigger if exists concours_anonymiser on public.concours_classement;
create trigger concours_anonymiser before update on public.concours_classement
  for each row execute function public.concours_anonymiser();

-- ---------------------------------------------------------------- Pour Louis (SQL Editor)
-- Le gagnant (puis aller chercher son adresse dans Authentication → Users avec l'identifiant) :
--   select place, pseudo, points, parties, atteint_le, joueur from public.concours_classement where saison = '2027-02' order by place limit 10;
-- Ses matchs : select m.* , mj.* from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
--               where mj.joueur = '<identifiant>' order by m.depart_le;
-- Gagnant vérifié : update public.concours_saison set verifie_le = now() where id = '2027-02';
-- Optionnel (fermer la saison même si personne ne joue à minuit) : activer l'extension pg_cron, puis
--   select cron.schedule('concours-fin', '1 23 28 2 *', 'select public.concours_clore()');  -- 23 h 01 UTC = 0 h 01 à Paris
