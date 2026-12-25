-- Contrôles de classe.sql (24/12/2026, révisés le soir). À coller dans le SQL Editor APRÈS classe.sql.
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
delete from public.classe_match where etat = 'rassemble';
insert into public.classe_rang (joueur, points) values (pg_temp.u(8), 100), (pg_temp.u(10), 900), (pg_temp.u(11), 900);

-- ---------------------------------------------------------------- 1. Identité et points
do $$ declare r jsonb; begin
  r := pg_temp.comme(null, 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'erreur' = 'non_connecte', '1a sans connexion : refusé');
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'etat' = 'file', '1b le joueur 1 entre dans la file');
  perform pg_temp.ok((select points from public.classe_file where joueur = pg_temp.u(1)) = 0, '1c points lus dans classe_rang (0)');
  perform pg_temp.ok(not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                                  where n.nspname = 'public' and p.proname in ('classe_rejoindre', 'classe_battre', 'classe_quitter')
                                    and p.pronargs > 0 and not (p.proname in ('classe_battre', 'classe_quitter') and p.pronargs = 1 and p.proargnames = '{p_places}'::text[] and p.proargtypes::text = ('smallint[]'::regtype::oid)::text)), '1d aucun paramètre d''identité ni de points (25/12 : seulement la liste des places, p_places)');
  perform pg_temp.ok(not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                                  where n.nspname = 'public' and p.proname = 'classe_rendre_resultat'
                                    and pg_get_function_arguments(p.oid) <> 'p_match uuid, p_places smallint[]'),
                     '1e rendre_resultat : seulement le match et les places');
end $$;

-- ---------------------------------------------------------------- 2. Droits
do $$ declare r jsonb; t text; f text; begin
  foreach t in array array['public.classe_rang', 'public.classe_match', 'public.classe_match_joueur', 'public.classe_file', 'public.classe_vote'] loop
    perform pg_temp.ok((select relrowsecurity from pg_class where oid = t::regclass), '2a RLS active : ' || t);
    perform pg_temp.ok(not has_table_privilege('authenticated', t, 'INSERT, UPDATE, DELETE, TRUNCATE'), '2b aucune écriture directe : ' || t);
    perform pg_temp.ok(not has_table_privilege('anon', t, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE'), '2c rien pour anon : ' || t);
    if t <> 'public.classe_rang' then
      perform pg_temp.ok(not has_table_privilege('authenticated', t, 'SELECT'), '2d pas de lecture directe : ' || t);
    end if;
  end loop;
  foreach f in array array['public.classe_fenetre(timestamptz)', 'public.classe_places_valides(smallint[])', 'public.classe_places_partis(uuid)',
                           'public.classe_clore(uuid, text)', 'public.classe_appliquer(uuid, smallint[], integer[])', 'public.classe_min_humains()', 'public.classe_duree_min_solo()', 'public.classe_avant(bigint, timestamptz, bigint, timestamptz)', 'public.classe_trancher(uuid)',
                           'public.classe_nettoyer()', 'public.classe_apparier()', 'public.classe_etat_de(uuid)'] loop
    perform pg_temp.ok(not has_function_privilege('authenticated', f, 'EXECUTE') and not has_function_privilege('anon', f, 'EXECUTE'),
                       '2e fonction interne non appelable : ' || f);
  end loop;
  foreach f in array array['public.classe_rejoindre()', 'public.classe_battre(smallint[])', 'public.classe_quitter(smallint[])', 'public.classe_rendre_resultat(uuid, smallint[])'] loop
    perform pg_temp.ok(has_function_privilege('authenticated', f, 'EXECUTE') and not has_function_privilege('anon', f, 'EXECUTE'),
                       '2f joueurs connectés seulement : ' || f);
  end loop;
  perform pg_temp.ok(not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                                  where n.nspname = 'public' and p.proname like 'classe\_%'
                                    and p.proname not in ('classe_bareme', 'classe_fenetre', 'classe_places_valides', 'classe_avant', 'classe_min_humains', 'classe_duree_min_solo')
                                    and (not p.prosecdef or not ('search_path=""' = any (coalesce(p.proconfig, '{}'))))),
                     '2g security definer et search_path vide partout');
  r := pg_temp.comme(pg_temp.u(1), 'select to_jsonb(count(*)) from public.classe_file');
  perform pg_temp.ok(r ? 'erreur', '2h lecture de la file refusée');
  r := pg_temp.comme(pg_temp.u(1), 'update public.classe_rang set points = 9999 returning to_jsonb(points)');
  perform pg_temp.ok(r ? 'erreur', '2i se donner des points : refusé');
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_apparier()::text::jsonb');
  perform pg_temp.ok(r ? 'erreur', '2j apparier() refusée au joueur');
  r := pg_temp.comme(pg_temp.u(1), 'select to_jsonb(count(*)) from public.classe_rang');
  perform pg_temp.ok(r = '1'::jsonb, '2k le joueur ne lit que SON rang');
  r := pg_temp.comme(null, 'select public.classe_battre()', 'anon');
  perform pg_temp.ok(r ? 'erreur', '2l anon ne peut pas appeler');
end $$;

-- ---------------------------------------------------------------- 3. Appariement (Louis, 24/12 18 h : 8 tout de suite, 3 et plus à 30 s, 60 s même seul)
-- Fonctions des helpers utilisées ici : vieillir(i, s) recule l'entrée dans la file du joueur i de s secondes.
create function pg_temp.vieillir(p integer[], s integer) returns void language sql as
$$ update public.classe_file set entre_le = now() - make_interval(secs => s) where joueur in (select pg_temp.u(x) from unnest(p) x) $$;
create function pg_temp.match_de(i integer) returns uuid language sql as
$$ select mj.match from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
    where mj.joueur = pg_temp.u(i) and m.etat = 'en_cours' order by m.cree_le desc limit 1 $$;
create function pg_temp.nb_bots(p_m uuid) returns integer language sql as
$$ select count(*)::integer from public.classe_match_joueur where match = p_m and bot $$;
do $$ declare r jsonb; v_m uuid; i integer; begin
  r := pg_temp.comme(pg_temp.u(2), 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'joueurs')::int = 2 and (r->>'max')::int = 8 and not r ? 'besoin' and not r ? 'depart_dans',
                     '3a deux joueurs : « 2 / 8 joueurs trouvés », ni minimum ni compte à rebours dans la réponse');
  r := pg_temp.comme(pg_temp.u(3), 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'joueurs')::int = 3, '3b trois joueurs à 0 s : on cherche encore (3 / 8)');
  perform pg_temp.vieillir(array[1, 2, 3], 10);
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'attente')::int = 10, '3c trois joueurs à 10 s : attente jusqu''à 30 s');
  perform pg_temp.vieillir(array[1, 2, 3], 29);
  perform pg_temp.quitte(3);
  perform pg_temp.vieillir(array[1, 2], 31);
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'joueurs')::int = 2, '3d un des trois annule juste avant 30 s : à 2, on attend encore');
  perform pg_temp.vieillir(array[1, 2], 40);
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'file', '3e deux joueurs à 40 s : on attend');
  perform pg_temp.vieillir(array[1, 2], 45);
  r := pg_temp.comme(pg_temp.u(3), 'select public.classe_rejoindre()');
  v_m := pg_temp.match_de(1);
  perform pg_temp.ok(r->>'etat' = 'partie' and v_m is not null and pg_temp.nb_bots(v_m) = 5
                     and (select humains from public.classe_match where id = v_m) = 3,
                     '3f le 3e arrive à 45 s : départ immédiat, 3 humains + 5 bots');
  perform pg_temp.ok((select array_agg(place order by place) from public.classe_match_joueur where match = v_m) = '{1,2,3,4,5,6,7,8}'
                     and (select place from public.classe_match_joueur where match = v_m and joueur = pg_temp.u(1)) in (1, 2)
                     and (select place from public.classe_match_joueur where match = v_m and joueur = pg_temp.u(3)) = 3,
                     '3g 8 places sans trou ; le dernier arrivé a la dernière place humaine');
  perform pg_temp.ok(not exists (select 1 from public.classe_file where joueur in (pg_temp.u(1), pg_temp.u(2), pg_temp.u(3))), '3h les partants quittent la file');
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'erreur' = 'deja_en_partie', '3i un joueur dans un seul match');
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'partie' and (r->>'compte')::boolean, '3j en partie : l''état dit « compte pour le classement »');
  -- 8 vrais joueurs avant 30 s : départ immédiat, sans bot
  for i in 4 .. 10 loop perform pg_temp.comme(pg_temp.u(i), 'select public.classe_rejoindre()'); end loop; -- 10 a 900 pts (loin) : pas dans ce groupe
  perform pg_temp.ok(pg_temp.match_de(4) is null, '3k 6 joueurs proches à 0 s : on cherche encore');
  perform pg_temp.comme(pg_temp.u(12), 'select public.classe_rejoindre()');
  r := pg_temp.comme(pg_temp.u(13), 'select public.classe_rejoindre()');
  v_m := pg_temp.match_de(4);
  perform pg_temp.ok(v_m is not null and pg_temp.nb_bots(v_m) = 0 and (select humains from public.classe_match where id = v_m) = 8
                     and pg_temp.match_de(13) = v_m and pg_temp.match_de(10) is null,
                     '3l 8 vrais joueurs avant 30 s : départ immédiat, aucun bot ; le joueur de rang éloigné attend');
  -- rangs éloignés : 10 (900 pts) et 11 (900) avec 14 (0) ; à 60 s tous réunis
  perform pg_temp.comme(pg_temp.u(14), 'select public.classe_rejoindre()');
  perform pg_temp.vieillir(array[10, 14], 59);
  r := pg_temp.comme(pg_temp.u(14), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'joueurs')::int = 1, '3m deux rangs éloignés à 59 s : chacun seul, on attend (1 / 8)');
  perform pg_temp.vieillir(array[10, 14], 60);
  r := pg_temp.comme(pg_temp.u(14), 'select public.classe_battre()');
  v_m := pg_temp.match_de(14);
  perform pg_temp.ok(r->>'etat' = 'partie' and pg_temp.match_de(10) = v_m and pg_temp.nb_bots(v_m) = 6,
                     '3n à 60 s, rangs éloignés réunis : 2 humains + 6 bots');
  -- un seul joueur : 59 s on attend, 60 s il part seul contre 7 bots ; un autre annule à 59 s
  perform pg_temp.comme(pg_temp.u(11), 'select public.classe_rejoindre()');
  perform pg_temp.vieillir(array[11], 59);
  r := pg_temp.comme(pg_temp.u(11), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'file', '3o seul à 59 s : on attend');
  r := pg_temp.quitte(11);
  perform pg_temp.ok(r->>'etat' = 'aucun' and pg_temp.match_de(11) is null, '3p seul, il annule à 59 s : pas de match');
  perform pg_temp.comme(pg_temp.u(11), 'select public.classe_rejoindre()');
  perform pg_temp.vieillir(array[11], 60);
  r := pg_temp.comme(pg_temp.u(11), 'select public.classe_battre()');
  v_m := pg_temp.match_de(11);
  perform pg_temp.ok(r->>'etat' = 'partie' and pg_temp.nb_bots(v_m) = 7 and (select humains from public.classe_match where id = v_m) = 1
                     and (r->>'compte')::boolean, '3q seul à 60 s : il part contre 7 bots, et la partie compte');
end $$;

-- 3 bis. On efface les matchs de la section 3 (rien n'a été joué) et on remet en place les deux matchs utilisés plus bas :
-- joueurs 1, 3, 4, 5, 6, 7, 8 (places 1 à 7) + 1 bot ; puis 9 (place 1), 10 et 11 (900 pts, réunis après 60 s) + 5 bots.
do $$ declare v_m uuid; begin
  delete from public.classe_match where etat = 'en_cours';
  delete from public.classe_file;
  v_m := pg_temp.lancer(array[1, 3, 4, 5, 6, 7, 8]);
  perform pg_temp.ok((select array_agg(joueur order by place) from public.classe_match_joueur where match = v_m and not bot)
                       = array[pg_temp.u(1), pg_temp.u(3), pg_temp.u(4), pg_temp.u(5), pg_temp.u(6), pg_temp.u(7), pg_temp.u(8)]
                     and pg_temp.nb_bots(v_m) = 1, '3r 7 vrais joueurs à 30 s : places 1 à 7 dans l''ordre d''arrivée, 1 bot');
  update public.classe_match set depart_le = now() where id = v_m; -- parti à l'instant (la section 5 attend les 3 min)
  perform pg_temp.comme(pg_temp.u(9), 'select public.classe_rejoindre()');
  perform pg_temp.comme(pg_temp.u(10), 'select public.classe_rejoindre()');
  perform pg_temp.comme(pg_temp.u(11), 'select public.classe_rejoindre()');
  perform pg_temp.vieillir(array[9], 62); perform pg_temp.vieillir(array[10, 11], 61);
  perform pg_temp.comme(pg_temp.u(9), 'select public.classe_battre()');
  v_m := pg_temp.match_de(9);
  perform pg_temp.ok(pg_temp.match_de(10) = v_m and pg_temp.match_de(11) = v_m and pg_temp.nb_bots(v_m) = 5
                     and (select place from public.classe_match_joueur where match = v_m and joueur = pg_temp.u(9)) = 1,
                     '3s rangs éloignés après 60 s : 9 (hôte), 10 et 11 + 5 bots');
end $$;

-- ---------------------------------------------------------------- 4. Code du salon et pseudos
do $$ declare r1 jsonb; r9 jsonb; r2 jsonb; begin
  r1 := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  r9 := pg_temp.comme(pg_temp.u(9), 'select public.classe_battre()');
  r2 := pg_temp.comme(pg_temp.u(2), 'select public.classe_battre()');
  perform pg_temp.ok(r1->>'code' ~ '^[0-9a-f]{64}$', '4a code long (64 caractères) et tiré au hasard');
  perform pg_temp.ok(r1->>'code' <> r9->>'code', '4b chaque match a son code');
  perform pg_temp.ok(r2->>'etat' = 'aucun' and not (r2 ? 'code'), '4c hors du match : pas de code');
  perform pg_temp.ok(jsonb_array_length(r1->'joueurs') = 8 and r1->'joueurs'->0->>'pseudo' = 'zz_classe_1', '4d pseudos affichés');
  perform pg_temp.ok((r1->'joueurs'->7->>'bot')::boolean and r1->'joueurs'->7->>'id' = 'bot-1', '4e le bot a son identifiant');
  perform pg_temp.ok(position('@' in r1::text) = 0 and position('@' in r9::text) = 0, '4f aucun e-mail exposé');
end $$;

-- ---------------------------------------------------------------- 5. Résultat (POINT 2 : éliminé qui sort, parti)
-- Match à 8 places : 1 à 7 = joueurs 1, 3, 4, 5, 6, 7, 8 (le joueur 8 a 100 pts), place 8 = bot.
-- Ce qui s'est passé (multi.js) : le joueur 8 (place 7) ferme le jeu tôt, un bot le remplace et finit 6e. Le joueur 7 (place 6)
-- est éliminé 8e, puis le joueur 6 (place 5) 7e ; tous deux rendent leurs places puis ferment le jeu. À la fin :
-- place 2 = 1er, bot = 2e, place 1 = 3e, place 3 = 4e, place 4 = 5e, bot du joueur 8 = 6e.
do $$ declare r jsonb; v_m uuid; v_fin text := '{3,1,4,5,7,8,6,2}'; begin
  v_m := (select match from public.classe_match_joueur where joueur = pg_temp.u(1) order by match limit 1);
  r := pg_temp.quitte(8);
  perform pg_temp.ok((select abandon_le from public.classe_match_joueur where match = v_m and place = 7) is not null,
                     '5a sorti avant d''être éliminé : parti');
  r := pg_temp.envoi(8, v_m, v_fin);
  perform pg_temp.ok(r->>'erreur' = 'abandonne', '5b un parti ne rend plus rien');
  r := pg_temp.envoi(9, v_m, v_fin);
  perform pg_temp.ok(r->>'erreur' = 'pas_dans_ce_match', '5c un joueur d''un autre match : refusé');
  r := pg_temp.envoi(1, v_m, '{NULL,NULL,NULL,NULL,NULL,8,NULL,NULL}');
  perform pg_temp.ok(r->>'erreur' = 'places_invalides', '5d sa propre place manquante : refusé');
  r := pg_temp.envoi(7, v_m, '{NULL,NULL,NULL,NULL,8,8,NULL,NULL}');
  perform pg_temp.ok(r->>'erreur' = 'places_invalides', '5e classement impossible (deux 8es) : refusé');
  r := pg_temp.envoi(7, v_m, '{NULL,NULL,NULL,NULL,NULL,8,NULL}');
  perform pg_temp.ok(r->>'erreur' = 'places_invalides', '5f 7 cases au lieu de 8 : refusé');
  -- éliminé 8e, il rend sa place tout de suite (avant les 3 min : gardée, pas encore décidé), puis il ferme le jeu
  r := pg_temp.envoi(7, v_m, '{NULL,NULL,NULL,NULL,NULL,8,NULL,NULL}');
  perform pg_temp.ok(r->>'etat' = 'attente', '5g place rendue à l''élimination, même avant 3 min');
  perform pg_temp.quitte(7);
  perform pg_temp.ok((select abandon_le from public.classe_match_joueur where match = v_m and place = 6) is null,
                     '5h POINT 2 : éliminé puis sorti : pas un abandon');
  r := pg_temp.envoi(6, v_m, '{NULL,NULL,NULL,NULL,7,8,NULL,NULL}');
  perform pg_temp.ok(r->>'etat' = 'attente', '5i deuxième éliminé');
  r := pg_temp.envoi(6, v_m, '{NULL,NULL,NULL,NULL,7,7,NULL,NULL}');
  perform pg_temp.ok(r->>'erreur' = 'places_changees', '5j une place rendue ne change plus');
  perform pg_temp.quitte(6);
  -- les 4 restants rendent la fin (départ récent : on attend les 3 min)
  perform pg_temp.envoi(1, v_m, v_fin); perform pg_temp.envoi(3, v_m, v_fin); perform pg_temp.envoi(4, v_m, v_fin);
  r := pg_temp.envoi(5, v_m, v_fin);
  perform pg_temp.ok(r->>'etat' = 'attente' and (r->>'manque')::int = 0, '5k tout est rendu, mais moins de 3 min : pas encore décidé');
  update public.classe_match set depart_le = now() - interval '4 minutes' where id = v_m;
  perform pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok((select etat from public.classe_match where id = v_m) = 'fini', '5l décidé après 3 min');
  r := pg_temp.envoi(1, v_m, v_fin);
  perform pg_temp.ok(r->>'erreur' = 'match_termine', '5m après la fin : plus d''envoi');
  -- barème : 40, 30, 20, 10, −10, −20, −30, −40
  perform pg_temp.ok(pg_temp.rang(v_m, 7) = 8 and pg_temp.points(8) = 60, '5n parti en premier : 8e même si son bot a fini 6e (100 − 40)');
  perform pg_temp.ok(pg_temp.rang(v_m, 5) = 6 and pg_temp.rang(v_m, 6) = 7,
                     '5o POINT 2 : les éliminés gardent leur ordre (une place de mieux : le parti passe derrière eux)');
  perform pg_temp.ok(pg_temp.points(3) = 40, '5p 1er : +40');
  perform pg_temp.ok(pg_temp.rang(v_m, 1) = 3 and pg_temp.points(1) = 20, '5q derrière un bot : 3e, +20');
  perform pg_temp.ok(pg_temp.points(6) = 0 and pg_temp.points(7) = 0, '5r jamais sous 0');
  perform pg_temp.ok((select count(*) from public.classe_rang where parties = 1 and joueur in
                       (select joueur from public.classe_match_joueur where match = v_m)) = 7, '5s points appliqués une seule fois');
end $$;

-- 5 bis. Plafond entre les mêmes joueurs : 1, 3 et 4 ont déjà 1 match compté ensemble ; 2 de plus, puis le suivant ne compte pas
do $$ declare r jsonb; v_m uuid; k integer; v_avant integer; v_fin text := '{1,2,3,4,5,6,7,8}'; begin
  for k in 1 .. 3 loop
    v_m := pg_temp.lancer(array[1, 3, 4]);
    v_avant := pg_temp.points(1);
    perform pg_temp.envoi(1, v_m, v_fin); perform pg_temp.envoi(3, v_m, v_fin);
    r := pg_temp.envoi(4, v_m, v_fin);
    perform pg_temp.ok(r->>'etat' = 'fini', '5t match à 3 humains + 5 bots fini (' || k || ')');
    if k < 3 then
      perform pg_temp.ok((select compte from public.classe_match where id = v_m) and pg_temp.points(1) = v_avant + 40, '5u compté : +40 (' || k || ')');
    else
      perform pg_temp.ok(not (select compte from public.classe_match where id = v_m) and pg_temp.points(1) = v_avant, '5v 4e du jour entre les mêmes : 0 point');
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------- 6. Absents, dernier votant, tous éliminés, ex æquo, compte supprimé
do $$ declare r jsonb; v_m uuid; begin
  -- 6a. partie jamais rendue (second match : 9, 10, 11) : 10 sort, puis plus rien pendant 45 min
  v_m := (select match from public.classe_match_joueur where joueur = pg_temp.u(9));
  perform pg_temp.quitte(10);
  r := pg_temp.comme(pg_temp.u(9), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'partie', '6a un abandon ne casse pas le match des autres');
  update public.classe_match set depart_le = now() - interval '46 minutes' where id = v_m;
  r := pg_temp.comme(pg_temp.u(9), 'select public.classe_battre()');
  perform pg_temp.ok((select etat from public.classe_match where id = v_m) = 'annule', '6b 45 min sans résultat : annulé');
  perform pg_temp.ok(pg_temp.points(10) = 860 and pg_temp.points(11) = 900 and pg_temp.points(9) = 0, '6c seul le parti perd (8e : 900 − 40)');

  -- 6d. POINT 4 : 12, 13, 14 ; 13 puis 14 ferment le jeu sans rien dire. Au-delà de 90 s : partis ; le dernier conclut seul.
  v_m := pg_temp.lancer(array[12, 13, 14]);
  update public.classe_match_joueur set vu_le = now() - interval '120 seconds' where match = v_m and place = 2;
  update public.classe_match_joueur set vu_le = now() - interval '95 seconds' where match = v_m and place = 3;
  r := pg_temp.comme(pg_temp.u(12), 'select public.classe_battre()');
  perform pg_temp.ok((select count(*) from public.classe_match_joueur where match = v_m and abandon_le is not null) = 2
                     and (select abandon_le from public.classe_match_joueur where match = v_m and place = 1) is null,
                     '6d POINT 4 : sans nouvelles depuis 90 s = parti, à l''heure où on l''a vu pour la dernière fois');
  update public.classe_match_joueur set vu_le = now() - interval '60 seconds' where match = v_m and place = 1;
  perform pg_temp.comme(pg_temp.u(13), 'select public.classe_battre()');
  perform pg_temp.ok((select abandon_le from public.classe_match_joueur where match = v_m and place = 1) is null,
                     '6e POINT 4 : 60 s sans nouvelles (coupure) : encore là');
  -- fin vue par 12 : bot de 13 = 1er, un bot 2e, 12 = 3e, bot de 14 = 4e
  r := pg_temp.envoi(12, v_m, '{3,1,4,2,5,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini', '6f POINT 4 : le dernier n''attend pas 45 min');
  perform pg_temp.ok(pg_temp.rang(v_m, 2) = 8 and pg_temp.rang(v_m, 3) = 7, '6g partis : 8e (parti le premier) et 7e');
  -- (25/12 : avant, pire place compatible 6e et 0 point ; maintenant son annonce, barème normal)
  perform pg_temp.ok(pg_temp.rang(v_m, 1) = 2 and (select points_gagnes from public.classe_match_joueur where match = v_m and place = 1) = 30,
                     '6h 12 dit 2e, seul à l''attester : sa place annoncée s''applique, barème normal (2e : +30)');

  -- 6i. POINT 2 et 3 : 5, 6, 7 ; 5 est éliminé 8e, le rend et ferme le jeu ; ENSUITE 6 part sans être éliminé.
  --     6 prend la dernière place libre à son départ (7e) ; 5 garde sa 8e place ; 7 finit 1er
  v_m := pg_temp.lancer(array[5, 6, 7]);
  perform pg_temp.envoi(5, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(5);
  perform pg_temp.quitte(6);
  r := pg_temp.envoi(7, v_m, '{8,2,1,3,4,5,6,7}');
  -- (25/12 : avant, 7 était ramené à la 6e place avec 0 point ; maintenant sa 1re place annoncée, +40)
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 1) = 8 and pg_temp.rang(v_m, 2) = 7 and pg_temp.rang(v_m, 3) = 1,
                     '6i POINT 2 : parti après une élimination : 7e ; l''éliminé garde sa 8e place ; 7, seul à attester sa 1re place, est 1er');
  perform pg_temp.ok((select points_gagnes from public.classe_match_joueur where match = v_m and place = 3) = 40
                     and (select points_gagnes from public.classe_match_joueur where match = v_m and place = 1) = -40
                     and (select points_gagnes from public.classe_match_joueur where match = v_m and place = 2) = -30,
                     '6i bis barème normal : vainqueur +40, l''éliminé −40, le parti −30');
  -- 6j. POINT 3 : même scène, mais 7 (seul restant) change la place que 5 avait rendue : désaccord, contesté, personne ne gagne
  v_m := pg_temp.lancer(array[5, 6, 7]);
  perform pg_temp.envoi(5, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(5);
  perform pg_temp.quitte(6);
  r := pg_temp.envoi(7, v_m, '{2,8,1,3,4,5,6,7}');
  perform pg_temp.ok(r->>'etat' = 'conteste' and (select compte from public.classe_match where id = v_m) = false
                     and (select points_gagnes from public.classe_match_joueur where match = v_m and place = 3) = 0,
                     '6j POINT 3 : le dernier ne peut pas changer la place d''un éliminé (contesté, 0 point)');
  -- 6k. POINT 3 : il se met derrière quelqu'un qui l'avait vu encore en jeu : impossible, contesté
  v_m := pg_temp.lancer(array[5, 6, 7]);
  perform pg_temp.envoi(5, v_m, '{7,NULL,NULL,8,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(5);
  perform pg_temp.quitte(6);
  r := pg_temp.envoi(7, v_m, '{7,1,8,6,2,3,4,5}');
  perform pg_temp.ok(r->>'etat' = 'conteste' and r->>'raison' = 'incoherent', '6k POINT 3 : ordre contraire aux places rendues : contesté');

  -- 6l. POINT 3, sortie propre : 12, 13, 14 tous éliminés avant les bots (8e, 7e, 6e) : décidé sans attendre la fin des bots
  v_m := pg_temp.lancer(array[12, 13, 14]);
  perform pg_temp.envoi(12, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(12);
  perform pg_temp.envoi(13, v_m, '{8,7,NULL,NULL,NULL,NULL,NULL,NULL}');   perform pg_temp.quitte(13);
  r := pg_temp.envoi(14, v_m, '{8,7,6,NULL,NULL,NULL,NULL,NULL}');
  perform pg_temp.ok(r->>'etat' = 'attente', '6l bis le dernier éliminé n''est pas encore sorti : on attend son complément');
  r := pg_temp.quitte(14);
  perform pg_temp.ok((select etat from public.classe_match where id = v_m) = 'fini' and pg_temp.rang(v_m, 1) = 8 and pg_temp.rang(v_m, 2) = 7 and pg_temp.rang(v_m, 3) = 6,
                     '6l POINT 3 : tous les humains éliminés : fini sans attendre les bots');

  -- 6m. POINT 5 : ex æquo. 2 et 9 éliminés dans la même manche (tous deux 7es, comme multi.js), 13 finit 1er
  v_m := pg_temp.lancer(array[2, 9, 13]);
  perform pg_temp.envoi(2, v_m, '{7,7,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(2);
  perform pg_temp.envoi(9, v_m, '{7,7,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(9);
  r := pg_temp.envoi(13, v_m, '{7,7,1,2,3,4,5,6}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 1) = 7 and pg_temp.rang(v_m, 2) = 7, '6m POINT 5 : ex æquo acceptés, même place');
  perform pg_temp.ok((select points_gagnes from public.classe_match_joueur where match = v_m and place = 1) = -30
                     and (select points_gagnes from public.classe_match_joueur where match = v_m and place = 2) = -30, '6n ex æquo : mêmes points (7e : −30)');
  r := pg_temp.envoi(13, v_m, '{7,7,1,2,3,4,5,6}');
  perform pg_temp.ok(r->>'erreur' = 'match_termine', '6o rien après la fin');

  -- 6p. compte supprimé en pleine partie : 1, 3, 4 ; le joueur 4 supprime son compte
  v_m := pg_temp.lancer(array[1, 3, 4]);
  delete from auth.users where id = pg_temp.u(4);
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'partie' and r->'joueurs'->2->>'pseudo' = '—' and (r->'joueurs'->2->>'parti')::boolean,
                     '6p compte supprimé : le match continue, joueur affiché « — »');
  perform pg_temp.ok(not exists (select 1 from public.classe_rang where joueur = pg_temp.u(4))
                     and not exists (select 1 from public.classe_file where joueur = pg_temp.u(4))
                     and not exists (select 1 from public.classe_match_joueur where joueur = pg_temp.u(4))
                     and not exists (select 1 from public.profil where id = pg_temp.u(4)), '6q aucune donnée du compte supprimé ne reste');
  perform pg_temp.envoi(1, v_m, '{2,3,1,4,5,6,7,8}');
  r := pg_temp.envoi(3, v_m, '{2,3,1,4,5,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 3) = 8 and pg_temp.rang(v_m, 1) = 1 and pg_temp.rang(v_m, 2) = 2,
                     '6r les deux restants concluent ; le compte supprimé est 8e, les autres passent devant son bot');
end $$;

-- ---------------------------------------------------------------- 7. Un humain gagne (25/12, listes des parties jouées en entier)
-- Listes rendues par le jeu (outils/classe-partie-auto.mjs, scénarios gagne-*), dans l'ordre réel des appels :
-- battements pendant la partie, envoi partiel à l'élimination, envois complets à la fin, sortie. Une seule connexion :
-- deux envois « presque en même temps » passent l'un après l'autre (classe.sql les sérialise par un verrou).
create function pg_temp.bat(i integer) returns jsonb language sql as $$ select pg_temp.comme_u(i, 'select public.classe_battre()') $$;
-- 25/12 : points_seul et parties_seul du joueur i (place qui ne reposait que sur son propre envoi)
create function pg_temp.seul(i integer) returns integer[] language sql as
$$ select array[points_seul, parties_seul] from public.classe_rang where joueur = pg_temp.u(i) $$;
create function pg_temp.pts(p_m uuid, p_place integer) returns integer language sql as
$$ select points_gagnes from public.classe_match_joueur where match = p_m and place = p_place $$;
do $$ declare r jsonb; v_m uuid; s0 integer[]; s1 integer[]; s2 integer[]; begin
  -- (des joueurs différents à chaque cas : le plafond anti-complices compte les matchs déjà joués ensemble plus haut)
  -- 7a. seule contre 7 bots, 1re
  s0 := pg_temp.seul(14);
  v_m := pg_temp.lancer(array[14]);
  perform pg_temp.bat(14);
  r := pg_temp.envoi(14, v_m, '{1,7,5,7,3,2,5,3}');
  raise notice '7a résultat : % rang % points %', r->>'etat', pg_temp.rang(v_m, 1), pg_temp.pts(v_m, 1);
  perform pg_temp.ok(r->>'etat' = 'fini', '7a seule et 1re : tranché tout de suite');
  perform pg_temp.ok(pg_temp.seul(14) = array[s0[1] + 40, s0[2] + 1], '7a bis solo : points_seul +40, parties_seul +1');

  -- 7b. à deux, Bob éliminé dans le dernier duel puis parti : envois complets identiques
  s0 := pg_temp.seul(10); s1 := pg_temp.seul(11);
  v_m := pg_temp.lancer(array[10, 11]);
  perform pg_temp.bat(10); perform pg_temp.bat(11);
  perform pg_temp.envoi(11, v_m, '{1,2,5,7,5,3,3,7}'); perform pg_temp.quitte(11);
  r := pg_temp.envoi(10, v_m, '{1,2,5,7,5,3,3,7}');
  raise notice '7b résultat : % ; Alice rang % points % ; Bob rang % points %', r->>'etat', pg_temp.rang(v_m, 1), pg_temp.pts(v_m, 1), pg_temp.rang(v_m, 2), pg_temp.pts(v_m, 2);
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 1) = 1 and pg_temp.rang(v_m, 2) = 2, '7b à deux, Bob parti : 1re et 2e');
  perform pg_temp.ok(pg_temp.seul(10) = s0 and pg_temp.seul(11) = s1, '7b bis places attestées à deux : points_seul et parties_seul inchangés');

  -- 7c. à deux, Bob éliminé TÔT (5e) puis parti : il ne connaît que les places déjà tombées
  s0 := pg_temp.seul(12); s1 := pg_temp.seul(13);
  v_m := pg_temp.lancer(array[12, 13]);
  perform pg_temp.bat(12); perform pg_temp.bat(13);
  perform pg_temp.envoi(13, v_m, '{NULL,5,8,5,NULL,NULL,NULL,5}'); perform pg_temp.quitte(13);
  perform pg_temp.bat(12);
  r := pg_temp.envoi(12, v_m, '{1,5,8,5,4,3,2,5}');
  raise notice '7c résultat : % ; Alice rang % points % ; Bob rang % points %', r->>'etat', pg_temp.rang(v_m, 1), pg_temp.pts(v_m, 1), pg_temp.rang(v_m, 2), pg_temp.pts(v_m, 2);
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 1) = 1 and pg_temp.pts(v_m, 1) = 40 and pg_temp.rang(v_m, 2) = 5 and pg_temp.pts(v_m, 2) = -10,
                     '7c Bob éliminé tôt puis parti : Alice, seule à attester, 1re +40 (avant : 4e +10) ; Bob 5e −10');
  perform pg_temp.ok(pg_temp.seul(12) = array[s0[1] + 40, s0[2] + 1] and pg_temp.seul(13) = s1,
                     '7c bis Alice seule à attester : points_seul +40, parties_seul +1 ; Bob (attesté par les deux) inchangé');

  -- 7d. à deux, Bob éliminé 5e reste à regarder ; complément, puis les deux envois complets coup sur coup
  v_m := pg_temp.lancer(array[5, 6]);
  perform pg_temp.bat(5); perform pg_temp.bat(6);
  r := pg_temp.envoi(6, v_m, '{NULL,5,8,5,NULL,NULL,NULL,5}');
  perform pg_temp.ok(r->>'etat' = 'attente', '7d Bob éliminé, encore là : on attend');
  perform pg_temp.bat(5); perform pg_temp.bat(6);
  r := pg_temp.envoi(6, v_m, '{1,5,8,5,4,3,2,5}');
  perform pg_temp.ok(r->>'etat' = 'attente', '7d bis complément de Bob : on attend encore Alice');
  r := pg_temp.envoi(5, v_m, '{1,5,8,5,4,3,2,5}');
  raise notice '7d résultat : % ; Alice rang % points % ; Bob rang % points %', r->>'etat', pg_temp.rang(v_m, 1), pg_temp.pts(v_m, 1), pg_temp.rang(v_m, 2), pg_temp.pts(v_m, 2);
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 1) = 1 and pg_temp.rang(v_m, 2) = 5 and pg_temp.pts(v_m, 1) = 40,
                     '7d deux envois complets identiques : tranché tout de suite, Alice 1re +40, Bob 5e');

  -- 7e. même chose avec les listes de l'essai resté bloqué sur le faux serveur (Alice envoie la première)
  v_m := pg_temp.lancer(array[7, 8]);
  perform pg_temp.bat(7); perform pg_temp.bat(8);
  perform pg_temp.envoi(8, v_m, '{NULL,4,4,NULL,4,4,4,NULL}');
  perform pg_temp.bat(8); perform pg_temp.bat(7);
  perform pg_temp.envoi(7, v_m, '{1,4,4,3,4,4,4,2}');
  r := pg_temp.envoi(8, v_m, '{1,4,4,3,4,4,4,2}');
  raise notice '7e résultat : % ; Alice rang % points % ; Bob rang % points %', r->>'etat', pg_temp.rang(v_m, 1), pg_temp.pts(v_m, 1), pg_temp.rang(v_m, 2), pg_temp.pts(v_m, 2);
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 1) = 1 and pg_temp.rang(v_m, 2) = 4, '7e listes de l''essai bloqué : tranché tout de suite');

  -- 7f. 3 humains : deux éliminés (8e, puis 7e) rendent et partent ; le troisième, seul à attester sa place, gagne : 1er +40
  s0 := pg_temp.seul(3); s1 := pg_temp.seul(9); s2 := pg_temp.seul(14);
  v_m := pg_temp.lancer(array[3, 9, 14]);
  perform pg_temp.bat(3); perform pg_temp.bat(9); perform pg_temp.bat(14);
  perform pg_temp.envoi(3, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(3);
  perform pg_temp.bat(9); perform pg_temp.bat(14);
  perform pg_temp.envoi(9, v_m, '{8,7,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(9);
  perform pg_temp.bat(14);
  r := pg_temp.envoi(14, v_m, '{8,7,1,2,3,4,5,6}');
  raise notice '7f résultat : % ; rangs % % % ; points % % %', r->>'etat', pg_temp.rang(v_m, 1), pg_temp.rang(v_m, 2), pg_temp.rang(v_m, 3), pg_temp.pts(v_m, 1), pg_temp.pts(v_m, 2), pg_temp.pts(v_m, 3);
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 3) = 1 and pg_temp.pts(v_m, 3) = 40 and pg_temp.pts(v_m, 1) = -40 and pg_temp.pts(v_m, 2) = -30,
                     '7f 3 humains, deux éliminés et partis : le troisième gagne, 1er +40 ; les autres −40 et −30');
  perform pg_temp.ok(pg_temp.seul(14) = array[s2[1] + 40, s2[2] + 1] and pg_temp.seul(3) = s0 and pg_temp.seul(9) = s1,
                     '7f bis le gagnant seul à attester : points_seul +40, parties_seul +1 ; les deux autres inchangés');
  -- 7g. même scène, le troisième finit 3e (deux bots devant lui) : 3e +20
  v_m := pg_temp.lancer(array[3, 9, 14]);
  perform pg_temp.bat(3); perform pg_temp.bat(9); perform pg_temp.bat(14);
  perform pg_temp.envoi(3, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(3);
  perform pg_temp.envoi(9, v_m, '{8,7,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(9);
  r := pg_temp.envoi(14, v_m, '{8,7,3,1,2,4,5,6}');
  raise notice '7g résultat : % ; rangs % % % ; points % % %', r->>'etat', pg_temp.rang(v_m, 1), pg_temp.rang(v_m, 2), pg_temp.rang(v_m, 3), pg_temp.pts(v_m, 1), pg_temp.pts(v_m, 2), pg_temp.pts(v_m, 3);
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 3) = 3 and pg_temp.pts(v_m, 3) = 20, '7g le même finit 3e : 3e +20 (jamais plus que ce qu''il annonce)');
  -- 7h. il ne peut pas prendre la place déjà attestée pour un autre humain : 3 éliminé 8e (rend, part) ; 9 part encore en jeu ;
  --     14, seul, dit que 3 a fini 7e et lui aussi (ex æquo) : désaccord avec l'envoi de 3, contesté
  v_m := pg_temp.lancer(array[3, 9, 14]);
  perform pg_temp.envoi(3, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(3);
  perform pg_temp.quitte(9);
  r := pg_temp.envoi(14, v_m, '{7,1,7,2,3,4,5,6}');
  raise notice '7h résultat : % (%)', r->>'etat', r->>'raison';
  perform pg_temp.ok(r->>'etat' = 'conteste', '7h seul, il prend la place attestée pour un autre humain : contesté');

  -- 7i. plancher : 14 n'a plus que 10 points ; seul à attester, il finit 6e (−20) : seuls −10 sont appliqués
  update public.classe_rang set points = 10 where joueur = pg_temp.u(14);
  s0 := pg_temp.seul(14);
  v_m := pg_temp.lancer(array[3, 9, 14]);
  perform pg_temp.envoi(3, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(3);
  perform pg_temp.envoi(9, v_m, '{8,7,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(9);
  r := pg_temp.envoi(14, v_m, '{8,7,6,1,2,3,4,5}');
  raise notice '7i résultat : % ; 14 : rang % points du match % ; total % ; seul % (avant %)', r->>'etat', pg_temp.rang(v_m, 3), pg_temp.pts(v_m, 3), pg_temp.points(14), pg_temp.seul(14), s0;
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.points(14) = 0 and pg_temp.seul(14) = array[s0[1] - 10, s0[2] + 1],
                     '7i plancher : 6e (−20) avec 10 points : points 0, points_seul −10 (ce qui est vraiment appliqué)');
  -- 7j. plafond anti-complices : 3, 9 et 14 ont déjà 3 matchs comptés ensemble aujourd'hui ; 14 gagne seul : rien ne change
  s0 := pg_temp.seul(14);
  v_m := pg_temp.lancer(array[3, 9, 14]);
  perform pg_temp.envoi(3, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(3);
  perform pg_temp.envoi(9, v_m, '{8,7,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.quitte(9);
  r := pg_temp.envoi(14, v_m, '{8,7,1,2,3,4,5,6}');
  raise notice '7j résultat : % compte % ; seul % (avant %)', r->>'etat', (select compte from public.classe_match where id = v_m), pg_temp.seul(14), s0;
  perform pg_temp.ok(r->>'etat' = 'fini' and (select compte from public.classe_match where id = v_m) = false and pg_temp.seul(14) = s0,
                     '7j plafond : match sans points, points_seul et parties_seul inchangés');
  -- 7k. personne d'autre ne lit points_seul : le joueur 3 ne voit que sa ligne de classe_rang
  r := pg_temp.comme_u(3, format('select to_jsonb(count(*)) from public.classe_rang where joueur = %L', pg_temp.u(14)));
  perform pg_temp.ok(r = '0'::jsonb, '7k points_seul / parties_seul d''un autre joueur : illisibles (aucune ligne)');
end $$;

do $$ begin raise notice 'TOUS LES CONTRÔLES SONT PASSÉS'; end $$;

rollback;
