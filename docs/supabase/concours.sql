-- Toupie Royale : saisons mensuelles du classé et concours « 100 € au premier du classement le 28 février 2027 » — 28/12/2026
-- À coller dans Supabase : SQL Editor → New query → Run, APRÈS schema.sql et classe.sql. Rejouable (if not exists,
-- create or replace) ; ne remplace AUCUNE fonction de classe.sql : des déclencheurs s'ajoutent à côté.
-- Retrait : concours-retrait.sql. Contrôles : concours-tests.sql, lancés en local par outils/concours-pglite.mjs (PGlite).
--
-- Ce que fait ce fichier (Louis, 28/12 : le classement redescend chaque fin de mois, au prorata des points)
-- 1. Fin de saison = fin de chaque mois (dernier jour, 23 h 59, heure de Paris ; première fin : 31 janvier 2027).
--    concours_clore : le classement (joueur, pseudo, points, place) est recopié dans concours_classement, PUIS chacun garde la
--    moitié de ses points (concours_apres_baisse, le SEUL endroit où le facteur est écrit), dans la même transaction : si la
--    recopie échoue, rien n'est divisé. Une seule fois par saison (verrou + clos_le), même relancée. La saison suivante est
--    créée à la fermeture ; si plusieurs fins sont passées (personne n'a joué), elles sont fermées une par une, dans l'ordre,
--    sans en oublier (une baisse par mois). L'historique n'est jamais effacé.
--    Égalité de points : le premier arrivé à ce score passe devant (classe_rang.points_le ; la baisse ne change pas cette heure).
--    Aucun e-mail n'est copié : seulement l'identifiant du compte (pour que Louis retrouve l'adresse) et le pseudo.
-- 2. 100 € : seulement la saison '2027-02' (fin le 28 février 2027 à 23 h 59, heure de Paris), prix_euros = 100 ; les autres 0.
--    Son gagnant est le premier de concours_classement pour '2027-02' (donc après la baisse du 31 janvier).
-- 3. Déclenchement : pg_cron toutes les heures pile (une fin de mois à Paris tombe toujours sur une heure pile UTC, été comme
--    hiver), si l'extension est disponible ; en secours, le premier appel du classé après l'heure de fin (battement, recherche,
--    résultat) ferme la saison avant tout changement de points.
-- 4. Partie commencée avant la fin et finie après : elle compte pour la nouvelle saison, avec ses points normaux, APRÈS la
--    division (la fermeture passe avant le résultat). Pour le concours, une partie doit donc être finie avant 23 h 59.
--    Seul cas où des points sont figés : une fin passée mais pas encore fermée (fermeture ratée, retentée au prochain appel) ;
--    le résultat s'affiche alors à 0 point, pour que rien ne compte avant la baisse.
-- 5. Les matchs finis d'une saison à prix (la seule : '2027-02') ne sont plus effacés après 7 jours (classe_nettoyer) tant que
--    Louis n'a pas noté le gagnant vérifié : update public.concours_saison set verifie_le = now() where id = '2027-02';
-- 6. Boîtes de rang : la baisse ne touche pas classe_rang.meilleur (meilleur total jamais atteint) : aucun rang n'est redonné.
-- Compte supprimé : son classement d'une saison close reste (place, points), sans identifiant ni pseudo.

-- ---------------------------------------------------------------- Tables
create table if not exists public.concours_saison (
  id text primary key,             -- mois de la saison, 'AAAA-MM'
  fin timestamptz not null,        -- premier instant qui ne compte plus (1er du mois suivant à 0 h, heure de Paris)
  prix_euros integer not null default 0,
  clos_le timestamptz,             -- classement enregistré et points divisés (une seule fois)
  verifie_le timestamptz           -- gagnant vérifié par Louis : les matchs de la saison peuvent de nouveau s'effacer après 7 jours
);
-- Fin d'une saison 'AAAA-MM' : le 1er du mois suivant à 0 h, heure de Paris (heure d'été comprise)
create or replace function public.concours_fin_de(p_id text) returns timestamptz
language sql stable set search_path = '' as $$
  select ((to_date(p_id || '-01', 'YYYY-MM-DD') + interval '1 month')::timestamp) at time zone 'Europe/Paris'
$$;
revoke all on function public.concours_fin_de(text) from public, anon, authenticated;
-- Première saison : jusqu'au 31 janvier 2027 compris ; 100 € pour celle du 28 février 2027
insert into public.concours_saison (id, fin, prix_euros) values
  ('2027-01', public.concours_fin_de('2027-01'), 0),
  ('2027-02', public.concours_fin_de('2027-02'), 100)
on conflict (id) do nothing;

create table if not exists public.concours_classement (
  saison text not null references public.concours_saison (id),
  place integer not null check (place >= 1),
  joueur uuid references auth.users (id) on delete set null,   -- NULL : compte supprimé depuis
  pseudo text,                                                  -- NULL : compte supprimé depuis
  points integer not null,                                      -- points à la fin de la saison (avant la baisse)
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
-- Points gardés à la fin d'un mois : la moitié, arrondie en dessous (1900 → 950, 1401 → 700, 1 → 0). Le facteur est ICI seulement.
create or replace function public.concours_apres_baisse(p_points integer) returns integer
language sql immutable set search_path = '' as $$ select floor(p_points * 0.5)::integer $$;
revoke all on function public.concours_apres_baisse(integer) from public, anon, authenticated;

create or replace function public.concours_clore() returns integer
language plpgsql security definer set search_path = '' as $$
declare s record; v_n integer := 0; v_suivante text;
begin
  perform pg_advisory_xact_lock(7024122601); -- le verrou du classé : aucun résultat ne s'applique pendant la fermeture
  loop
    select * into s from public.concours_saison where clos_le is null and fin <= now() order by fin limit 1 for update;
    exit when not found;
    -- 1. Enregistrement (si une ligne échoue, toute la fermeture est annulée : rien n'est divisé)
    insert into public.concours_classement (saison, place, joueur, pseudo, points, parties, atteint_le)
    select s.id, row_number() over (order by r.points desc, r.points_le, r.joueur), r.joueur, coalesce(p.pseudo, '—'),
           r.points, r.parties, r.points_le
      from public.classe_rang r left join public.profil p on p.id = r.joueur
     where r.parties > 0;
    update public.concours_saison set clos_le = now() where id = s.id;
    -- 2. Saison suivante (mois d'après), sans prix sauf celle déjà prévue ; une fin déjà passée est fermée au tour suivant
    v_suivante := to_char(to_date(s.id || '-01', 'YYYY-MM-DD') + interval '1 month', 'YYYY-MM');
    insert into public.concours_saison (id, fin, prix_euros) values (v_suivante, public.concours_fin_de(v_suivante), 0)
    on conflict (id) do nothing;
    -- 3. Baisse : chacun garde la moitié (meilleur, parties, compteurs et heure du score gardés)
    perform set_config('concours.hors_saison', '0', true);
    perform set_config('concours.baisse', '1', true);
    update public.classe_rang set points = public.concours_apres_baisse(points) where points <> public.concours_apres_baisse(points);
    perform set_config('concours.baisse', '0', true);
    v_n := v_n + 1;
  end loop;
  return v_n; -- nombre de saisons fermées par cet appel (0 : rien à faire)
end; $$;
revoke all on function public.concours_clore() from public, anon, authenticated;

-- Fermeture au premier appel du classé après l'heure de fin (et par pg_cron). Une erreur ne bloque pas le jeu : la fermeture
-- est annulée en entier (sous-transaction) et retentée au prochain appel ; d'ici là aucun point ne change (voir plus bas).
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

-- Sur chaque ligne de match (départ, battement, résultat) : ferme la saison si l'heure est passée, AVANT que le résultat ne
-- touche classe_rang (classe.sql écrit la ligne du match puis classe_rang). Si une fin passée n'a pas pu être fermée, le
-- résultat ne compte pas (points figés jusqu'à la fermeture, le joueur voit 0 point).
create or replace function public.concours_match_joueur() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_hors boolean;
begin
  perform public.concours_si_fini();
  if tg_op = 'UPDATE' and new.points_gagnes is distinct from old.points_gagnes then
    v_hors := exists (select 1 from public.concours_saison s where s.fin <= now() and s.clos_le is null);
    perform set_config('concours.hors_saison', case when v_hors then '1' else '0' end, true);
    if v_hors and new.points_gagnes is not null then new.points_gagnes := 0; end if;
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

-- classe_rang : heure du dernier changement de points (sauf pendant la baisse) ; fin passée pas encore fermée : rien ne change
create or replace function public.concours_rang() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if current_setting('concours.hors_saison', true) = '1' then
    new.points := old.points; new.meilleur := old.meilleur; new.parties := old.parties;
    new.points_solo := old.points_solo; new.points_seul := old.points_seul; new.parties_seul := old.parties_seul;
  end if;
  if current_setting('concours.baisse', true) = '1' then new.points_le := old.points_le;
  elsif new.points is distinct from old.points then new.points_le := clock_timestamp(); end if;
  return new;
end; $$;
revoke all on function public.concours_rang() from public, anon, authenticated;
drop trigger if exists concours_rang on public.classe_rang;
create trigger concours_rang before update on public.classe_rang
  for each row execute function public.concours_rang();

-- Les matchs finis d'une saison À PRIX pas encore vérifiée (commencés pendant ce mois) restent : classe_nettoyer les effacerait
-- après 7 jours. Les autres mois s'effacent comme avant.
create or replace function public.concours_garder_match() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.etat in ('fini', 'conteste', 'annule')
     and exists (select 1 from public.concours_saison s
                  where s.prix_euros > 0 and s.verifie_le is null and old.depart_le < s.fin
                    and old.depart_le >= ((s.fin at time zone 'Europe/Paris') - interval '1 month') at time zone 'Europe/Paris') then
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

-- ---------------------------------------------------------------- Fermeture à l'heure (pg_cron)
-- pg_cron sert déjà aux notifications (notifications.sql). Toutes les heures pile ; ne fait rien tant qu'aucune fin n'est passée.
-- Sans pg_cron (base locale d'essai), rien n'est programmé : la fermeture se fait au premier appel du classé.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    execute 'create extension if not exists pg_cron';
    execute $c$select cron.unschedule('concours-fin') where exists (select 1 from cron.job where jobname = 'concours-fin')$c$;
    execute $c$select cron.schedule('concours-fin', '0 * * * *', 'select public.concours_si_fini()')$c$;
  end if;
end $$;

-- ---------------------------------------------------------------- Pour Louis (SQL Editor)
-- Saisons : select id, fin, prix_euros, clos_le, verifie_le from public.concours_saison order by id;
-- Le gagnant des 100 € (puis chercher son adresse dans Authentication → Users avec l'identifiant) :
--   select place, pseudo, points, parties, atteint_le, joueur from public.concours_classement where saison = '2027-02' order by place limit 10;
-- Ses matchs : select m.*, mj.* from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
--               where mj.joueur = '<identifiant>' order by m.depart_le;
-- Gagnant vérifié : update public.concours_saison set verifie_le = now() where id = '2027-02';
-- Fermeture programmée : select * from cron.job where jobname = 'concours-fin';
