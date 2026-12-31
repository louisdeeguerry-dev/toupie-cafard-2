-- Contrôles de groupes-amis.sql (31/12/2026), lancés en local par outils/groupes-amis-pglite.mjs. UNE transaction annulée à la fin,
-- joueurs fictifs, réglages et mots INVENTÉS. Non testé ici : deux appels vraiment simultanés (une seule connexion) ; tenu par des verrous.
begin;
create function pg_temp.u(i integer) returns uuid language sql immutable as $$ select ('00000000-0000-4000-8000-' || lpad((9000 + i)::text, 12, '0'))::uuid $$;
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
begin if p_cond is not true then raise exception 'ÉCHEC : %', p_nom; end if; raise notice 'ok : %', p_nom; end $$;
create function pg_temp.dit(i integer, p_t text, p_ami text default null) returns text language sql as $$ select pg_temp.comme(pg_temp.u(i), format('select public.commu_ecrire(%L, %L)', p_t, p_ami)) ->> 'r' $$;
create function pg_temp.lec(i integer, p_quoi text, p_ami text default null, p_depuis bigint default 0) returns jsonb language sql as $$ select pg_temp.comme(pg_temp.u(i), format('select public.groupe_lecture(%L, %L, %s)', p_quoi, p_ami, p_depuis)) $$;
create function pg_temp.vu(i integer, p_g text, p_depuis bigint default 0) returns text language sql as $$ select coalesce((select string_agg(coalesce(m ->> 't', '-'), ',' order by (m ->> 'i')::bigint) from jsonb_array_elements(pg_temp.lec(i, 'groupe', p_g, p_depuis) -> 'messages') m), '') $$;
create function pg_temp.cree(i integer, p_nom text, p_amis text[]) returns jsonb language sql as $$ select pg_temp.comme(pg_temp.u(i), format('select public.groupe_creer(%L, %L)', p_nom, p_amis)) $$;
create function pg_temp.fait(i integer, p_sql text) returns text language sql as $$ select pg_temp.comme(pg_temp.u(i), 'select to_jsonb(public.' || p_sql || ')') #>> '{}' $$;
create function pg_temp.signale(i integer, p_id bigint) returns text language sql as $$ select pg_temp.fait(i, format('commu_signaler(''groupe'', %s, ''insulte'')', p_id)) $$;
create function pg_temp.vieillir(p_t interval) returns void language sql as $$ update public.commu_message set cree_le = cree_le - p_t; update public.commu_prive set cree_le = cree_le - p_t; update public.commu_groupe_message set cree_le = cree_le - p_t; $$;
create function pg_temp.no(p_t text) returns bigint language sql as $$ select max(id) from public.commu_groupe_message where texte = p_t $$;
insert into auth.users (id, email, raw_user_meta_data) select pg_temp.u(i), 'g' || i || '@example.com', jsonb_build_object('pseudo', 'zz_g_' || i) from generate_series(1, 12) i;
-- 1 est ami de 2 à 9 ; 2 est ami de 10 ; 11 a une demande en attente ; 12 est inconnu de tous
insert into public.ami_lien (de, vers, accepte) select pg_temp.u(1), pg_temp.u(i), true from generate_series(2, 9) i;
insert into public.ami_lien (de, vers, accepte) values (pg_temp.u(2), pg_temp.u(10), true), (pg_temp.u(11), pg_temp.u(1), false);

do $$ declare r jsonb; g text; n bigint; h text; k bigint; begin
  -- A. Fermé
  delete from public.commu_reglage;
  insert into public.commu_reglage values ('ouvert_general', 1), ('ouvert_prive', 1), ('longueur', 60), ('ecart_s', 0), ('par_minute', 6), ('par_jour', 1000), ('age_compte_min', 0), ('masque_apres', 2), ('age_signaleur_min', 60), ('signalements_jour', 3), ('garde_general_h', 48), ('garde_prive_j', 10), ('garde_signalement_j', 20), ('purge_le', extract(epoch from now())::bigint);
  perform pg_temp.ok(pg_temp.cree(1, '', array['zz_g_2']) ->> 'r' = 'ferme' and pg_temp.lec(1, 'groupe', '#1') = '{"ferme": true}', 'A1 fermé tant que les réglages manquent');
  perform pg_temp.ok(not pg_temp.lec(1, 'conversations') ?| array['groupes', 'ng'] and not pg_temp.lec(1, 'nouvelles') ? 'ng', 'A2 fermé : réponses d''avant, sans rien de plus');
  insert into public.commu_reglage values ('ouvert_groupes', 1);
  perform pg_temp.ok(pg_temp.cree(1, '', array['zz_g_2']) ->> 'r' = 'ferme', 'A3 sans groupes_max : fermé'); insert into public.commu_reglage values ('groupes_max', 3);
  update public.commu_reglage set valeur = 0 where cle = 'ouvert_prive'; perform pg_temp.ok(pg_temp.cree(1, '', array['zz_g_2']) ->> 'r' = 'ferme', 'A4 messages entre amis fermés : groupes fermés'); update public.commu_reglage set valeur = 1 where cle = 'ouvert_prive';
  -- B. Accès
  perform pg_temp.ok((select bool_and(pg_temp.comme(pg_temp.u(1), 'select to_jsonb(count(*)) from public.' || x) ->> 'erreur' like 'permission denied%') from unnest(array['commu_groupe', 'commu_groupe_membre', 'commu_groupe_message']) x), 'B1 aucune table lisible');
  perform pg_temp.ok((select array_agg(p.proname::text order by p.proname) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'groupe\_%' and has_function_privilege('authenticated', p.oid, 'execute')) = array['groupe_ajouter', 'groupe_creer', 'groupe_lecture', 'groupe_nommer', 'groupe_retirer', 'groupe_sourdine']
    and not exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'groupe\_%' or p.proname like 'commu\_%') and has_function_privilege('anon', p.oid, 'execute')), 'B2 6 fonctions aux joueurs, aucune aux visiteurs');
  perform pg_temp.ok(pg_temp.comme(null, 'select public.groupe_lecture(''nouvelles'')') ->> 'erreur' = 'non_connecte', 'B3 sans compte : refusé');
  -- C. Créer
  perform pg_temp.ok(pg_temp.cree(1, '', '{}') ->> 'r' = 'personne' and pg_temp.cree(1, '', array['zz_g_11']) = '{"p": "zz_g_11", "r": "pas_ami"}' and pg_temp.cree(1, '', array['zz_g_2', 'zz_g_12']) ->> 'r' = 'pas_ami' and pg_temp.cree(1, '', array['zz_g_1']) ->> 'r' = 'pas_ami', 'C1 seulement ses amis acceptés');
  insert into public.commu_mot (mot) values ('zutalor') on conflict do nothing;
  perform pg_temp.ok(pg_temp.cree(1, 'les ZUT4LOR', array['zz_g_2']) ->> 'r' = 'mot' and pg_temp.cree(1, 'www.exemple.fr', array['zz_g_2']) ->> 'r' = 'lien' and pg_temp.cree(1, repeat('a', 25), array['zz_g_2']) ->> 'r' = 'nom_long' and pg_temp.cree(1, '06 12 34 56 78', array['zz_g_2']) ->> 'r' = 'coordonnees', 'C2 nom filtré comme un message');
  perform pg_temp.ok(not exists (select 1 from public.commu_groupe where cree_le = now()), 'C3 un refus ne crée rien');
  r := pg_temp.cree(1, '  Les   toupies ', array['zz_g_2', 'ZZ_g_3', 'zz_g_3']); g := '#' || (r ->> 'g'); n := (r ->> 'g')::bigint;
  perform pg_temp.ok(r ->> 'r' = 'ok' and (select count(*) = 3 from public.commu_groupe_membre where groupe = n) and (select nom = 'Les toupies' from public.commu_groupe where id = n), 'C4 créé, doublon ignoré, nom nettoyé');
  r := pg_temp.lec(2, 'conversations') -> 'groupes' -> 0;
  perform pg_temp.ok(r ->> 'nom' = 'Les toupies' and r -> 'p' = '["zz_g_1", "zz_g_2", "zz_g_3"]' and not r ? 'k' and pg_temp.lec(1, 'conversations') -> 'groupes' -> 0 ->> 'k' = '1' and jsonb_array_length(pg_temp.lec(4, 'conversations') -> 'groupes') = 0, 'C5 vu par ses membres seulement');
  perform pg_temp.ok(pg_temp.lec(2, 'conversations')::text !~ '0000-4000', 'C6 aucun identifiant de compte');
  -- D. Écrire, lire
  perform pg_temp.ok(pg_temp.dit(1, 'un', g) = 'ok' and pg_temp.dit(3, 'deux', g) = 'ok' and pg_temp.dit(4, 'intrus', g) = 'pas_membre' and pg_temp.lec(4, 'groupe', g) = '{"r": "pas_membre"}' and pg_temp.lec(4, 'groupe', '#999999') = '{"r": "pas_membre"}', 'D1 membres seulement, même réponse pour un groupe inconnu');
  perform pg_temp.ok(pg_temp.dit(2, 'zutalor !', g) = 'mot' and pg_temp.dit(2, 'va sur exemple.com', g) = 'lien' and pg_temp.dit(2, '06 12 34 56 78', g) = 'coordonnees' and pg_temp.dit(2, repeat('a', 61), g) = 'long' and pg_temp.dit(2, '  ', g) = 'vide', 'D2 mêmes filtres');
  perform pg_temp.ok((pg_temp.lec(2, 'nouvelles') ->> 'ng')::int = 2 and (pg_temp.lec(2, 'general') ->> 'ng')::int = 2 and (pg_temp.lec(2, 'prives', 'zz_g_1') ->> 'ng')::int = 2 and (pg_temp.lec(1, 'nouvelles') ->> 'ng')::int = 1 and (pg_temp.lec(2, 'nouvelles') ->> 'messages')::int = 0, 'D3 non lus dans les appels qui existent déjà, les miens non comptés');
  perform pg_temp.ok(pg_temp.vu(2, g) = 'un,deux' and (pg_temp.lec(2, 'nouvelles') ->> 'ng')::int = 0 and pg_temp.vu(2, g, pg_temp.no('un')) = 'deux', 'D4 lu, puis la suite seulement');
  r := pg_temp.lec(2, 'groupe', g); perform pg_temp.ok(r -> 'messages' -> 1 ->> 'p' = 'zz_g_3' and (r ->> 'max')::int = 60 and r ? 'en_ligne', 'D5 pseudo de l''auteur, présence gardée');
  -- E. Cadence commune
  perform pg_temp.vieillir('2 minutes'); select string_agg(pg_temp.dit(2, 'g' || i, case i % 3 when 0 then g when 1 then 'zz_g_1' end), ',' order by i) into h from generate_series(1, 7) i;
  perform pg_temp.ok(h = 'ok,ok,ok,ok,ok,ok,vite' and pg_temp.dit(2, 'x', g) = 'vite' and pg_temp.dit(2, 'y') = 'vite', 'E1 général, amis et groupes comptés ensemble'); perform pg_temp.vieillir('2 minutes');
  insert into public.commu_muet (joueur, fin) values (pg_temp.u(3), now() + interval '1 hour');
  perform pg_temp.ok(pg_temp.dit(3, 'chut', g) = 'muet' and pg_temp.cree(3, 'x', array['zz_g_1']) ->> 'r' = 'muet', 'E2 privé de parole : ni message ni groupe'); delete from public.commu_muet;
  -- F. Ajouter, 8 au plus, rien d'avant
  perform pg_temp.ok(pg_temp.fait(2, format('groupe_ajouter(%s, ''zz_g_10'')', n)) = 'ok' and pg_temp.fait(2, format('groupe_ajouter(%s, ''zz_g_4'')', n)) = 'pas_ami' and pg_temp.fait(4, format('groupe_ajouter(%s, ''zz_g_1'')', n)) = 'pas_membre', 'F1 tout membre ajoute un de SES amis');
  perform pg_temp.ok(pg_temp.vu(10, g) = '' and (pg_temp.lec(10, 'nouvelles') ->> 'ng')::int = 0 and not (pg_temp.lec(10, 'conversations') -> 'groupes' -> 0) ? 't', 'F2 le nouveau venu ne lit rien d''avant');
  perform pg_temp.dit(1, 'bienvenue', g); perform pg_temp.ok(pg_temp.vu(10, g) = 'bienvenue' and pg_temp.lec(10, 'prives', 'zz_g_1') ->> 'r' = 'pas_ami' and not pg_temp.lec(10, 'groupe', g) -> 'en_ligne' ? 'zz_g_1', 'F3 puis la suite ; pas ami : ni privé ni statut');
  perform pg_temp.ok((select string_agg(pg_temp.fait(1, format('groupe_ajouter(%s, ''zz_g_%s'')', n, i)), ',' order by i) from generate_series(4, 8) i) = 'ok,ok,ok,ok,plein' and pg_temp.cree(1, '', (select array_agg('zz_g_' || i) from generate_series(2, 9) i)) ->> 'r' = 'plein', 'F4 8 personnes au plus');
  perform pg_temp.cree(1, 'b', array['zz_g_9']); perform pg_temp.cree(1, 'c', array['zz_g_9']);
  perform pg_temp.ok(pg_temp.cree(1, 'd', array['zz_g_9']) ->> 'r' = 'trop_groupes' and pg_temp.cree(9, 'd', array['zz_g_1']) = '{"p": "zz_g_1", "r": "complet_lui"}', 'F5 nombre de groupes limité');
  -- G. Blocage : 2 bloque 1
  perform pg_temp.vieillir('2 minutes'); perform pg_temp.vu(2, g); perform pg_temp.fait(2, 'ami_bloquer(''zz_g_1'', true)'); k := pg_temp.no('bienvenue'); perform pg_temp.dit(1, 'caché à 2', g); perform pg_temp.dit(3, 'vu de tous', g);
  perform pg_temp.ok((pg_temp.lec(2, 'nouvelles') ->> 'ng')::int = 1 and pg_temp.vu(2, g, k) = 'vu de tous' and pg_temp.vu(2, g) !~ 'un,|bienvenue' and pg_temp.vu(3, g, k) = 'caché à 2,vu de tous', 'G1 bloqué : ses messages cachés chez moi seulement, non lus compris');
  perform pg_temp.dit(2, 'je parle', g); perform pg_temp.ok(pg_temp.vu(1, g, k) = 'caché à 2,vu de tous,je parle', 'G2 il voit les miens : il n''est pas prévenu');
  perform pg_temp.fait(2, format('groupe_retirer(%s)', n)); perform pg_temp.ok(pg_temp.fait(1, format('groupe_ajouter(%s, ''zz_g_2'')', n)) = 'pas_ami', 'G3 il ne peut pas m''ajouter');
  insert into public.ami_lien (de, vers, accepte) values (pg_temp.u(1), pg_temp.u(2), true); perform pg_temp.ok(pg_temp.fait(1, format('groupe_ajouter(%s, ''zz_g_2'')', n)) = 'pas_ami', 'G4 même si un lien d''ami restait');
  perform pg_temp.ok(pg_temp.fait(10, format('groupe_ajouter(%s, ''zz_g_2'')', n)) = 'ok' and pg_temp.vu(2, g) = '', 'G5 un autre ami peut m''y ramener : rien d''avant');
  -- H. Signaler
  k := pg_temp.no('je parle'); perform pg_temp.ok(not exists (select 1 from public.commu_a_moderer), 'H1 rien à la modération sans signalement');
  perform pg_temp.ok(pg_temp.signale(3, k) = 'ok' and pg_temp.signale(3, k) = 'ok' and pg_temp.signale(2, k) = 'introuvable' and pg_temp.signale(9, k) = 'introuvable' and pg_temp.vu(3, g) !~ 'je parle' and pg_temp.vu(1, g) ~ 'je parle', 'H2 signalé : disparaît chez moi ; hors groupe ou avant mon arrivée : introuvable');
  perform pg_temp.ok((select count(*) = 1 and bool_and(genre = 'groupe' and texte = 'je parle' and auteur = 'zz_g_2' and not deja_masque) from public.commu_a_moderer), 'H3 la modération reçoit ce message, et lui seul');
  insert into public.commu_prive (id, de, vers, texte) overriding system value values (k, pg_temp.u(5), pg_temp.u(1), 'même numéro') on conflict (id) do update set cache_le = null;
  perform public.commu_admin_retirer('groupe', k); perform pg_temp.ok(pg_temp.vu(1, g) !~ 'je parle' and (select cache_le is null from public.commu_prive where id = k) and not exists (select 1 from public.commu_a_moderer), 'H4 retiré pour tous, le message privé du même numéro intact');
  perform public.commu_admin_garder('groupe', k); perform pg_temp.ok(pg_temp.vu(1, g) ~ 'je parle', 'H5 remis');
  -- I. Son coupé
  perform pg_temp.vu(3, g); perform pg_temp.ok(pg_temp.fait(3, format('groupe_sourdine(%s, true)', n)) = 'ok' and pg_temp.fait(9, format('groupe_sourdine(%s, true)', n)) = 'pas_membre', 'I1 son coupé'); perform pg_temp.vieillir('2 minutes'); perform pg_temp.dit(1, 'silence', g); r := pg_temp.lec(3, 'nouvelles');
  perform pg_temp.ok((r ->> 'ng')::int = 1 and (r ->> 'ns')::int = 1 and (pg_temp.lec(4, 'nouvelles') ->> 'ns')::int = 0, 'I2 compté, mais sans son, pour lui seul');
  -- J. Responsable, départ
  perform pg_temp.ok(pg_temp.fait(3, format('groupe_nommer(%s, ''Moi'')', n)) = 'pas_chef' and pg_temp.fait(1, format('groupe_nommer(%s, ''zutalor'')', n)) = 'mot' and pg_temp.fait(1, format('groupe_nommer(%s, '''')', n)) = 'ok' and pg_temp.fait(9, format('groupe_nommer(%s, ''x'')', n)) = 'pas_membre' and not (select g2 ? 'nom' from jsonb_array_elements(pg_temp.lec(3, 'conversations') -> 'groupes') g2 where (g2 ->> 'g')::bigint = n), 'J1 renommer : le responsable');
  perform pg_temp.ok(pg_temp.fait(3, format('groupe_retirer(%s, ''zz_g_4'')', n)) = 'pas_chef' and pg_temp.fait(1, format('groupe_retirer(%s, ''zz_g_4'')', n)) = 'ok' and pg_temp.lec(4, 'groupe', g) ->> 'r' = 'pas_membre' and pg_temp.dit(4, 'encore ?', g) = 'pas_membre', 'J2 retirer : le responsable ; retiré, plus rien');
  update public.commu_reglage set valeur = 0 where cle = 'ouvert_groupes'; perform pg_temp.ok(pg_temp.fait(1, format('groupe_retirer(%s)', n)) = 'ok', 'J3 partir marche même fermé'); update public.commu_reglage set valeur = 1 where cle = 'ouvert_groupes';
  perform pg_temp.ok(pg_temp.fait(3, format('groupe_nommer(%s, ''À moi'')', n)) = 'ok', 'J4 le plus ancien prend la suite'); delete from auth.users where id = pg_temp.u(3);
  perform pg_temp.ok(public.groupe_chef(n) = pg_temp.u(10) and pg_temp.vu(10, g) !~ 'vu de tous', 'J5 compte supprimé : ses messages partent, le suivant prend la suite');
  perform pg_temp.fait(i, format('groupe_retirer(%s)', n)) from generate_series(2, 10) i; perform pg_temp.ok(not exists (select 1 from public.commu_groupe where id = n) and not exists (select 1 from public.commu_groupe_message where groupe = n), 'J6 vide : effacé avec ses messages');
  -- K. Durée de garde
  r := pg_temp.cree(5, '', array['zz_g_1']); n := (r ->> 'g')::bigint; g := '#' || n; perform pg_temp.dit(5, 'vieux', g); perform pg_temp.vieillir('11 days'); perform pg_temp.ok(pg_temp.vu(1, g) = '' and (pg_temp.lec(1, 'nouvelles') ->> 'ng')::int = 0, 'K1 trop vieux : plus lisible');
  insert into public.commu_groupe (nom, cree_le) values ('orphelin', now() - interval '2 hours'); perform public.commu_purger(true); perform pg_temp.ok(pg_temp.no('vieux') is null and not exists (select 1 from public.commu_groupe where nom = 'orphelin') and exists (select 1 from public.commu_groupe where id = n), 'K2 purge : messages et groupes sans personne');
  perform pg_temp.ok(pg_temp.lec(1, 'n_importe') ->> 'erreur' = 'lecture_inconnue', 'K3 lecture inconnue refusée');
end $$;
rollback;
