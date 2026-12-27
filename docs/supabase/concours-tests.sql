-- Contrôles de concours.sql (27/12/2026). APRÈS schema.sql, classe.sql et concours.sql ; lancé en local par
-- outils/concours-pglite.mjs (PGlite). UNE transaction annulée à la fin (rollback) : joueurs fictifs (@example.com), rien ne
-- reste. Les heures sont simulées en déplaçant la fin de saison autour de now() (fixe dans une transaction).
-- Chaque contrôle affiche « ok : … » ; le premier qui échoue arrête tout. Dernière ligne : « CONCOURS : TOUS LES CONTRÔLES SONT PASSÉS ».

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
create function pg_temp.place(i integer) returns integer language sql as
$$ select place from public.concours_classement where saison = '2027-02' and joueur = pg_temp.u(i) $$;

insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'concours-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_cc_' || i), 'authenticated', 'authenticated', now(), now()
  from generate_series(501, 512) as i;
delete from public.classe_rang;
delete from public.concours_classement;
update public.concours_saison set fin = now() + interval '1 hour', clos_le = null, verifie_le = null where id = '2027-02';

-- C0. Installation
do $$ begin
  perform pg_temp.ok((select count(*) from pg_trigger where tgname like 'concours\_%' and not tgisinternal) = 5, 'C0 cinq déclencheurs installés');
  perform pg_temp.ok((select fin from public.concours_saison where id = '2027-02') is not null
                     and timestamp '2027-03-01 00:00' at time zone 'Europe/Paris' = timestamptz '2027-02-28 23:00:00+00',
                     'C0b fin = 1er mars 0 h à Paris (28 février 23 h UTC) : le 28 février 23 h 59 compte');
  perform pg_temp.ok(not exists (select 1 from information_schema.columns where table_schema = 'public'
                                   and table_name like 'concours%' and column_name ilike '%mail%'), 'C0c aucune colonne e-mail');
end $$;

-- Classement avant la fin : 506 en tête (250), 502 et 503 à égalité (100, 503 arrivé le premier), 504 (50) ; 505 sans match
-- compté ; 507 supprime son compte avant la fin ; 508 a un match en cours qui finira après l'heure de fin.
insert into public.classe_rang (joueur, points, parties, meilleur, points_le) values
  (pg_temp.u(502), 100, 3, 100, timestamptz '2027-01-10 12:00+01'),
  (pg_temp.u(503), 100, 5, 120, timestamptz '2027-01-05 12:00+01'),
  (pg_temp.u(504), 50, 2, 50, now()), (pg_temp.u(505), 999, 0, 0, now()),
  (pg_temp.u(506), 250, 4, 300, now()), (pg_temp.u(507), 400, 4, 400, now()),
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

-- L'heure de fin passe (5 min avant now()) ; le battement suivant du match de 508 ferme la saison
update public.concours_saison set fin = now() - interval '5 minutes' where id = '2027-02';
update public.classe_match_joueur set vu_le = now() where match = (select id from t_m where nom = 'B') and place = 1;

do $$ begin
  perform pg_temp.ok((select clos_le from public.concours_saison where id = '2027-02') is not null, 'C2 fermée au premier battement après l''heure de fin');
  perform pg_temp.ok((select count(*) from public.concours_classement where saison = '2027-02') = 5, 'C2b 5 joueurs classés');
  perform pg_temp.ok(pg_temp.place(506) = 1 and (select points from public.concours_classement where joueur = pg_temp.u(506)) = 250
                     and (select pseudo from public.concours_classement where joueur = pg_temp.u(506)) = 'zz_cc_506', 'C2c 1er : 506, 250 points, pseudo');
  perform pg_temp.ok(pg_temp.place(503) = 2 and pg_temp.place(502) = 3, 'C2d égalité à 100 : 503, arrivé le premier au score, passe devant 502');
  perform pg_temp.ok(pg_temp.place(504) = 4 and pg_temp.place(501) = 5, 'C2e puis 504 (50) et 501 (40)');
  perform pg_temp.ok(pg_temp.place(505) is null and pg_temp.place(508) is null, 'C2f sans match compté : pas classé');
  perform pg_temp.ok(not exists (select 1 from public.concours_classement where pseudo = 'zz_cc_507'), 'C2g compte supprimé avant la fin : absent');
  perform pg_temp.ok((select array_agg(place order by place) from public.concours_classement) = '{1,2,3,4,5}', 'C2h places 1 à 5 sans trou');
  perform pg_temp.ok(not exists (select 1 from public.classe_rang where points <> 0), 'C3 remise à 0 : tous les points à 0');
  perform pg_temp.ok((select meilleur from public.classe_rang where joueur = pg_temp.u(506)) = 300
                     and (select meilleur from public.classe_rang where joueur = pg_temp.u(501)) = 40
                     and (select parties from public.classe_rang where joueur = pg_temp.u(503)) = 5, 'C3b meilleur total et parties gardés');
end $$;

-- C4. Relancée deux fois : rien ne change ; un match commencé après la fin compte pour la nouvelle saison et n'est pas remis à 0
do $$ declare m uuid; n integer; begin
  m := pg_temp.match(509, now()); insert into t_m values ('C', m);
  perform pg_temp.finir(m, 1);
  perform pg_temp.ok(pg_temp.pts(509) = 40, 'C4 match commencé après la fin : compte (nouvelle saison, 509 : 40)');
  n := (select count(*) from public.concours_classement);
  perform pg_temp.ok(public.concours_clore() = 0 and public.concours_clore() = 0, 'C4b relancée deux fois : 0 saison fermée');
  perform pg_temp.ok((select count(*) from public.concours_classement) = n and pg_temp.pts(509) = 40, 'C4c classement inchangé, points de la nouvelle saison gardés');
end $$;

-- C5. Le match de 508, commencé avant la fin, se termine maintenant (1er) : il ne compte dans aucune saison
do $$ declare m uuid := (select id from t_m where nom = 'B'); begin
  perform pg_temp.finir(m, 1);
  perform pg_temp.ok((select etat from public.classe_match where id = m) = 'fini', 'C5 la partie en cours se termine normalement');
  perform pg_temp.ok(pg_temp.pts(508) = 0 and (select parties from public.classe_rang where joueur = pg_temp.u(508)) = 0
                     and (select meilleur from public.classe_rang where joueur = pg_temp.u(508)) = 0, 'C5b points, parties et meilleur inchangés');
  perform pg_temp.ok((select points_gagnes from public.classe_match_joueur where match = m and place = 1) = 0, 'C5c le joueur voit 0 point');
end $$;

-- C6. Boîtes de rang : après la remise à 0, regagner des points ne redonne pas un rang déjà atteint
do $$ declare m uuid; begin
  m := pg_temp.match(506, now()); perform pg_temp.finir(m, 1);
  perform pg_temp.ok(pg_temp.pts(506) = 40 and (select meilleur from public.classe_rang where joueur = pg_temp.u(506)) = 300,
                     'C6 506 : 40 points dans la nouvelle saison, meilleur total toujours 300 (aucune boîte redonnée)');
end $$;

-- C7. Compte supprimé après la fin : la ligne reste (place, points), sans identifiant ni pseudo
delete from auth.users where id = pg_temp.u(503);
do $$ begin
  perform pg_temp.ok((select joueur is null and pseudo is null and points = 100 from public.concours_classement where saison = '2027-02' and place = 2),
                     'C7 place 2 gardée (100 points), identifiant et pseudo effacés');
  perform pg_temp.ok((select count(*) from public.concours_classement) = 5, 'C7b classement complet');
end $$;

-- C8. Les matchs finis de la saison restent après 7 jours jusqu'à la vérification ; ceux d'après la fin s'effacent comme avant
update public.classe_match set fini_le = now() - interval '10 days' where id in (select id from t_m where nom in ('A', 'C'));
do $$ begin
  perform public.classe_nettoyer();
  perform pg_temp.ok(exists (select 1 from public.classe_match where id = (select id from t_m where nom = 'A')), 'C8 match de la saison gardé après 10 jours');
  perform pg_temp.ok(not exists (select 1 from public.classe_match where id = (select id from t_m where nom = 'C')), 'C8b match d''après la fin : effacé après 7 jours');
  update public.concours_saison set verifie_le = now() where id = '2027-02';
  perform public.classe_nettoyer();
  perform pg_temp.ok(not exists (select 1 from public.classe_match where id = (select id from t_m where nom = 'A')), 'C8c saison vérifiée : effacé ensuite');
end $$;

-- C9. Droits : un joueur ne lit pas le classement enregistré et ne ferme pas la saison
do $$ begin
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(501), 'select count(*)::text from public.concours_classement') like 'erreur%', 'C9 table concours_classement fermée aux joueurs');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(501), 'select public.concours_clore()::text') like 'erreur%', 'C9b concours_clore() fermée aux joueurs');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(501), 'select count(*)::text from public.concours_saison') like 'erreur%', 'C9c table concours_saison fermée aux joueurs');
end $$;

-- C10. Fermeture qui échoue (une ligne déjà là bloque l'enregistrement) : rien n'est remis à 0, le jeu continue, les points
-- restent figés ; une fois le blocage levé, la fermeture se fait
insert into public.concours_saison (id, fin, prix_euros) values ('zz-essai', now() - interval '1 minute', 0);
insert into public.concours_classement (saison, place, joueur, pseudo, points, parties, atteint_le) values ('zz-essai', 1, null, 'bloque', 0, 0, now());
do $$ declare m uuid; n integer; begin
  m := pg_temp.match(509, now());                                     -- ne bloque pas : le départ passe
  perform pg_temp.ok((select clos_le from public.concours_saison where id = 'zz-essai') is null and pg_temp.pts(509) = 40,
                     'C10 enregistrement raté : saison pas fermée, points pas remis à 0');
  perform pg_temp.finir(m, 1);
  perform pg_temp.ok(pg_temp.pts(509) = 40 and (select etat from public.classe_match where id = m) = 'fini',
                     'C10b le match se termine, mais les points restent figés tant que la saison n''est pas fermée');
  delete from public.concours_classement where saison = 'zz-essai';
  n := public.concours_clore();
  perform pg_temp.ok(n = 1 and pg_temp.pts(509) = 0
                     and (select points from public.concours_classement where saison = 'zz-essai' and joueur = pg_temp.u(509)) = 40,
                     'C10c blocage levé : fermée, 509 enregistré à 40 puis remis à 0');
end $$;

do $$ begin raise notice 'CONCOURS : TOUS LES CONTRÔLES SONT PASSÉS'; end $$;
rollback;
