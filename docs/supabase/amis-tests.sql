-- Contrôles de amis.sql (28/12/2026), lancés en local par outils/amis-pglite.mjs (PGlite), APRÈS schema.sql, recherche.sql, amis.sql.
-- UNE transaction annulée à la fin : joueurs fictifs (@example.com), rien ne reste. Le premier contrôle qui échoue arrête tout.
-- Dernière ligne attendue : « AMIS : TOUS LES CONTRÔLES SONT PASSÉS ». Non testé ici : deux appels réellement simultanés (une
-- seule connexion) ; l'ordre est tenu par un verrou par joueur (ami_verrou).
begin;
create function pg_temp.u(i integer) returns uuid language sql immutable as
$$ select ('00000000-0000-4000-8000-' || lpad((7000 + i)::text, 12, '0'))::uuid $$;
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
create function pg_temp.p(i integer) returns text language sql immutable as $$ select 'zz_ami_' || i $$;
-- f(joueur, 'demander', autre) etc. → réponse en texte
create function pg_temp.f(i integer, p_fn text, p_arg text, p_plus text default '') returns text language sql as
$$ select pg_temp.comme(pg_temp.u(i), format('select to_jsonb(public.ami_%s(%L%s))', p_fn, p_arg, p_plus)) #>> '{}' $$;
create function pg_temp.e(i integer) returns jsonb language sql as $$ select pg_temp.comme(pg_temp.u(i), 'select public.ami_etat()') $$;
create function pg_temp.creer(p_id uuid, p_pseudo text) returns text language plpgsql as $$
begin
  insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    values (p_id, 'ami-essai-' || p_id || '@example.com', jsonb_build_object('pseudo', p_pseudo), 'authenticated', 'authenticated', now(), now());
  return 'ok';
exception when others then return sqlerrm; end $$;
select pg_temp.creer(pg_temp.u(i), pg_temp.p(i)) from generate_series(1, 130) as i;
delete from public.normale_file;

-- ---------------------------------------------------------------- P. Pseudos réservés, file normale
do $$ declare r jsonb; j text := 'amiessai0000000000000000000000'; begin
  perform pg_temp.ok(pg_temp.creer(pg_temp.u(901), 'Joueur4242') = 'pseudo_reserve' and pg_temp.creer(pg_temp.u(902), 'jOUEUR7') = 'pseudo_reserve'
    and not exists (select 1 from auth.users where id in (pg_temp.u(901), pg_temp.u(902))), 'P1 inscription « Joueur » + chiffres refusée (majuscules comprises)');
  perform pg_temp.ok(pg_temp.creer(pg_temp.u(903), 'Joueuse12') = 'ok' and pg_temp.creer(pg_temp.u(904), 'Joueur12b') = 'ok', 'P2 « Joueuse12 » et « Joueur12b » acceptés');
  perform pg_temp.ok(not public.pseudo_libre('Joueur1234') and public.pseudo_libre('zz_libre') and not public.pseudo_libre('ZZ_AMI_1'), 'P3 pseudo_libre : réservé, libre, pris');
  alter table public.profil disable trigger profil_pseudo_reserve; -- un compte d'AVANT cette règle
  perform pg_temp.ok(pg_temp.creer(pg_temp.u(905), 'Joueur5555') = 'ok', 'P4a compte ancien « Joueur5555 »');
  alter table public.profil enable trigger profil_pseudo_reserve;
  update public.profil set cree_le = now() where id = pg_temp.u(905);
  perform pg_temp.ok((select pseudo from public.profil where id = pg_temp.u(905)) = 'Joueur5555' and pg_temp.f(905, 'demander', pg_temp.p(120)) = 'envoyee', 'P4b il garde son pseudo et ses droits');
  r := pg_temp.comme(null, format('select public.normale_rejoindre(%L, %L)', j || '1', 'ZZ_ami_1'), 'anon');
  perform pg_temp.ok((select pseudo from public.normale_file where jeton = j || '1') = 'Joueur', 'P5 file normale, sans compte, pseudo d''un compte : « Joueur »');
  r := pg_temp.comme(pg_temp.u(2), format('select public.normale_rejoindre(%L, %L)', j || '2', pg_temp.p(1)));
  perform pg_temp.ok((select pseudo from public.normale_file where jeton = j || '2') = 'Joueur', 'P6 un autre compte prend ce pseudo : « Joueur »');
  r := pg_temp.comme(pg_temp.u(1), format('select public.normale_rejoindre(%L, %L)', j || '3', pg_temp.p(1)));
  perform pg_temp.ok((select pseudo from public.normale_file where jeton = j || '3') = pg_temp.p(1), 'P7 le compte lui-même garde son pseudo');
  r := pg_temp.comme(null, format('select public.normale_rejoindre(%L, %L)', j || '4', 'Joueur1234'), 'anon');
  perform pg_temp.ok((select pseudo from public.normale_file where jeton = j || '4') = 'Joueur1234', 'P8 « Joueur1234 » sans compte : gardé');
  r := pg_temp.comme(null, format('select public.normale_rejoindre(%L, %L)', j || '5', E'zz_ami_1\u200B'), 'anon');
  r := pg_temp.comme(null, format('select public.normale_rejoindre(%L, %L)', j || '6', 'zz_ ami_1'), 'anon');
  perform pg_temp.ok((select bool_and(pseudo = 'Joueur') and count(*) = 2 from public.normale_file where jeton in (j || '5', j || '6')), 'P9 espace invisible ou espace au milieu : « Joueur »');
  delete from public.normale_file;
end $$;

-- ---------------------------------------------------------------- D. Droits
do $$ declare r jsonb; f text; begin
  foreach f in array array['ami_etat()', 'ami_nouvelles()', 'ami_demander(''x'')', 'ami_repondre(''x'', true)', 'ami_retirer(''x'')', 'ami_bloquer(''x'')', 'ami_inviter(''x'', ''ABCDE'')', 'ami_invitation_finie()'] loop
    r := pg_temp.comme(null, 'select to_jsonb(public.' || f || ')', 'anon');
    perform pg_temp.ok(r->>'erreur' like 'permission denied%', 'D1 sans compte, refusé : ' || f);
    r := pg_temp.comme(null, 'select to_jsonb(public.' || f || ')');
    perform pg_temp.ok(r->>'erreur' = 'non_connecte', 'D2 sans identité : ' || f);
  end loop;
  foreach f in array array['ami_lien', 'ami_blocage', 'ami_invitation', 'ami_quota'] loop
    r := pg_temp.comme(pg_temp.u(1), 'select to_jsonb(count(*)) from public.' || f);
    perform pg_temp.ok(r->>'erreur' like 'permission denied%', 'D3 lecture directe refusée : ' || f);
    r := pg_temp.comme(pg_temp.u(1), 'delete from public.' || f || ' returning to_jsonb(1)');
    perform pg_temp.ok(r->>'erreur' like 'permission denied%', 'D4 écriture directe refusée : ' || f);
    perform pg_temp.ok((select relrowsecurity from pg_class where oid = ('public.' || f)::regclass) and not exists (select 1 from pg_policies where tablename = f), 'D5 RLS sans règle : ' || f);
  end loop;
  r := pg_temp.comme(pg_temp.u(1), format('select to_jsonb(public.ami_id(%L))', pg_temp.p(2)));
  perform pg_temp.ok(r->>'erreur' like 'permission denied%', 'D6 fonction interne (identifiant d''un compte) refusée');
  perform pg_temp.ok((select bool_and('search_path=""' = any(proconfig)) from pg_proc where pronamespace = 'public'::regnamespace and (proname like 'ami\_%' or proname like '%pseudo_reserve')), 'D7 search_path vide partout');
end $$;

-- ---------------------------------------------------------------- A. Demander, accepter, refuser, retirer, croiser
do $$ declare r jsonb; begin
  perform pg_temp.ok(pg_temp.f(1, 'demander', 'ZZ_AMI_2 ') = 'envoyee', 'A1 demande sans tenir compte des majuscules');
  perform pg_temp.ok(pg_temp.f(1, 'demander', pg_temp.p(2)) = 'deja_envoyee', 'A2 deux fois : déjà envoyée');
  perform pg_temp.ok(pg_temp.f(1, 'demander', pg_temp.p(1)) = 'soi' and pg_temp.f(1, 'demander', 'zz_personne') = 'inconnu' and pg_temp.f(1, 'demander', '') = 'inconnu', 'A3 soi-même, inconnu, vide');
  r := pg_temp.e(2);
  perform pg_temp.ok(r->'recues' = '["zz_ami_1"]' and pg_temp.e(1)->'envoyees' = '["zz_ami_2"]' and r->'amis' = '[]', 'A4 visible des deux côtés');
  perform pg_temp.ok((pg_temp.comme(pg_temp.u(2), 'select public.ami_nouvelles()')->>'demandes')::int = 1, 'A5 pastille : 1 demande');
  perform pg_temp.ok(pg_temp.f(1, 'repondre', pg_temp.p(2), ', true') = 'aucune', 'A6 je n''accepte pas ma propre demande');
  perform pg_temp.ok(pg_temp.f(2, 'repondre', pg_temp.p(1), ', true') = 'ami' and pg_temp.e(1)->'amis' = '["zz_ami_2"]' and pg_temp.e(2)->'amis' = '["zz_ami_1"]', 'A7 acceptée : amis des deux côtés');
  perform pg_temp.ok(pg_temp.f(2, 'demander', pg_temp.p(1)) = 'deja_ami', 'A8 déjà amis');
  perform pg_temp.ok(pg_temp.f(3, 'demander', pg_temp.p(4)) = 'envoyee' and pg_temp.f(4, 'demander', pg_temp.p(3)) = 'ami' and pg_temp.e(3)->'amis' = '["zz_ami_4"]', 'A9 demandes croisées : amis tout de suite');
  perform pg_temp.ok(pg_temp.f(5, 'demander', pg_temp.p(6)) = 'envoyee' and pg_temp.f(6, 'repondre', pg_temp.p(5), ', false') = 'refusee' and pg_temp.e(5)->'envoyees' = '[]' and pg_temp.e(6)->'amis' = '[]', 'A10 refusée');
  perform pg_temp.ok(pg_temp.f(5, 'demander', pg_temp.p(6)) = 'envoyee' and pg_temp.f(5, 'retirer', pg_temp.p(6)) = 'ok' and pg_temp.e(6)->'recues' = '[]', 'A11 demande annulée par celui qui l''a envoyée');
  perform pg_temp.ok(pg_temp.f(5, 'demander', pg_temp.p(6)) = 'envoyee' and pg_temp.f(6, 'retirer', pg_temp.p(5)) = 'ok' and pg_temp.e(5)->'envoyees' = '["zz_ami_6"]', 'A12 « retirer » n''efface pas une demande reçue');
  perform pg_temp.ok(pg_temp.f(4, 'retirer', pg_temp.p(3)) = 'ok' and pg_temp.e(3)->'amis' = '[]' and pg_temp.e(4)->'amis' = '[]', 'A13 retiré des deux côtés');
end $$;

-- ---------------------------------------------------------------- B. Bloquer
do $$ declare a text; b text; begin
  perform pg_temp.f(10, 'bloquer', pg_temp.p(11));
  a := pg_temp.f(11, 'demander', pg_temp.p(10)); b := pg_temp.f(11, 'demander', pg_temp.p(12)); -- bloqué / pas bloqué
  perform pg_temp.ok(a = b and a = 'envoyee' and pg_temp.e(11)->'envoyees' = '["zz_ami_10", "zz_ami_12"]', 'B1 bloqué : même réponse et même liste qu''une demande normale');
  perform pg_temp.ok(pg_temp.f(11, 'demander', pg_temp.p(10)) = pg_temp.f(11, 'demander', pg_temp.p(12)), 'B2 et la même deuxième réponse');
  perform pg_temp.ok(pg_temp.e(10)->'recues' = '[]' and pg_temp.e(10)->'bloques' = '["zz_ami_11"]' and (pg_temp.comme(pg_temp.u(10), 'select public.ami_nouvelles()')->>'demandes')::int = 0, 'B3 je ne vois rien de lui');
  perform pg_temp.ok(pg_temp.f(10, 'repondre', pg_temp.p(11), ', true') = 'aucune' and pg_temp.f(10, 'demander', pg_temp.p(11)) = 'bloque_par_toi', 'B4 pas d''amitié tant que je le bloque');
  perform pg_temp.ok(pg_temp.f(10, 'bloquer', pg_temp.p(11), ', false') = 'ok' and pg_temp.f(11, 'demander', pg_temp.p(10)) = 'envoyee' and pg_temp.e(10)->'recues' = '["zz_ami_11"]', 'B5 débloqué : il peut redemander');
  perform pg_temp.f(10, 'repondre', pg_temp.p(11), ', true'); perform pg_temp.f(10, 'inviter', pg_temp.p(11), ', ''ABCDE''');
  perform pg_temp.ok(pg_temp.f(11, 'bloquer', pg_temp.p(10)) = 'ok' and pg_temp.e(10)->'amis' = '[]' and pg_temp.e(11)->'amis' = '[]' and pg_temp.e(11)->'invitations' = '[]', 'B6 bloquer un ami : plus amis, invitation effacée');
  perform pg_temp.ok(pg_temp.e(10)::text not like '%bloqu%zz_ami_11%', 'B7 rien ne dit au joueur qu''il est bloqué');
  perform pg_temp.f(13, 'demander', pg_temp.p(14)); perform pg_temp.f(14, 'bloquer', pg_temp.p(13));
  perform pg_temp.ok(pg_temp.e(13)->'envoyees' = '["zz_ami_14"]' and pg_temp.e(14)->'recues' = '[]', 'B8 demande en attente puis blocage : toujours « envoyée » chez lui');
  perform pg_temp.ok(pg_temp.f(14, 'bloquer', pg_temp.p(14)) = 'soi' and pg_temp.f(14, 'bloquer', 'zz_personne') = 'inconnu', 'B9 soi-même, inconnu');
end $$;

-- ---------------------------------------------------------------- I. Inviter au salon (1 et 2 sont amis)
do $$ declare r jsonb; begin
  perform pg_temp.ok(pg_temp.f(1, 'inviter', pg_temp.p(2), ', ''k7m2p''') = 'ok', 'I1 ami invité');
  r := pg_temp.e(2)->'invitations'->0;
  perform pg_temp.ok(r->>'pseudo' = 'zz_ami_1' and r->>'code' = 'K7M2P' and (r->>'reste')::int = 600 and (select count(*) from jsonb_object_keys(r)) = 3, 'I2 il voit le pseudo, le code et 10 min, rien d''autre');
  perform pg_temp.ok(pg_temp.e(1)::text not like '%K7M2P%' and pg_temp.e(3)::text not like '%K7M2P%', 'I3 le code ne va qu''à lui');
  perform pg_temp.ok(pg_temp.f(3, 'inviter', pg_temp.p(2), ', ''ABCDE''') = 'pas_ami' and pg_temp.f(3, 'inviter', 'zz_personne', ', ''ABCDE''') = 'pas_ami', 'I4 pas ami : refusé');
  perform pg_temp.ok(pg_temp.f(1, 'inviter', pg_temp.p(2), ', ''<b>''') = 'code_invalide', 'I5 code invalide');
  perform pg_temp.f(1, 'inviter', pg_temp.p(2), ', ''AAAAA''');
  perform pg_temp.ok(jsonb_array_length(pg_temp.e(2)->'invitations') = 1 and pg_temp.e(2)->'invitations'->0->>'code' = 'AAAAA', 'I6 nouvelle invitation : remplace l''ancienne');
  update public.ami_invitation set cree_le = now() - interval '9 minutes 59 seconds';
  perform pg_temp.ok(jsonb_array_length(pg_temp.comme(pg_temp.u(2), 'select public.ami_nouvelles()')->'invitations') = 1, 'I7 à 9 min 59 : encore là');
  update public.ami_invitation set cree_le = now() - interval '10 minutes';
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(2), 'select public.ami_nouvelles()')->'invitations' = '[]' and pg_temp.e(2)->'invitations' = '[]', 'I8 à 10 min : expirée');
  perform pg_temp.f(1, 'inviter', pg_temp.p(2), ', ''BBBBB'''); perform pg_temp.comme(pg_temp.u(3), 'select to_jsonb(public.ami_invitation_finie())');
  perform pg_temp.ok(jsonb_array_length(pg_temp.e(2)->'invitations') = 1, 'I9 un autre joueur ne peut pas l''effacer');
  perform pg_temp.f(2, 'invitation_finie', pg_temp.p(1));
  perform pg_temp.ok(pg_temp.e(2)->'invitations' = '[]', 'I10 prise ou ignorée : effacée');
  perform pg_temp.f(1, 'inviter', pg_temp.p(2), ', ''CCCCC'''); perform pg_temp.comme(pg_temp.u(1), 'select to_jsonb(public.ami_invitation_finie())');
  perform pg_temp.ok(pg_temp.e(2)->'invitations' = '[]', 'I11 salon fermé : invitations effacées');
end $$;

-- ---------------------------------------------------------------- L. Limites, S. compte supprimé, V. rien de privé
do $$ declare i integer; t text; r jsonb; begin
  for i in 21..40 loop t := pg_temp.f(20, 'demander', pg_temp.p(i)); end loop;
  perform pg_temp.ok(t = 'envoyee' and pg_temp.f(20, 'demander', pg_temp.p(41)) = 'trop_envoyees', 'L1 20 demandes sans réponse au plus');
  for i in 1..10 loop t := pg_temp.f(42, 'demander', 'zz_inconnu_' || i); end loop;
  for i in 21..40 loop t := pg_temp.f(42, 'demander', pg_temp.p(i)); perform pg_temp.f(42, 'retirer', pg_temp.p(i)); end loop;
  perform pg_temp.ok(t = 'envoyee' and pg_temp.f(42, 'demander', pg_temp.p(43)) = 'limite_jour' and pg_temp.f(42, 'demander', 'zz_personne') = 'limite_jour', 'L2 30 essais par jour, demandes annulées et inconnus compris');
  update public.ami_quota set jour = jour - 1 where joueur = pg_temp.u(42);
  perform pg_temp.ok(pg_temp.f(42, 'demander', pg_temp.p(43)) = 'envoyee', 'L3 le lendemain : de nouveau possible');
  insert into public.ami_lien (de, vers) select pg_temp.u(i2), pg_temp.u(50) from generate_series(51, 100) i2;
  perform pg_temp.f(50, 'bloquer', pg_temp.p(102));
  perform pg_temp.ok(pg_temp.f(101, 'demander', pg_temp.p(50)) = 'boite_pleine' and pg_temp.f(102, 'demander', pg_temp.p(50)) = 'boite_pleine', 'L4 50 demandes reçues au plus, même réponse pour un bloqué');
  delete from public.ami_lien where vers = pg_temp.u(50);
  insert into public.ami_lien (de, vers, accepte) select pg_temp.u(i2), pg_temp.u(130), true from generate_series(21, 120) i2;
  perform pg_temp.ok(pg_temp.f(130, 'demander', pg_temp.p(1)) = 'trop_amis', 'L5 100 amis au plus');
  perform pg_temp.f(121, 'demander', pg_temp.p(130));
  perform pg_temp.ok(pg_temp.f(130, 'repondre', pg_temp.p(121), ', true') = 'trop_amis', 'L6 et pas un de plus en acceptant');
  update public.ami_quota set invitations = 100 where joueur = pg_temp.u(1);
  perform pg_temp.ok(pg_temp.f(1, 'inviter', pg_temp.p(2), ', ''DDDDD''') = 'limite_jour', 'L7 100 invitations par jour au plus');

  update public.ami_quota set invitations = 0; perform pg_temp.f(1, 'inviter', pg_temp.p(2), ', ''EEEEE'''); perform pg_temp.f(1, 'demander', pg_temp.p(7));
  perform pg_temp.f(1, 'bloquer', pg_temp.p(8)); perform pg_temp.f(9, 'bloquer', pg_temp.p(1));
  r := pg_temp.e(1); t := (r || pg_temp.e(2) || pg_temp.comme(pg_temp.u(2), 'select public.ami_nouvelles()'))::text;
  perform pg_temp.ok(t !~ '[0-9a-f]{8}-[0-9a-f]{4}' and t not like '%@%', 'V1 ni identifiant ni e-mail dans les réponses');
  r := pg_temp.comme(pg_temp.u(1), 'select to_jsonb(1) from (select public.supprimer_mon_compte()) x');
  perform pg_temp.ok(not exists (select 1 from auth.users where id = pg_temp.u(1)), 'S1 compte supprimé par la fonction du jeu');
  perform pg_temp.ok(not exists (select 1 from public.ami_lien where pg_temp.u(1) in (de, vers)) and not exists (select 1 from public.ami_blocage where pg_temp.u(1) in (joueur, bloque))
    and not exists (select 1 from public.ami_invitation where pg_temp.u(1) in (de, vers)) and not exists (select 1 from public.ami_quota where joueur = pg_temp.u(1)), 'S2 demandes, amis, blocages, invitations, compteurs : tout effacé');
  perform pg_temp.ok(pg_temp.e(2)->'amis' = '[]' and pg_temp.e(2)->'invitations' = '[]', 'S3 disparu chez son ami');
  raise notice 'AMIS : TOUS LES CONTRÔLES SONT PASSÉS';
end $$;
rollback;
