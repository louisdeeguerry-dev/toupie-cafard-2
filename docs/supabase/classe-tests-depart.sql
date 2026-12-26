-- Contrôles du 25/12 (classe.sql) : un humain qui quitte une partie classée finit à la place du nombre de toupies encore en vie
-- (lui compris, bots compris), barème normal. À coller dans le SQL Editor APRÈS classe.sql ; lancé en local par
-- outils/classe-pglite.mjs (PGlite). UNE transaction annulée à la fin (rollback) : joueurs fictifs (@example.com), rien ne reste.
-- Chaque contrôle affiche « ok : … » ; le premier qui échoue arrête tout avec « ÉCHEC : … ».
-- Dernière ligne attendue : « DÉPART = PLACE DES VIVANTS : TOUS LES CONTRÔLES SONT PASSÉS ».
-- Listes : 8 cases, une par place du match (1 à N humains dans l'ordre d'arrivée, puis les bots), NULL = encore en jeu ;
-- pg_temp.liste(array[8, 7]) = la toupie de la place 8 est tombée la première (8e), puis celle de la place 7 (7e).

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


-- Joueurs fictifs 201 à 260
insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'classe-depart-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_depart_' || i),
       'authenticated', 'authenticated', now(), now()
  from generate_series(201, 260) as i;
delete from public.classe_file;

create function pg_temp.liste(p_ordre integer[]) returns text language sql immutable as $$
  select '{' || string_agg(coalesce((select (9 - o.n)::text from unnest(p_ordre) with ordinality as o(pl, n) where o.pl = k), 'null'), ',' order by k) || '}'
    from generate_series(1, 8) as k $$;
create function pg_temp.bat(i integer, p_places text) returns jsonb language sql as
$$ select pg_temp.comme_u(i, format('select public.classe_battre(%L::smallint[])', p_places)) $$;
create function pg_temp.part(i integer, p_places text) returns jsonb language sql as
$$ select pg_temp.comme_u(i, format('select public.classe_quitter(%L::smallint[])', p_places)) $$;
create function pg_temp.pts(p_m uuid, p_place integer) returns integer language sql as
$$ select points_gagnes from public.classe_match_joueur where match = p_m and place = p_place $$;

-- ---------------------------------------------------------------- D1. Tableau : il reste N toupies quand le 2e humain part
do $$ declare v_m uuid; r jsonb; n integer; v_elim integer[]; v_fin integer[]; a integer; b integer; begin
  for n in reverse 8..2 loop
    a := 200 + 2 * (9 - n) - 1; b := a + 1;
    v_m := pg_temp.lancer(array[a, b]);
    v_elim := (array[8, 7, 6, 5, 4, 3])[1:8 - n];
    perform pg_temp.bat(a, pg_temp.liste(v_elim));
    r := pg_temp.bat(b, pg_temp.liste(v_elim));
    perform pg_temp.ok((r->'si_je_pars'->>'place')::int = n and (r->'si_je_pars'->>'points')::int = public.classe_bareme(n),
                       format('D1 il reste %s toupies : avertissement « tu finis %se (%s points) »', n, n, public.classe_bareme(n)));
    perform pg_temp.part(b, pg_temp.liste(v_elim));
    v_fin := v_elim || (select array_agg(k order by k desc) from generate_series(2, 8) k where k <> all (v_elim)) || 1;
    r := pg_temp.envoi(a, v_m, pg_temp.liste(v_fin));
    perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 2) = n and pg_temp.pts(v_m, 2) = public.classe_bareme(n),
                       format('D1 tableau : il reste %s toupies → %se, %s points', n, pg_temp.rang(v_m, 2), pg_temp.pts(v_m, 2)));
  end loop;
end $$;

-- ---------------------------------------------------------------- D2. Deux départs dans la même manche (6 toupies en vie)
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[221, 222, 223]);
  perform pg_temp.bat(221, pg_temp.liste(array[8, 7])); perform pg_temp.bat(222, pg_temp.liste(array[8, 7]));
  perform pg_temp.bat(223, pg_temp.liste(array[8, 7]));
  perform pg_temp.part(223, pg_temp.liste(array[8, 7]));
  perform pg_temp.part(222, pg_temp.liste(array[8, 7]));
  r := pg_temp.envoi(221, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 3, 2, 1]));
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 3) = 6 and pg_temp.rang(v_m, 2) = 5 and pg_temp.rang(v_m, 1) = 1,
                     'D2 deux départs dans la même manche : le premier 6e, le second 5e, le resté 1er');
end $$;

-- ---------------------------------------------------------------- D3. Départ pendant un duel perdu (4 en vie) ; son bot perd ensuite
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[224, 225, 226]);
  perform pg_temp.bat(224, pg_temp.liste(array[8, 7, 6, 5])); perform pg_temp.bat(225, pg_temp.liste(array[8, 7, 6, 5]));
  perform pg_temp.part(226, pg_temp.liste(array[8, 7, 6, 5]));
  -- son bot perd le duel (4e), puis le bot 4 (3e), puis 225 (2e)
  r := pg_temp.envoi(225, v_m, pg_temp.liste(array[8, 7, 6, 5, 3, 4, 2, 1]));
  r := pg_temp.envoi(224, v_m, pg_temp.liste(array[8, 7, 6, 5, 3, 4, 2, 1]));
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 3) = 4 and pg_temp.pts(v_m, 3) = 10
                     and pg_temp.rang(v_m, 2) = 2 and pg_temp.rang(v_m, 1) = 1,
                     'D3 départ pendant un duel perdu, 4 en vie : 4e (+10) ; les restés gardent 1er et 2e');
end $$;

-- ---------------------------------------------------------------- D4. Le bot du parti bat un humain : il ne lui prend pas sa place
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[227, 228, 229]);
  perform pg_temp.bat(227, pg_temp.liste(array[8, 7, 6, 5, 4])); perform pg_temp.bat(228, pg_temp.liste(array[8, 7, 6, 5, 4]));
  perform pg_temp.part(229, pg_temp.liste(array[8, 7, 6, 5, 4]));     -- 3 en vie : 3e
  -- le bot du parti (place 3) élimine 227 (3e de la partie), puis 228 (2e) : il gagne
  r := pg_temp.envoi(227, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 1, 2, 3]));
  r := pg_temp.envoi(228, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 1, 2, 3]));
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 3) = 3 and pg_temp.rang(v_m, 1) = 2 and pg_temp.rang(v_m, 2) = 1,
                     'D4 le bot du parti gagne la partie : le parti 3e, les deux restés 2e et 1er (aucune place prise)');
end $$;

-- ---------------------------------------------------------------- D5. Départ avant toute élimination : 8e
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[230, 231]);
  perform pg_temp.bat(230, pg_temp.liste('{}'));
  perform pg_temp.part(231, pg_temp.liste('{}'));
  r := pg_temp.envoi(230, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 3, 2, 1]));
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 2) = 8 and pg_temp.pts(v_m, 2) = -40, 'D5 départ avant toute élimination : 8e (−40)');
end $$;

-- ---------------------------------------------------------------- D6. Départ dans les 60 premières secondes ; listes trop tôt ignorées
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[232, 233]);
  update public.classe_match set depart_le = now() - interval '30 seconds' where id = v_m;
  r := pg_temp.bat(233, pg_temp.liste(array[8, 7, 6, 5]));           -- élimination annoncée à 30 s : impossible, ignorée
  perform pg_temp.ok((select vus from public.classe_match_joueur where match = v_m and place = 2) is null
                     and (r->'si_je_pars'->>'place')::int = 8, 'D6a liste trop tôt ignorée (avertissement : 8e)');
  perform pg_temp.part(233, pg_temp.liste(array[8, 7, 6, 5]));
  update public.classe_match set depart_le = now() - interval '4 minutes' where id = v_m;
  update public.classe_match_joueur set abandon_le = now() - interval '210 seconds' where match = v_m and place = 2;
  perform pg_temp.ok(public.classe_seul(v_m), 'D6b parti à 30 s : le resté joue seul');
  r := pg_temp.envoi(232, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 3, 2, 1]));
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 2) = 8 and pg_temp.rang(v_m, 1) = 1 and pg_temp.pts(v_m, 1) = 40,
                     'D6c parti dans les 60 premières secondes : 8e ; le resté 1er (+40)');
end $$;

-- ---------------------------------------------------------------- D7. Listes contradictoires : la moins favorable au parti
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[234, 235, 236]);
  perform pg_temp.bat(234, pg_temp.liste(array[8, 7, 6]));            -- 234 a vu 3 éliminations
  perform pg_temp.bat(235, pg_temp.liste(array[8, 7]));               -- 235 (en retard) n'en a vu que 2
  r := pg_temp.part(236, pg_temp.liste(array[8, 7, 6]));              -- le partant dit 3
  r := pg_temp.envoi(234, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 3, 2, 1]));
  r := pg_temp.envoi(235, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 3, 2, 1]));
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 3) = 6, 'D7 listes contradictoires (5 ou 6 en vie) : 6e, la moins favorable');
end $$;

-- ---------------------------------------------------------------- D8. Le nombre ne remonte jamais
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[237, 238, 239]);
  perform pg_temp.bat(238, pg_temp.liste(array[8, 7]));               -- dernier battement de 238 : 6 en vie
  perform pg_temp.bat(237, pg_temp.liste(array[8, 7, 6]));
  perform pg_temp.part(239, pg_temp.liste(array[8, 7, 6]));           -- 239 dit 5 en vie, mais 238 n'en a vu que 6 : 6e (la moins favorable)
  perform pg_temp.comme_u(238, 'select public.classe_quitter()');     -- 238 part sans liste (ancien jeu) : sa dernière liste, 6 en vie, dont 239 déjà parti → 5e
  r := pg_temp.envoi(237, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 3, 2, 1]));
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 3) = 6 and pg_temp.rang(v_m, 2) = 5,
                     'D8 le second parti finit devant le premier (6e puis 5e), jamais derrière ni ex æquo');
end $$;

-- ---------------------------------------------------------------- D9. Déconnexion : la liste de son dernier battement
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[240, 241]);
  perform pg_temp.bat(240, pg_temp.liste(array[8, 7, 6])); perform pg_temp.bat(241, pg_temp.liste(array[8, 7, 6]));
  update public.classe_match_joueur set vu_le = now() - interval '2 minutes' where match = v_m and place = 2;
  perform pg_temp.bat(240, pg_temp.liste(array[8, 7, 6, 5]));
  perform pg_temp.ok((select abandon_le from public.classe_match_joueur where match = v_m and place = 2) is not null, 'D9a absent 2 min : compté parti');
  r := pg_temp.envoi(240, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 3, 2, 1]));
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 2) = 5, 'D9b déconnecté quand 5 toupies vivaient (son dernier battement) : 5e');
end $$;

-- ---------------------------------------------------------------- D10. Partie seul contre les bots : il reste 3 toupies → 3e (+20)
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[242]);
  r := pg_temp.bat(242, pg_temp.liste(array[8, 7, 6, 5, 4]));
  perform pg_temp.ok(r->'si_je_pars' = '{"place": 3, "points": 20}'::jsonb, 'D10a avertissement « Si tu quittes maintenant, tu finis 3e (+20 points) »');
  perform pg_temp.part(242, pg_temp.liste(array[8, 7, 6, 5, 4]));
  perform public.classe_nettoyer();
  perform pg_temp.ok(pg_temp.rang(v_m, 1) = 3 and pg_temp.pts(v_m, 1) = 20, 'D10b seul, parti à 3 toupies : 3e, +20');
end $$;

-- ---------------------------------------------------------------- D11. Éliminé qui a rendu sa place : sa place, pas de départ
do $$ declare v_m uuid; r jsonb; begin
  v_m := pg_temp.lancer(array[243, 244]);
  r := pg_temp.envoi(244, v_m, '{null,6,null,null,null,null,8,7}');
  r := pg_temp.bat(244, '{null,6,null,null,null,null,8,7}');
  perform pg_temp.ok(r->'si_je_pars' is null or r->'si_je_pars' = 'null'::jsonb, 'D11a déjà éliminé : pas d''avertissement de départ');
  perform pg_temp.part(244, '{null,6,null,null,null,null,8,7}');
  r := pg_temp.envoi(243, v_m, '{1,6,2,3,4,5,8,7}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.rang(v_m, 2) = 6, 'D11b éliminé 6e puis sorti : 6e');
end $$;

-- ---------------------------------------------------------------- D12. Fonctions internes : aucun joueur ne peut les appeler
do $$ declare v_m uuid := gen_random_uuid(); f text; r jsonb; begin
  foreach f in array array[format('select to_jsonb(public.classe_instantane(%L))', v_m),
                           format('select to_jsonb(public.classe_liste_depart(%L, 1::smallint))', v_m),
                           format('select to_jsonb(public.classe_place_si_depart(%L, 1::smallint))', v_m),
                           format('select to_jsonb(count(*)) from public.classe_places_partis(%L)', v_m),
                           format('select to_jsonb(public.classe_noter_vus(%L, 1::smallint, ''{null,null,null,null,null,null,null,null}''))', v_m)] loop
    r := pg_temp.comme_u(245, f);
    perform pg_temp.ok(r->>'erreur' like '%permission%', 'D12 refusé au joueur : ' || split_part(split_part(f, 'public.', 2), '(', 1));
  end loop;
end $$;

-- ---------------------------------------------------------------- D13. Meilleur total (boîtes de rang) : monte, ne redescend jamais
do $$ declare v_m uuid; r jsonb; begin
  insert into public.classe_rang (joueur, points, meilleur) values (pg_temp.u(246), 230, 230)
    on conflict (joueur) do update set points = 230, meilleur = 230;
  v_m := pg_temp.lancer(array[246]);
  perform pg_temp.bat(246, pg_temp.liste(array[8, 7, 6, 5, 4, 3, 2]));
  r := pg_temp.envoi(246, v_m, pg_temp.liste(array[8, 7, 6, 5, 4, 3, 2, 1]));
  perform pg_temp.ok((select points = 270 and meilleur = 270 from public.classe_rang where joueur = pg_temp.u(246)), 'D13a victoire : 230 → 270, meilleur 270 (Bronze atteint)');
  v_m := pg_temp.lancer(array[246]);
  perform pg_temp.bat(246, '{}');
  r := pg_temp.envoi(246, v_m, '{8,1,2,3,4,5,6,7}');
  perform pg_temp.ok((select points = 230 and meilleur = 270 from public.classe_rang where joueur = pg_temp.u(246)), 'D13b 8e : 270 → 230, le meilleur reste 270');
  r := pg_temp.comme_u(246, 'select public.classe_battre()');
  perform pg_temp.ok((r->>'mon_meilleur')::int = 270 and (r->>'mes_points')::int = 230, 'D13c le jeu reçoit mes_points 230 et mon_meilleur 270');
  r := pg_temp.comme_u(246, 'update public.classe_rang set meilleur = 99999');
  perform pg_temp.ok((select meilleur = 270 from public.classe_rang where joueur = pg_temp.u(246)), 'D13d le joueur ne peut pas écrire son meilleur');
end $$;

do $$ begin raise notice 'DÉPART = PLACE DES VIVANTS : TOUS LES CONTRÔLES SONT PASSÉS'; end $$;

rollback;
