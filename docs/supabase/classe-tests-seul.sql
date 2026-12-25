-- Contrôles du 25/12 (classe.sql) : points des bots, file avant une partie déjà rendue, joueur resté seul. À coller dans le SQL Editor APRÈS classe.sql.
-- Tout se passe dans UNE transaction annulée à la fin (rollback) : joueurs fictifs (@example.com), rien ne reste.
-- Chaque contrôle affiche « ok : … » ; le premier qui échoue arrête tout avec « ÉCHEC : … ».
-- Dernière ligne attendue : « TOUS LES CONTRÔLES SONT PASSÉS ».
-- Lancé en local par outils/classe-pglite.mjs (PGlite). À relancer dans le SQL Editor avant l'installation si besoin.
-- Le temps : dans une transaction, now() ne bouge pas (les départs et les envois, eux, prennent l'heure réelle). Les attentes
-- (30 s, 20 s, 90 s, 3 min, 45 min, 60 s) sont simulées en reculant les heures enregistrées (en tant que postgres).
-- Envois : 8 cases, une par place du match (1 à N humains dans l'ordre d'arrivée, puis les bots), NULL = encore en jeu.

begin;

-- ---------------------------------------------------------------- Outils du test (temporaires)
create function pg_temp.u(i integer) returns uuid language sql immutable as
$$ select ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid $$;

-- Exécute p_sql (une requête qui renvoie UNE valeur jsonb) en tant que joueur p_qui (rôle authenticated, ou anon) ;
-- une erreur est renvoyée sous la forme {"erreur": "message"}.
create function pg_temp.comme(p_qui uuid, p_sql text, p_role text default 'authenticated') returns jsonb language plpgsql as $$
declare v_r jsonb; v_role text := current_user;
begin
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', case when p_qui is null then '' else jsonb_build_object('sub', p_qui, 'role', p_role)::text end, true);
  perform set_config('role', p_role, true);
  begin
    execute p_sql into v_r;
  exception when others then
    v_r := jsonb_build_object('erreur', sqlerrm);
  end;
  perform set_config('role', v_role, true);
  return coalesce(v_r, 'null'::jsonb);
end $$;

create function pg_temp.ok(p_cond boolean, p_nom text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'ÉCHEC : %', p_nom; end if;
  raise notice 'ok : %', p_nom;
end $$;

-- Envoi des places par le joueur i
create function pg_temp.envoi(i integer, p_m uuid, p_places text) returns jsonb language sql as
$$ select pg_temp.comme(pg_temp.u(i), format('select public.classe_rendre_resultat(%L, %L)', p_m, p_places)) $$;

create function pg_temp.quitte(i integer) returns jsonb language sql as
$$ select pg_temp.comme(pg_temp.u(i), 'select public.classe_quitter()') $$;

-- Les joueurs p (rangs proches) entrent dans la file et attendent assez pour partir (31 s, ou 61 s s'ils sont moins de 3) ;
-- renvoie le match, départ reculé de 4 min
create function pg_temp.lancer(p integer[]) returns uuid language plpgsql as $$
declare i integer; v_m uuid;
begin
  foreach i in array p loop perform pg_temp.comme_u(i, 'select public.classe_rejoindre()'); end loop;
  update public.classe_file set entre_le = now() - case when cardinality(p) >= 3 then interval '31 seconds' else interval '61 seconds' end
   where joueur in (select pg_temp.u(x) from unnest(p) x);
  perform pg_temp.comme_u(p[1], 'select public.classe_battre()');
  select mj.match into v_m from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = pg_temp.u(p[1]) and m.etat = 'en_cours' order by m.cree_le desc, m.depart_le desc limit 1;
  if v_m is null or (select count(*) from public.classe_match_joueur where match = v_m and not bot) <> cardinality(p) then
    raise exception 'ÉCHEC : groupe mal formé pour %', p;
  end if;
  update public.classe_match set depart_le = now() - interval '4 minutes' where id = v_m;
  return v_m;
end $$;

create function pg_temp.comme_u(i integer, p_sql text) returns jsonb language sql as
$$ select pg_temp.comme(pg_temp.u(i), p_sql) $$;

create function pg_temp.points(i integer) returns integer language sql as
$$ select points from public.classe_rang where joueur = pg_temp.u(i) $$;
create function pg_temp.rang(p_m uuid, p_place integer) returns integer language sql as
$$ select rang_final from public.classe_match_joueur where match = p_m and place = p_place $$;

-- Joueurs fictifs 1 à 14 (le déclencheur de schema.sql leur crée un profil « zz_classe_N »)
insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'classe-essai-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_classe_' || i),
       'authenticated', 'authenticated', now(), now()
  from generate_series(1, 14) as i;

-- File vide pour le test (annulé à la fin)
delete from public.classe_file;
insert into public.classe_rang (joueur, points) values (pg_temp.u(12), 200), (pg_temp.u(13), 400);

-- Quitter à t secondes après le départ (heure de sortie reculée ; le numéro d'ordre de classe_quitter est gardé)
create function pg_temp.quitte_a(i integer, p_m uuid, t integer) returns void language plpgsql as $$
begin
  perform pg_temp.quitte(i);
  update public.classe_match_joueur set abandon_le = (select depart_le from public.classe_match where id = p_m) + make_interval(secs => t)
   where match = p_m and joueur = pg_temp.u(i);
end $$;
create function pg_temp.pts_match(p_m uuid, p_place integer) returns integer language sql as
$$ select points_gagnes from public.classe_match_joueur where match = p_m and place = p_place $$;
create function pg_temp.solo(i integer) returns integer language sql as
$$ select points_solo from public.classe_rang where joueur = pg_temp.u(i) $$;

-- ---------------------------------------------------------------- S1. Deux joueurs, l'un part à 10 s puis à 70 s
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[1, 2]);
  perform pg_temp.quitte_a(2, v_m, 10);
  perform pg_temp.ok(public.classe_seul(v_m), 'S1a parti à 10 s : un seul humain effectif');
  r := pg_temp.envoi(1, v_m, '{1,5,2,3,4,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 1) = 1 and pg_temp.pts_match(v_m, 1) = 40 and pg_temp.solo(1) = 40,
                     'S1b resté seul, 1er : +40 comme une partie solo (cumul solo +40)');
  perform pg_temp.ok(pg_temp.rang(v_m, 2) = 8 and pg_temp.pts_match(v_m, 2) = -40, 'S1c le parti reste puni : 8e, −40');
  v_m := pg_temp.lancer(array[3, 4]);
  perform pg_temp.quitte_a(4, v_m, 70);
  perform pg_temp.ok(not public.classe_seul(v_m), 'S1d parti à 70 s : deux humains effectifs');
  r := pg_temp.envoi(3, v_m, '{1,5,2,3,4,6,7,8}');
  -- (25/12 : avant, ramené à la 7e place, 0 point ; maintenant sa place annoncée, barème normal, hors cumul solo)
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.pts_match(v_m, 1) = 40 and pg_temp.rang(v_m, 1) = 1 and pg_temp.solo(3) = 0,
                     'S1e parti à 70 s : seul témoin de lui-même, sa place annoncée (1er, +40), pas dans le cumul solo');
  perform pg_temp.ok(pg_temp.pts_match(v_m, 2) = -40, 'S1f le parti à 70 s : −40');
end $$;

-- ---------------------------------------------------------------- S2. Trois joueurs, deux partent tôt
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[5, 6, 7]);
  perform pg_temp.quitte_a(6, v_m, 5);
  perform pg_temp.quitte_a(7, v_m, 20);
  perform pg_temp.ok(public.classe_seul(v_m), 'S2a deux partis avant 60 s : seul effectif');
  r := pg_temp.envoi(5, v_m, '{2,4,1,3,5,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 1) = 2 and pg_temp.pts_match(v_m, 1) = 30, 'S2b 2e annoncé : 2e, +30');
  perform pg_temp.ok(pg_temp.pts_match(v_m, 2) < 0 and pg_temp.pts_match(v_m, 3) < 0 and pg_temp.rang(v_m, 2) = 8 and pg_temp.rang(v_m, 3) = 7,
                     'S2c les deux partis : 8e et 7e, en perte');
  r := pg_temp.envoi(5, v_m, '{2,4,1,3,5,6,7,8}');
  perform pg_temp.ok(r->>'erreur' = 'match_termine', 'S2d rien à renvoyer après la décision');
end $$;

-- ---------------------------------------------------------------- S3. Deuxième compte complice : pas plus qu'une vraie partie solo
do $$ declare v_m uuid; v_s uuid; r jsonb; v_avant integer; begin
  v_avant := coalesce(pg_temp.points(9), 0);
  v_m := pg_temp.lancer(array[9, 14]);            -- 14 = le complice, qui part tout de suite
  perform pg_temp.quitte_a(14, v_m, 2);
  r := pg_temp.envoi(9, v_m, '{1,8,2,3,4,5,6,7}');
  v_s := pg_temp.lancer(array[8]);                -- vraie partie solo, même annonce
  r := pg_temp.envoi(8, v_s, '{1,2,3,4,5,6,7,8}');
  perform pg_temp.ok(pg_temp.pts_match(v_m, 1) = pg_temp.pts_match(v_s, 1) and pg_temp.pts_match(v_m, 1) = 40,
                     'S3a avec un complice parti : exactement les points d''une partie solo (+40)');
  perform pg_temp.ok(pg_temp.pts_match(v_m, 2) = -40, 'S3b le complice perd 40');
end $$;

-- ---------------------------------------------------------------- S4. Même force de bots vue par tous les joueurs du match
do $$ declare v_m uuid; a jsonb; b jsonb; begin
  v_m := pg_temp.lancer(array[12, 13]);           -- 200 et 400 points
  a := pg_temp.comme_u(12, 'select public.classe_battre()');
  b := pg_temp.comme_u(13, 'select public.classe_battre()');
  perform pg_temp.ok((select points_bots from public.classe_match where id = v_m) = 300, 'S4a points des bots = moyenne des humains (300)');
  perform pg_temp.ok((a->>'points_bots')::integer = 300 and (b->>'points_bots')::integer = 300, 'S4b les deux joueurs reçoivent 300');
  perform pg_temp.ok((select bool_and((j->>'points')::integer = 300) from jsonb_array_elements(a->'joueurs') j where (j->>'bot')::boolean)
                     and (select bool_and(j->'points' = 'null'::jsonb) from jsonb_array_elements(a->'joueurs') j where not (j->>'bot')::boolean)
                     and a->'joueurs' = b->'joueurs', 'S4c chaque bot porte 300 points, même liste chez les deux ; rien pour les humains');
end $$;

-- ---------------------------------------------------------------- S5. Nouvelle recherche pendant une décision
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[10, 11]);
  r := pg_temp.envoi(10, v_m, '{8,null,null,null,null,null,null,null}'); -- 10 éliminé, 11 joue encore
  perform pg_temp.ok(r->>'etat' = 'attente', 'S5a 10 éliminé : on attend 11');
  r := pg_temp.comme_u(10, 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'partie', 'S5b sans nouvelle recherche : sa partie (résultat en attente)');
  r := pg_temp.comme_u(10, 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'etat' = 'file', 'S5c il relance une recherche : « file » (et plus la partie déjà rendue)');
  r := pg_temp.comme_u(10, 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'file', 'S5d au battement suivant : toujours la file');
  r := pg_temp.comme_u(11, 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'partie', 'S5e l''autre joueur garde sa partie');
  perform pg_temp.envoi(11, v_m, '{8,1,2,3,4,5,6,7}');
  perform pg_temp.ok((select etat from public.classe_match where id = v_m) = 'fini' and pg_temp.rang(v_m, 1) = 8, 'S5f le match se décide pendant que 10 cherche');
  perform pg_temp.quitte(10);
end $$;

-- ---------------------------------------------------------------- S6. Délai solo (45 s) aussi pour le seul effectif
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[1, 2]);
  update public.classe_match set depart_le = now() - interval '20 seconds' where id = v_m;
  perform pg_temp.quitte_a(2, v_m, 5);
  r := pg_temp.envoi(1, v_m, '{1,5,2,3,4,6,7,8}');
  perform pg_temp.ok(r->>'erreur' = 'trop_tot', 'S6a seul effectif à 20 s : trop tôt');
  update public.classe_match set depart_le = now() - interval '50 seconds' where id = v_m;
  update public.classe_match_joueur set abandon_le = now() - interval '45 seconds' where match = v_m and joueur = pg_temp.u(2);
  r := pg_temp.envoi(1, v_m, '{1,5,2,3,4,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'attente', 'S6b à 50 s : accepté (décision à 3 min)');
end $$;

do $$ begin raise notice 'JOUEUR RESTÉ SEUL : TOUS LES CONTRÔLES SONT PASSÉS'; end $$;

rollback;
