-- Toupie Cafard 2 : parties classées entre vrais joueurs (recherche de partie, rang serveur) — 24/12/2026
-- Étape 1 du classé (décisions de Louis du 24/12 : au moins 3 VRAIS joueurs pour lancer ; bots jusqu'à 8 ; partie non classée
-- contre des bots proposée après 60 s ; rang serveur qui repart de zéro).
-- 24/12 soir (Louis : « les joueurs peuvent perdre contre les bots, et ça leur ferait perdre des points ») : les bots COMPTENT.
-- Le rang dépend de la place finale parmi les 8 (humains et bots), barème POINTS_RANG ; les bots n'ont pas de rang et ne votent pas.
-- À coller dans Supabase : SQL Editor → New query → Run, APRÈS schema.sql. Rejouable : rien n'est effacé
-- (create … if not exists, create or replace). Ne touche ni profil, ni sauvegarde, ni achats.
-- Contrôles : classe-tests.sql (transaction annulée à la fin).
--
-- Principes
-- - L'identité vient TOUJOURS de auth.uid(). Aucune fonction ne prend un joueur ni des points en paramètre.
-- - Les points sont lus dans classe_rang (écrite par le serveur seulement), jamais envoyés par le client.
-- - RLS sur chaque table, aucune écriture directe ; droits donnés un par un, au rôle authenticated seulement, rien à anon.
-- - Toutes les fonctions qui touchent aux tables : security definer, search_path = '', noms complets.
-- - Un seul verrou (pg_advisory_xact_lock) pour toute la file : deux appels simultanés ne peuvent pas apparier deux fois
--   le même joueur ni appliquer deux fois un résultat.
-- - Le jeu interroge classe_battre() toutes les ~3 s pendant l'attente : pas besoin de Realtime, de pg_cron ni de fonction Edge.
--
-- Réglages (en dur ci-dessous, à changer ici seulement) :
--   joueur vu depuis moins de 30 s ; 3 à 8 vrais joueurs ; compte à rebours 20 s (heure du serveur) ;
--   écart de rang accepté : 150 pts, +100 toutes les 15 s d'attente, tous les rangs après 60 s ;
--   résultat accepté au plus tôt 3 min après le départ ; partie non rendue après 45 min = annulée ;
--   au plus 3 matchs comptés par jour (heure de Paris) entre deux mêmes joueurs ; historique gardé 7 jours.

-- ---------------------------------------------------------------- Tables
create table if not exists public.classe_rang (
  joueur uuid primary key references auth.users (id) on delete cascade,
  points integer not null default 0 check (points >= 0),
  parties integer not null default 0 check (parties >= 0),
  maj_le timestamptz not null default now()
);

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

-- Les 8 places d'un match parti. place = numéro dans le match : 1 à N pour les humains (1 = l'hôte, le plus ancien dans la file),
-- N+1 à 8 pour les bots (bot = true, joueur NULL), fixés par le serveur au départ ; le jeu nomme les bots « bot-1 », « bot-2 »…
-- joueur devient NULL si le compte d'un humain est supprimé : la ligne reste (le match des autres ne casse pas), sans donnée personnelle.
create table if not exists public.classe_match_joueur (
  match uuid not null references public.classe_match (id) on delete cascade,
  place smallint not null check (place between 1 and 8),
  joueur uuid references auth.users (id) on delete set null,
  bot boolean not null default false,
  entre_le timestamptz not null,
  vu_le timestamptz not null default now(),
  abandon_le timestamptz,
  rang_final smallint,
  points_gagnes integer,
  primary key (match, place)
);
create unique index if not exists classe_mj_un_joueur on public.classe_match_joueur (match, joueur) where joueur is not null;
create index if not exists classe_mj_joueur on public.classe_match_joueur (joueur);

-- File d'attente. match non NULL = dans un groupe en compte à rebours (un seul à la fois : la clé est le joueur).
create table if not exists public.classe_file (
  joueur uuid primary key references auth.users (id) on delete cascade,
  points integer not null,                 -- copié de classe_rang à l'entrée, par le serveur
  entre_le timestamptz not null default now(),
  vu_le timestamptz not null default now(),
  match uuid references public.classe_match (id) on delete set null
);
create index if not exists classe_file_match on public.classe_file (match);

-- Votes sur l'ordre final : un par place humaine (pas d'identifiant de joueur ici). ordre = les 8 places, de la 1re à la dernière.
create table if not exists public.classe_vote (
  match uuid not null references public.classe_match (id) on delete cascade,
  place smallint not null,
  ordre smallint[] not null,
  envoye_le timestamptz not null default now(),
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
-- rang : entre humains, ce n'est plus à somme nulle. Le rang ne descend jamais sous 0. À relire par l'Équilibreur si besoin.
create or replace function public.classe_bareme(p_place integer) returns integer
language sql immutable set search_path = '' as $$
  select (array[40, 30, 20, 10, -10, -20, -30, -40])[p_place];
$$;
revoke all on function public.classe_bareme(integer) from public, anon, authenticated;
grant execute on function public.classe_bareme(integer) to authenticated; -- sans danger (aucune table) : le jeu peut l'afficher

-- ---------------------------------------------------------------- Fonctions internes (aucun joueur ne peut les appeler)
-- Écart de rang accepté selon l'attente
create or replace function public.classe_fenetre(p_entre timestamptz) returns integer
language sql stable set search_path = '' as $$
  select case when now() - p_entre >= interval '60 seconds' then 1000000
              else 150 + 100 * floor(extract(epoch from now() - p_entre) / 15)::integer end;
$$;

-- Clôture sans classement (annulé ou contesté) : seuls les joueurs partis perdent, avec la dernière place encore libre au
-- moment de leur départ (1er parti : 8e, 2e parti : 7e…), pour que fuir ne protège pas
create or replace function public.classe_clore(p_match uuid, p_etat text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_n integer; v_perte integer; v_k integer := 0; r record;
begin
  select count(*) into v_n from public.classe_match_joueur where match = p_match;
  for r in select place, joueur from public.classe_match_joueur
            where match = p_match and not bot and abandon_le is not null and joueur is not null order by abandon_le, place loop
    v_perte := public.classe_bareme(v_n - v_k); v_k := v_k + 1;
    update public.classe_match_joueur set points_gagnes = v_perte where match = p_match and place = r.place;
    update public.classe_rang set points = greatest(0, points + v_perte), parties = parties + 1, maj_le = now() where joueur = r.joueur;
  end loop;
  update public.classe_match_joueur set points_gagnes = coalesce(points_gagnes, 0) where match = p_match;
  update public.classe_match set etat = p_etat, fini_le = now(), compte = false where id = p_match;
end; $$;

-- Applique un ordre final (les 8 places, de la 1re à la dernière ; les bots n'ont pas de rang à mettre à jour). Appelée une seule fois par match (état vérifié sous le verrou).
create or replace function public.classe_appliquer(p_match uuid, p_ordre smallint[]) returns void
language plpgsql security definer set search_path = '' as $$
declare v_n integer := array_length(p_ordre, 1); v_compte boolean; v_delta integer; v_joueur uuid; v_parti boolean;
begin
  -- Plafond anti-complices : si deux joueurs de ce match ont déjà 3 matchs comptés ensemble aujourd'hui (heure de Paris),
  -- le match est joué mais ne donne pas de points (sauf la perte des joueurs partis).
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
    having count(*) >= 3);
  for i in 1 .. v_n loop
    select joueur, abandon_le is not null into v_joueur, v_parti
      from public.classe_match_joueur where match = p_match and place = p_ordre[i];
    v_delta := case when v_compte or v_parti then public.classe_bareme(i) else 0 end;
    update public.classe_match_joueur set rang_final = i, points_gagnes = v_delta where match = p_match and place = p_ordre[i];
    if v_joueur is not null and (v_compte or v_parti) then
      update public.classe_rang set points = greatest(0, points + v_delta), parties = parties + 1, maj_le = now() where joueur = v_joueur;
    end if;
  end loop;
  update public.classe_match set etat = 'fini', fini_le = now(), compte = v_compte where id = p_match;
end; $$;

-- Décide d'un match en cours d'après les votes des humains restants. Les humains partis (abandon, compte supprimé) sont
-- toujours mis à la fin, le dernier parti avant les autres (= la dernière place encore libre au moment du départ) ; leurs
-- votes ne comptent pas. Les bots gardent la place que leur donnent les votes. Il faut au moins 2/3 des humains restants
-- d'accord (au moins 2 ; 1 s'il n'en reste qu'un).
create or replace function public.classe_trancher(p_match uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_actifs integer; v_besoin integer; v_votes integer; v_partis smallint[]; v_ordre smallint[]; v_accord integer;
begin
  select count(*) filter (where not bot and abandon_le is null and joueur is not null) into v_actifs
    from public.classe_match_joueur where match = p_match;
  if v_actifs = 0 then perform public.classe_clore(p_match, 'annule'); return jsonb_build_object('etat', 'annule'); end if;
  select coalesce(array_agg(place order by abandon_le desc nulls last, place), '{}') into v_partis
    from public.classe_match_joueur where match = p_match and not bot and (abandon_le is not null or joueur is null);
  select t.o, count(*) into v_ordre, v_accord from (
    select array(select u.x from unnest(v.ordre) with ordinality as u(x, k) where u.x <> all (v_partis) order by u.k) || v_partis as o
      from public.classe_vote v
      join public.classe_match_joueur mj on mj.match = v.match and mj.place = v.place
     where v.match = p_match and not mj.bot and mj.abandon_le is null and mj.joueur is not null) t
   group by t.o order by count(*) desc limit 1;
  select count(*) into v_votes
    from public.classe_vote v join public.classe_match_joueur mj on mj.match = v.match and mj.place = v.place
   where v.match = p_match and not mj.bot and mj.abandon_le is null and mj.joueur is not null;
  v_besoin := case when v_actifs <= 1 then 1 else greatest(2, ceil(2.0 * v_actifs / 3)::integer) end;
  if coalesce(v_accord, 0) >= v_besoin then
    perform public.classe_appliquer(p_match, v_ordre);
    return jsonb_build_object('etat', 'fini');
  elsif v_votes >= v_actifs then
    perform public.classe_clore(p_match, 'conteste');
    return jsonb_build_object('etat', 'conteste');
  end if;
  return jsonb_build_object('etat', 'attente', 'votes', v_votes, 'besoin', v_besoin);
end; $$;

-- Ménage, à chaque appel : joueurs absents depuis 30 s, groupes tombés sous 3, départs, parties abandonnées depuis 45 min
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
    delete from public.classe_file where match = v_id;
    update public.classe_match set etat = 'en_cours', depart_le = now() where id = v_id;
  end loop;
  for v_id in select id from public.classe_match where etat = 'en_cours' and depart_le < now() - interval '45 minutes' loop
    perform public.classe_clore(v_id, 'annule');
  end loop;
  delete from public.classe_match where etat in ('fini', 'conteste', 'annule') and fini_le < now() - interval '7 days';
end; $$;

-- Appariement : du plus ancien au plus récent dans la file, rejoindre un groupe en compte à rebours qui a de la place,
-- sinon former un groupe d'au moins 3 (8 au plus) de rang proche. Appelée sous le verrou, après classe_nettoyer().
create or replace function public.classe_apparier() returns void
language plpgsql security definer set search_path = '' as $$
declare p record; v_f public.classe_file; v_m uuid; v_groupe uuid[];
begin
  for p in select joueur from public.classe_file where match is null order by entre_le, joueur loop
    select * into v_f from public.classe_file where joueur = p.joueur and match is null;
    if not found then continue; end if; -- pris entre-temps dans un groupe
    v_m := null;
    select m.id into v_m from public.classe_match m
     where m.etat = 'rassemble' and m.depart_le > now()
       and (select count(*) from public.classe_file f where f.match = m.id) < 8
       and abs(m.reference - v_f.points) <= greatest(public.classe_fenetre(v_f.entre_le),
             (select public.classe_fenetre(min(f.entre_le)) from public.classe_file f where f.match = m.id))
     order by abs(m.reference - v_f.points), m.cree_le limit 1;
    if v_m is not null then
      update public.classe_file set match = v_m where joueur = v_f.joueur;
      continue;
    end if;
    select array_agg(t.joueur) into v_groupe from (
      select f.joueur from public.classe_file f
       where f.match is null
         and abs(f.points - v_f.points) <= greatest(public.classe_fenetre(v_f.entre_le), public.classe_fenetre(f.entre_le))
       order by (f.joueur = v_f.joueur) desc, f.entre_le, f.joueur
       limit 8) t;
    if coalesce(array_length(v_groupe, 1), 0) >= 3 then
      insert into public.classe_match (reference, depart_le) values (v_f.points, now() + interval '20 seconds') returning id into v_m;
      update public.classe_file set match = v_m where joueur = any (v_groupe);
    end if;
  end loop;
end; $$;

-- Ce que le jeu affiche : file, groupe en compte à rebours, partie (avec le code et les pseudos), ou rien (+ dernier résultat)
create or replace function public.classe_etat_de(p_joueur uuid) returns jsonb
language plpgsql security definer set search_path = '' stable as $$
declare v_m public.classe_match; v_id uuid; v_place smallint; v_f public.classe_file; v_points integer; v_dernier jsonb;
begin
  select points into v_points from public.classe_rang where joueur = p_joueur;
  select mj.match, mj.place into v_id, v_place
    from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = p_joueur and m.etat = 'en_cours' and mj.abandon_le is null
   limit 1;
  if v_place is not null then
    select * into v_m from public.classe_match where id = v_id;
    return jsonb_build_object('etat', 'partie', 'match', v_m.id, 'code', v_m.code, 'moi', v_place, 'mes_points', v_points,
      'debut', v_m.depart_le, 'resultat_des', v_m.depart_le + interval '3 minutes',
      'joueurs', (select jsonb_agg(jsonb_build_object('place', mj.place, 'bot', mj.bot,
                                                      'id', case when mj.bot then 'bot-' || (mj.place - (select count(*) from public.classe_match_joueur h where h.match = mj.match and not h.bot)) else 'joueur-' || mj.place end,
                                                      'pseudo', case when mj.bot then null else coalesce(pr.pseudo, '—') end,
                                                      'parti', not mj.bot and (mj.abandon_le is not null or mj.joueur is null)) order by mj.place)
                    from public.classe_match_joueur mj left join public.profil pr on pr.id = mj.joueur
                   where mj.match = v_m.id),
      'mon_vote', exists (select 1 from public.classe_vote v where v.match = v_m.id and v.place = v_place));
  end if;
  select * into v_f from public.classe_file where joueur = p_joueur;
  if found then
    if v_f.match is not null then
      select * into v_m from public.classe_match where id = v_f.match;
      return jsonb_build_object('etat', 'rassemble', 'mes_points', v_points, 'max', 8,
        'joueurs', (select count(*) from public.classe_file where match = v_f.match),
        'depart_dans', greatest(0, ceil(extract(epoch from v_m.depart_le - now())))::integer);
    end if;
    return jsonb_build_object('etat', 'file', 'mes_points', v_points, 'besoin', 3,
      'attente', floor(extract(epoch from now() - v_f.entre_le))::integer,
      'proches', (select count(*) from public.classe_file f
                   where f.match is null and f.joueur <> p_joueur
                     and abs(f.points - v_f.points) <= greatest(public.classe_fenetre(v_f.entre_le), public.classe_fenetre(f.entre_le))));
  end if;
  select jsonb_build_object('match', m.id, 'etat', m.etat, 'compte', m.compte, 'rang', mj.rang_final, 'points', mj.points_gagnes,
                            'parti', mj.abandon_le is not null)
    into v_dernier
    from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = p_joueur and (m.etat in ('fini', 'conteste', 'annule') and m.fini_le > now() - interval '15 minutes'
                                   or m.etat = 'en_cours' and mj.abandon_le is not null)
   order by coalesce(m.fini_le, m.depart_le) desc limit 1;
  return jsonb_build_object('etat', 'aucun', 'mes_points', v_points, 'dernier', v_dernier);
end; $$;

revoke all on function public.classe_fenetre(timestamptz) from public, anon, authenticated;
revoke all on function public.classe_clore(uuid, text) from public, anon, authenticated;
revoke all on function public.classe_appliquer(uuid, smallint[]) from public, anon, authenticated;
revoke all on function public.classe_trancher(uuid) from public, anon, authenticated;
revoke all on function public.classe_nettoyer() from public, anon, authenticated;
revoke all on function public.classe_apparier() from public, anon, authenticated;
revoke all on function public.classe_etat_de(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------- Fonctions des joueurs (authenticated seulement)
-- Entrer dans la file (ou y rester). Refusé si on est déjà dans une partie classée en cours.
create or replace function public.classe_rejoindre() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_points integer;
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  if exists (select 1 from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
              where mj.joueur = v_uid and m.etat = 'en_cours' and mj.abandon_le is null) then
    raise exception 'deja_en_partie';
  end if;
  insert into public.classe_rang (joueur) values (v_uid) on conflict (joueur) do nothing;
  select points into v_points from public.classe_rang where joueur = v_uid;
  insert into public.classe_file (joueur, points) values (v_uid, v_points)
    on conflict (joueur) do update set vu_le = now();
  perform public.classe_nettoyer();
  perform public.classe_apparier();
  return public.classe_etat_de(v_uid);
end; $$;

-- Battement (~ toutes les 3 s pendant l'attente, ~ toutes les 10 s en partie) : « je suis là », puis l'état à afficher
create or replace function public.classe_battre() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  update public.classe_file set vu_le = now() where joueur = v_uid;
  update public.classe_match_joueur set vu_le = now()
   where joueur = v_uid and match in (select id from public.classe_match where etat = 'en_cours');
  perform public.classe_nettoyer();
  perform public.classe_apparier();
  return public.classe_etat_de(v_uid);
end; $$;

-- Annuler la recherche ; en partie : abandonner (compté dernier parmi les joueurs encore là à ce moment)
create or replace function public.classe_quitter() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_match uuid;
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  delete from public.classe_file where joueur = v_uid;
  select mj.match into v_match from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = v_uid and m.etat = 'en_cours' and mj.abandon_le is null limit 1;
  if v_match is not null then
    update public.classe_match_joueur set abandon_le = now() where match = v_match and joueur = v_uid;
    perform public.classe_trancher(v_match); -- peut conclure (votes déjà là) ou annuler (plus personne)
  end if;
  perform public.classe_nettoyer();
  return public.classe_etat_de(v_uid);
end; $$;

-- Rendre l'ordre final vu par ce joueur : p_ordre = les 8 places du match (humains et bots), de la 1re à la dernière.
-- Contrôles : connecté, joueur de ce match, pas parti, match en cours, au moins 3 min après le départ, permutation exacte,
-- un seul envoi. Les points sont appliqués une seule fois (classe_appliquer, sous le verrou et l'état « en_cours »).
create or replace function public.classe_rendre_resultat(p_match uuid, p_ordre smallint[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_m public.classe_match; v_place smallint; v_parti boolean; v_n integer; v_r jsonb;
begin
  if v_uid is null then raise exception 'non_connecte'; end if;
  perform pg_advisory_xact_lock(7024122601);
  select place, abandon_le is not null into v_place, v_parti
    from public.classe_match_joueur where match = p_match and joueur = v_uid;
  if v_place is null then raise exception 'pas_dans_ce_match'; end if;
  select * into v_m from public.classe_match where id = p_match for update;
  if v_m.etat <> 'en_cours' then raise exception 'match_termine'; end if;
  if v_parti then raise exception 'abandonne'; end if;
  if now() < v_m.depart_le + interval '3 minutes' then raise exception 'trop_tot'; end if;
  select count(*) into v_n from public.classe_match_joueur where match = p_match;
  if p_ordre is null or coalesce(array_ndims(p_ordre), 0) <> 1 or coalesce(array_length(p_ordre, 1), 0) <> v_n
     or (select array_agg(x order by x) from unnest(p_ordre) as x)
        is distinct from (select array_agg(g::smallint order by g) from generate_series(1, v_n) as g) then
    raise exception 'ordre_invalide';
  end if;
  insert into public.classe_vote (match, place, ordre) values (p_match, v_place, p_ordre) on conflict (match, place) do nothing;
  if not found then raise exception 'deja_envoye'; end if;
  v_r := public.classe_trancher(p_match);
  return v_r || jsonb_build_object('moi', (select jsonb_build_object('rang', rang_final, 'points', points_gagnes)
                                             from public.classe_match_joueur where match = p_match and place = v_place));
end; $$;

revoke all on function public.classe_rejoindre() from public, anon, authenticated;
revoke all on function public.classe_battre() from public, anon, authenticated;
revoke all on function public.classe_quitter() from public, anon, authenticated;
revoke all on function public.classe_rendre_resultat(uuid, smallint[]) from public, anon, authenticated;
grant execute on function public.classe_rejoindre() to authenticated;
grant execute on function public.classe_battre() to authenticated;
grant execute on function public.classe_quitter() to authenticated;
grant execute on function public.classe_rendre_resultat(uuid, smallint[]) to authenticated;

-- ---------------------------------------------------------------- Suppression de compte
-- supprimer_mon_compte() (schema.sql) efface auth.users : classe_rang et classe_file partent avec (cascade) ;
-- dans un match, la ligne du joueur reste avec joueur = NULL (compté parti, dernier), sans e-mail ni pseudo ;
-- ses votes ne portent que des numéros de place. L'historique des matchs est effacé après 7 jours.
