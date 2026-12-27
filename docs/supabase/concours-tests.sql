-- Contrôles de concours.sql (27/12/2026 ; saisons mensuelles et baisse de moitié le 28/12). APRÈS schema.sql, classe.sql et
-- concours.sql ; lancé en local par outils/concours-pglite.mjs (PGlite). UNE transaction annulée à la fin (rollback) : joueurs
-- fictifs (@example.com), rien ne reste. Les heures sont simulées en déplaçant les fins de saison autour de now() (fixe dans
-- une transaction). Chaque contrôle affiche « ok : … » ; le premier qui échoue arrête tout.
-- Dernière ligne : « CONCOURS : TOUS LES CONTRÔLES SONT PASSÉS ».

begin;

create function pg_temp.u(i integer) returns uuid language sql immutable as
$$ select ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid $$;
create function pg_temp.ok(p_cond boolean, p_nom text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'ÉCHEC : %', p_nom; end if;
  raise notice 'ok : %', p_nom;
end $$;
create function pg_temp.comme(p_qui uuid, p_sql text) returns text language plpgsql as $$
declare v_r text; v_role text := current_user;
begin
  perform set_config('request.jwt.claims', jsonb_build_object('sub', p_qui, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
  begin execute p_sql into v_r; exception when others then v_r := 'erreur : ' || sqlerrm; end;
  perform set_config('role', v_role, true);
  return v_r;
end $$;
-- Match en cours d'un seul vrai joueur (i), parti à p_depart, bots ensuite
create function pg_temp.match(i integer, p_depart timestamptz) returns uuid language plpgsql as $$
declare v uuid;
begin
  insert into public.classe_match (reference, depart_le, etat, humains) values (0, p_depart, 'en_cours', 1) returning id into v;
  insert into public.classe_match_joueur (match, place, joueur, entre_le) values (v, 1, pg_temp.u(i), p_depart);
  insert into public.classe_match_joueur (match, place, joueur, bot, entre_le) select v, g, null, true, p_depart from generate_series(2, 8) g;
  return v;
end $$;
-- Résultat : le vrai joueur finit à la place p (les bots se partagent les autres)
create function pg_temp.finir(m uuid, p integer) returns void language plpgsql as $$
begin
  perform public.classe_appliquer(m, (select array_agg(case when k = 1 then p else (case when k <= p then k - 1 else k end) end order by k)
                                        from generate_series(1, 8) k)::smallint[], array[null,null,null,null,null,null,null,null]::integer[]);
end $$;
create function pg_temp.pts(i integer) returns integer language sql as $$ select points from public.classe_rang where joueur = pg_temp.u(i) $$;
create function pg_temp.place(p_saison text, i integer) returns integer language sql as
$$ select place from public.concours_classement where saison = p_saison and joueur = pg_temp.u(i) $$;
create function pg_temp.enreg(p_saison text, i integer) returns integer language sql as
$$ select points from public.concours_classement where saison = p_saison and joueur = pg_temp.u(i) $$;

-- C0. Installation (avant de déplacer les heures)
do $$ begin
  perform pg_temp.ok((select count(*) from pg_trigger where tgname like 'concours\_%' and not tgisinternal) = 5, 'C0 cinq déclencheurs installés');
  perform pg_temp.ok((select fin from public.concours_saison where id = '2027-01') = timestamptz '2027-01-31 23:00:00+00'
                     and (select prix_euros from public.concours_saison where id = '2027-01') = 0,
                     'C0b première fin : 31 janvier 2027 23 h 59 à Paris (1er février 0 h = 31 janvier 23 h UTC), sans prix');
  perform pg_temp.ok((select fin from public.concours_saison where id = '2027-02') = timestamptz '2027-02-28 23:00:00+00'
                     and (select prix_euros from public.concours_saison where id = '2027-02') = 100,
                     'C0c fin du 28 février 2027 (1er mars 0 h Paris = 28 février 23 h UTC) : la seule à 100 €');
  perform pg_temp.ok(public.concours_fin_de('2027-03') = timestamptz '2027-03-31 22:00:00+00'
                     and public.concours_fin_de('2027-10') = timestamptz '2027-10-31 23:00:00+00',
                     'C0d heure d''été : fin de mars à 22 h UTC (1er avril 0 h, heure d''été), fin d''octobre à 23 h UTC (heure d''hiver)');
  perform pg_temp.ok(public.concours_apres_baisse(1900) = 950 and public.concours_apres_baisse(1400) = 700
                     and public.concours_apres_baisse(1000) = 500 and public.concours_apres_baisse(250) = 125
                     and public.concours_apres_baisse(100) = 50 and public.concours_apres_baisse(1401) = 700
                     and public.concours_apres_baisse(1) = 0 and public.concours_apres_baisse(0) = 0,
                     'C0e la moitié arrondie en dessous : 1900 → 950, 1400 → 700, 1000 → 500, 250 → 125, 100 → 50, 1401 → 700, 1 → 0');
  perform pg_temp.ok(not exists (select 1 from information_schema.columns where table_schema = 'public'
                                   and table_name like 'concours%' and column_name ilike '%mail%'), 'C0f aucune colonne e-mail');
  perform pg_temp.ok((select count(*) from pg_proc where proname like 'concours%' and prosrc like '%0.5%') = 1,
                     'C0g le facteur 0,5 n''est écrit qu''à un seul endroit (concours_apres_baisse)');
end $$;

insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'concours-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_cc_' || i), 'authenticated', 'authenticated', now(), now()
  from generate_series(501, 512) as i;
delete from public.classe_rang;
delete from public.concours_classement;
update public.concours_saison set clos_le = null, verifie_le = null;
update public.concours_saison set fin = now() + interval '1 hour' where id = '2027-01';
update public.concours_saison set fin = now() + interval '2 hours' where id = '2027-02';

-- Classement de janvier : 506 Maître (1900), 510 Diamant (1400), 511 (1000), 512 (250), 502 et 503 à égalité (100, 503 arrivé
-- le premier), 504 (50) ; 505 sans match compté ; 507 supprime son compte ; 508 a un match en cours qui finira après la fin.
insert into public.classe_rang (joueur, points, parties, meilleur, points_le) values
  (pg_temp.u(502), 100, 3, 100, timestamptz '2027-01-10 12:00+01'),
  (pg_temp.u(503), 100, 5, 120, timestamptz '2027-01-05 12:00+01'),
  (pg_temp.u(504), 50, 2, 50, now()), (pg_temp.u(505), 999, 0, 0, now()),
  (pg_temp.u(506), 1900, 40, 1900, now()), (pg_temp.u(507), 400, 4, 400, now()),
  (pg_temp.u(510), 1400, 30, 1400, now()), (pg_temp.u(511), 1000, 20, 1000, now()), (pg_temp.u(512), 250, 6, 250, now()),
  (pg_temp.u(508), 0, 0, 0, now()), (pg_temp.u(509), 0, 0, 0, now()), (pg_temp.u(501), 0, 0, 0, now());
delete from auth.users where id = pg_temp.u(507);

create temp table t_m (nom text primary key, id uuid);
do $$ declare m uuid; begin
  m := pg_temp.match(501, now() - interval '20 minutes'); insert into t_m values ('A', m);
  perform pg_temp.finir(m, 1);
  perform pg_temp.ok(pg_temp.pts(501) = 40, 'C1 avant la fin : un match compte (501 : +40)');
  perform pg_temp.ok(public.concours_clore() = 0 and not exists (select 1 from public.concours_classement),
                     'C1b avant l''heure de fin, concours_clore() ne fait rien');
  m := pg_temp.match(508, now() - interval '30 minutes'); insert into t_m values ('B', m); -- en cours à l'heure de fin
end $$;

-- Fin de janvier (5 min avant now()) ; le battement suivant du match de 508 ferme la saison
update public.concours_saison set fin = now() - interval '5 minutes' where id = '2027-01';
update public.classe_match_joueur set vu_le = now() where match = (select id from t_m where nom = 'B') and place = 1;

do $$ begin
  perform pg_temp.ok((select clos_le from public.concours_saison where id = '2027-01') is not null
                     and (select clos_le from public.concours_saison where id = '2027-02') is null,
                     'C2 janvier fermé au premier battement après l''heure de fin ; février encore ouvert');
  perform pg_temp.ok((select count(*) from public.concours_classement where saison = '2027-01') = 8, 'C2b 8 joueurs enregistrés');
  perform pg_temp.ok(pg_temp.place('2027-01', 506) = 1 and pg_temp.enreg('2027-01', 506) = 1900
                     and (select pseudo from public.concours_classement where saison = '2027-01' and joueur = pg_temp.u(506)) = 'zz_cc_506',
                     'C2c enregistré AVANT la baisse : 1er 506, 1900 points, pseudo');
  perform pg_temp.ok(pg_temp.place('2027-01', 503) + 1 = pg_temp.place('2027-01', 502), 'C2d égalité à 100 : 503, arrivé le premier au score, passe devant 502');
  perform pg_temp.ok(pg_temp.place('2027-01', 505) is null and pg_temp.place('2027-01', 508) is null
                     and not exists (select 1 from public.concours_classement where pseudo = 'zz_cc_507'),
                     'C2e sans match compté ou compte supprimé : pas enregistré');
  perform pg_temp.ok((select array_agg(place order by place) from public.concours_classement where saison = '2027-01') = '{1,2,3,4,5,6,7,8}', 'C2f places 1 à 8 sans trou');
  perform pg_temp.ok(pg_temp.pts(506) = 950 and pg_temp.pts(510) = 700 and pg_temp.pts(511) = 500 and pg_temp.pts(512) = 125
                     and pg_temp.pts(502) = 50 and pg_temp.pts(503) = 50 and pg_temp.pts(504) = 25 and pg_temp.pts(501) = 20 and pg_temp.pts(505) = 499,
                     'C3 baisse : chacun garde la moitié (1900 → 950 Or, 1400 → 700 Or, 1000 → 500, 250 → 125, 100 → 50)');
  perform pg_temp.ok((select meilleur from public.classe_rang where joueur = pg_temp.u(506)) = 1900
                     and (select parties from public.classe_rang where joueur = pg_temp.u(503)) = 5, 'C3b meilleur total et parties gardés');
  perform pg_temp.ok((select points_le from public.classe_rang where joueur = pg_temp.u(503)) = timestamptz '2027-01-05 12:00+01'
                     and (select points_le from public.classe_rang where joueur = pg_temp.u(502)) = timestamptz '2027-01-10 12:00+01',
                     'C3c la baisse garde l''heure du score (égalités départagées comme avant)');
  perform pg_temp.ok((select prix_euros from public.concours_saison where id = '2027-02') = 100
                     and (select count(*) from public.concours_saison) = 2, 'C3d février existe déjà : gardé à 100 €, pas de doublon');
end $$;

-- C4. Relancée deux fois : rien ne change (pas de seconde baisse)
do $$ declare n integer := (select count(*) from public.concours_classement); begin
  perform pg_temp.ok(public.concours_clore() = 0 and public.concours_clore() = 0, 'C4 relancée deux fois : 0 saison fermée');
  perform public.concours_si_fini();
  perform pg_temp.ok((select count(*) from public.concours_classement) = n and pg_temp.pts(506) = 950 and pg_temp.pts(510) = 700,
                     'C4b classement inchangé, points pas divisés une seconde fois');
end $$;

-- C5. Partie à cheval : le match de 508, commencé avant la fin, se termine maintenant (1er) : points normaux, après la baisse
do $$ declare m uuid := (select id from t_m where nom = 'B'); begin
  perform pg_temp.finir(m, 1);
  perform pg_temp.ok((select etat from public.classe_match where id = m) = 'fini', 'C5 la partie à cheval se termine normalement');
  perform pg_temp.ok(pg_temp.pts(508) = 40 and (select points_gagnes from public.classe_match_joueur where match = m and place = 1) = 40
                     and (select parties from public.classe_rang where joueur = pg_temp.u(508)) = 1,
                     'C5b elle compte pour la nouvelle saison avec ses points normaux (+40, 1 partie)');
end $$;

-- C6. Boîtes de rang : après la baisse, remonter ne redonne pas un rang déjà atteint
do $$ declare m uuid; begin
  m := pg_temp.match(506, now()); insert into t_m values ('C', m); perform pg_temp.finir(m, 1);
  perform pg_temp.ok(pg_temp.pts(506) = 990 and (select meilleur from public.classe_rang where joueur = pg_temp.u(506)) = 1900,
                     'C6 506 : 950 + 40 = 990, meilleur total toujours 1900 (aucune boîte redonnée)');
end $$;

-- C7. Deuxième fin de suite (février, la saison des 100 €)
update public.concours_saison set fin = now() - interval '1 minute' where id = '2027-02';
do $$ declare n integer; begin
  n := public.concours_clore();
  perform pg_temp.ok(n = 1 and (select clos_le from public.concours_saison where id = '2027-02') is not null, 'C7 février fermé (1 saison)');
  perform pg_temp.ok(pg_temp.place('2027-02', 506) = 1 and pg_temp.enreg('2027-02', 506) = 990 and pg_temp.enreg('2027-02', 510) = 700,
                     'C7b gagnant des 100 € = premier APRÈS la baisse de janvier (506 : 990 ; 510 : 700)');
  perform pg_temp.ok(pg_temp.place('2027-02', 503) + 1 = pg_temp.place('2027-02', 502), 'C7c égalité à 50 : 503 toujours devant 502');
  perform pg_temp.ok(pg_temp.pts(510) = 350 and pg_temp.pts(506) = 495 and pg_temp.pts(508) = 20,
                     'C7d deux baisses de suite : 1400 → 700 → 350 ; 990 → 495 ; 40 → 20');
  perform pg_temp.ok((select fin from public.concours_saison where id = '2027-03') = timestamptz '2027-03-31 22:00:00+00'
                     and (select prix_euros from public.concours_saison where id = '2027-03') = 0 and (select clos_le from public.concours_saison where id = '2027-03') is null,
                     'C7e saison de mars créée toute seule : fin le 31 mars 23 h 59 (heure d''été), sans prix');
  perform pg_temp.ok((select array_agg(id order by id) from public.concours_saison where prix_euros > 0) = '{2027-02}', 'C7f seule février vaut 100 €');
end $$;

-- C8. Mois sauté : personne n'a joué, mars ET avril sont finis au premier appel suivant ; les deux sont fermés, deux baisses
update public.concours_saison set fin = now() - interval '3 minutes' where id = '2027-03';
insert into public.concours_saison (id, fin, prix_euros) values ('2027-04', now() - interval '2 minutes', 0);
do $$ declare n integer; begin
  insert into public.classe_file (joueur, points, entre_le, vu_le) values (pg_temp.u(509), 0, now(), now()); -- une recherche de partie
  perform pg_temp.ok((select count(*) from public.concours_saison where id in ('2027-03', '2027-04') and clos_le is not null) = 2,
                     'C8 mois sauté : mars et avril fermés au premier appel (recherche de partie)');
  perform pg_temp.ok(pg_temp.enreg('2027-03', 510) = 350 and pg_temp.enreg('2027-04', 510) = 175 and pg_temp.pts(510) = 87,
                     'C8b une baisse par mois, dans l''ordre : 350 (mars) → 175 (avril) → 87');
  perform pg_temp.ok(exists (select 1 from public.concours_saison where id = '2027-05' and clos_le is null and fin = public.concours_fin_de('2027-05')),
                     'C8c saison de mai créée, ouverte');
  n := public.concours_clore();
  perform pg_temp.ok(n = 0 and pg_temp.pts(510) = 87, 'C8d relancée : rien de plus');
end $$;
delete from public.classe_file where joueur = pg_temp.u(509);

-- C9. Fermeture qui échoue (une ligne déjà là bloque l'enregistrement de mai) : rien n'est divisé, le jeu continue, les points
-- restent figés ; une fois le blocage levé, la fermeture se fait
update public.concours_saison set fin = now() - interval '1 minute' where id = '2027-05';
insert into public.concours_classement (saison, place, joueur, pseudo, points, parties, atteint_le) values ('2027-05', 1, null, 'bloque', 0, 0, now());
do $$ declare m uuid; n integer; begin
  m := pg_temp.match(510, now());                                     -- ne bloque pas : le départ passe
  perform pg_temp.ok((select clos_le from public.concours_saison where id = '2027-05') is null and pg_temp.pts(510) = 87 and pg_temp.pts(506) = 123,
                     'C9 enregistrement raté : saison pas fermée, RIEN n''est divisé');
  perform pg_temp.finir(m, 1);
  perform pg_temp.ok(pg_temp.pts(510) = 87 and (select etat from public.classe_match where id = m) = 'fini'
                     and (select points_gagnes from public.classe_match_joueur where match = m and place = 1) = 0,
                     'C9b le match se termine, mais les points restent figés (0 affiché) tant que la saison n''est pas fermée');
  delete from public.concours_classement where saison = '2027-05' and pseudo = 'bloque';
  n := public.concours_clore();
  perform pg_temp.ok(n = 1 and pg_temp.enreg('2027-05', 510) = 87 and pg_temp.pts(510) = 43 and pg_temp.pts(506) = 61,
                     'C9c blocage levé : fermée, 510 enregistré à 87 puis divisé (43)');
end $$;

-- C10. Compte supprimé après la fin : la ligne reste (place, points), sans identifiant ni pseudo
delete from auth.users where id = pg_temp.u(511);
do $$ begin
  perform pg_temp.ok((select joueur is null and pseudo is null and points = 500 from public.concours_classement where saison = '2027-02' and points = 500),
                     'C10 février : ligne de 511 gardée (500 points), identifiant et pseudo effacés');
end $$;

-- C11. Les matchs finis pendant février restent après 7 jours jusqu'à la vérification ; ceux d'après s'effacent comme avant
update public.classe_match set fini_le = now() - interval '10 days' where id in (select id from t_m where nom in ('A', 'C'));
update public.classe_match set depart_le = now() + interval '1 minute' where id = (select id from t_m where nom = 'C'); -- parti après la fin de février
do $$ begin
  perform public.classe_nettoyer();
  perform pg_temp.ok(exists (select 1 from public.classe_match where id = (select id from t_m where nom = 'A')), 'C11 match de février gardé après 10 jours');
  perform pg_temp.ok(not exists (select 1 from public.classe_match where id = (select id from t_m where nom = 'C')), 'C11b match d''après la fin : effacé après 7 jours');
  update public.concours_saison set verifie_le = now() where id = '2027-02';
  perform public.classe_nettoyer();
  perform pg_temp.ok(not exists (select 1 from public.classe_match where id = (select id from t_m where nom = 'A')), 'C11c gagnant vérifié : effacé ensuite');
end $$;

-- C12. Droits : un joueur ne lit pas le classement enregistré et ne ferme pas la saison
do $$ begin
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(501), 'select count(*)::text from public.concours_classement') like 'erreur%', 'C12 table concours_classement fermée aux joueurs');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(501), 'select public.concours_clore()::text') like 'erreur%', 'C12b concours_clore() fermée aux joueurs');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(501), 'select count(*)::text from public.concours_saison') like 'erreur%', 'C12c table concours_saison fermée aux joueurs');
end $$;

do $$ begin raise notice 'CONCOURS : TOUS LES CONTRÔLES SONT PASSÉS'; end $$;
rollback;
