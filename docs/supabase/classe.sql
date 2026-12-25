-- Toupie Cafard 2 : parties classées entre vrais joueurs (recherche de partie, rang serveur) — 24/12/2026
-- Étape 1 du classé (décisions de Louis du 24/12 ; rang serveur qui repart de zéro).
-- Recherche (Louis, 24/12 18 h) : on cherche 8 joueurs ; départ TOUT DE SUITE à 8 vrais joueurs (sans bot), dès 30 s à 3 vrais
-- joueurs ou plus, à 60 s même seul ; complété par des bots jusqu'à 8. L'attente ne dépasse jamais une minute (plus d'offre de
-- partie non classée). Le minimum de 3 n'est jamais montré au joueur. Une partie contre des bots COMPTE, même avec un seul vrai joueur.
-- 24/12 soir (Louis : « les joueurs peuvent perdre contre les bots, et ça leur ferait perdre des points ») : les bots COMPTENT.
-- Le rang dépend de la place finale parmi les 8 (humains et bots), barème POINTS_RANG ; les bots n'ont pas de rang et ne votent pas.
-- À coller dans Supabase : SQL Editor → New query → Run, APRÈS schema.sql. Rejouable : rien n'est effacé
-- (create … if not exists, create or replace). Ne touche ni profil, ni sauvegarde, ni achats.
-- Contrôles : classe-tests.sql et classe-hasard.sql (transactions annulées), lancés en local par outils/classe-pglite.mjs
-- (Postgres embarqué PGlite, une seule connexion : les appels simultanés ne sont pas testés).
--
-- Principes
-- - L'identité vient TOUJOURS de auth.uid(). Aucune fonction ne prend un joueur ni des points en paramètre.
-- - Les points sont lus dans classe_rang (écrite par le serveur seulement), jamais envoyés par le client.
-- - RLS sur chaque table, aucune écriture directe ; droits donnés un par un, au rôle authenticated seulement, rien à anon.
-- - Toutes les fonctions qui touchent aux tables : security definer, search_path = '', noms complets.
-- - Un seul verrou (pg_advisory_xact_lock) pour toute la file : deux appels simultanés ne peuvent pas apparier deux fois
--   le même joueur ni appliquer deux fois un résultat.
-- - Le jeu appelle classe_battre() toutes les ~3 s pendant l'attente et toutes les ~10 s en partie (« je suis là ») :
--   pas besoin de Realtime, de pg_cron ni de fonction Edge.
--
-- Le résultat (révision du 24/12 au soir)
-- - Chaque humain rend les PLACES qu'il connaît (classe_rendre_resultat) : un tableau de 8 cases, une par place du match,
--   la place finale de chacun (comme multi.js la donne : les éliminés d'une même manche ont la MÊME place, la meilleure du
--   groupe), vide (NULL) pour ceux qui sont encore en jeu. Il le rend quand il est éliminé (puis il peut fermer le jeu), et
--   à la fin s'il est encore là. Un éliminé resté pour regarder peut COMPLÉTER son envoi une fois à la fin (sans rien changer
--   de ce qu'il avait rendu) : il confirme alors la place des derniers. Seul le PREMIER envoi et son heure disent qui était
--   éliminé avant le départ d'un autre (voir les partis).
-- - Place d'un humain : celle que donnent au moins 2/3 de ceux qui l'ont rendue (au moins 2 s'ils sont plusieurs). Un humain
--   qui n'est connu que par son propre envoi (les autres étaient déjà éliminés) garde la place qu'il donne, mais elle doit être
--   MEILLEURE que celle de tous ceux qui l'avaient vu encore en jeu.
-- - Un humain PARTI (quitté ou disparu avant d'avoir rendu sa place, compte supprimé) finit à la dernière place encore libre au
--   moment de son départ (d'après les envois faits avant), même si le bot qui l'a remplacé a fait mieux ; ceux qui étaient
--   encore en jeu passent devant lui, ceux déjà éliminés gardent leur place.
-- - Ex æquo (éliminés dans la même manche) : acceptés, même place pour tous (la meilleure du groupe, comme multi.js) et mêmes
--   points. Le jeu n'a pas à les départager.
-- - Absent : un humain sans place rendue qui ne s'est pas manifesté depuis 90 s (multi.js attend 25 à 45 s avant de le
--   remplacer, plus une coupure) compte comme parti, à l'heure où on l'a vu pour la dernière fois.
-- - Place attestée par le seul joueur concerné (les autres humains déjà partis, ou éliminés sans compléter) : 25/12 (chef de
--   projet) sa place annoncée s'applique, barème normal (gains et pertes), comme en solo, tant qu'elle ne contredit rien de ce
--   que les autres ont envoyé : désaccord ou ordre impossible = contesté ; prendre la place d'un autre humain (sauf ex æquo que
--   cet autre a lui-même rendu) = contesté. Il ne gagne jamais plus que ce qu'il annonce (sa place se déduit de son envoi par
--   les mêmes règles que pour tous). Avant : pire place compatible et max(0, barème), 0 point sans témoin.
--   CONSÉQUENCE : un tricheur resté seul peut mentir sur sa place (en avançant sa toupie), comme en solo. Pour un concours, les
--   parties du gagnant sont à vérifier avant de payer (voir classe_match, classe_vote : effacés après 7 jours).
-- - Match parti avec UN seul vrai joueur (contre 7 bots) : sa place annoncée s'applique, barème normal (gains et pertes) ; s'il
--   abandonne ou ne répond plus : dernière place. Résultat refusé s'il arrive moins de 45 s après le départ (appel direct : le
--   premier duel, avant lequel personne n'est éliminé, finit au plus tôt ~81 s après le départ, mesuré dans le jeu le 24/12).
--   25/12 : même règle si un seul humain reste « effectif » : les autres sont partis dans les 60 premières secondes (classe_seul) ;
--   les partis gardent leur perte (dernières places).
--   Pas de plafond par paire (il n'y a pas de paire). Cumul à part : classe_rang.points_solo. Le jeu doit inviter les éliminés à rester, ou compléter leur envoi en arrière-plan tant que la page est ouverte.
-- - Matchs contestés : compteur par joueur (classe_rang.contestes), sans sanction automatique.
-- - Tous les humains éliminés avant les bots : leurs envois suffisent, on n'attend pas la fin des bots.
-- - Désaccord sans majorité, ou place impossible : match contesté (personne ne gagne de points, les partis perdent les leurs).
--
-- Réglages (en dur ci-dessous, à changer ici seulement) :
--   joueur vu depuis moins de 30 s dans la file ; départ à 8 vrais joueurs, ou 3 et plus à 30 s, ou à 60 s (attente du plus ancien) ;
--   vrais joueurs minimum pour donner des points : classe_min_humains() = 1 ; résultat solo refusé avant 45 s ;
--   écart de rang accepté : 150 pts, +100 toutes les 15 s d'attente, tous les rangs après 60 s ;
--   absent en partie après 90 s ; résultat décidé au plus tôt 3 min après le départ ; partie non rendue après 45 min = annulée ;
--   au plus 3 matchs comptés par jour (heure de Paris) entre deux mêmes joueurs ; historique gardé 7 jours.

-- ---------------------------------------------------------------- Tables
create table if not exists public.classe_rang (
  joueur uuid primary key references auth.users (id) on delete cascade,
  points integer not null default 0 check (points >= 0),
  parties integer not null default 0 check (parties >= 0),
  contestes integer not null default 0 check (contestes >= 0), -- matchs contestés joués (compteur seulement, aucune sanction)
  maj_le timestamptz not null default now()
);
-- 24/12 : points gagnés (ou perdus) dans les matchs à un seul vrai joueur, cumulés à part (l'historique s'efface après 7 jours)
alter table public.classe_rang add column if not exists points_solo integer not null default 0;
-- 25/12 (chef de projet) : pour vérifier un gagnant (concours) après l'effacement des matchs (7 jours) : points RÉELLEMENT
-- appliqués (plancher à 0 et plafond anti-complices compris) et parties comptées où sa place ne reposait que sur son propre envoi
-- (match solo compris). Rejouable ; 0 au départ pour une base déjà installée. Lisibles par le joueur seul, comme points_solo.
alter table public.classe_rang add column if not exists points_seul integer not null default 0;
alter table public.classe_rang add column if not exists parties_seul integer not null default 0;
-- 25/12 (Louis) : meilleur total de points jamais atteint (une boîte mystère par rang atteint, une seule fois : le jeu la donne
-- d'après ce nombre, qui ne redescend jamais). Rejouable : une base déjà installée part de ses points actuels.
alter table public.classe_rang add column if not exists meilleur integer not null default 0;
update public.classe_rang set meilleur = points where meilleur < points;

create table if not exists public.classe_match (
  id uuid primary key default gen_random_uuid(),
  -- code du salon multijoueur : 64 caractères hexadécimaux tirés au hasard (2 × gen_random_uuid, ~244 bits), lisible par les
  -- joueurs du match seulement (classe_battre), jamais par la table
  code text not null default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  etat text not null default 'rassemble' check (etat in ('rassemble', 'en_cours', 'fini', 'conteste', 'annule')),
  reference integer not null,              -- points du joueur qui a formé le groupe (pour les arrivées pendant le compte à rebours)
  cree_le timestamptz not null default now(),
  depart_le timestamptz not null,          -- fin du compte à rebours, puis heure du départ
  fini_le timestamptz,
  compte boolean                           -- false : joué mais sans points (plafond par paire, annulé, contesté)
);
create index if not exists classe_match_etat on public.classe_match (etat, depart_le);
-- 24/12 : traces (aucun effet sur les points) : vrais joueurs au départ, durée jusqu'au dernier envoi
alter table public.classe_match add column if not exists humains smallint;
alter table public.classe_match add column if not exists duree_s integer;
-- 25/12 : points de rang des bots du match (moyenne des points des vrais joueurs au départ) : la même force de bots chez tous
alter table public.classe_match add column if not exists points_bots integer;

-- Les 8 places d'un match parti. place = numéro dans le match : 1 à N pour les humains (1 = l'hôte, le plus ancien dans la file),
-- N+1 à 8 pour les bots (bot = true, joueur NULL), fixés par le serveur au départ ; le jeu nomme les bots « bot-1 », « bot-2 »…
-- joueur devient NULL si le compte d'un humain est supprimé : la ligne reste (le match des autres ne casse pas), sans donnée personnelle.
-- Numéro d'ordre des envois et des sorties : départage deux événements de la même milliseconde (qui était éliminé avant qui
-- est parti). Une seule séquence pour tous les matchs.
create sequence if not exists public.classe_ordre;
revoke all on sequence public.classe_ordre from public, anon, authenticated;

create table if not exists public.classe_match_joueur (
  match uuid not null references public.classe_match (id) on delete cascade,
  place smallint not null check (place between 1 and 8),
  joueur uuid references auth.users (id) on delete set null,
  bot boolean not null default false,
  entre_le timestamptz not null,
  vu_le timestamptz not null default now(),
  abandon_le timestamptz,                  -- parti avant d'avoir rendu sa place (quitté, absent, compte supprimé)
  abandon_n bigint,                        -- numéro d'ordre de la sortie (classe_quitter) ; NULL pour un absent ou un compte supprimé
  sorti_le timestamptz,                    -- éliminé qui a rendu sa place puis fermé le jeu (ou absent ensuite) : il ne complétera plus
  rang_final smallint,
  points_gagnes integer,
  primary key (match, place)
);
create unique index if not exists classe_mj_un_joueur on public.classe_match_joueur (match, joueur) where joueur is not null;
create index if not exists classe_mj_joueur on public.classe_match_joueur (joueur);
-- 25/12 (départ = place des vivants) : dernière liste des places connues envoyée par cet humain (battement, sortie, envoi), même
-- forme qu'un envoi (8 cases, NULL = encore en jeu), et ce que TOUS les humains présents savaient à son dernier battement ou à sa
-- sortie (classe_instantane) : c'est elle qui donne sa place s'il part. NULL : ancien jeu (sans liste) ou ligne d'avant le 25/12.
alter table public.classe_match_joueur add column if not exists vus smallint[];
alter table public.classe_match_joueur add column if not exists instantane smallint[];

-- File d'attente. match non NULL = dans un groupe en compte à rebours (un seul à la fois : la clé est le joueur).
create table if not exists public.classe_file (
  joueur uuid primary key references auth.users (id) on delete cascade,
  points integer not null,                 -- copié de classe_rang à l'entrée, par le serveur
  entre_le timestamptz not null default now(),
  vu_le timestamptz not null default now(),
  match uuid references public.classe_match (id) on delete set null
);
create index if not exists classe_file_match on public.classe_file (match);

-- Envois des humains : un par place humaine (pas d'identifiant de joueur ici).
-- places = 8 cases (case k = place finale de la place k du match), NULL = encore en jeu au moment de l'envoi.
create table if not exists public.classe_vote (
  match uuid not null references public.classe_match (id) on delete cascade,
  place smallint not null,
  places smallint[] not null,               -- premier envoi (fait foi pour l'ordre des départs et la cohérence)
  fin smallint[],                           -- complément envoyé à la fin (même contenu, cases vides remplies)
  envoye_le timestamptz not null default now(),
  n bigint not null default nextval('public.classe_ordre'), -- numéro d'ordre de l'envoi
  primary key (match, place)
);

-- ---------------------------------------------------------------- Droits (tables)
alter table public.classe_rang enable row level security;
alter table public.classe_match enable row level security;
alter table public.classe_match_joueur enable row level security;
alter table public.classe_file enable row level security;
alter table public.classe_vote enable row level security;
revoke all on table public.classe_rang, public.classe_match, public.classe_match_joueur, public.classe_file, public.classe_vote
  from public, anon, authenticated;
-- Seule lecture directe : SON rang. Tout le reste passe par les fonctions ci-dessous.
grant select on table public.classe_rang to authenticated;
drop policy if exists "classe_rang : lire le sien" on public.classe_rang;
create policy "classe_rang : lire le sien" on public.classe_rang for select to authenticated using ((select auth.uid()) = joueur);

-- ---------------------------------------------------------------- Barème (place finale parmi les 8, bots compris)
-- = POINTS_RANG (progression.js) : 40, 30, 20, 10, −10, −20, −30, −40. Somme nulle sur 8 places, mais les bots n'ont pas de
-- rang : entre humains, ce n'est plus à somme nulle. Ex æquo (même manche) : tous ont les points de leur place commune (la
-- meilleure du groupe, comme multi.js l'affiche). Le rang ne descend jamais sous 0. À relire par l'Équilibreur si besoin.
create or replace function public.classe_bareme(p_place integer) returns integer
language sql immutable set search_path = '' as $$
  select (array[40, 30, 20, 10, -10, -20, -30, -40])[p_place];
$$;
revoke all on function public.classe_bareme(integer) from public, anon, authenticated;
grant execute on function public.classe_bareme(integer) to authenticated; -- sans danger (aucune table) : le jeu peut l'afficher

-- ---------------------------------------------------------------- Réglages
-- Nombre minimal de vrais joueurs au départ pour qu'une partie donne des points (Louis, 24/12 : « ça compte » même seul) ;
-- en dessous, la partie se joue et se termine normalement mais donne 0 point, abandon compris (l'état renvoie compte = false).
create or replace function public.classe_min_humains() returns integer language sql immutable set search_path = '' as $$ select 1 $$;
-- Délai minimal entre le départ et un résultat d'un match solo (voir l'en-tête)
create or replace function public.classe_duree_min_solo() returns interval language sql immutable set search_path = '' as $$ select interval '45 seconds' $$;

-- ---------------------------------------------------------------- Fonctions internes (aucun joueur ne peut les appeler)
-- Écart de rang accepté selon l'attente
create or replace function public.classe_fenetre(p_entre timestamptz) returns integer
language sql stable set search_path = '' as $$
  select case when now() - p_entre >= interval '60 seconds' then 1000000
              else 150 + 100 * floor(extract(epoch from now() - p_entre) / 15)::integer end;
$$;

-- Un envoi est-il un classement possible ? Chaque place rendue x doit être portée par le bon nombre de cases :
-- autant de cases à x ou plus que de places de x à 8 (9 − x). Ex. : 8 ; 7, 8 ; 7, 7 (ex æquo) ; 1 à 8.
create or replace function public.classe_places_valides(p smallint[]) returns boolean
language sql immutable set search_path = '' as $$
  select p is not null and coalesce(array_ndims(p), 0) = 1 and coalesce(array_length(p, 1), 0) = 8 and array_lower(p, 1) = 1
     and not exists (select 1 from unnest(p) as x where x is not null and (x < 1 or x > 8))
     and not exists (select 1 from (select distinct x from unnest(p) as x where x is not null) d
                      where (select count(*) from unnest(p) as y where y >= d.x) <> 9 - d.x);
$$;

-- Un envoi (numéro v_n, heure v_le) a-t-il été fait AVANT la sortie d'un joueur ? Sortie par classe_quitter : numéro d'ordre ;
-- absent : heure où on l'a vu pour la dernière fois ; compte supprimé sans heure : jamais (parti le premier).
create or replace function public.classe_avant(v_n bigint, v_le timestamptz, s_n bigint, s_le timestamptz) returns boolean
language sql immutable set search_path = '' as $$
  select case when s_n is not null then v_n < s_n else v_le < coalesce(s_le, '-infinity'::timestamptz) end;
$$;

-- 25/12 (joueur resté seul) : humains « effectifs » = ceux qui ne sont pas partis dans les 60 premières secondes (quitté, jamais
-- revu après le départ, compte supprimé sans heure de départ). S'il n'en reste qu'un, le match est jugé comme un match solo :
-- sa place annoncée s'applique, barème normal, résultat pas avant 45 s, cumul points_solo. Les partis restent punis (dernières
-- places). Faire partir un 2e compte ne rapporte donc jamais plus qu'une vraie partie solo, et ce compte perd ses points.
create or replace function public.classe_seul(p_match uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(m.humains, 8) = 1 or (select count(*) from public.classe_match_joueur mj
                                          where mj.match = m.id and not mj.bot
                                            and not (mj.joueur is null and mj.abandon_le is null)
                                            and not (mj.abandon_le is not null and mj.abandon_le < m.depart_le + interval '60 seconds')) = 1
    from public.classe_match m where m.id = p_match;
$$;

-- 25/12 (départ = place des vivants, chef de projet) : un humain qui part (quitte, se déconnecte, compte supprimé) finit à la
-- place du NOMBRE DE TOUPIES ENCORE EN VIE quand il part, lui compris, bots compris, mais sans les bots qui remplacent des partis
-- plus anciens (le bot d'un parti ne gagne ni ne fait perdre de place à personne). Barème normal pour cette place.
-- Ce nombre se lit dans les listes de places que chaque humain envoie avec son battement et sa sortie (même forme qu'un envoi).
-- Listes contradictoires (délais) : la moins favorable à celui qui part : une toupie n'est comptée éliminée que si TOUS les
-- humains présents qui ont envoyé une liste la savent éliminée (classe_instantane). Le nombre ne remonte jamais : chaque parti
-- finit au moins une place devant le parti précédent. Absent (déconnexion) : la liste de son dernier battement.
-- Sans liste (ancien jeu, match d'avant le 25/12) : les envois faits avant le départ, comme avant.
-- Ex. : départ avant toute élimination → 8e ; il reste 3 toupies → 3e (+20).
create or replace function public.classe_instantane(p_match uuid) returns smallint[]
language sql stable security definer set search_path = '' as $$
  select array_agg((select case when count(*) > 0 and count(*) = count(mj.vus[k]) then max(mj.vus[k]) end
                      from public.classe_match_joueur mj
                     where mj.match = p_match and not mj.bot and mj.joueur is not null and mj.abandon_le is null
                       and mj.sorti_le is null and mj.vus is not null) order by k)
    from generate_series(1, 8) as k;
$$;

-- Liste reçue d'un humain (battement, sortie, envoi) : gardée si elle est valide, ne contredit pas la précédente (une place
-- connue ne change plus) et n'annonce aucune élimination avant 45 s (le premier duel finit au plus tôt ~81 s après le départ).
-- Puis son « instantané » : ce que tous les humains présents savent maintenant.
create or replace function public.classe_noter_vus(p_match uuid, p_place smallint, p_places smallint[]) returns void
language plpgsql security definer set search_path = '' as $$
declare v_avant smallint[]; v_depart timestamptz;
begin
  if p_places is null or not public.classe_places_valides(p_places) then return; end if;
  select depart_le into v_depart from public.classe_match where id = p_match;
  if now() < v_depart + public.classe_duree_min_solo() and exists (select 1 from unnest(p_places) as x where x is not null) then return; end if;
  select vus into v_avant from public.classe_match_joueur where match = p_match and place = p_place;
  if v_avant is not null and exists (select 1 from generate_series(1, 8) as k where v_avant[k] is not null and v_avant[k] is distinct from p_places[k]) then return; end if;
  update public.classe_match_joueur set vus = p_places where match = p_match and place = p_place;
  update public.classe_match_joueur set instantane = public.classe_instantane(p_match) where match = p_match and place = p_place;
end; $$;

-- Liste qui fait foi pour un parti : son instantané, sinon (ancien jeu) les places rendues par des envois faits avant son départ
create or replace function public.classe_liste_depart(p_match uuid, p_place smallint) returns smallint[]
language sql stable security definer set search_path = '' as $$
  select coalesce(mj.instantane,
           (select array_agg((select max(v.places[k]) from public.classe_vote v
                               where v.match = p_match and v.places[k] is not null
                                 and public.classe_avant(v.n, v.envoye_le, mj.abandon_n, mj.abandon_le)) order by k)
              from generate_series(1, 8) as k))
    from public.classe_match_joueur mj where mj.match = p_match and mj.place = p_place;
$$;

-- Places des humains partis, dans l'ordre des départs (compte supprimé sans heure : le premier ; même heure : ordre des places)
create or replace function public.classe_places_partis(p_match uuid) returns table (place smallint, rang smallint)
language plpgsql stable security definer set search_path = '' as $$
declare r record; v_liste smallint[]; v_avant smallint[] := '{}'; v_prec integer := 9; v_n integer;
begin
  for r in select mj.place from public.classe_match_joueur mj
            where mj.match = p_match and not mj.bot and (mj.abandon_le is not null or mj.joueur is null)
            order by coalesce(mj.abandon_le, '-infinity'::timestamptz), coalesce(mj.abandon_n, 0), mj.place loop
    v_liste := public.classe_liste_depart(p_match, r.place);
    select count(*) into v_n from generate_series(1, 8) as k where k <> all (v_avant) and (v_liste is null or v_liste[k] is null);
    v_n := greatest(1, least(v_n, v_prec - 1));
    place := r.place; rang := v_n; return next;
    v_prec := v_n; v_avant := v_avant || r.place;
  end loop;
end; $$;

-- Place qu'aurait un humain encore en jeu s'il partait maintenant (avertissement du jeu avant de quitter)
create or replace function public.classe_place_si_depart(p_match uuid, p_place smallint) returns integer
language sql stable security definer set search_path = '' as $$
  select greatest(1, least(
           (select count(*) from generate_series(1, 8) as k, public.classe_match_joueur mj
             where mj.match = p_match and mj.place = p_place
               and k not in (select q.place from public.classe_places_partis(p_match) q)
               and (coalesce(mj.instantane, public.classe_instantane(p_match)))[k] is null),
           coalesce((select min(q.rang) from public.classe_places_partis(p_match) q), 9) - 1))::integer;
$$;

-- Clôture sans classement (annulé ou contesté) : seuls les partis perdent (places ci-dessus), pour que fuir ne protège pas
create or replace function public.classe_clore(p_match uuid, p_etat text) returns void
language plpgsql security definer set search_path = '' as $$
declare r record; v_perte integer; v_joueur uuid; v_m public.classe_match;
begin
  select * into v_m from public.classe_match where id = p_match;
  for r in select * from public.classe_places_partis(p_match) loop
    v_perte := case when coalesce(v_m.humains, 8) < public.classe_min_humains() then 0 else public.classe_bareme(r.rang) end;
    update public.classe_match_joueur set rang_final = r.rang, points_gagnes = v_perte
     where match = p_match and place = r.place returning joueur into v_joueur;
    if v_joueur is not null then
      update public.classe_rang set points = greatest(0, points + v_perte), parties = parties + 1, maj_le = now(),
             meilleur = greatest(meilleur, points + v_perte),
             points_solo = points_solo + case when public.classe_seul(p_match) then v_perte else 0 end where joueur = v_joueur;
    end if;
  end loop;
  update public.classe_match_joueur set points_gagnes = coalesce(points_gagnes, 0) where match = p_match and not bot;
  if p_etat = 'conteste' then
    update public.classe_rang set contestes = contestes + 1, maj_le = now()
     where joueur in (select joueur from public.classe_match_joueur where match = p_match and joueur is not null);
  end if;
  update public.classe_match set etat = p_etat, fini_le = now(), compte = false,
         duree_s = (select floor(extract(epoch from max(v.envoye_le) - v_m.depart_le))::integer from public.classe_vote v where v.match = p_match)
   where id = p_match;
end; $$;

-- Applique les places finales des humains (p_final : 8 cases, NULL pour les bots), barème normal. p_points[k] non NULL (25/12) :
-- la place de k ne repose que sur son propre envoi (compté dans points_seul / parties_seul) ; avant le 25/12 : points imposés.
-- Le nom et la signature sont gardés pour remplacer la fonction déjà installée sans la supprimer.
-- Appelée une seule fois par match
-- (sous le verrou, état « en_cours » vérifié par classe_trancher).
drop function if exists public.classe_appliquer(uuid, smallint[], boolean[]); -- ancienne version (p_seul)
create or replace function public.classe_appliquer(p_match uuid, p_final smallint[], p_points integer[]) returns void
language plpgsql security definer set search_path = '' as $$
declare v_compte boolean; v_delta integer; r record; v_m public.classe_match;
begin
  select * into v_m from public.classe_match where id = p_match;
  -- Plafond anti-complices : si deux joueurs de ce match ont déjà 3 matchs comptés ensemble aujourd'hui (heure de Paris),
  -- le match est joué mais ne donne pas de points (sauf la perte des partis).
  v_compte := not exists (
    select 1
      from public.classe_match_joueur a
      join public.classe_match_joueur b on b.match = a.match and b.joueur > a.joueur
      join public.classe_match m on m.id = a.match
     where m.etat = 'fini' and m.compte
       and m.fini_le >= (date_trunc('day', now() at time zone 'Europe/Paris') at time zone 'Europe/Paris')
       and a.joueur in (select joueur from public.classe_match_joueur where match = p_match and joueur is not null)
       and b.joueur in (select joueur from public.classe_match_joueur where match = p_match and joueur is not null)
     group by a.joueur, b.joueur
    having count(*) >= 3)
    and coalesce(v_m.humains, 8) >= public.classe_min_humains();
  for r in select place, joueur, (abandon_le is not null or joueur is null) as parti
             from public.classe_match_joueur where match = p_match and not bot loop
    v_delta := case when v_compte or r.parti then public.classe_bareme(p_final[r.place]) else 0 end;
    update public.classe_match_joueur set rang_final = p_final[r.place], points_gagnes = v_delta where match = p_match and place = r.place;
    if r.joueur is not null and (v_compte or r.parti) then
      -- (à droite du « = », points est l'ancienne valeur : greatest(0, points + v_delta) - points = ce qui est vraiment appliqué)
      update public.classe_rang set points = greatest(0, points + v_delta), parties = parties + 1, maj_le = now(),
             meilleur = greatest(meilleur, points + v_delta),
             points_solo = points_solo + case when public.classe_seul(p_match) then v_delta else 0 end,
             points_seul = points_seul + case when not r.parti and p_points[r.place] is not null then greatest(0, points + v_delta) - points else 0 end,
             parties_seul = parties_seul + case when not r.parti and p_points[r.place] is not null then 1 else 0 end
       where joueur = r.joueur;
    end if;
  end loop;
  update public.classe_match set etat = 'fini', fini_le = now(), compte = v_compte,
         duree_s = (select floor(extract(epoch from max(v.envoye_le) - v_m.depart_le))::integer from public.classe_vote v where v.match = p_match)
   where id = p_match;
end; $$;

-- Décide d'un match en cours d'après les envois des humains (règles en tête du fichier).
create or replace function public.classe_trancher(p_match uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_m public.classe_match;
  v_place smallint[] := array_fill(null::smallint, array[8]);  -- place établie de chaque humain resté (votant)
  v_seul boolean[] := array_fill(false, array[8]);              -- place attestée par lui seul
  v_pts integer[] := array_fill(null::integer, array[8]);      -- 25/12 : 1 = place attestée par lui seul (points_seul), NULL sinon
  v_final smallint[] := array_fill(null::smallint, array[8]);
  v_partis smallint[];                                         -- places du match des humains partis
  v_votants smallint[];                                        -- places du match des humains restés
  v_manque integer; v_val smallint; v_nb integer; v_total integer; v_k integer; v_k2 integer; h smallint; r record;
  v_solo boolean;                                              -- 25/12 : un seul humain effectif (classe_seul)
begin
  select * into v_m from public.classe_match where id = p_match;
  v_solo := public.classe_seul(p_match);
  if v_m.etat <> 'en_cours' then return jsonb_build_object('etat', v_m.etat); end if;
  select coalesce(array_agg(place order by place) filter (where abandon_le is not null or joueur is null), '{}'),
         coalesce(array_agg(place order by place) filter (where abandon_le is null and joueur is not null), '{}')
    into v_partis, v_votants
    from public.classe_match_joueur where match = p_match and not bot;
  if cardinality(v_votants) = 0 then perform public.classe_clore(p_match, 'annule'); return jsonb_build_object('etat', 'annule'); end if;
  -- chaque humain resté doit avoir rendu au moins SA place
  select count(*) into v_manque from unnest(v_votants) as u(k)
   where not exists (select 1 from public.classe_vote v where v.match = p_match and v.place = u.k and v.places[u.k] is not null);
  -- et les éliminés restés pour regarder doivent avoir complété (sinon : sortis, ou absents depuis 90 s)
  select v_manque + count(*) into v_manque from unnest(v_votants) as u(k)
   join public.classe_match_joueur mj on mj.match = p_match and mj.place = u.k
   join public.classe_vote v on v.match = p_match and v.place = u.k
   where mj.sorti_le is null and array_position(coalesce(v.fin, v.places), null) is not null;
  if v_manque > 0 or now() < v_m.depart_le + interval '3 minutes' then
    return jsonb_build_object('etat', 'attente', 'manque', v_manque);
  end if;
  -- place de chaque humain resté : la valeur la plus rendue, si au moins 2/3 de ceux qui l'ont rendue (et 2 s'ils sont plusieurs)
  foreach h in array v_votants loop
    select x, count(*) into v_val, v_nb from (
      select (coalesce(v.fin, v.places))[h] as x from public.classe_vote v
       where v.match = p_match and v.place = any (v_votants) and (coalesce(v.fin, v.places))[h] is not null) t
     group by x order by count(*) desc, x limit 1;
    select count(*) into v_total from public.classe_vote v
     where v.match = p_match and v.place = any (v_votants) and (coalesce(v.fin, v.places))[h] is not null;
    if v_nb * 3 < 2 * v_total or (v_total >= 2 and v_nb < 2) then
      perform public.classe_clore(p_match, 'conteste'); return jsonb_build_object('etat', 'conteste', 'raison', 'desaccord');
    end if;
    v_place[h] := v_val;
    v_seul[h] := v_total = 1 and not v_solo; -- match solo (un seul humain effectif) : sa place annoncée s'applique
    if v_total = 1 then v_pts[h] := 1; end if; -- seul à attester sa place (solo compris) : compté dans points_seul / parties_seul
  end loop;
  -- cohérence : celui qui a vu h encore en jeu (case vide) a fini derrière lui ; sinon place impossible (dernier votant qui se
  -- met devant quelqu'un qui l'avait vu éliminé, par exemple)
  if exists (select 1 from public.classe_vote v, unnest(v_votants) as u(k)
              where v.match = p_match and v.place = any (v_votants) and u.k <> v.place
                and v.places[u.k] is null and not (v_place[u.k] < v_place[v.place])) then
    perform public.classe_clore(p_match, 'conteste'); return jsonb_build_object('etat', 'conteste', 'raison', 'incoherent');
  end if;
  -- place réelle d'un humain resté : il remonte d'une place par parti qui était devant lui dans la partie (son bot encore en jeu,
  -- ou éliminé après lui) et redescend d'une place par parti qui l'a quitté APRÈS son élimination (ce parti finit devant lui,
  -- à la dernière place libre à son départ)
  foreach h in array v_votants loop
    if v_solo then v_final[h] := v_place[h]; continue; end if; -- 25/12 : seul : sa place parmi les 8 toupies, telle qu'annoncée
    v_k := 0;
    for r in select p.q from unnest(v_partis) as p(q) loop
      select x into v_val from (
        select (coalesce(v.fin, v.places))[r.q] as x, count(*) as n from public.classe_vote v
         where v.match = p_match and v.place = any (v_votants) and (coalesce(v.fin, v.places))[r.q] is not null
         group by 1 order by 2 desc, 1 limit 1) t;
      if not found or v_val is null or v_val < v_place[h] then v_k := v_k + 1; end if;
      v_val := null;
    end loop;
    select count(*) into v_k2 from public.classe_match_joueur mj
     where mj.match = p_match and mj.place = any (v_partis)
       and (public.classe_liste_depart(p_match, mj.place))[h] is not null; -- 25/12 : h était éliminé quand ce parti est parti
    v_final[h] := greatest(1, v_place[h] - v_k + v_k2);
  end loop;
  for r in select * from public.classe_places_partis(p_match) loop v_final[r.place] := r.rang; end loop;
  -- place attestée par lui seul (25/12, chef de projet) : sa place annoncée s'applique, barème normal, comme en solo ;
  -- l'ordre impossible est déjà contesté plus haut. Il ne peut pas non plus prendre la place d'un autre humain (resté ou parti) :
  -- seul un ex æquo que cet autre a lui-même rendu est accepté. (Avant : pire place compatible, max(0, barème), 0 sans témoin.)
  foreach h in array v_votants loop
    continue when not v_seul[h];
    if exists (select 1 from public.classe_match_joueur mj
                where mj.match = p_match and not mj.bot and mj.place <> h and v_final[mj.place] = v_final[h]
                  and not exists (select 1 from public.classe_vote v where v.match = p_match and v.place = mj.place
                                    and (coalesce(v.fin, v.places))[h] = (coalesce(v.fin, v.places))[mj.place])) then
      perform public.classe_clore(p_match, 'conteste'); return jsonb_build_object('etat', 'conteste', 'raison', 'incoherent');
    end if;
  end loop;
  perform public.classe_appliquer(p_match, v_final, v_pts);
  return jsonb_build_object('etat', 'fini');
end; $$;

-- Ménage, à chaque appel : joueurs absents de la file depuis 30 s, groupes tombés sous 3, départs, absents en partie depuis
-- 90 s, décisions possibles, parties abandonnées depuis 45 min
create or replace function public.classe_nettoyer() returns void
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  delete from public.classe_file where vu_le < now() - interval '30 seconds';
  -- groupe tombé sous 3 avant le départ : dissous ; les restants retournent dans la file sans perdre leur ancienneté
  delete from public.classe_match m
   where m.etat = 'rassemble' and (select count(*) from public.classe_file f where f.match = m.id) < 3;
  -- fin du compte à rebours (heure du serveur) : le match part, places 1 à N dans l'ordre d'arrivée dans la file, bots ensuite
  for v_id in select id from public.classe_match where etat = 'rassemble' and depart_le <= now() order by depart_le loop
    insert into public.classe_match_joueur (match, place, joueur, entre_le, vu_le)
      select v_id, (row_number() over (order by f.entre_le, f.joueur))::smallint, f.joueur, f.entre_le, f.vu_le
        from public.classe_file f where f.match = v_id;
    insert into public.classe_match_joueur (match, place, joueur, bot, entre_le)          -- bots jusqu'à 8
      select v_id, g::smallint, null, true, now()
        from generate_series((select count(*) from public.classe_file f where f.match = v_id)::integer + 1, 8) as g;
    update public.classe_match set etat = 'en_cours', depart_le = now(),
           points_bots = (select round(avg(f.points))::integer from public.classe_file f where f.match = v_id) where id = v_id;
    delete from public.classe_file where match = v_id;
  end loop;
  -- absents en partie : sans place rendue et sans nouvelles depuis 90 s → partis, à l'heure où on les a vus pour la dernière fois
  update public.classe_match_joueur mj set abandon_le = mj.vu_le
   where not mj.bot and mj.abandon_le is null and mj.joueur is not null and mj.vu_le < now() - interval '90 seconds'
     and mj.match in (select id from public.classe_match where etat = 'en_cours')
     and not exists (select 1 from public.classe_vote v where v.match = mj.match and v.place = mj.place and v.places[mj.place] is not null);
  -- éliminés qui ont rendu leur place puis disparu sans compléter : sortis (on ne les attend plus)
  update public.classe_match_joueur mj set sorti_le = mj.vu_le
   where not mj.bot and mj.abandon_le is null and mj.sorti_le is null and mj.vu_le < now() - interval '90 seconds'
     and mj.match in (select id from public.classe_match where etat = 'en_cours');
  for v_id in select id from public.classe_match where etat = 'en_cours' and depart_le < now() - interval '45 minutes' loop
    perform public.classe_clore(v_id, 'annule');
  end loop;
  for v_id in select id from public.classe_match where etat = 'en_cours' and depart_le <= now() - interval '3 minutes' loop
    perform public.classe_trancher(v_id);
  end loop;
  delete from public.classe_match where etat in ('fini', 'conteste', 'annule') and fini_le < now() - interval '7 days';
end; $$;

-- Appariement (Louis, 24/12 18 h) : du plus ancien au plus récent dans la file, le groupe de rang proche (8 au plus) part
-- TOUT DE SUITE à 8, dès 30 s d'attente du plus ancien du groupe s'ils sont 3 ou plus, à 60 s quel que soit leur nombre (à
-- 60 s, l'écart de rang accepté n'a plus de limite : tous ceux qui cherchent sont réunis). Bots jusqu'à 8. Appelée sous le
-- verrou, après classe_nettoyer(). (Les groupes « rassemble » à compte à rebours ne sont plus créés.)
create or replace function public.classe_apparier() returns void
language plpgsql security definer set search_path = '' as $$
declare p record; v_f public.classe_file; v_m uuid; v_groupe uuid[]; v_n integer; v_age interval;
begin
  for p in select joueur from public.classe_file where match is null order by entre_le, joueur loop
    select * into v_f from public.classe_file where joueur = p.joueur and match is null;
    if not found then continue; end if; -- parti entre-temps dans un match
    select array_agg(t.joueur) into v_groupe from (
      select f.joueur from public.classe_file f
       where f.match is null
         and abs(f.points - v_f.points) <= greatest(public.classe_fenetre(v_f.entre_le), public.classe_fenetre(f.entre_le))
       order by (f.joueur = v_f.joueur) desc, f.entre_le, f.joueur
       limit 8) t;
    v_n := coalesce(array_length(v_groupe, 1), 0);
    select now() - min(entre_le) into v_age from public.classe_file where joueur = any (v_groupe);
    if v_n = 8 or (v_n >= 3 and v_age >= interval '30 seconds') or v_age >= interval '60 seconds' then
      -- départ : places 1 à N dans l'ordre d'arrivée dans la file (1 = l'hôte), bots ensuite jusqu'à 8
      insert into public.classe_match (reference, depart_le, etat, humains, points_bots)
        values (v_f.points, now(), 'en_cours', v_n, (select round(avg(f.points))::integer from public.classe_file f where f.joueur = any (v_groupe)))
        returning id into v_m;
      insert into public.classe_match_joueur (match, place, joueur, entre_le, vu_le)
        select v_m, (row_number() over (order by f.entre_le, f.joueur))::smallint, f.joueur, f.entre_le, f.vu_le
          from public.classe_file f where f.joueur = any (v_groupe);
      insert into public.classe_match_joueur (match, place, joueur, bot, entre_le)
        select v_m, g::smallint, null, true, now() from generate_series(v_n + 1, 8) as g;
      delete from public.classe_file where joueur = any (v_groupe);
    end if;
  end loop;
end; $$;

-- Ce que le jeu affiche : file, groupe en compte à rebours, partie (avec le code et les pseudos), ou rien (+ dernier résultat)
create or replace function public.classe_etat_de(p_joueur uuid) returns jsonb
language plpgsql security definer set search_path = '' stable as $$
declare v_m public.classe_match; v_id uuid; v_place smallint; v_f public.classe_file; v_points integer; v_meilleur integer; v_dernier jsonb; v_rendu boolean;
begin
  select points, meilleur into v_points, v_meilleur from public.classe_rang where joueur = p_joueur;
  select mj.match, mj.place, exists (select 1 from public.classe_vote v where v.match = mj.match and v.place = mj.place) into v_id, v_place, v_rendu
    from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = p_joueur and m.etat = 'en_cours' and mj.abandon_le is null and mj.sorti_le is null
   order by exists (select 1 from public.classe_vote v where v.match = mj.match and v.place = mj.place), m.depart_le desc -- celui où il joue encore
   limit 1;
  -- 25/12 : partie déjà rendue (résultat pas encore décidé) et nouvelle recherche : la file passe avant
  if v_place is not null and v_rendu and exists (select 1 from public.classe_file where joueur = p_joueur) then v_place := null; end if;
  if v_place is not null then
    select * into v_m from public.classe_match where id = v_id;
    return jsonb_build_object('etat', 'partie', 'match', v_m.id, 'code', v_m.code, 'moi', v_place, 'mes_points', v_points, 'mon_meilleur', v_meilleur,
      'compte', coalesce(v_m.humains, 8) >= public.classe_min_humains(), -- « compte pour le classement : oui / non » (bilan)
      'debut', v_m.depart_le, 'decision_des', v_m.depart_le + interval '3 minutes',
      'points_bots', coalesce(v_m.points_bots, v_m.reference), -- 25/12 : force des bots, la même pour tous les joueurs du match
      'joueurs', (select jsonb_agg(jsonb_build_object('place', mj.place, 'bot', mj.bot,
                                                      'id', case when mj.bot then 'bot-' || (mj.place - (select count(*) from public.classe_match_joueur h where h.match = mj.match and not h.bot)) else 'joueur-' || mj.place end,
                                                      'pseudo', case when mj.bot then null else coalesce(pr.pseudo, '—') end,
                                                      'points', case when mj.bot then coalesce(v_m.points_bots, v_m.reference) end,
                                                      'parti', not mj.bot and (mj.abandon_le is not null or mj.joueur is null)) order by mj.place)
                    from public.classe_match_joueur mj left join public.profil pr on pr.id = mj.joueur
                   where mj.match = v_m.id),
      'mon_envoi', (select v.places from public.classe_vote v where v.match = v_m.id and v.place = v_place),
      -- 25/12 : « Si tu quittes maintenant, tu finis 3e (+20 points) » (encore en jeu seulement)
      'si_je_pars', case when not v_rendu then (select jsonb_build_object('place', x, 'points', public.classe_bareme(x))
                                                  from public.classe_place_si_depart(v_m.id, v_place) as x) end);
  end if;
  select * into v_f from public.classe_file where joueur = p_joueur;
  if found then
    if v_f.match is not null then
      select * into v_m from public.classe_match where id = v_f.match;
      return jsonb_build_object('etat', 'file', 'mes_points', v_points, 'mon_meilleur', v_meilleur, 'max', 8, -- groupe d'avant le 24/12 (compte à rebours)
        'joueurs', (select count(*) from public.classe_file where match = v_f.match),
        'attente', floor(extract(epoch from now() - v_f.entre_le))::integer);
    end if;
    -- « X / 8 joueurs trouvés » : vrais joueurs de rang proche qui cherchent, lui compris (même calcul que le départ) ;
    -- le minimum de 3 n'est jamais renvoyé
    return jsonb_build_object('etat', 'file', 'mes_points', v_points, 'mon_meilleur', v_meilleur, 'max', 8,
      'attente', floor(extract(epoch from now() - v_f.entre_le))::integer,
      'joueurs', least(8, 1 + (select count(*) from public.classe_file f
                   where f.match is null and f.joueur <> p_joueur
                     and abs(f.points - v_f.points) <= greatest(public.classe_fenetre(v_f.entre_le), public.classe_fenetre(f.entre_le)))));
  end if;
  select jsonb_build_object('match', m.id, 'etat', m.etat, 'compte', m.compte, 'rang', mj.rang_final, 'points', mj.points_gagnes,
                            'parti', mj.abandon_le is not null)
    into v_dernier
    from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = p_joueur and (m.etat in ('fini', 'conteste', 'annule') and m.fini_le > now() - interval '15 minutes'
                                   or m.etat = 'en_cours' and mj.abandon_le is not null)
   order by coalesce(m.fini_le, m.depart_le) desc limit 1;
  return jsonb_build_object('etat', 'aucun', 'mes_points', v_points, 'mon_meilleur', v_meilleur, 'dernier', v_dernier);
end; $$;

revoke all on function public.classe_fenetre(timestamptz) from public, anon, authenticated;
revoke all on function public.classe_places_valides(smallint[]) from public, anon, authenticated;
revoke all on function public.classe_avant(bigint, timestamptz, bigint, timestamptz) from public, anon, authenticated;
revoke all on function public.classe_places_partis(uuid) from public, anon, authenticated;
revoke all on function public.classe_seul(uuid) from public, anon, authenticated;
revoke all on function public.classe_instantane(uuid) from public, anon, authenticated;
revoke all on function public.classe_noter_vus(uuid, smallint, smallint[]) from public, anon, authenticated;
revoke all on function public.classe_liste_depart(uuid, smallint) from public, anon, authenticated;
revoke all on function public.classe_place_si_depart(uuid, smallint) from public, anon, authenticated;
revoke all on function public.classe_clore(uuid, text) from public, anon, authenticated;
revoke all on function public.classe_appliquer(uuid, smallint[], integer[]) from public, anon, authenticated;
revoke all on function public.classe_min_humains() from public, anon, authenticated;
revoke all on function public.classe_duree_min_solo() from public, anon, authenticated;
revoke all on function public.classe_trancher(uuid) from public, anon, authenticated;
revoke all on function public.classe_nettoyer() from public, anon, authenticated;
revoke all on function public.classe_apparier() from public, anon, authenticated;
revoke all on function public.classe_etat_de(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------- Fonctions des joueurs (authenticated seulement)
-- Entrer dans la file (ou y rester). Refusé si on est déjà dans une partie classée en cours (sans en être parti).
create or replace function public.classe_rejoindre() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_points integer;
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  perform public.classe_nettoyer();
  if exists (select 1 from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
              where mj.joueur = v_uid and m.etat = 'en_cours' and mj.abandon_le is null
                and not exists (select 1 from public.classe_vote v where v.match = mj.match and v.place = mj.place)) then
    raise exception 'deja_en_partie';
  end if;
  -- 25/12 : nouvelle recherche après avoir rendu sa place : il ne complétera plus ces parties (sinon elles l'attendraient, ses
  -- battements le gardant « présent ») : sorti, comme un éliminé qui ferme le jeu
  update public.classe_match_joueur mj set sorti_le = clock_timestamp()
   where mj.joueur = v_uid and mj.abandon_le is null and mj.sorti_le is null
     and mj.match in (select id from public.classe_match where etat = 'en_cours')
     and exists (select 1 from public.classe_vote v where v.match = mj.match and v.place = mj.place and v.places[mj.place] is not null);
  insert into public.classe_rang (joueur) values (v_uid) on conflict (joueur) do nothing;
  select points into v_points from public.classe_rang where joueur = v_uid;
  insert into public.classe_file (joueur, points) values (v_uid, v_points)
    on conflict (joueur) do update set vu_le = now();
  perform public.classe_apparier();
  return public.classe_etat_de(v_uid);
end; $$;

-- Battement (~ toutes les 3 s pendant l'attente, ~ toutes les 10 s en partie) : « je suis là », puis l'état à afficher
-- 25/12 : p_places = places connues en partie (même forme qu'un envoi, ma case vide tant que je joue) : elles donnent ma place si
-- je pars (départ = place des vivants). L'ancienne version sans argument est remplacée (sinon deux fonctions du même nom).
drop function if exists public.classe_battre();
create or replace function public.classe_battre(p_places smallint[] default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_match uuid; v_place smallint;
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  update public.classe_file set vu_le = now() where joueur = v_uid;
  update public.classe_match_joueur set vu_le = now()
   where joueur = v_uid and abandon_le is null and sorti_le is null and match in (select id from public.classe_match where etat = 'en_cours');
  select mj.match, mj.place into v_match, v_place from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = v_uid and m.etat = 'en_cours' and mj.abandon_le is null and mj.sorti_le is null
   order by exists (select 1 from public.classe_vote v where v.match = mj.match and v.place = mj.place), m.depart_le desc limit 1;
  if v_match is not null and p_places is not null then perform public.classe_noter_vus(v_match, v_place, p_places); end if;
  perform public.classe_nettoyer();
  perform public.classe_apparier();
  return public.classe_etat_de(v_uid);
end; $$;

-- Annuler la recherche ; en partie : sortir. Après avoir rendu sa place (éliminé), on garde sa place réelle ;
-- avant, c'est un abandon (dernière place encore libre).
drop function if exists public.classe_quitter();
create or replace function public.classe_quitter(p_places smallint[] default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_match uuid; v_place smallint;
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  delete from public.classe_file where joueur = v_uid;
  select mj.match, mj.place into v_match, v_place from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = v_uid and m.etat = 'en_cours' and mj.abandon_le is null and mj.sorti_le is null limit 1;
  if v_match is not null and not exists (select 1 from public.classe_vote v
                                          where v.match = v_match and v.place = v_place and v.places[v_place] is not null) then
    -- 25/12 : sa place = toupies encore en vie maintenant (sa dernière liste, et ce que savent tous les humains présents)
    if p_places is not null then perform public.classe_noter_vus(v_match, v_place, p_places); end if;
    update public.classe_match_joueur set instantane = public.classe_instantane(v_match) where match = v_match and place = v_place and vus is not null;
    update public.classe_match_joueur set abandon_le = clock_timestamp(), abandon_n = nextval('public.classe_ordre')
     where match = v_match and place = v_place;
  elsif v_match is not null then  -- éliminé qui a rendu sa place : il garde sa place, on n'attend plus son complément
    update public.classe_match_joueur set sorti_le = clock_timestamp() where match = v_match and place = v_place;
  end if;
  perform public.classe_nettoyer(); -- peut conclure le match (plus besoin de l'attendre)
  return public.classe_etat_de(v_uid);
end; $$;

-- Rendre les places connues : p_places = 8 cases (case k = place finale de la place k du match, NULL = encore en jeu).
-- Contrôles : connecté, joueur de ce match, pas parti, match en cours, classement possible, SA place remplie. Premier envoi :
-- à l'élimination (ou à la fin pour celui qui reste en jeu). Second et dernier : un complément, sans rien changer au premier. Le résultat est décidé par classe_trancher
-- (au plus tôt 3 min après le départ) ; les points ne sont appliqués qu'une fois.
create or replace function public.classe_rendre_resultat(p_match uuid, p_places smallint[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_m public.classe_match; v_place smallint; v_parti boolean; v_r jsonb; v_avant smallint[]; v_fin smallint[];
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  select place, abandon_le is not null into v_place, v_parti
    from public.classe_match_joueur where match = p_match and joueur = v_uid;
  if v_place is null then raise exception 'pas_dans_ce_match'; end if;
  select * into v_m from public.classe_match where id = p_match for update;
  if v_m.etat <> 'en_cours' then raise exception 'match_termine'; end if;
  if v_parti then raise exception 'abandonne'; end if;
  if public.classe_seul(p_match) and now() < v_m.depart_le + public.classe_duree_min_solo() then raise exception 'trop_tot'; end if; -- 25/12 : seul effectif aussi
  if not public.classe_places_valides(p_places) or p_places[v_place] is null then raise exception 'places_invalides'; end if;
  select places, fin into v_avant, v_fin from public.classe_vote where match = p_match and place = v_place;
  if v_fin is not null then raise exception 'deja_rendu'; end if;
  if v_avant is not null then
    if exists (select 1 from generate_series(1, 8) as k where v_avant[k] is not null and v_avant[k] is distinct from p_places[k]) then
      raise exception 'places_changees';
    end if;
    update public.classe_vote set fin = p_places where match = p_match and place = v_place; -- heure et numéro du 1er envoi gardés
  else
    -- heure réelle de l'envoi (clock_timestamp) : elle dit qui était déjà éliminé quand un autre est parti
    insert into public.classe_vote (match, place, places, envoye_le) values (p_match, v_place, p_places, clock_timestamp());
  end if;
  perform public.classe_noter_vus(p_match, v_place, p_places); -- 25/12 : un envoi est aussi une liste des places connues
  v_r := public.classe_trancher(p_match);
  return v_r || jsonb_build_object('moi', (select jsonb_build_object('rang', rang_final, 'points', points_gagnes)
                                             from public.classe_match_joueur where match = p_match and place = v_place));
end; $$;

revoke all on function public.classe_rejoindre() from public, anon, authenticated;
revoke all on function public.classe_battre(smallint[]) from public, anon, authenticated;
revoke all on function public.classe_quitter(smallint[]) from public, anon, authenticated;
revoke all on function public.classe_rendre_resultat(uuid, smallint[]) from public, anon, authenticated;
grant execute on function public.classe_rejoindre() to authenticated;
grant execute on function public.classe_battre(smallint[]) to authenticated;
grant execute on function public.classe_quitter(smallint[]) to authenticated;
grant execute on function public.classe_rendre_resultat(uuid, smallint[]) to authenticated;

-- ---------------------------------------------------------------- Classement (ladder)
-- 25/12 (Louis : « ajoute un ladder aussi dans l'onglet classé ») : les 100 meilleurs par points, et ma place si je n'y suis pas.
-- Seulement les vrais comptes (classe_rang ne contient jamais de bot) ayant au moins un match classé compté (parties > 0).
-- Ex aequo : même place affichée (rang « 1, 1, 3 »), ordre stable par pseudo. Rend place, pseudo, points et « c'est moi »,
-- jamais l'identifiant du compte ni l'e-mail. La règle « classe_rang : lire le sien » ne change pas (fonction du serveur).
create index if not exists classe_rang_classement on public.classe_rang (points desc) where parties > 0;
create or replace function public.classe_ladder() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_top jsonb; v_moi jsonb;
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('place', t.place, 'pseudo', t.pseudo, 'points', t.points, 'moi', t.joueur = v_uid)
                            order by t.n), '[]'::jsonb)
    into v_top
    from (select c.*, rank() over (order by c.points desc) as place,
                 row_number() over (order by c.points desc, lower(c.pseudo), c.joueur) as n
            from (select r.joueur, r.points, coalesce(p.pseudo, '—') as pseudo
                    from public.classe_rang r left join public.profil p on p.id = r.joueur
                   where r.parties > 0
                   order by r.points desc, lower(coalesce(p.pseudo, '—')), r.joueur
                   limit 100) c) t;
  select jsonb_build_object('place', 1 + (select count(*) from public.classe_rang o where o.parties > 0 and o.points > r.points),
                            'pseudo', coalesce(p.pseudo, '—'), 'points', r.points, 'moi', true)
    into v_moi
    from public.classe_rang r left join public.profil p on p.id = r.joueur
   where r.joueur = v_uid and r.parties > 0;
  return jsonb_build_object('top', v_top, 'moi', v_moi); -- moi = null : pas encore classé
end; $$;
revoke all on function public.classe_ladder() from public, anon, authenticated;
grant execute on function public.classe_ladder() to authenticated;

-- ---------------------------------------------------------------- Suppression de compte
-- supprimer_mon_compte() (schema.sql) efface auth.users : classe_rang et classe_file partent avec (cascade) ;
-- dans un match, la ligne du joueur reste avec joueur = NULL (compté parti), sans e-mail ni pseudo ;
-- ses envois ne portent que des numéros de place. L'historique des matchs est effacé après 7 jours.
