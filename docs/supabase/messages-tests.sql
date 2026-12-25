-- Contrôles de messages.sql (25/12/2026). À coller dans le SQL Editor APRÈS messages.sql si besoin ; lancé en local par
-- outils/messages-pglite.mjs (PGlite). UNE transaction annulée à la fin : joueurs fictifs (@example.com), rien ne reste.
-- Chaque contrôle affiche « ok : … » ; le premier qui échoue arrête tout. Dernière ligne : « MESSAGES : TOUS LES CONTRÔLES SONT PASSÉS ».
-- Non testé ici : deux appels réellement simultanés (une seule connexion) ; la limite est tenue par un verrou par joueur.
begin;

create function pg_temp.u(i integer) returns uuid language sql immutable as
$$ select ('00000000-0000-4000-8000-' || lpad((900 + i)::text, 12, '0'))::uuid $$;
-- Exécute p_sql (renvoie UNE valeur jsonb) en tant que p_qui (authenticated, ou anon) ; une erreur → {"erreur": "…"}
create function pg_temp.comme(p_qui uuid, p_sql text, p_role text default 'authenticated') returns jsonb language plpgsql as $$
declare v_r jsonb; v_role text := current_user;
begin
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', case when p_qui is null then '' else jsonb_build_object('sub', p_qui, 'role', p_role)::text end, true);
  perform set_config('role', p_role, true);
  begin execute p_sql into v_r; exception when others then v_r := jsonb_build_object('erreur', sqlerrm); end;
  perform set_config('role', v_role, true);
  return coalesce(v_r, 'null'::jsonb);
end $$;
create function pg_temp.ok(p_cond boolean, p_nom text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'ÉCHEC : %', p_nom; end if;
  raise notice 'ok : %', p_nom;
end $$;
create function pg_temp.envoi(i integer, p_texte text) returns text language sql as
$$ select pg_temp.comme(pg_temp.u(i), format('select to_jsonb(public.envoyer_message(%L, %L, %L))', p_texte, '25.12-essai', 'fr')) #>> '{}' $$;

insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'message-essai-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_mot_' || i), 'authenticated', 'authenticated', now(), now()
  from generate_series(1, 3) as i;

do $$ declare r jsonb; t text; begin
  -- 1. Droits
  r := pg_temp.comme(null, 'select to_jsonb(public.envoyer_message(''Bonjour les devs''))', 'anon');
  perform pg_temp.ok(r ? 'erreur', '1a visiteur sans compte (anon) : envoi refusé');
  perform pg_temp.ok(not exists (select 1 from public.message_dev), '1b rien n''a été écrit par anon');
  r := pg_temp.comme(pg_temp.u(1), 'select to_jsonb(count(*)) from public.message_dev');
  perform pg_temp.ok(r ? 'erreur', '1c joueur connecté : lecture directe de la table refusée');
  r := pg_temp.comme(null, 'select to_jsonb(count(*)) from public.message_dev', 'anon');
  perform pg_temp.ok(r ? 'erreur', '1d anon : lecture directe refusée');
  r := pg_temp.comme(pg_temp.u(1), format('insert into public.message_dev (joueur, texte) values (%L, ''écrit à la main'') returning to_jsonb(id)', pg_temp.u(1)));
  perform pg_temp.ok(r ? 'erreur', '1e joueur connecté : écriture directe refusée');
  r := pg_temp.comme(pg_temp.u(1), 'update public.message_dev set texte = ''changé'' returning to_jsonb(id)');
  perform pg_temp.ok(r ? 'erreur', '1f modification directe refusée');
  r := pg_temp.comme(pg_temp.u(1), 'delete from public.message_dev returning to_jsonb(id)');
  perform pg_temp.ok(r ? 'erreur', '1g suppression directe refusée');
  perform pg_temp.ok((select prosecdef and 'search_path=""' = any(proconfig) from pg_proc where proname = 'envoyer_message'),
                     '1h envoyer_message : security definer, search_path fixé (vide)');
  perform pg_temp.ok((select relrowsecurity from pg_class where oid = 'public.message_dev'::regclass)
                     and not exists (select 1 from pg_policies where tablename = 'message_dev'), '1i RLS activée, aucune règle');

  -- 2. Longueur et nettoyage
  perform pg_temp.ok(pg_temp.envoi(1, '  abc  ') = 'trop_court', '2a 3 caractères (espaces retirés) : trop_court');
  perform pg_temp.ok(pg_temp.envoi(1, E'\n\n\t   \n') = 'trop_court', '2b seulement des blancs : trop_court');
  perform pg_temp.ok(pg_temp.envoi(1, repeat('a', 1001)) = 'trop_long', '2c 1 001 caractères : trop_long');
  perform pg_temp.ok(not exists (select 1 from public.message_dev), '2d les refus n''écrivent rien');
  perform pg_temp.ok(pg_temp.envoi(1, repeat('é', 1000)) = 'ok', '2e 1 000 caractères (accentués) : ok');
  perform pg_temp.ok(pg_temp.envoi(1, E'  Super\r\njeu\u0007 !\n\n\n\n\n\nMerci\u200B  ') = 'ok', '2f texte avec contrôles : ok');
  t := (select texte from public.message_dev where joueur = pg_temp.u(1) order by id desc limit 1);
  perform pg_temp.ok(t = E'Super\njeu !\n\n\nMerci', '2g texte nettoyé : contrôles retirés, fins de ligne unifiées, 3 retours au plus, bords retirés');
  perform pg_temp.ok((select version = '25.12-essai' and langue = 'fr' and joueur = pg_temp.u(1) from public.message_dev order by id desc limit 1),
                     '2h version, langue et joueur enregistrés (le joueur vient du compte, pas de l''appel)');
  perform pg_temp.ok((select count(*) from information_schema.columns where table_name = 'message_dev') = 6,
                     '2i six colonnes seulement : id, joueur, texte, version, langue, date');

  -- 3. Limite : 3 par jour et par compte
  perform pg_temp.ok(pg_temp.envoi(1, 'Troisième message') = 'ok', '3a 3e message du jour : ok');
  perform pg_temp.ok(pg_temp.envoi(1, 'Quatrième message') = 'limite', '3b 4e message du jour : limite');
  perform pg_temp.ok((select count(*) from public.message_dev where joueur = pg_temp.u(1)) = 3, '3c toujours 3 messages');
  perform pg_temp.ok(pg_temp.envoi(1, 'abc') = 'trop_court', '3d un texte trop court reste « trop_court » (pas « limite »)');
  perform pg_temp.ok(pg_temp.envoi(2, 'Un autre joueur écrit') = 'ok', '3e la limite est par compte : un autre joueur peut écrire');
  update public.message_dev set cree_le = cree_le - interval '1 day' where joueur = pg_temp.u(1);
  perform pg_temp.ok(pg_temp.envoi(1, 'Le lendemain') = 'ok', '3f le lendemain : de nouveau permis');

  -- 4. Suppression du compte
  delete from auth.users where id = pg_temp.u(1);
  perform pg_temp.ok(not exists (select 1 from public.message_dev where joueur = pg_temp.u(1)), '4a compte supprimé : ses messages aussi');
  perform pg_temp.ok(exists (select 1 from public.message_dev where joueur = pg_temp.u(2)), '4b les messages des autres restent');
  r := pg_temp.comme(pg_temp.u(1), 'select to_jsonb(public.envoyer_message(''Je n''''existe plus''))');
  perform pg_temp.ok(r ? 'erreur', '4c compte supprimé : envoi refusé (clé étrangère)');
end $$;

do $$ begin raise notice 'MESSAGES : TOUS LES CONTRÔLES SONT PASSÉS'; end $$;
rollback;
