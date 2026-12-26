-- Contrôles de recherche.sql (26/12/2026). À coller dans le SQL Editor APRÈS classe.sql puis recherche.sql.
-- UNE transaction annulée à la fin (rollback) : joueurs fictifs (@example.com), jetons fictifs, rien ne reste.
-- Chaque contrôle affiche « ok : … » ; le premier qui échoue arrête tout avec « ÉCHEC : … ».
-- Dernière ligne attendue : « TOUS LES CONTRÔLES DE LA RECHERCHE SONT PASSÉS ».
-- Le temps : dans une transaction, now() ne bouge pas ; les attentes sont simulées en reculant entre_le (en tant que postgres).
-- Lancé en local par outils/recherche-pglite.mjs (PGlite).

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
-- Jeton fictif n° i (32 caractères) ; appels de la file normale SANS compte (rôle anon)
create function pg_temp.j(i integer) returns text language sql immutable as $$ select 'essai' || lpad(i::text, 27, '0') $$;
create function pg_temp.n(p_fn text, i integer) returns jsonb language sql as $$
  select pg_temp.comme(null, case p_fn when 'rejoindre' then format('select public.normale_rejoindre(%L, %L)', pg_temp.j(i), 'Anonyme ' || i)
                                       else format('select public.normale_%s(%L)', p_fn, pg_temp.j(i)) end, 'anon') $$;
create function pg_temp.c(p_fn text, i integer) returns jsonb language sql as $$
  select pg_temp.comme(pg_temp.u(i), format('select public.classe_%s()', p_fn)) $$;
create function pg_temp.reculer_n(p_s integer) returns void language sql as $$
  update public.normale_file set entre_le = entre_le - make_interval(secs => p_s) $$;
create function pg_temp.reculer_c(p_s integer) returns void language sql as $$
  update public.classe_file set entre_le = entre_le - make_interval(secs => p_s) $$;

insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'recherche-essai-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_recherche_' || i),
       'authenticated', 'authenticated', now(), now()
  from generate_series(1, 12) as i;
delete from public.classe_file; delete from public.normale_file; delete from public.normale_match;
insert into public.classe_rang (joueur, points) values (pg_temp.u(1), 0), (pg_temp.u(2), 900);

-- ---------------------------------------------------------------- N. Normale : 8 tout de suite
do $$ declare r jsonb; i integer; v_m uuid; begin
  for i in 1..7 loop r := pg_temp.n('rejoindre', i); end loop;
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'joueurs')::int = 7, 'N1a 7 joueurs sans compte : encore dans la file, « 7 / 8 »');
  r := pg_temp.n('rejoindre', 8);
  perform pg_temp.ok(r->>'etat' = 'partie' and (r->>'moi')::int = 8, 'N1b le 8e : départ TOUT DE SUITE (place 8)');
  v_m := (r->>'match')::uuid;
  for i in 1..8 loop
    r := pg_temp.n('battre', i);
    perform pg_temp.ok(r->>'etat' = 'partie' and (r->>'match')::uuid = v_m and (r->>'moi')::int = i, 'N1c joueur ' || i || ' : même match, place ' || i);
  end loop;
  perform pg_temp.ok((select count(*) from jsonb_array_elements(r->'joueurs') x where not (x->>'bot')::boolean) = 8, 'N1d 8 vrais joueurs, aucun bot');
  perform pg_temp.ok(not (r ? 'points_bots') and not (r::text ~ 'essai0'), 'N1e ni points de rang ni jetons dans la réponse');
  perform pg_temp.ok(not exists (select 1 from public.normale_file), 'N1f la file est vide');
end $$;

-- ---------------------------------------------------------------- N2. Normale : 2 joueurs partent ensemble à 30 s
do $$ declare a jsonb; b jsonb; begin
  a := pg_temp.n('rejoindre', 21); perform pg_temp.reculer_n(10);
  b := pg_temp.n('rejoindre', 22);
  perform pg_temp.ok(b->>'etat' = 'file' and (b->>'joueurs')::int = 2 and (b->>'attente')::int = 10, 'N2a 2 / 8, attente = celle du plus ancien (10 s)');
  perform pg_temp.reculer_n(19);
  b := pg_temp.n('battre', 22);
  perform pg_temp.ok(b->>'etat' = 'file' and (b->>'attente')::int = 29, 'N2b à 29 s : toujours dans la file');
  perform pg_temp.reculer_n(1);
  a := pg_temp.n('battre', 21); b := pg_temp.n('battre', 22);
  perform pg_temp.ok(a->>'etat' = 'partie' and b->>'etat' = 'partie' and a->>'match' = b->>'match', 'N2c à 30 s : les deux dans le MÊME match');
  perform pg_temp.ok((a->>'moi')::int = 1 and (b->>'moi')::int = 2, 'N2d places dans l''ordre d''arrivée');
  perform pg_temp.ok((select count(*) from jsonb_array_elements(a->'joueurs') x where (x->>'bot')::boolean) = 6, 'N2e 6 bots en complément');
  perform pg_temp.ok(a->>'code' = b->>'code' and length(a->>'code') = 64, 'N2f même code de salon');
end $$;

-- ---------------------------------------------------------------- N3. Normale : seul, départ à 30 s
do $$ declare r jsonb; begin
  r := pg_temp.n('rejoindre', 31); perform pg_temp.reculer_n(29);
  r := pg_temp.n('battre', 31);
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'joueurs')::int = 1, 'N3a seul à 29 s : file, 1 / 8');
  perform pg_temp.reculer_n(1); r := pg_temp.n('battre', 31);
  perform pg_temp.ok(r->>'etat' = 'partie' and (select count(*) from jsonb_array_elements(r->'joueurs') x where (x->>'bot')::boolean) = 7, 'N3b seul à 30 s : partie, 7 bots');
end $$;

-- ---------------------------------------------------------------- N4. Annuler, jeton, file pleine
do $$ declare r jsonb; i integer; begin
  r := pg_temp.n('rejoindre', 41); r := pg_temp.n('quitter', 41);
  perform pg_temp.ok(r->>'etat' = 'aucun' and not exists (select 1 from public.normale_file where jeton = pg_temp.j(41)), 'N4a Annuler : retiré de la file');
  r := pg_temp.comme(null, 'select public.normale_rejoindre(''court'', ''x'')', 'anon');
  perform pg_temp.ok(r->>'erreur' = 'jeton_invalide', 'N4b jeton trop court : refusé');
  r := pg_temp.comme(null, format('select public.normale_rejoindre(%L, %L)', pg_temp.j(42), repeat('<b>', 3) || repeat('x', 40)), 'anon');
  perform pg_temp.ok((select pseudo from public.normale_file where jeton = pg_temp.j(42)) = 'bbb' || repeat('x', 17), 'N4c pseudo nettoyé, 20 caractères au plus');
  delete from public.normale_file;
  insert into public.normale_file (jeton, pseudo) select pg_temp.j(1000 + g), 'x' from generate_series(1, 200) g;
  r := pg_temp.n('rejoindre', 43);
  perform pg_temp.ok(r->>'erreur' = 'file_pleine', 'N4d 200 dans la file : le 201e est refusé');
  r := pg_temp.n('battre', 1001);
  perform pg_temp.ok(r->>'etat' = 'partie', 'N4e (ces 200 partent par groupes de 8)');
  delete from public.normale_file; delete from public.normale_match;
end $$;

-- ---------------------------------------------------------------- C. Classée : 8 tout de suite, 30 s sans limite de rang, seul à 30 s
do $$ declare r jsonb; a jsonb; i integer; begin
  for i in 3..9 loop r := pg_temp.c('rejoindre', i); end loop;
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'joueurs')::int = 7, 'C1a 7 classés de même rang : file, « 7 / 8 »');
  r := pg_temp.c('rejoindre', 10);
  perform pg_temp.ok(r->>'etat' = 'partie' and (select count(*) from jsonb_array_elements(r->'joueurs') x where not (x->>'bot')::boolean) = 8, 'C1b le 8e : départ TOUT DE SUITE');
  -- rangs éloignés (0 et 900 points) : à 29 s pas ensemble, à 30 s ensemble
  a := pg_temp.c('rejoindre', 1); perform pg_temp.reculer_c(5); r := pg_temp.c('rejoindre', 2);
  perform pg_temp.ok(r->>'etat' = 'file' and (r->>'joueurs')::int = 1, 'C2a 0 et 900 points : pas dans le même groupe au début');
  perform pg_temp.reculer_c(24); r := pg_temp.c('battre', 2); a := pg_temp.c('battre', 1);
  perform pg_temp.ok(a->>'etat' = 'file' and (a->>'attente')::int = 29, 'C2b à 29 s : encore dans la file (ancien seuil : 60 s)');
  perform pg_temp.reculer_c(1); a := pg_temp.c('battre', 1); r := pg_temp.c('battre', 2);
  perform pg_temp.ok(a->>'etat' = 'partie' and r->>'etat' = 'partie' and a->>'match' = r->>'match', 'C2c à 30 s : 0 et 900 points dans le MÊME match (plus de limite de rang)');
  r := pg_temp.c('rejoindre', 11); perform pg_temp.reculer_c(30); r := pg_temp.c('battre', 11);
  perform pg_temp.ok(r->>'etat' = 'partie' and (select count(*) from jsonb_array_elements(r->'joueurs') x where (x->>'bot')::boolean) = 7, 'C3 classé seul : départ à 30 s, 7 bots');
end $$;

-- ---------------------------------------------------------------- S. Jamais mélangées ; la normale ne touche à aucun rang
do $$ declare r jsonb; v_rangs text; begin
  delete from public.classe_file;
  r := pg_temp.c('rejoindre', 12);
  v_rangs := (select string_agg(joueur || ':' || points || ':' || coalesce(meilleur, 0), ',' order by joueur) from public.classe_rang);
  r := pg_temp.comme(pg_temp.u(12), format('select public.normale_rejoindre(%L, %L)', pg_temp.j(51), 'zz_recherche_12')); -- même personne, connectée
  perform pg_temp.n('rejoindre', 52);
  perform pg_temp.ok((select count(*) from public.classe_file) = 1 and (select count(*) from public.normale_file) = 2, 'S1 deux files séparées (1 classé, 2 en normale)');
  perform pg_temp.reculer_n(30); perform pg_temp.reculer_c(30);
  r := pg_temp.n('battre', 52);
  perform pg_temp.ok(r->>'etat' = 'partie' and (select count(*) from jsonb_array_elements(r->'joueurs') x where not (x->>'bot')::boolean) = 2, 'S2 la normale part avec ses 2 joueurs seulement');
  perform pg_temp.ok((select count(*) from public.classe_file) = 1, 'S3a le départ de la normale laisse le classé dans sa file');
  perform pg_temp.ok(v_rangs = (select string_agg(joueur || ':' || points || ':' || coalesce(meilleur, 0), ',' order by joueur) from public.classe_rang), 'S3b aucun rang changé par la normale');
  r := pg_temp.c('battre', 12);
  perform pg_temp.ok(r->>'etat' = 'partie' and (select count(*) from jsonb_array_elements(r->'joueurs') x where not (x->>'bot')::boolean) = 1, 'S3c le classé part seul de son côté (jamais avec les joueurs de la normale)');
end $$;

-- ---------------------------------------------------------------- D. Droits
do $$ declare r jsonb; t text; f text; begin
  foreach t in array array['public.normale_file', 'public.normale_match', 'public.normale_match_joueur'] loop
    perform pg_temp.ok((select relrowsecurity from pg_class where oid = t::regclass), 'D1 RLS active : ' || t);
    perform pg_temp.ok(not has_table_privilege('anon', t, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE')
                       and not has_table_privilege('authenticated', t, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE'), 'D2 aucune lecture ni écriture directe : ' || t);
  end loop;
  foreach f in array array['public.normale_rejoindre(text, text)', 'public.normale_battre(text)', 'public.normale_quitter(text)'] loop
    perform pg_temp.ok(has_function_privilege('anon', f, 'EXECUTE'), 'D3 sans compte (anon) peut appeler ' || f);
  end loop;
  foreach f in array array['public.normale_apparier()', 'public.normale_nettoyer()', 'public.normale_etat_de(text)', 'public.normale_max_file()',
                           'public.classe_rejoindre()', 'public.classe_battre(smallint[])', 'public.classe_quitter(smallint[])', 'public.classe_ladder()',
                           'public.classe_apparier()', 'public.classe_etat_de(uuid)', 'public.classe_fenetre(timestamptz)'] loop
    perform pg_temp.ok(not has_function_privilege('anon', f, 'EXECUTE'), 'D4 sans compte : pas d''accès à ' || f);
  end loop;
  perform pg_temp.ok(not has_table_privilege('anon', 'public.classe_rang', 'SELECT') and not has_table_privilege('anon', 'public.profil', 'SELECT'), 'D5 sans compte : ni rangs ni profils');
  r := pg_temp.comme(null, 'select to_jsonb(count(*)) from public.normale_file', 'anon');
  perform pg_temp.ok(r ? 'erreur', 'D6 lecture directe de la file refusée (anon)');
  r := pg_temp.comme(null, 'select public.classe_rejoindre()', 'anon');
  perform pg_temp.ok(r ? 'erreur', 'D7 classé refusé sans compte');
end $$;

do $$ begin raise notice 'TOUS LES CONTRÔLES DE LA RECHERCHE SONT PASSÉS'; end $$;
rollback;
