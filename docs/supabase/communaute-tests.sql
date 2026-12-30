-- Contrôles de communaute.sql (30/12/2026), lancés en local par outils/communaute-pglite.mjs. UNE transaction annulée à la fin,
-- joueurs fictifs, réglages et mots INVENTÉS pour l'essai (les vrais ne sont pas dans le dépôt).
-- Non testé ici : deux appels vraiment simultanés (une seule connexion) ; tenu par des verrous.
begin;
create function pg_temp.u(i integer) returns uuid language sql immutable as $$ select ('00000000-0000-4000-8000-' || lpad((8000 + i)::text, 12, '0'))::uuid $$;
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
create function pg_temp.dit(i integer, p_t text, p_ami text default null) returns text language sql as
$$ select pg_temp.comme(pg_temp.u(i), format('select public.commu_ecrire(%L, %L)', p_t, p_ami)) ->> 'r' $$;
create function pg_temp.lit(i integer, p_depuis bigint default 0) returns jsonb language sql as $$ select pg_temp.comme(pg_temp.u(i), format('select public.commu_general(%s)', p_depuis)) $$;
create function pg_temp.prive(i integer, p_ami text, p_depuis bigint default 0) returns jsonb language sql as $$ select pg_temp.comme(pg_temp.u(i), format('select public.commu_prives(%L, %s)', p_ami, p_depuis)) $$;
create function pg_temp.signale(i integer, p_g text, p_id bigint) returns text language sql as $$ select pg_temp.comme(pg_temp.u(i), format('select to_jsonb(public.commu_signaler(%L, %s, ''insulte''))', p_g, p_id)) #>> '{}' $$;
create function pg_temp.vieillir(p_t interval) returns void language sql as $$ -- le temps passe
  update public.commu_message set cree_le = cree_le - p_t; update public.commu_prive set cree_le = cree_le - p_t; $$;
insert into auth.users (id, email, raw_user_meta_data) select pg_temp.u(i), 'c' || i || '@example.com', jsonb_build_object('pseudo', case when i = 9 then 'Zutalor_9' else 'zz_c_' || i end) from generate_series(1, 9) i;
update public.profil set cree_le = now() - interval '10 days' where id in (select pg_temp.u(i) from generate_series(1, 9) i where i <> 8);
insert into public.ami_lien (de, vers, accepte) values (pg_temp.u(1), pg_temp.u(2), true), (pg_temp.u(3), pg_temp.u(1), false);

do $$ declare r jsonb; v bigint; begin
  -- A. Fermé tant que les réglages manquent
  delete from public.commu_reglage; delete from public.commu_mot;
  perform pg_temp.ok(pg_temp.dit(1, 'bonjour') = 'ferme' and pg_temp.dit(1, 'bonjour', 'zz_c_2') = 'ferme' and (pg_temp.lit(1) ->> 'ferme')::boolean, 'A1 sans réglage : tout est fermé');
  insert into public.commu_reglage values ('ouvert_general', 1), ('ouvert_prive', 1), ('longueur', 60), ('ecart_s', 2), ('par_minute', 3), ('par_jour', 12), ('age_compte_min', 60), ('masque_apres', 2), ('age_signaleur_min', 60), ('signalements_jour', 3), ('garde_general_h', 48), ('garde_prive_j', 10);
  perform pg_temp.ok(pg_temp.dit(1, 'bonjour') = 'ferme', 'A2 un seul réglage absent : fermé');
  insert into public.commu_reglage values ('garde_signalement_j', 20);
  perform public.commu_admin_mot('Zutalors', true); perform public.commu_admin_mot('zutalor', true); perform public.commu_admin_mot('sacrebleuvert', false); perform public.commu_admin_mot('mince', true);
  -- B. Droits
  perform pg_temp.ok(pg_temp.comme(null, 'select public.commu_general(0)', 'anon') ->> 'erreur' like 'permission denied%' and pg_temp.comme(null, 'select public.commu_ecrire(''x'')', 'anon') ->> 'erreur' like 'permission denied%', 'B1 sans compte : refusé');
  perform pg_temp.ok((select bool_and(pg_temp.comme(pg_temp.u(1), 'select to_jsonb(count(*)) from public.' || x) ->> 'erreur' like 'permission denied%') from unnest(array['commu_message','commu_prive','commu_signalement','commu_muet','commu_mot','commu_reglage','commu_a_moderer']) x), 'B2 tables et vue illisibles pour un joueur');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(1), 'select to_jsonb(public.commu_admin_muet(''zz_c_2'', 1))') ->> 'erreur' like 'permission denied%' and pg_temp.comme(pg_temp.u(1), 'select to_jsonb(public.commu_admin_retirer(''general'', 1))') ->> 'erreur' like 'permission denied%'
    and pg_temp.comme(pg_temp.u(1), 'select to_jsonb(public.commu_r(''longueur''))') ->> 'erreur' like 'permission denied%', 'B3 modération et réglages interdits à un joueur');
  perform pg_temp.ok((select array_agg(p.proname::text order by p.proname) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'commu\_%' and has_function_privilege('authenticated', p.oid, 'execute')) = array['commu_conversations','commu_ecrire','commu_general','commu_prives','commu_signaler']
    and not exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'commu\_%' and has_function_privilege('anon', p.oid, 'execute')), 'B4 exactement 5 fonctions ouvertes aux joueurs, aucune aux visiteurs');
  perform pg_temp.ok(pg_temp.comme(pg_temp.u(1), 'insert into public.commu_message (de, texte) values (auth.uid(), ''x'') returning to_jsonb(id)') ->> 'erreur' like 'permission denied%', 'B5 écriture directe interdite');
  -- C. Texte
  perform pg_temp.ok(pg_temp.dit(1, '   ') = 'vide' and pg_temp.dit(1, E'\u200B\u202E') = 'vide', 'C1 vide, ou seulement des caractères invisibles');
  perform pg_temp.ok(pg_temp.dit(1, repeat('ab ', 21)) = 'long', 'C2 trop long');
  perform pg_temp.ok((select bool_and(public.commu_lien(public.commu_nettoyer(x))) from unnest(array['http://a.b','va sur WWW.site','monsite.com','mon site . com','monsite(point)fr','a@exemple.org','t.me/abc','youtu.be/x','ｅｘｅｍｐｌｅ．ｃｏｍ','site[.]net',E'exem\u200Bple.com','discord.gg/abc','jeu.xyz']) x), 'C3 liens et e-mails reconnus');
  perform pg_temp.ok((select not bool_or(public.commu_lien(public.commu_nettoyer(x))) from unnest(array['Salut ! Ça va ?','trop fort...','gg. bien joué','3.5 contre 2.8','fini.je reprends','C''est bon. comme ça','ok... ok','1/2 pour moi','duel : 12-3','mon code ABCDE']) x), 'C4 phrases normales acceptées');
  perform pg_temp.ok(public.commu_coordonnees('06 12 34 56 78') and public.commu_coordonnees('+33.6.12.34.56.78') and not public.commu_coordonnees('12500 points en 2026') and not public.commu_coordonnees('1 000 000 écrous'), 'C5 téléphone refusé, grands nombres acceptés');
  perform pg_temp.ok((select bool_and(public.commu_mot_interdit(public.commu_nettoyer(x))) from unnest(array['zutalors','ZUTALORS !','zùtâlörs','zuuuutalors','z u t a l o r s','zut4l0rs','quel zutalors.','sacre bleu vert','xxsacrebleuvertxx','minces','z.u.t.a.l.o.r.s','mіnce']) x), 'C6 mots interdits, même déguisés');
  perform pg_temp.ok((select not bool_or(public.commu_mot_interdit(x)) from unnest(array['mincement','amincer','bonjour','un sacre bleu','']) x), 'C7 mot entier : pas à l''intérieur d''un autre');
  perform pg_temp.ok(pg_temp.dit(1, 'zutalors') = 'mot' and pg_temp.dit(1, 'zutalors', 'zz_c_2') = 'mot' and pg_temp.dit(1, 'x.com') = 'lien' and pg_temp.dit(1, '0612345678') = 'coordonnees' and not exists (select 1 from public.commu_message), 'C8 refus sans rien enregistrer');
  perform pg_temp.ok(pg_temp.dit(9, 'bonjour') = 'pseudo' and pg_temp.dit(8, 'bonjour') = 'compte_recent', 'C9 pseudo interdit et compte trop récent : pas de chat général');
  perform pg_temp.ok(public.commu_nettoyer(E'a\n\n b\t<b>é</b>') = 'a b <b>é</b>' and public.commu_nettoyer(E'e\u0301') = 'é', 'C10 une seule ligne, accents gardés, balises laissées en texte');
  -- D. Chat général, fréquence
  perform pg_temp.ok(pg_temp.dit(1, 'Bonjour <b>tous</b>') = 'ok' and pg_temp.dit(1, 'encore') = 'vite', 'D1 accepté, puis trop vite');
  r := pg_temp.lit(2);
  perform pg_temp.ok(r #>> '{messages,0,t}' = 'Bonjour <b>tous</b>' and r #>> '{messages,0,p}' = 'zz_c_1' and r #> '{messages,0,m}' is null and (r ->> 'max')::integer = 60 and r::text !~ '0000-4000|example.com', 'D2 lu par un autre : pseudo seulement, ni identifiant ni e-mail');
  perform pg_temp.ok(pg_temp.lit(1) #>> '{messages,0,m}' = '1', 'D3 le mien est marqué');
  perform pg_temp.vieillir('3 seconds'); perform pg_temp.ok(pg_temp.dit(1, 'bonjour <B>tous</B>') = 'repete', 'D4 même texte : refusé');
  perform pg_temp.ok(pg_temp.dit(1, 'deux') = 'ok', 'D5 après l''attente : accepté'); perform pg_temp.vieillir('3 seconds');
  perform pg_temp.ok(pg_temp.dit(1, 'trois', 'zz_c_2') = 'ok', 'D6a privé'); perform pg_temp.vieillir('3 seconds');
  perform pg_temp.ok(pg_temp.dit(1, 'quatre') = 'vite', 'D6b limite par minute, général et privé réunis');
  perform pg_temp.vieillir('1 minute'); v := (select max(id) from public.commu_message);
  perform pg_temp.ok(pg_temp.dit(1, 'quatre') = 'ok' and jsonb_array_length(pg_temp.lit(2, v) -> 'messages') = 1 and pg_temp.lit(2, v) -> 'max' is null, 'D7 seulement les nouveaux depuis le dernier numéro');
  insert into public.commu_message (de, texte, cree_le) select pg_temp.u(4), 'vieux ' || i, now() - interval '3 hours' from generate_series(1, 12) i;
  perform pg_temp.ok(pg_temp.dit(4, 'un de plus') = 'limite_jour', 'D8 limite par jour');
  insert into public.commu_message (de, texte) select pg_temp.u(5), 'serie ' || i from generate_series(1, 70) i;
  r := pg_temp.lit(2); perform pg_temp.ok(jsonb_array_length(r -> 'messages') = 50 and r #>> '{messages,49,t}' = 'serie 70', 'D9 les 50 derniers au plus, dans l''ordre');
  delete from public.commu_message where de in (pg_temp.u(4), pg_temp.u(5));
  -- E. Signaler, masquer, bloquer
  v := (select max(id) from public.commu_message);
  perform pg_temp.ok(pg_temp.signale(1, 'general', v) = 'soi' and pg_temp.signale(2, 'general', 999999) = 'introuvable', 'E1 pas le mien, pas un numéro inventé');
  perform pg_temp.ok(pg_temp.signale(2, 'general', v) = 'ok' and pg_temp.signale(2, 'general', v) = 'ok', 'E2a deux clics : même réponse');
  perform pg_temp.ok((select count(*) from public.commu_signalement) = 1, 'E2b signalé, une seule fois par joueur');
  perform pg_temp.ok(not pg_temp.lit(2) @> jsonb_build_object('messages', jsonb_build_array(jsonb_build_object('i', v))) and pg_temp.lit(3) @> jsonb_build_object('messages', jsonb_build_array(jsonb_build_object('i', v))), 'E3 il disparaît chez moi seulement');
  perform pg_temp.ok(pg_temp.signale(8, 'general', v) = 'ok' and pg_temp.lit(3) @> jsonb_build_object('messages', jsonb_build_array(jsonb_build_object('i', v))), 'E4 un compte tout neuf ne fait pas masquer');
  perform pg_temp.ok(pg_temp.signale(3, 'general', v) = 'ok' and not pg_temp.lit(4) @> jsonb_build_object('messages', jsonb_build_array(jsonb_build_object('i', v))), 'E5 assez de signalements : masqué pour tous');
  perform pg_temp.ok(pg_temp.lit(4, v) -> 'caches' = jsonb_build_array(v), 'E6 les écrans ouverts apprennent qu''il est masqué');
  r := (select x from jsonb_array_elements(pg_temp.lit(1) -> 'messages') x where (x ->> 'i')::bigint = v);
  perform pg_temp.ok(r ->> 'c' = '1' and r ->> 't' is null, 'E7 l''auteur voit qu''il a été retiré');
  perform pg_temp.ok((select signalements = 3 and auteur = 'zz_c_1' and texte = 'quatre' and deja_masque from public.commu_a_moderer), 'E8 file de modération');
  perform public.commu_admin_garder('general', v);
  perform pg_temp.ok(pg_temp.signale(4, 'general', v) = 'ok' and pg_temp.signale(5, 'general', v) = 'ok' and pg_temp.lit(6) @> jsonb_build_object('messages', jsonb_build_array(jsonb_build_object('i', v))), 'E9 gardé par Louis : les signalements ne le masquent plus');
  perform public.commu_admin_retirer('general', v); perform pg_temp.ok(not pg_temp.lit(6) @> jsonb_build_object('messages', jsonb_build_array(jsonb_build_object('i', v))) and not exists (select 1 from public.commu_a_moderer), 'E10 retiré par Louis');
  perform pg_temp.comme(pg_temp.u(6), 'select to_jsonb(public.ami_bloquer(''zz_c_1''))');
  perform pg_temp.ok(jsonb_array_length(pg_temp.lit(6) -> 'messages') = 0 and jsonb_array_length(pg_temp.lit(7) -> 'messages') = 2, 'E11 joueur bloqué : ses messages disparaissent chez moi seulement');
  insert into public.commu_message (de, texte) select pg_temp.u(5), 'x' || i from generate_series(1, 4) i;
  perform pg_temp.ok((select array_agg(pg_temp.signale(7, 'general', id) order by id) from public.commu_message where de = pg_temp.u(5)) = array['ok','ok','ok','limite_jour'], 'E12 limite de signalements par jour');
  -- F. Muet
  perform public.commu_admin_muet('ZZ_c_1', 2, 'essai'); perform pg_temp.vieillir('2 minutes');
  perform pg_temp.ok(pg_temp.dit(1, 'coucou') = 'muet' and pg_temp.dit(1, 'coucou', 'zz_c_2') = 'muet' and (pg_temp.lit(1) ->> 'muet')::integer between 7100 and 7200, 'F1 muet partout, il sait pour combien de temps');
  perform pg_temp.ok(pg_temp.lit(1, 1) ? 'muet' and not pg_temp.lit(2, 1) ? 'muet', 'F1b il l''apprend aussi écran ouvert');
  perform public.commu_admin_parole('zz_c_1'); perform pg_temp.ok(pg_temp.dit(1, 'coucou') = 'ok', 'F2 parole rendue');
  perform public.commu_admin_muet('zz_c_5', 2, null, true); perform pg_temp.ok(not pg_temp.lit(3)::text ~ 'zz_c_5', 'F3 muet avec retrait de ses messages');
  -- G. Messages entre amis
  perform pg_temp.vieillir('2 minutes');
  perform pg_temp.ok(pg_temp.dit(1, 'psst', 'zz_c_3') = 'pas_ami' and pg_temp.dit(4, 'psst', 'zz_c_1') = 'pas_ami' and pg_temp.dit(1, 'psst', 'inconnu') = 'pas_ami' and pg_temp.dit(1, 'psst', 'zz_c_1') = 'pas_ami', 'G1 ami accepté seulement (demande en attente, inconnu, soi : non)');
  r := pg_temp.comme(pg_temp.u(2), 'select public.ami_nouvelles()'); perform pg_temp.ok((r ->> 'messages')::integer = 1 and r ? 'demandes' and r ? 'invitations', 'G2 accueil : un message non lu, sans appel de plus');
  r := pg_temp.comme(pg_temp.u(2), 'select public.commu_conversations()'); perform pg_temp.ok(r #>> '{amis,0,p}' = 'zz_c_1' and r #>> '{amis,0,t}' = 'trois' and r #>> '{amis,0,n}' = '1', 'G3 liste des conversations');
  perform pg_temp.ok(pg_temp.prive(3, 'zz_c_1') ->> 'r' = 'pas_ami' and pg_temp.prive(4, 'zz_c_2') ->> 'r' = 'pas_ami', 'G4 personne d''autre ne lit');
  perform pg_temp.ok(pg_temp.lit(2) ->> 'n' = '1', 'G4b le chat général dit aussi le nombre de non lus');
  r := pg_temp.prive(2, 'zz_c_1'); perform pg_temp.ok(r #>> '{messages,0,t}' = 'trois' and r ->> 'n' = '0' and (pg_temp.comme(pg_temp.u(2), 'select public.ami_nouvelles()') ->> 'messages')::integer = 0, 'G5 lu : plus de pastille');
  v := (r #>> '{messages,0,i}')::bigint;
  perform pg_temp.ok(pg_temp.signale(3, 'prive', v) = 'introuvable' and pg_temp.signale(1, 'prive', v) = 'soi' and pg_temp.signale(2, 'prive', v) = 'ok' and jsonb_array_length(pg_temp.prive(2, 'zz_c_1') -> 'messages') = 0, 'G6a seul le destinataire signale, et ne le voit plus');
  perform pg_temp.ok((select count(*) = 1 from public.commu_a_moderer where genre = 'prive' and texte = 'trois'), 'G6b Louis reçoit la copie');
  perform pg_temp.ok(pg_temp.dit(2, 'réponse', 'zz_c_1') = 'ok' and jsonb_array_length(pg_temp.prive(1, 'zz_c_2', v) -> 'messages') = 1, 'G7 réponse, seulement les nouveaux');
  perform pg_temp.comme(pg_temp.u(1), 'select to_jsonb(public.ami_bloquer(''zz_c_2''))'); perform pg_temp.vieillir('2 minutes');
  perform pg_temp.ok(pg_temp.dit(2, 'encore', 'zz_c_1') = 'pas_ami' and pg_temp.prive(1, 'zz_c_2') ->> 'r' = 'pas_ami' and (pg_temp.comme(pg_temp.u(1), 'select public.ami_nouvelles()') ->> 'messages')::integer = 0, 'G8 bloqué : plus aucun échange, plus de pastille');
  update public.commu_reglage set valeur = 0 where cle = 'ouvert_general'; insert into public.ami_lien (de, vers, accepte) values (pg_temp.u(6), pg_temp.u(7), true);
  perform pg_temp.ok(pg_temp.dit(7, 'salut') = 'ferme' and pg_temp.dit(7, 'salut', 'zz_c_6') = 'ok', 'G9 chat général fermé, messages entre amis ouverts');
  update public.commu_reglage set valeur = 1 where cle = 'ouvert_general';
  -- H. Durées, compte supprimé
  insert into public.commu_message (de, texte, cree_le) values (pg_temp.u(3), 'tres vieux', now() - interval '49 hours'); update public.commu_reglage set valeur = extract(epoch from now())::bigint where cle = 'purge_le';
  perform pg_temp.ok(pg_temp.lit(7)::text !~ 'tres vieux' and exists (select 1 from public.commu_message where texte = 'tres vieux'), 'H1 périmé : jamais montré, même avant la purge');
  insert into public.commu_prive (de, vers, texte, cree_le) values (pg_temp.u(6), pg_temp.u(7), 'vieux prive', now() - interval '11 days'); update public.commu_signalement set cree_le = now() - interval '21 days';
  update public.commu_reglage set valeur = 0 where cle = 'purge_le'; perform pg_temp.lit(7);
  perform pg_temp.ok(not exists (select 1 from public.commu_message where texte = 'tres vieux') and not exists (select 1 from public.commu_prive where texte = 'vieux prive') and not exists (select 1 from public.commu_signalement), 'H2 purge au premier appel de l''heure');
  delete from auth.users where id = pg_temp.u(7);
  perform pg_temp.ok(not exists (select 1 from public.commu_prive where de = pg_temp.u(7) or vers = pg_temp.u(7)), 'H3 compte supprimé : ses messages aussi');
  raise notice 'ok : COMMUNAUTÉ : TOUS LES CONTRÔLES SONT PASSÉS';
end $$;
rollback;
