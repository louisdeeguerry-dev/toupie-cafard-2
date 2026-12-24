-- Contrôles de concours.sql (24/12/2026), à lancer APRÈS schema.sql, classe.sql et concours.sql. Tout est annulé à la fin (rollback).
-- Dernière ligne attendue : « CONCOURS : TOUS LES CONTRÔLES SONT PASSÉS ». Le premier échec arrête tout.
begin;
create function pg_temp.comme(p_qui uuid, p_sql text, p_role text default 'authenticated') returns jsonb language plpgsql as $$
declare v_r jsonb; v_role text := current_user; begin
  perform set_config('request.jwt.claims', case when p_qui is null then '' else jsonb_build_object('sub', p_qui)::text end, true);
  perform set_config('request.jwt.claim.sub', coalesce(p_qui::text, ''), true);
  perform set_config('role', p_role, true);
  begin execute p_sql into v_r; exception when others then v_r := jsonb_build_object('erreur', sqlerrm); end;
  perform set_config('role', v_role, true); return coalesce(v_r, 'null'::jsonb); end $$;
create function pg_temp.ok(p_cond boolean, p_nom text) returns void language plpgsql as $$
begin if p_cond is not true then raise exception 'ÉCHEC : %', p_nom; end if; raise notice 'ok : %', p_nom; end $$;
create function pg_temp.compte(p_pseudo text, p_cree timestamptz) returns uuid language plpgsql as $$
declare v uuid := gen_random_uuid(); begin
  insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    values (v, p_pseudo || '@example.com', jsonb_build_object('pseudo', p_pseudo), 'authenticated', 'authenticated', p_cree, p_cree); return v; end $$;
-- Joue un vrai match classé : t gagne, a et b rendent les mêmes places
create function pg_temp.match(t uuid, a uuid, b uuid) returns uuid language plpgsql as $$
declare m uuid; j uuid; o smallint[]; begin
  foreach j in array array[t, a, b] loop perform pg_temp.comme(j, 'select public.classe_rejoindre()'); end loop;
  update public.classe_file set entre_le = now() - interval '61 seconds';
  perform pg_temp.comme(t, 'select public.classe_battre()');
  select match into m from public.classe_file where joueur = t;
  update public.classe_match set depart_le = now() - interval '1 second' where id = m; perform pg_temp.comme(t, 'select public.classe_battre()');
  update public.classe_match set depart_le = now() - interval '4 minutes' where id = m;
  -- les 8 places du match, vues pareil par les trois : t 1er, a 2e, b 3e, puis les bots
  o := array(select r from (select place, row_number() over (order by (joueur = t) desc nulls last, (joueur = a) desc nulls last, place) as r
                              from public.classe_match_joueur where match = m) x order by place);
  foreach j in array array[t, a, b] loop perform pg_temp.comme(j, format('select public.classe_rendre_resultat(%L, %L)', m, o)); end loop; return m; end $$;

-- Partie d'un seul joueur contre 7 bots, gagnée. Écrite à la main, comme classe_appliquer l'écrira : le 24/12, la file de classe.sql
-- ne crée pas encore ces parties, et classe_appliquer leur donne 0 point (décision de Louis : elles comptent).
create function pg_temp.seul(t uuid) returns void language plpgsql as $$
declare m uuid; begin
  insert into public.classe_rang (joueur) values (t) on conflict do nothing;
  insert into public.classe_match (etat, reference, depart_le) values ('en_cours', 0, now() - interval '4 minutes') returning id into m;
  insert into public.classe_match_joueur (match, place, joueur, bot, entre_le) select m, g, case when g = 1 then t end, g > 1, now() from generate_series(1, 8) g;
  update public.classe_match_joueur set rang_final = 1, points_gagnes = 40 where match = m and place = 1;
  update public.classe_rang set points = points + 40, parties = parties + 1, maj_le = now() where joueur = t;
  update public.classe_match set etat = 'fini', fini_le = now(), compte = true where id = m; end $$;

do $$ declare t uuid; a uuid; b uuid; r jsonb; v record; f timestamptz; m uuid; begin
  -- base propre pour le test (annulé à la fin)
  delete from public.classe_file; delete from public.classe_match where etat = 'rassemble'; delete from public.concours_points;
  update public.concours set fin = now() + interval '1 day';
  t := pg_temp.compte('zz_triche', now() - interval '30 days');
  r := pg_temp.comme(t, 'select public.concours_classement()');
  perform pg_temp.ok(r->'premiers' = '[]' and r->'moi' = 'null' and not (r->>'fini')::boolean, 'classement vide');
  perform pg_temp.ok(pg_temp.comme(null, 'select public.concours_classement()', 'anon') ? 'erreur', 'visiteur non connecté : refusé');
  perform pg_temp.ok(pg_temp.comme(t, 'select to_jsonb(x) from public.concours_verifier() x') ? 'erreur', 'un joueur ne voit pas la vérification');
  perform pg_temp.ok(pg_temp.comme(t, 'select to_jsonb(x) from public.concours_rangs() x') ? 'erreur', 'un joueur ne voit pas les identifiants');
  perform pg_temp.ok(pg_temp.comme(t, 'select to_jsonb(count(*)) from public.concours_points') ? 'erreur', 'un joueur ne lit pas le journal');

  for i in 1 .. 5 loop
    a := pg_temp.compte('zz_a' || i, now()); b := pg_temp.compte('zz_b' || i, now()); m := pg_temp.match(t, a, b);
  end loop;
  perform pg_temp.ok((select count(*) from public.concours_match where match = m) = 3, 'journal : les 3 humains du match, pas les bots');
  r := pg_temp.comme(t, 'select public.concours_classement()');
  perform pg_temp.ok((r->'moi'->>'rang')::int = 1 and (r->'moi'->>'points')::int = 200 and (r->'premiers'->0->>'moi')::boolean, 'le premier et sa place');
  perform pg_temp.ok(r::text not like '%@%' and r::text not like '%' || t || '%', 'ni e-mail ni identifiant dans le classement');
  select * into v from public.concours_verifier(1);
  perform pg_temp.ok(v.pseudo = 'zz_triche' and v.adversaires = 10 and v.adversaires_neufs_pct = 100, 'vérification : 100 % d''adversaires tout neufs, visible');

  perform pg_temp.ok(v.seul = 0 and v.max_matchs_par_jour = 5, 'vérification : aucune partie seul, 5 matchs dans la journée');
  -- seul contre l'ordinateur : ça compte, et ça se voit à la vérification
  a := pg_temp.compte('zz_seul', now() - interval '9 days');
  for i in 1 .. 3 loop perform pg_temp.seul(a); end loop;
  perform pg_temp.ok((pg_temp.comme(a, 'select public.concours_classement()')->'moi'->>'points')::int = 120, 'partie seul contre l''ordinateur : elle compte au classement');
  select * into v from public.concours_verifier(5) x where x.pseudo = 'zz_seul';
  perform pg_temp.ok(v.seul = 3 and v.seul_premier = 3 and v.adversaires = 0 and v.seul_duree_mediane = interval '4 minutes', 'vérification : parties seul comptées à part');
  delete from auth.users where id = a;

  -- égalité : même total, le premier arrivé passe devant
  a := pg_temp.compte('zz_c1', now() - interval '9 days'); b := pg_temp.compte('zz_c2', now() - interval '9 days');
  insert into public.concours_points (joueur, points, parties, le) values (a, 500, 20, now() - interval '1 hour'), (b, 500, 5, now() - interval '2 hours');
  perform pg_temp.ok((select string_agg(pseudo, ',' order by rang) from public.concours_rangs() where rang <= 3) = 'zz_c2,zz_c1,zz_triche', 'égalité : le premier arrivé devant');
  -- après l'heure de fin, plus rien ne compte
  f := now() - interval '30 minutes'; update public.concours set fin = f;
  insert into public.concours_points (joueur, points, parties, le) values (a, 9000, 21, now());
  r := pg_temp.comme(a, 'select public.concours_classement()');
  perform pg_temp.ok((r->>'fini')::boolean and (r->'moi'->>'points')::int = 500 and (r->'moi'->>'rang')::int = 2, 'classement figé à l''heure de fin');
  -- exclusion, puis suppression de compte
  insert into public.concours_exclu (joueur, motif) values (b, 'essai');
  perform pg_temp.ok((select pseudo from public.concours_rangs() where rang = 1) = 'zz_c1', 'joueur écarté : le suivant devient premier');
  delete from auth.users where id = a;
  perform pg_temp.ok(not exists (select 1 from public.concours_points where joueur = a), 'compte supprimé : plus rien dans le journal');
end $$;
do $$ begin
  perform pg_temp.ok((select fin at time zone 'UTC' from (values (timestamp '2027-03-01 00:00' at time zone 'Europe/Paris')) x(fin)) = timestamp '2027-02-28 23:00', 'fin = 28 février minuit, heure de Paris');
  raise notice 'CONCOURS : TOUS LES CONTRÔLES SONT PASSÉS'; end $$;
rollback;
