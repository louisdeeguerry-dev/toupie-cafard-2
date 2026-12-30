-- Contrôles de amis-presence.sql (30/12/2026), lancés en local par outils/amis-presence-pglite.mjs. UNE transaction annulée à la fin, joueurs fictifs.
-- 1 : moi. 2 : ami. 3 : demande en attente. 4 : inconnu. 5 : ami qui se cache. 6 : ami bloqué (lien forcé). 7 : compte supprimé.
-- Non testé ici : deux appels vraiment simultanés (une seule connexion) ; tenu par un verrou.
begin;
create function pg_temp.u(i integer) returns uuid language sql immutable as $$ select ('00000000-0000-4000-8000-' || lpad((7000 + i)::text, 12, '0'))::uuid $$;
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
create function pg_temp.f(i integer, p_appel text) returns jsonb language sql as $$ select pg_temp.comme(pg_temp.u(i), 'select to_jsonb(public.' || p_appel || ')') $$;
create function pg_temp.voit(i integer) returns jsonb language sql as $$ select pg_temp.f(i, 'ami_nouvelles()') -> 'en_ligne' $$;
create function pg_temp.vieux(i integer, p_t interval) returns void language sql as $$ update public.ami_presence_vu set vu_le = now() - p_t where joueur = pg_temp.u(i) $$;
create function pg_temp.age(i integer) returns interval language sql as $$ select now() - vu_le from public.ami_presence_vu where joueur = pg_temp.u(i) $$;
insert into auth.users (id, email, raw_user_meta_data) select pg_temp.u(i), 'p' || i || '@example.com', jsonb_build_object('pseudo', 'zz_p_' || i) from generate_series(1, 7) i;
insert into public.ami_lien (de, vers, accepte) values (pg_temp.u(1), pg_temp.u(2), true), (pg_temp.u(3), pg_temp.u(1), false), (pg_temp.u(5), pg_temp.u(1), true), (pg_temp.u(1), pg_temp.u(6), true), (pg_temp.u(7), pg_temp.u(1), true);
insert into public.commu_reglage select c, 100 from unnest(array['longueur','ecart_s','par_minute','par_jour','age_compte_min','masque_apres','age_signaleur_min','signalements_jour','garde_general_h','garde_prive_j','garde_signalement_j']) c on conflict (cle) do update set valeur = 100;
insert into public.commu_reglage values ('ouvert_general', 1), ('ouvert_prive', 1) on conflict (cle) do update set valeur = 1;

do $$ declare r jsonb; f text; begin
  -- A. Droits
  perform pg_temp.ok((select bool_and(pg_temp.comme(pg_temp.u(1), 'select to_jsonb(count(*)) from public.' || x) ->> 'erreur' like 'permission denied%' and pg_temp.comme(null, 'select to_jsonb(count(*)) from public.' || x, 'anon') ->> 'erreur' like 'permission denied%')
    from unnest(array['ami_presence_vu', 'ami_presence_refus']) x), 'A1 tables illisibles pour un joueur et un visiteur');
  perform pg_temp.ok((select bool_and(relrowsecurity) and count(*) = 2 from pg_class where relname in ('ami_presence_vu', 'ami_presence_refus')) and not exists (select 1 from pg_policies where tablename like 'ami\_presence%'), 'A2 RLS active, sans politique');
  perform pg_temp.ok(pg_temp.f(1, format('ami_presence(%L)', pg_temp.u(2))) ->> 'erreur' like 'permission denied%' and pg_temp.comme(pg_temp.u(1), 'select to_jsonb(1) from (select public.ami_presence_purger()) x') ->> 'erreur' like 'permission denied%', 'A3 outils internes interdits : on ne peut pas se faire passer pour un autre');
  perform pg_temp.ok((select bool_and(pg_temp.comme(null, 'select to_jsonb(public.' || x || ')', 'anon') ->> 'erreur' like 'permission denied%') from unnest(array['ami_presence_regler(true)', 'ami_nouvelles()', 'ami_etat()', 'commu_general(0)', 'commu_conversations()', 'commu_prives(''x'')']) x), 'A4 sans compte : tout est refusé');
  perform pg_temp.ok(not exists (select 1 from public.ami_presence_vu), 'A5 les refus n''ont rien noté');
  -- B. Être vu
  perform pg_temp.ok(pg_temp.voit(1) = '[]' and pg_temp.age(1) = interval '0', 'B1 mon appel me note ; personne d''autre n''est là');
  for f in select unnest(array['ami_nouvelles()', 'ami_etat()', 'commu_general(0)', 'commu_conversations()', 'commu_prives(''zz_p_1'')']) loop
    delete from public.ami_presence_vu where joueur = pg_temp.u(2); r := pg_temp.f(2, f);
    perform pg_temp.ok(r -> 'en_ligne' = '["zz_p_1"]' and pg_temp.age(2) = interval '0', 'B2 ' || f || ' note la présence et rend les amis en ligne');
  end loop;
  perform pg_temp.ok(pg_temp.voit(1) = '["zz_p_2"]', 'B3 vu des deux côtés');
  perform pg_temp.ok((select bool_and(x::text !~ 'vu_le|0000-4000|example.com') from unnest(array[pg_temp.f(1, 'ami_nouvelles()'), pg_temp.f(1, 'ami_etat()'), pg_temp.f(1, 'commu_general(0)'), pg_temp.f(1, 'commu_conversations()')]) x)
    and (select bool_and(jsonb_typeof(e) = 'string') from jsonb_array_elements(pg_temp.voit(1)) e), 'B4 ni heure, ni identifiant dans les réponses');
  update public.commu_reglage set valeur = 0 where cle = 'ouvert_general'; perform pg_temp.vieux(2, '90 seconds');
  perform pg_temp.ok((pg_temp.f(2, 'commu_general(0)') ->> 'ferme')::boolean and pg_temp.age(2) = interval '0', 'B5 chat fermé : la présence est notée quand même'); update public.commu_reglage set valeur = 1 where cle = 'ouvert_general';
  -- C. Délais et écritures
  perform pg_temp.vieux(2, '119 seconds'); perform pg_temp.ok(pg_temp.voit(1) = '["zz_p_2"]', 'C1 vu il y a 1 min 59 : en ligne');
  perform pg_temp.vieux(2, '120 seconds'); perform pg_temp.ok(pg_temp.voit(1) = '[]', 'C2 vu il y a 2 min : hors ligne');
  perform pg_temp.vieux(1, '59 seconds'); perform pg_temp.voit(1); perform pg_temp.ok(pg_temp.age(1) = interval '59 seconds', 'C3 moins d''une minute : rien n''est réécrit');
  perform pg_temp.vieux(1, '60 seconds'); perform pg_temp.voit(1); perform pg_temp.ok(pg_temp.age(1) = interval '0' and (select count(*) = 1 from public.ami_presence_vu where joueur = pg_temp.u(1)), 'C4 une minute : la même ligne est écrasée');
  -- D. Qui n'apprend rien
  perform pg_temp.voit(2); perform pg_temp.voit(3); perform pg_temp.voit(4);
  perform pg_temp.ok(pg_temp.voit(1) = '["zz_p_2"]' and pg_temp.voit(3) = '[]', 'D1 demande en attente : rien, dans les deux sens');
  perform pg_temp.ok(pg_temp.voit(4) = '[]' and pg_temp.f(4, 'commu_prives(''zz_p_1'')') = '{"r": "pas_ami"}', 'D2 un inconnu n''apprend rien');
  perform pg_temp.voit(6); perform pg_temp.ok(pg_temp.voit(1) = '["zz_p_2", "zz_p_6"]', 'D3 (l''ami 6 est en ligne)');
  insert into public.ami_blocage (joueur, bloque) values (pg_temp.u(6), pg_temp.u(1));
  perform pg_temp.ok(pg_temp.voit(1) = '["zz_p_2"]' and pg_temp.voit(6) = '[]', 'D4 blocage : rien dans les deux sens, même si un lien restait'); delete from public.ami_blocage where joueur = pg_temp.u(6);
  perform pg_temp.f(6, 'ami_bloquer(''zz_p_1'')'); perform pg_temp.ok(pg_temp.voit(1) = '["zz_p_2"]' and pg_temp.voit(6) = '[]', 'D5 vrai blocage depuis le jeu : pareil');
  perform pg_temp.f(2, 'ami_retirer(''zz_p_1'')'); perform pg_temp.ok(pg_temp.voit(1) = '[]' and pg_temp.voit(2) = '[]', 'D6 ami retiré : plus rien');
  perform pg_temp.f(1, 'ami_demander(''zz_p_2'')'); perform pg_temp.ok(pg_temp.voit(1) = '[]', 'D7 redemandé, sans réponse : toujours rien');
  perform pg_temp.f(2, 'ami_repondre(''zz_p_1'', true)'); perform pg_temp.ok(pg_temp.voit(1) = '["zz_p_2"]' and pg_temp.voit(2) = '["zz_p_1"]', 'D8 accepté : visible');
  -- E. Case décochée
  perform pg_temp.voit(5); perform pg_temp.ok(pg_temp.voit(1) = '["zz_p_2", "zz_p_5"]' and (pg_temp.f(5, 'ami_etat()') ->> 'montre')::boolean, 'E1 cochée au départ');
  perform pg_temp.ok(pg_temp.f(5, 'ami_presence_regler(false)') = 'false' and pg_temp.age(5) is null and pg_temp.voit(1) = '["zz_p_2"]' and not (pg_temp.f(5, 'ami_etat()') ->> 'montre')::boolean, 'E2 décochée : ligne effacée, hors ligne tout de suite');
  perform pg_temp.ok(pg_temp.voit(5) = '["zz_p_1"]' and pg_temp.age(5) is null, 'E3 il joue encore : rien n''est noté');
  insert into public.ami_presence_vu (joueur) values (pg_temp.u(5)); perform pg_temp.ok(pg_temp.voit(1) = '["zz_p_2"]', 'E4 même avec une ligne restée, jamais montré');
  perform pg_temp.ok(pg_temp.f(5, 'ami_presence_regler(false)') = 'false' and pg_temp.age(5) is null and pg_temp.f(5, 'ami_presence_regler(true)') = 'true' and pg_temp.voit(1) = '["zz_p_2", "zz_p_5"]', 'E5 deux fois, puis recochée : de nouveau en ligne');
  perform pg_temp.ok((select count(*) = 0 from public.ami_presence_refus), 'E6 recochée : plus aucune trace du refus');
  -- F. Purge, compte supprimé
  perform pg_temp.vieux(3, '25 hours'); perform pg_temp.vieux(4, '23 hours'); perform public.ami_presence_purger();
  perform pg_temp.ok(pg_temp.age(3) is null and pg_temp.age(4) is not null and pg_temp.age(1) is not null, 'F1 purge : plus d''un jour, et rien d''autre');
  perform pg_temp.vieux(4, '25 hours'); perform pg_temp.vieux(2, '30 hours'); perform pg_temp.voit(2); perform pg_temp.ok(pg_temp.age(4) is null and pg_temp.age(2) = interval '0', 'F2 sans pg_cron : purge au début d''une session, sans perdre le joueur qui revient');
  perform pg_temp.voit(7); perform pg_temp.f(7, 'ami_presence_regler(false)'); insert into public.ami_presence_vu (joueur) values (pg_temp.u(7));
  perform pg_temp.comme(pg_temp.u(7), 'select to_jsonb(1) from (select public.supprimer_mon_compte()) x');
  perform pg_temp.ok(not exists (select 1 from auth.users where id = pg_temp.u(7)) and pg_temp.age(7) is null and not exists (select 1 from public.ami_presence_refus where joueur = pg_temp.u(7)), 'F3 compte supprimé : tout part avec');
  perform pg_temp.ok(pg_temp.f(7, 'ami_nouvelles()') -> 'en_ligne' = '[]' and pg_temp.age(7) is null, 'F4 session d''un compte supprimé : ni erreur, ni ligne');
end $$;
rollback;
