-- Contrôles de classe.sql (24/12/2026). À coller dans le SQL Editor APRÈS classe.sql.
-- Tout se passe dans UNE transaction annulée à la fin (rollback) : joueurs fictifs (@example.com), rien ne reste.
-- Chaque contrôle affiche « ok : … » ; le premier qui échoue arrête tout avec « ÉCHEC : … ».
-- Dernière ligne attendue : « TOUS LES CONTRÔLES SONT PASSÉS ».
-- Le temps : dans une transaction, now() ne bouge pas. Les attentes (30 s, 20 s, 3 min, 45 min, 60 s) sont donc simulées
-- en reculant les heures enregistrées (en tant que postgres), puis on rappelle les fonctions en tant que joueur.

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

-- Joueurs fictifs 1 à 12 (le déclencheur de schema.sql leur crée un profil « zz_classe_N »)
insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'classe-essai-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_classe_' || i),
       'authenticated', 'authenticated', now(), now()
  from generate_series(1, 12) as i;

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
                                    and p.pronargs > 0), '1d aucun paramètre d''identité ni de points');
  perform pg_temp.ok(not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                                  where n.nspname = 'public' and p.proname = 'classe_rendre_resultat'
                                    and pg_get_function_arguments(p.oid) <> 'p_match uuid, p_ordre smallint[]'),
                     '1e rendre_resultat : seulement le match et l''ordre');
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
  foreach f in array array['public.classe_fenetre(timestamptz)', 'public.classe_clore(uuid, text)', 'public.classe_appliquer(uuid, smallint[])',
                           'public.classe_trancher(uuid)', 'public.classe_nettoyer()', 'public.classe_apparier()', 'public.classe_etat_de(uuid)'] loop
    perform pg_temp.ok(not has_function_privilege('authenticated', f, 'EXECUTE') and not has_function_privilege('anon', f, 'EXECUTE'),
                       '2e fonction interne non appelable : ' || f);
  end loop;
  foreach f in array array['public.classe_rejoindre()', 'public.classe_battre()', 'public.classe_quitter()', 'public.classe_rendre_resultat(uuid, smallint[])'] loop
    perform pg_temp.ok(has_function_privilege('authenticated', f, 'EXECUTE') and not has_function_privilege('anon', f, 'EXECUTE'),
                       '2f joueurs connectés seulement : ' || f);
  end loop;
  perform pg_temp.ok(not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                                  where n.nspname = 'public' and p.proname like 'classe\_%' and p.proname not in ('classe_bareme', 'classe_fenetre')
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

-- ---------------------------------------------------------------- 3. Appariement
do $$ declare r jsonb; v_m uuid; i integer; begin
  r := pg_temp.comme(pg_temp.u(2), 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'proches')::int = 1, '3a deux joueurs : on attend (1 proche)');
  r := pg_temp.comme(pg_temp.u(3), 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'etat' = 'rassemble' and (r->>'joueurs')::int = 3, '3b trois vrais joueurs : compte à rebours');
  perform pg_temp.ok((r->>'depart_dans')::int = 20, '3c compte à rebours de 20 s (heure du serveur)');
  v_m := (select match from public.classe_file where joueur = pg_temp.u(1));
  for i in 4 .. 9 loop perform pg_temp.comme(pg_temp.u(i), 'select public.classe_rejoindre()'); end loop;
  perform pg_temp.ok((select count(*) from public.classe_file where match = v_m) = 8, '3d le groupe accueille jusqu''à 8');
  perform pg_temp.ok((select match from public.classe_file where joueur = pg_temp.u(9)) is null, '3e le 9e attend, hors du groupe');
  perform pg_temp.ok((select count(*) from public.classe_match where etat = 'rassemble') = 1, '3f un seul groupe, pas de doublon');
  perform pg_temp.comme(pg_temp.u(2), 'select public.classe_rejoindre()');
  perform pg_temp.ok((select count(*) from public.classe_file where joueur = pg_temp.u(2)) = 1, '3g rejoindre deux fois : une seule place');
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'rassemble', '3h avant la fin du compte à rebours : pas de départ');
  -- le joueur 2 ne donne plus signe de vie depuis 31 s : il sort
  update public.classe_file set vu_le = now() - interval '31 seconds' where joueur = pg_temp.u(2);
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok((r->>'joueurs')::int = 7 and not exists (select 1 from public.classe_file where joueur = pg_temp.u(2)),
                     '3i absent depuis plus de 30 s : retiré');
  -- fin du compte à rebours
  update public.classe_match set depart_le = now() - interval '1 second' where id = v_m;
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'partie' and (r->>'moi')::int = 1, '3j départ ; le plus ancien est la place 1 (hôte)');
  perform pg_temp.ok((select array_agg(place order by place) from public.classe_match_joueur where match = v_m) = '{1,2,3,4,5,6,7,8}',
                     '3k 8 places, sans trou ni doublon');
  perform pg_temp.ok((select array_agg(place order by place) from public.classe_match_joueur where match = v_m and bot) = '{8}'
                     and not exists (select 1 from public.classe_match_joueur where match = v_m and bot and joueur is not null),
                     '3k bis 7 humains (places 1 à 7) + 1 bot (place 8) fixé par le serveur');
  perform pg_temp.ok(not exists (select 1 from public.classe_file where match = v_m), '3l les partants quittent la file');
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'erreur' = 'deja_en_partie', '3m un joueur dans un seul match');
  -- rangs éloignés : 9 (0 pt) avec 10 et 11 (900 pts) : pas de groupe tant que l'attente est courte
  perform pg_temp.comme(pg_temp.u(10), 'select public.classe_rejoindre()');
  r := pg_temp.comme(pg_temp.u(11), 'select public.classe_rejoindre()');
  perform pg_temp.ok(r->>'etat' = 'file', '3n écart de 900 pts : pas de groupe tout de suite');
  update public.classe_file set entre_le = now() - interval '61 seconds' where joueur = pg_temp.u(9);
  r := pg_temp.comme(pg_temp.u(9), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'rassemble' and (r->>'joueurs')::int = 3, '3o après 60 s d''attente : tous les rangs');
  update public.classe_match set depart_le = now() - interval '1 second' where id = (select match from public.classe_file where joueur = pg_temp.u(9));
  r := pg_temp.comme(pg_temp.u(9), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'partie' and (select count(*) from public.classe_match_joueur mj where mj.bot and mj.match =
                       (select match from public.classe_match_joueur where joueur = pg_temp.u(9))) = 5, '3p le second match part : 3 humains + 5 bots');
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
  perform pg_temp.ok((r1->'joueurs'->7->>'bot')::boolean and r1->'joueurs'->7->>'id' = 'bot-1', '4d bis le bot a son identifiant');
  perform pg_temp.ok(position('@' in r1::text) = 0 and position('@' in r9::text) = 0, '4e aucun e-mail exposé');
end $$;

-- ---------------------------------------------------------------- 5. Résultat
-- Match à 8 places : 1 à 7 = joueurs 1, 3, 4, 5, 6, 7, 8 (le joueur 8 a 100 pts), place 8 = bot-1
do $ declare r jsonb; v_m uuid; v_o text := '{2,8,1,3,4,7,5,6}'; begin
  v_m := (select match from public.classe_match_joueur where joueur = pg_temp.u(1) order by match limit 1);
  r := pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, v_o));
  perform pg_temp.ok(r->>'erreur' = 'trop_tot', '5a résultat refusé avant 3 min');
  update public.classe_match set depart_le = now() - interval '4 minutes' where id = v_m;
  r := pg_temp.comme(pg_temp.u(9), format('select public.classe_rendre_resultat(%L, %L)', v_m, v_o));
  perform pg_temp.ok(r->>'erreur' = 'pas_dans_ce_match', '5b un joueur d''un autre match : refusé');
  r := pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{1,1,2,3,4,5,6,7}'));
  perform pg_temp.ok(r->>'erreur' = 'ordre_invalide', '5c doublon dans l''ordre : refusé');
  r := pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{1,2,3}'));
  perform pg_temp.ok(r->>'erreur' = 'ordre_invalide', '5d ordre incomplet : refusé');
  r := pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{}'));
  perform pg_temp.ok(r->>'erreur' = 'ordre_invalide', '5d bis ordre vide : refusé');
  r := pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{1,2,3,4,5,6,7,9}'));
  perform pg_temp.ok(r->>'erreur' = 'ordre_invalide', '5e place inexistante : refusée');
  r := pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{1,2,3,4,5,6,7}'));
  perform pg_temp.ok(r->>'erreur' = 'ordre_invalide', '5e bis le bot oublié : refusé');
  -- le joueur 8 (place 7) abandonne : il finira dernier, quoi que disent les votes
  r := pg_temp.comme(pg_temp.u(8), 'select public.classe_quitter()');
  perform pg_temp.ok(r->>'etat' = 'aucun', '5f abandon');
  r := pg_temp.comme(pg_temp.u(8), format('select public.classe_rendre_resultat(%L, %L)', v_m, v_o));
  perform pg_temp.ok(r->>'erreur' = 'abandonne', '5g un joueur parti ne vote plus');
  r := pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, v_o));
  perform pg_temp.ok(r->>'etat' = 'attente' and (r->>'besoin')::int = 4, '5h 1 vote sur 4 nécessaires (2/3 de 6 restants)');
  r := pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, v_o));
  perform pg_temp.ok(r->>'erreur' = 'deja_envoye', '5i un seul envoi par joueur');
  perform pg_temp.comme(pg_temp.u(3), format('select public.classe_rendre_resultat(%L, %L)', v_m, v_o));
  perform pg_temp.comme(pg_temp.u(4), format('select public.classe_rendre_resultat(%L, %L)', v_m, v_o));
  r := pg_temp.comme(pg_temp.u(5), format('select public.classe_rendre_resultat(%L, %L)', v_m, v_o));
  perform pg_temp.ok(r->>'etat' = 'fini' and (r->'moi'->>'rang')::int = 5, '5j 4 votes d''accord : match fini');
  r := pg_temp.comme(pg_temp.u(6), format('select public.classe_rendre_resultat(%L, %L)', v_m, v_o));
  perform pg_temp.ok(r->>'erreur' = 'match_termine', '5k après la fin : plus de vote');
  -- barème : 40, 30, 20, 10, −10, −20, −30, −40 ; ordre final : places 2, 8 (bot), 1, 3, 4, 5, 6, puis 7 (parti)
  perform pg_temp.ok((select points from public.classe_rang where joueur = pg_temp.u(3)) = 40, '5l 1er (joueur 3) : +40');
  perform pg_temp.ok((select points from public.classe_rang where joueur = pg_temp.u(1)) = 20, '5m derrière le bot : 3e, +20 seulement');
  perform pg_temp.ok((select points from public.classe_rang where joueur = pg_temp.u(6)) = 0, '5n jamais sous 0');
  perform pg_temp.ok((select points from public.classe_rang where joueur = pg_temp.u(8)) = 60, '5o le parti est dernier : 100 − 40');
  perform pg_temp.ok((select count(*) from public.classe_rang where parties = 1 and joueur in
                       (select joueur from public.classe_match_joueur where match = v_m)) = 7, '5p points appliqués une seule fois');
end $$;

-- 5 bis. Plafond entre les mêmes joueurs : 1, 3 et 4 ont déjà 1 match compté ensemble ; 2 de plus, puis le suivant ne compte pas
do $$ declare r jsonb; v_m uuid; k integer; v_avant integer; begin
  for k in 1 .. 3 loop
    perform pg_temp.comme(pg_temp.u(1), 'select public.classe_rejoindre()');
    perform pg_temp.comme(pg_temp.u(3), 'select public.classe_rejoindre()');
    perform pg_temp.comme(pg_temp.u(4), 'select public.classe_rejoindre()');
    v_m := (select match from public.classe_file where joueur = pg_temp.u(1));
    update public.classe_match set depart_le = now() - interval '1 second' where id = v_m;
    perform pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
    update public.classe_match set depart_le = now() - interval '4 minutes' where id = v_m;
    v_avant := (select points from public.classe_rang where joueur = pg_temp.u(1));
    perform pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{1,2,3,4,5,6,7,8}'));
    r := pg_temp.comme(pg_temp.u(3), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{1,2,3,4,5,6,7,8}'));
    perform pg_temp.ok(r->>'etat' = 'fini', '5q match à 3 : 2 votes suffisent (' || k || ')');
    if k < 3 then
      perform pg_temp.ok((select compte from public.classe_match where id = v_m) and
                         (select points from public.classe_rang where joueur = pg_temp.u(1)) = v_avant + 40, '5r compté : +40 (' || k || ')');
    else
      perform pg_temp.ok(not (select compte from public.classe_match where id = v_m) and
                         (select points from public.classe_rang where joueur = pg_temp.u(1)) = v_avant, '5s 4e du jour entre les mêmes : 0 point');
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------- 6. Abandon, partie jamais rendue, suppression de compte
do $$ declare r jsonb; v_m uuid; begin
  -- second match (9 : 0 pt, 10 et 11 : 900 pts) : 10 abandonne, puis plus rien pendant 45 min
  v_m := (select match from public.classe_match_joueur where joueur = pg_temp.u(9));
  perform pg_temp.comme(pg_temp.u(10), 'select public.classe_quitter()');
  r := pg_temp.comme(pg_temp.u(9), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'partie', '6a un abandon ne casse pas le match des autres');
  update public.classe_match set depart_le = now() - interval '46 minutes' where id = v_m;
  r := pg_temp.comme(pg_temp.u(9), 'select public.classe_battre()');
  perform pg_temp.ok((select etat from public.classe_match where id = v_m) = 'annule' and r->>'etat' = 'aucun', '6b 45 min sans résultat : annulé');
  perform pg_temp.ok((select points from public.classe_rang where joueur = pg_temp.u(10)) = 860, '6c le parti perd quand même (8e : 900 − 40)');
  perform pg_temp.ok((select points from public.classe_rang where joueur = pg_temp.u(11)) = 900
                     and (select points from public.classe_rang where joueur = pg_temp.u(9)) = 0, '6d les autres : rien');
  -- nouveau match 1, 3, 4 ; le joueur 4 supprime son compte en pleine partie
  perform pg_temp.comme(pg_temp.u(1), 'select public.classe_rejoindre()');
  perform pg_temp.comme(pg_temp.u(3), 'select public.classe_rejoindre()');
  perform pg_temp.comme(pg_temp.u(4), 'select public.classe_rejoindre()');
  v_m := (select match from public.classe_file where joueur = pg_temp.u(1));
  update public.classe_match set depart_le = now() - interval '1 second' where id = v_m;
  perform pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  delete from auth.users where id = pg_temp.u(4);
  r := pg_temp.comme(pg_temp.u(1), 'select public.classe_battre()');
  perform pg_temp.ok(r->>'etat' = 'partie' and r->'joueurs'->2->>'pseudo' = '—' and (r->'joueurs'->2->>'parti')::boolean,
                     '6e compte supprimé : le match continue, joueur affiché « — »');
  perform pg_temp.ok(not exists (select 1 from public.classe_rang where joueur = pg_temp.u(4))
                     and not exists (select 1 from public.classe_file where joueur = pg_temp.u(4))
                     and not exists (select 1 from public.classe_match_joueur where joueur = pg_temp.u(4))
                     and not exists (select 1 from public.profil where id = pg_temp.u(4)), '6f aucune donnée du compte supprimé ne reste');
  update public.classe_match set depart_le = now() - interval '4 minutes' where id = v_m;
  perform pg_temp.comme(pg_temp.u(1), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{3,1,2,4,5,6,7,8}'));
  r := pg_temp.comme(pg_temp.u(3), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{1,3,2,4,5,6,7,8}'));
  perform pg_temp.ok(r->>'etat' = 'fini' and (select rang_final from public.classe_match_joueur where match = v_m and place = 3) = 8,
                     '6g les deux restants concluent ; le parti est 8e, derrière les bots');
end $$;

do $$ begin raise notice 'TOUS LES CONTRÔLES SONT PASSÉS'; end $$;

rollback;
