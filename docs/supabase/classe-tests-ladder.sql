-- Contrôles du 25/12 (classe.sql) : classement des 100 meilleurs (classe_ladder). À coller dans le SQL Editor APRÈS classe.sql ;
-- lancé en local par outils/classe-pglite.mjs (PGlite). UNE transaction annulée à la fin (rollback) : joueurs fictifs
-- (@example.com), rien ne reste. Chaque contrôle affiche « ok : … » ; le premier qui échoue arrête tout avec « ÉCHEC : … ».
-- Dernière ligne attendue : « LADDER : TOUS LES CONTRÔLES SONT PASSÉS ».

begin;

create function pg_temp.u(i integer) returns uuid language sql immutable as
$$ select ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid $$;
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
create function pg_temp.ladder(i integer) returns jsonb language sql as
$$ select pg_temp.comme(pg_temp.u(i), 'select public.classe_ladder()') $$;

-- Joueurs fictifs 301 à 407 ; classement vidé dans la transaction (annulée à la fin)
insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'classe-ladder-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_lad_' || i),
       'authenticated', 'authenticated', now(), now()
  from generate_series(301, 407) as i;
delete from public.classe_rang;

-- L0. Liste vide
do $$ declare r jsonb; begin
  r := pg_temp.ladder(301);
  perform pg_temp.ok(r->'top' = '[]'::jsonb and r->'moi' = 'null'::jsonb, 'L0 liste vide : top [] et moi null');
end $$;

-- 301 à 405 : un match compté chacun, 2000, 1990, 1990 (ex aequo 302/303), 1970… ; 406 : 5000 points mais aucun match compté ;
-- 407 : 0 point après un match (classé, dernier). Pseudo de 301 : 20 caractères (le plus long permis).
insert into public.classe_rang (joueur, points, parties, meilleur)
select pg_temp.u(i), case when i = 303 then 1990 else 2000 - (i - 301) * 10 end, 1, 0 from generate_series(301, 405) as i;
insert into public.classe_rang (joueur, points, parties) values (pg_temp.u(406), 5000, 0), (pg_temp.u(407), 0, 3);
update public.profil set pseudo = 'Abcdefghijklmnopqrst' where id = pg_temp.u(301);

do $$ declare r jsonb; t jsonb; begin
  r := pg_temp.ladder(301); t := r->'top';
  perform pg_temp.ok(jsonb_array_length(t) = 100, 'L1 100 lignes au plus');
  perform pg_temp.ok(t->0->>'pseudo' = 'Abcdefghijklmnopqrst' and (t->0->>'place')::int = 1 and (t->0->>'points')::int = 2000,
                     'L2 1er : 2000 points, pseudo long de 20 caractères rendu entier');
  perform pg_temp.ok((t->1->>'place')::int = 2 and (t->2->>'place')::int = 2 and t->1->>'pseudo' = 'zz_lad_302'
                     and t->2->>'pseudo' = 'zz_lad_303' and (t->3->>'place')::int = 4, 'L3 ex aequo : places 2, 2 puis 4, ordre stable par pseudo');
  perform pg_temp.ok((select bool_and((a->>'points')::int >= (b->>'points')::int)
                        from generate_series(0, 98) k, lateral (select t->k as a, t->(k + 1) as b) x), 'L4 points décroissants');
  perform pg_temp.ok(t->99->>'pseudo' = 'zz_lad_400' and (t->99->>'place')::int = 100, 'L5 le 100e est dans la liste');
  perform pg_temp.ok(not exists (select 1 from jsonb_array_elements(t) e where e->>'pseudo' in ('zz_lad_401', 'zz_lad_406')),
                     'L6 le 101e et le joueur sans match compté (5000 points) ne sont pas dans la liste');
  perform pg_temp.ok((t->0->>'moi')::boolean and (select count(*) = 1 from jsonb_array_elements(t) e where (e->>'moi')::boolean),
                     'L7 « c''est moi » sur ma seule ligne');
  perform pg_temp.ok((select bool_and((select array_agg(k order by k) from jsonb_object_keys(e) k) = '{moi,place,points,pseudo}')
                        from jsonb_array_elements(t) e)
                     and (select array_agg(k order by k) from jsonb_object_keys(r) k) = '{moi,top}'
                     and (select array_agg(k order by k) from jsonb_object_keys(r->'moi') k) = '{moi,place,points,pseudo}',
                     'L8 colonnes rendues : place, pseudo, points, moi seulement (ni identifiant ni e-mail)');
  perform pg_temp.ok(r::text not like '%00000000-0000-4000%' and r::text not like '%@example.com%', 'L9 aucun identifiant ni e-mail dans la réponse');
  perform pg_temp.ok(r = pg_temp.ladder(301), 'L10 deux appels : même ordre');
end $$;

do $$ declare r jsonb; begin
  r := pg_temp.ladder(401);
  perform pg_temp.ok((r->'moi'->>'place')::int = 101 and (r->'moi'->>'points')::int = 1000 and (r->'moi'->>'moi')::boolean
                     and not exists (select 1 from jsonb_array_elements(r->'top') e where (e->>'moi')::boolean),
                     'L11 le 101e voit sa place (101) en bas, hors de la liste');
  r := pg_temp.ladder(407);
  perform pg_temp.ok((r->'moi'->>'place')::int = 106 and (r->'moi'->>'points')::int = 0, 'L12 0 point après des matchs : classé (106e)');
  r := pg_temp.ladder(406);
  perform pg_temp.ok(r->'moi' = 'null'::jsonb and jsonb_array_length(r->'top') = 100, 'L13 sans match compté : pas encore classé (moi null)');
  r := pg_temp.ladder(302);
  perform pg_temp.ok((r->'moi'->>'place')::int = 2 and (pg_temp.ladder(303)->'moi'->>'place')::int = 2, 'L14 ex aequo : même place pour moi');
end $$;

do $$ declare r jsonb; begin
  r := pg_temp.comme(null, 'select public.classe_ladder()', 'anon');
  perform pg_temp.ok(r->>'erreur' like '%permission%', 'L15 non connecté (anon) : refusé');
  r := pg_temp.comme(null, 'select public.classe_ladder()');
  perform pg_temp.ok(r->>'erreur' like '%non_connecte%', 'L16 sans compte : refusé (non_connecte)');
  r := pg_temp.comme(pg_temp.u(301), 'select to_jsonb(count(*)) from public.classe_rang');
  perform pg_temp.ok(r = '1'::jsonb, 'L17 « lire le sien » inchangé : le joueur ne lit que sa ligne de classe_rang');
  perform pg_temp.ok(exists (select 1 from pg_indexes where schemaname = 'public' and indexname = 'classe_rang_classement'), 'L18 index du classement présent');
end $$;

do $$ begin raise notice 'LADDER : TOUS LES CONTRÔLES SONT PASSÉS'; end $$;

rollback;
