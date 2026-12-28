-- Contrôles de recompenses-rang.sql (29/12/2026). APRÈS schema.sql, classe.sql, concours.sql et recompenses-rang.sql ; lancé en
-- local par outils/recompenses-rang-pglite.mjs (PGlite). UNE transaction annulée à la fin : joueurs fictifs (@example.com).
-- Dernière ligne : « RÉCOMPENSES DE RANG : TOUS LES CONTRÔLES SONT PASSÉS ».
begin;
create function pg_temp.u(i integer) returns uuid language sql immutable as
$$ select ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid $$;
create function pg_temp.ok(p_cond boolean, p_nom text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'ÉCHEC : %', p_nom; end if;
  raise notice 'ok : %', p_nom;
end $$;
create function pg_temp.comme(p_qui uuid, p_sql text, p_role text default 'authenticated') returns text language plpgsql as $$
declare v_r text; v_role text := current_user;
begin
  perform set_config('request.jwt.claims', case when p_qui is null then '' else jsonb_build_object('sub', p_qui, 'role', p_role)::text end, true);
  perform set_config('role', p_role, true);
  begin execute p_sql into v_r; exception when others then v_r := 'erreur : ' || sqlerrm; end;
  perform set_config('role', v_role, true);
  return v_r;
end $$;

insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'rr-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_rr_' || i), 'authenticated', 'authenticated', now(), now()
  from generate_series(601, 605) as i;
delete from public.classe_rang;
delete from public.concours_classement;
update public.concours_saison set clos_le = null, verifie_le = null;
update public.concours_saison set fin = now() + interval '1 hour' where id = '2027-01';
update public.concours_saison set fin = now() + interval '2 hours' where id = '2027-02';
-- 601 Maître (1900), 603 Or (701), 602 inscrit sans partie comptée (0 partie), 604 jamais joué en classée
insert into public.classe_rang (joueur, points, parties, meilleur, points_le) values
  (pg_temp.u(601), 1900, 12, 1900, now() - interval '3 days'),
  (pg_temp.u(602), 0, 0, 0, now() - interval '2 days'),
  (pg_temp.u(603), 701, 4, 800, now() - interval '1 day');

do $$ begin
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(601), $q$select public.recompense_rang_mois('2027-01')::text$q$)::jsonb = '{"clos": false}', 'R1 mois pas fini : clos false, rien d''autre');
  perform pg_temp.ok((select points from public.classe_rang where joueur = pg_temp.u(601)) = 1900, 'R1b avant la fin : points intacts');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(601), $q$select public.recompense_rang_mois('2026-12')::text$q$)::jsonb = '{"clos": false}', 'R2 décembre : aucune saison au serveur (clos false)');
end $$;

update public.concours_saison set fin = now() - interval '5 minutes' where id = '2027-01'; -- fin passée, pg_cron pas encore passé
do $$ declare r jsonb; begin
  r := pg_temp.comme(pg_temp.u(601), $q$select public.recompense_rang_mois('2027-01')::text$q$)::jsonb;
  perform pg_temp.ok(r = '{"clos": true, "points": 1900}', 'R3 fin passée : fermée au premier appel, points d''AVANT la baisse (' || r::text || ')');
  perform pg_temp.ok((select points from public.classe_rang where joueur = pg_temp.u(601)) = 950, 'R3b la baisse de moitié a bien eu lieu (950)');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(603), $q$select public.recompense_rang_mois('2027-01')::text$q$)::jsonb = '{"clos": true, "points": 701}', 'R4 701 points avant la baisse (Or), 350 après');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(602), $q$select public.recompense_rang_mois('2027-01')::text$q$)::jsonb = '{"clos": true, "points": null}', 'R5 aucune partie classée : pas classé (points null)');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(604), $q$select public.recompense_rang_mois('2027-01')::text$q$)::jsonb = '{"clos": true, "points": null}', 'R6 jamais joué en classée : pas classé');
  -- rappel : aucune deuxième baisse
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(601), $q$select public.recompense_rang_mois('2027-01')::text$q$)::jsonb = '{"clos": true, "points": 1900}'
                     and (select points from public.classe_rang where joueur = pg_temp.u(601)) = 950, 'R7 rappelée : même réponse, pas de deuxième baisse');
  -- une partie gagnée après la fin ne change pas le rang de janvier
  update public.classe_rang set points = points + 40, parties = parties + 1 where joueur = pg_temp.u(603);
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(603), $q$select public.recompense_rang_mois('2027-01')::text$q$)::jsonb = '{"clos": true, "points": 701}', 'R8 partie après la fin : rang de janvier inchangé');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(601), $q$select public.recompense_rang_mois('2027-02')::text$q$)::jsonb = '{"clos": false}', 'R9 février pas fini : clos false');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(601), $q$select public.recompense_rang_mois('janvier')::text$q$) like 'erreur%mois%', 'R10 mois mal écrit : refusé');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(601), $q$select public.recompense_rang_mois('2027-13')::text$q$) like 'erreur%mois%', 'R10b mois 13 : refusé');
  perform pg_temp.ok(pg_temp.comme(null, $q$select public.recompense_rang_mois('2027-01')::text$q$, 'authenticated') like 'erreur%non_connecte%', 'R11 sans compte : non_connecte');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(601), $q$select public.recompense_rang_mois('2027-01')::text$q$, 'anon') like 'erreur%', 'R12 visiteur (anon) : refusé');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(601), $q$select count(*)::text from public.concours_classement$q$) like 'erreur%', 'R13 classement enregistré toujours fermé aux joueurs');
end $$;

do $$ begin raise notice 'RÉCOMPENSES DE RANG : TOUS LES CONTRÔLES SONT PASSÉS'; end $$;
rollback;
