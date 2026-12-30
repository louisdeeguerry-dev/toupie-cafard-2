-- Contrôles de partie-trouvee.sql (30/12/2026), après classe.sql, recherche.sql, amis.sql et partie-trouvee.sql.
-- UNE transaction annulée à la fin : joueurs et jetons fictifs, rien ne reste. now() n'y bouge pas : le temps passe en reculant les heures.
-- Dernière ligne attendue : « TOUS LES CONTRÔLES DE LA PARTIE TROUVÉE SONT PASSÉS ». Lancé par outils/partie-trouvee-pglite.mjs.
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
-- g = 'n' (normale, sans compte) ou 'c' (classée) : les mêmes contrôles pour les deux files
create function pg_temp.a(g text, p_fn text, i integer, p_p uuid default null, p_oui boolean default null) returns jsonb language sql as $$
  select case when g = 'n' then pg_temp.comme(null, case p_fn
      when 'chercher' then format('select public.normale_chercher(%L, %L)', pg_temp.j(i), 'Anonyme ' || i)
      when 'rejoindre' then format('select public.normale_rejoindre(%L, %L)', pg_temp.j(i), 'Anonyme ' || i)
      when 'repondre' then format('select public.normale_repondre(%L, %L, %L)', pg_temp.j(i), p_p, p_oui)
      else format('select public.normale_%s(%L)', p_fn, pg_temp.j(i)) end, 'anon')
    else pg_temp.comme(pg_temp.u(i), case p_fn when 'repondre' then format('select public.classe_repondre(%L, %L)', p_p, p_oui)
      else format('select public.classe_%s()', p_fn) end) end $$;
create function pg_temp.temps(p_s numeric) returns void language sql as $$
  update public.normale_file set entre_le = entre_le - make_interval(secs => p_s);
  update public.classe_file set entre_le = entre_le - make_interval(secs => p_s);
  update public.partie_proposition set trouvee_le = trouvee_le - make_interval(secs => p_s) where match is null;
  update public.partie_refus set le = le - make_interval(secs => p_s) $$;
create function pg_temp.tirer(p_s numeric) returns void language sql as $$
  update public.normale_file set tirage = p_s where accord; update public.classe_file set tirage = p_s where accord $$;
create function pg_temp.vide() returns void language sql as $$
  delete from public.normale_file; delete from public.classe_file; delete from public.partie_proposition; delete from public.partie_refus;
  delete from public.normale_match; delete from public.classe_match $$;
create function pg_temp.nb(g text, p_quoi text) returns integer language plpgsql as $$ declare n integer; begin
  execute format('select count(*) from public.%s_%s', case g when 'n' then 'normale' else 'classe' end, p_quoi) into n; return n; end $$;
insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'partie-essai-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_partie_' || i), 'authenticated', 'authenticated', now(), now() from generate_series(1, 20) as i;

do $$ declare g text; a jsonb; b jsonb; c jsonb; r jsonb; p uuid; p2 uuid; i integer; v numeric; begin
  foreach g in array array['n', 'c'] loop
    perform pg_temp.vide();
    -- A. Seul
    a := pg_temp.a(g, 'chercher', 1);
    perform pg_temp.ok(a->>'etat' = 'file' and (a->>'accepter')::boolean and (a->>'rappel')::numeric = 3, g || ' A1 en recherche, prochain appel dans 3 s');
    execute format('select tirage from public.%s_file', case g when 'n' then 'normale' else 'classe' end) into v;
    perform pg_temp.ok(v between 15 and 40, g || ' A2 départ tiré entre 15 et 40 s'); perform pg_temp.tirer(20);
    perform pg_temp.temps(19); a := pg_temp.a(g, 'battre', 1);
    perform pg_temp.ok(a->>'etat' = 'file' and (a->>'rappel')::numeric between 1 and 1.2, g || ' A3 à 19 s : en recherche, prochain appel à l''heure du départ');
    perform pg_temp.temps(1); a := pg_temp.a(g, 'battre', 1); p := (a->>'proposition')::uuid;
    perform pg_temp.ok(a->>'etat' = 'trouvee' and (a->>'reste')::numeric = 10 and not (a->>'repondu')::boolean and (a->>'numero')::int between 1000 and 9999, g || ' A4 à 20 s : partie trouvée, 10 s, numéro à 4 chiffres');
    perform pg_temp.ok(not (a ? 'joueurs') and not (a ? 'code') and not (a ? 'humains'), g || ' A5 ni joueurs, ni code dans la proposition');
    perform pg_temp.ok(pg_temp.nb(g, 'match') = 0, g || ' A6 aucune partie n''existe encore');
    b := pg_temp.a(g, 'repondre', 1, p, true);
    perform pg_temp.ok(b->>'etat' = 'partie' and b->>'numero' = a->>'numero' and b->>'match' <> p::text, g || ' A7 seul : j''accepte, la partie part, même numéro');
    perform pg_temp.ok((select count(*) from jsonb_array_elements(b->'joueurs') x where (x->>'bot')::boolean) = 7, g || ' A8 7 bots en complément');
    r := pg_temp.a(g, 'repondre', 1, p, true); perform pg_temp.ok(r->>'match' = b->>'match' and pg_temp.nb(g, 'match') = 1, g || ' A9 double clic sur Accepter : une seule partie');
    r := pg_temp.a(g, 'repondre', 1, p, false); perform pg_temp.ok(r->>'etat' = 'partie' and r->>'match' = b->>'match' and (select count(*) from public.partie_refus) = 0, g || ' A10 Refuser après le départ : sans effet, la partie n''est pas quittée');
    -- B. Trois acceptent, même heure pour tous
    perform pg_temp.vide();
    a := pg_temp.a(g, 'chercher', 1); perform pg_temp.tirer(20); perform pg_temp.temps(18); perform pg_temp.a(g, 'chercher', 2); perform pg_temp.a(g, 'chercher', 3);
    perform pg_temp.temps(2); a := pg_temp.a(g, 'battre', 2); b := pg_temp.a(g, 'battre', 1); c := pg_temp.a(g, 'battre', 3); p := (a->>'proposition')::uuid;
    perform pg_temp.ok(a->>'etat' = 'trouvee' and b->>'proposition' = a->>'proposition' and c->>'proposition' = a->>'proposition' and b->>'numero' = c->>'numero', g || ' B1 l''heure du plus ancien vaut pour les trois, même numéro');
    a := pg_temp.a(g, 'repondre', 1, p, true); b := pg_temp.a(g, 'repondre', 2, p, true);
    perform pg_temp.ok(a->>'etat' = 'trouvee' and (a->>'repondu')::boolean and b->>'etat' = 'trouvee' and pg_temp.nb(g, 'match') = 0, g || ' B2 deux sur trois : on attend');
    r := pg_temp.a(g, 'repondre', 1, p, false); perform pg_temp.ok((r->>'repondu')::boolean, g || ' B3 un « oui » ne se reprend pas');
    r := pg_temp.a(g, 'chercher', 4); perform pg_temp.ok(r->>'etat' = 'file' and (r->>'joueurs')::int = 1, g || ' B4 un nouveau venu n''entre pas dans la partie proposée');
    c := pg_temp.a(g, 'repondre', 3, p, true); a := pg_temp.a(g, 'battre', 1);
    perform pg_temp.ok(c->>'etat' = 'partie' and a->>'match' = c->>'match' and a->>'code' = c->>'code' and a->>'numero' = c->>'numero', g || ' B5 le dernier accepte : tous dans la même partie');
    perform pg_temp.ok((select count(*) from jsonb_array_elements(a->'joueurs') x where not (x->>'bot')::boolean) = 3 and a::text !~ 'essai0', g || ' B6 3 vrais joueurs, 5 bots, aucun jeton');
    -- C. Un refus
    perform pg_temp.vide();
    for i in 1..3 loop perform pg_temp.a(g, 'chercher', i); end loop; perform pg_temp.tirer(20); perform pg_temp.temps(20); a := pg_temp.a(g, 'battre', 1); p := (a->>'proposition')::uuid;
    perform pg_temp.a(g, 'repondre', 1, p, true); r := pg_temp.a(g, 'repondre', 2, p, false);
    perform pg_temp.ok(r->>'etat' = 'aucun' and (r->>'rate') is distinct from 'true', g || ' C1 il refuse : sorti de la recherche');
    a := pg_temp.a(g, 'battre', 1); c := pg_temp.a(g, 'battre', 3);
    perform pg_temp.ok(a->>'etat' = 'file' and c->>'etat' = 'file' and (a->>'attente')::int = 20 and (a->>'joueurs')::int = 2, g || ' C2 les deux autres : retour en recherche, ancienneté gardée');
    perform pg_temp.ok(pg_temp.nb(g, 'match') = 0 and not exists (select 1 from public.partie_proposition), g || ' C3 aucune partie créée, numéro rendu');
    if g = 'c' then perform pg_temp.ok((select bool_and(points = 0 and parties = 0) from public.classe_rang where joueur = any (array[pg_temp.u(2), pg_temp.u(3)])) and not exists (select 1 from public.classe_match_joueur), 'c C4 classée : aucun point, aucune partie comptée'); end if;
    r := pg_temp.a(g, 'repondre', 3, p, true); perform pg_temp.ok(r->>'etat' = 'file', g || ' C5 réponse à une proposition annulée : sans effet');
    r := pg_temp.a(g, 'repondre', 2, p, false); perform pg_temp.ok((select count(*) from public.partie_refus) = 1, g || ' C6 double clic sur Refuser : compté une fois');
    perform pg_temp.temps(4); a := pg_temp.a(g, 'battre', 1); perform pg_temp.ok(a->>'etat' = 'file', g || ' C7 pas de nouvelle proposition avant 5 s');
    r := pg_temp.a(g, 'chercher', 2); perform pg_temp.temps(6.1); a := pg_temp.a(g, 'battre', 1); p2 := (a->>'proposition')::uuid;
    perform pg_temp.ok(a->>'etat' = 'trouvee' and p2 <> p, g || ' C8 nouvelle proposition 10 s après au plus');
    -- D. Pas de réponse
    perform pg_temp.vide();
    for i in 1..3 loop perform pg_temp.a(g, 'chercher', i); end loop; perform pg_temp.tirer(20); perform pg_temp.temps(20); a := pg_temp.a(g, 'battre', 1); p := (a->>'proposition')::uuid;
    perform pg_temp.a(g, 'repondre', 1, p, true); perform pg_temp.temps(11); a := pg_temp.a(g, 'battre', 1); perform pg_temp.ok(a->>'etat' = 'trouvee' and (a->>'reste')::numeric = 0, g || ' D1 à 11 s : marge pour une réponse en route');
    c := pg_temp.a(g, 'repondre', 3, p, true); perform pg_temp.ok((c->>'repondu')::boolean, g || ' D2 réponse arrivée à 11 s : prise');
    perform pg_temp.temps(1); a := pg_temp.a(g, 'battre', 1); r := pg_temp.a(g, 'battre', 2); c := pg_temp.a(g, 'battre', 3);
    perform pg_temp.ok(a->>'etat' = 'file' and c->>'etat' = 'file' and (a->>'attente')::int = 32, g || ' D3 à 12 s : ceux qui ont accepté retournent en recherche');
    perform pg_temp.ok(r->>'etat' = 'aucun' and (r->>'rate')::boolean, g || ' D4 le silencieux est sorti, et son jeu le saura');
    r := pg_temp.a(g, 'chercher', 2); perform pg_temp.ok(r->>'etat' = 'file' and pg_temp.a(g, 'quitter', 2)->>'etat' = 'aucun' and (pg_temp.a(g, 'battre', 2)->>'rate') is distinct from 'true', g || ' D5 il peut chercher de nouveau ; plus de rappel ensuite');
    -- coupé pendant la proposition, sans que personne n'appelle le serveur, puis de retour : il cherche, il n'est pas ressorti
    perform pg_temp.vide(); perform pg_temp.a(g, 'chercher', 1); perform pg_temp.tirer(15); perform pg_temp.temps(16); r := pg_temp.a(g, 'battre', 1); perform pg_temp.ok(r->>'etat' = 'trouvee', g || ' D6 seul : proposition'); perform pg_temp.temps(20);
    r := pg_temp.a(g, 'chercher', 1); perform pg_temp.ok(r->>'etat' = 'file' and pg_temp.a(g, 'battre', 1)->>'etat' = 'file', g || ' D7 de retour après une coupure : la recherche repart');
    -- E. Onglet fermé pendant la proposition (..._quitter), même après avoir accepté
    perform pg_temp.vide();
    for i in 1..2 loop perform pg_temp.a(g, 'chercher', i); end loop; perform pg_temp.tirer(20); perform pg_temp.temps(20); a := pg_temp.a(g, 'battre', 1); p := (a->>'proposition')::uuid;
    perform pg_temp.a(g, 'repondre', 2, p, true); perform pg_temp.a(g, 'quitter', 2); a := pg_temp.a(g, 'repondre', 1, p, true);
    perform pg_temp.ok(a->>'etat' = 'file' and pg_temp.nb(g, 'match') = 0, g || ' E1 onglet fermé : l''autre retourne en recherche');
    -- F. Joueur muet depuis 10 s : on ne propose pas une partie avec lui
    perform pg_temp.vide(); perform pg_temp.a(g, 'chercher', 1); perform pg_temp.a(g, 'chercher', 2); perform pg_temp.tirer(20); perform pg_temp.temps(20);
    execute format('update public.%s_file set vu_le = now() - interval ''12 seconds'' where %s = %L', case g when 'n' then 'normale' else 'classe' end, case g when 'n' then 'jeton' else 'joueur' end, case g when 'n' then pg_temp.j(1) else pg_temp.u(1)::text end);
    b := pg_temp.a(g, 'battre', 2); b := pg_temp.a(g, 'repondre', 2, (b->>'proposition')::uuid, true); perform pg_temp.ok(b->>'etat' = 'partie', g || ' F1 réseau coupé pendant la recherche : il ne fait pas attendre l''autre');
    -- G. Huit vrais joueurs : tout de suite ; un refus, puis un remplaçant : tout de suite encore
    perform pg_temp.vide(); for i in 1..8 loop a := pg_temp.a(g, 'chercher', i); end loop; p := (a->>'proposition')::uuid;
    perform pg_temp.ok(a->>'etat' = 'trouvee', g || ' G1 le 8e arrive : partie trouvée tout de suite');
    perform pg_temp.a(g, 'repondre', 8, p, false); a := pg_temp.a(g, 'battre', 1); r := pg_temp.a(g, 'chercher', 9); p := (r->>'proposition')::uuid;
    perform pg_temp.ok(a->>'etat' = 'file' and r->>'etat' = 'trouvee', g || ' G2 remplaçant : de nouveau 8, tout de suite');
    for i in 1..7 loop perform pg_temp.a(g, 'repondre', i, p, true); end loop; r := pg_temp.a(g, 'repondre', 9, p, true);
    perform pg_temp.ok(r->>'etat' = 'partie' and (select count(*) from jsonb_array_elements(r->'joueurs') x where (x->>'bot')::boolean) = 0 and (r->>'moi')::int = 8, g || ' G3 8 vrais joueurs, aucun bot, places par ancienneté');
    -- H. Ancien jeu
    perform pg_temp.vide(); a := pg_temp.a(g, 'rejoindre', 1); perform pg_temp.temps(29); a := pg_temp.a(g, 'battre', 1);
    perform pg_temp.ok(a->>'etat' = 'file' and not (a ? 'accepter') and (a->>'attente')::int = 29, g || ' H1 ancien jeu seul : 30 s, comme avant');
    perform pg_temp.temps(1); a := pg_temp.a(g, 'battre', 1); perform pg_temp.ok(a->>'etat' = 'partie', g || ' H2 et la partie part sans question');
    perform pg_temp.vide(); perform pg_temp.a(g, 'rejoindre', 1); perform pg_temp.a(g, 'chercher', 2); perform pg_temp.temps(30); b := pg_temp.a(g, 'battre', 2); a := pg_temp.a(g, 'battre', 1);
    perform pg_temp.ok(b->>'etat' = 'trouvee' and a->>'etat' = 'file' and (a->>'joueurs')::int = 2, g || ' H3 ancien + nouveau : l''ancien reste en recherche, le nouveau répond');
    perform pg_temp.temps(9); a := pg_temp.a(g, 'battre', 1); perform pg_temp.ok((a->>'attente')::int = 30, g || ' H4 l''ancien ne se croit pas oublié (attente au plus 30)');
    b := pg_temp.a(g, 'repondre', 2, (b->>'proposition')::uuid, true); a := pg_temp.a(g, 'battre', 1); perform pg_temp.ok(b->>'etat' = 'partie' and a->>'match' = b->>'match', g || ' H5 ensemble dans la même partie');
    perform pg_temp.vide(); perform pg_temp.a(g, 'rejoindre', 1); perform pg_temp.a(g, 'chercher', 2); perform pg_temp.temps(30); b := pg_temp.a(g, 'battre', 2); perform pg_temp.a(g, 'repondre', 2, (b->>'proposition')::uuid, false);
    a := pg_temp.a(g, 'battre', 1); perform pg_temp.temps(10.1); r := pg_temp.a(g, 'battre', 1); perform pg_temp.ok(a->>'etat' = 'file' and r->>'etat' = 'partie', g || ' H6 le nouveau refuse : l''ancien part 10 s après au plus');
    -- I. Refus répétés
    perform pg_temp.vide(); insert into public.partie_refus (joueur, jeton, dit) select case g when 'c' then pg_temp.u(1) end, case g when 'n' then pg_temp.j(1) end, true from generate_series(1, 3);
    perform pg_temp.a(g, 'chercher', 1); perform pg_temp.a(g, 'chercher', 2); perform pg_temp.tirer(20); perform pg_temp.temps(20); a := pg_temp.a(g, 'battre', 1); b := pg_temp.a(g, 'battre', 2);
    perform pg_temp.ok(a->>'etat' = 'trouvee' and b->>'etat' = 'trouvee' and a->>'proposition' <> b->>'proposition' and a->>'numero' <> b->>'numero', g || ' I1 3 refus en 10 min : plus réuni avec les autres');
    perform pg_temp.temps(600.1); perform pg_temp.a(g, 'quitter', 1); perform pg_temp.a(g, 'battre', 1); perform pg_temp.ok((select count(*) from public.partie_refus where dit) = 0, g || ' I2 refus oubliés après 10 min');
    -- J. Bords
    perform pg_temp.vide(); perform pg_temp.a(g, 'chercher', 1); perform pg_temp.a(g, 'chercher', 2); perform pg_temp.tirer(20); perform pg_temp.temps(20); a := pg_temp.a(g, 'battre', 1);
    r := pg_temp.a(g, 'repondre', 5, (a->>'proposition')::uuid, true); perform pg_temp.ok(r->>'etat' = 'aucun', g || ' J1 un inconnu ne peut pas répondre');
    r := pg_temp.a(g, 'chercher', 1); perform pg_temp.ok(r->>'proposition' = a->>'proposition', g || ' J2 page rechargée : la même proposition');
    r := pg_temp.a(g, 'repondre', 1, null, true); perform pg_temp.ok(not (r->>'repondu')::boolean, g || ' J3 réponse sans proposition : sans effet');
    if g = 'c' then delete from auth.users where id = pg_temp.u(2); a := pg_temp.a('c', 'battre', 1); perform pg_temp.ok(a->>'etat' = 'file', 'c J4 compte supprimé pendant la proposition : l''autre retourne en recherche');
      perform pg_temp.vide(); update public.classe_rang set points = 5000 where joueur = pg_temp.u(3); perform pg_temp.a('c', 'chercher', 1); perform pg_temp.a('c', 'chercher', 3); perform pg_temp.tirer(20); perform pg_temp.temps(16);
      a := pg_temp.a('c', 'battre', 1); perform pg_temp.ok((a->>'joueurs')::int = 1, 'c J5 rangs éloignés : séparés avant l''heure du départ'); perform pg_temp.temps(4); a := pg_temp.a('c', 'battre', 1); b := pg_temp.a('c', 'battre', 3);
      perform pg_temp.ok(a->>'proposition' = b->>'proposition', 'c J6 à l''heure du départ : réunis, comme avant à 30 s'); end if;
  end loop;
  -- K. Numéros
  perform pg_temp.vide(); perform pg_temp.ok((select count(distinct public.partie_proposer('normale', 1, null)) from generate_series(1, 8900)) = 8900, 'K1 8900 parties à la fois');
  perform pg_temp.ok((select count(numero) = count(distinct numero) and count(numero) > 8500 from public.partie_proposition), 'K2 tous les numéros différents');
  insert into public.partie_proposition (genre, humains, numero) select 'normale', 1, n from generate_series(1000, 9999) n on conflict do nothing;
  perform pg_temp.ok((select numero is null from public.partie_proposition where id = public.partie_proposer('normale', 1, null)) is not false, 'K3 plus aucun numéro libre : la partie part sans numéro');
  update public.partie_proposition set depart_le = now() - interval '3 hours'; perform pg_temp.a('n', 'battre', 1); perform pg_temp.ok(not exists (select 1 from public.partie_proposition), 'K4 numéros rendus après 2 h');
  -- L. Droits
  perform pg_temp.ok(not exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and (proname like 'partie\_%' or proname ~ '^(classe|normale)_(partir|relacher|propositions|proposer|ecart|apparier|etat_de)$')
    and (has_function_privilege('anon', oid, 'execute') or has_function_privilege('authenticated', oid, 'execute'))), 'L1 fonctions internes fermées');
  perform pg_temp.ok(not has_function_privilege('anon', 'public.classe_chercher()', 'execute') and not has_function_privilege('anon', 'public.classe_repondre(uuid, boolean)', 'execute') and has_function_privilege('anon', 'public.normale_chercher(text, text)', 'execute'), 'L2 classée : compte exigé');
  foreach g in array array['partie_proposition', 'partie_refus', 'classe_file', 'normale_file'] loop
    perform pg_temp.ok(not has_table_privilege('anon', 'public.' || g, 'select') and not has_table_privilege('authenticated', 'public.' || g, 'select,insert,update,delete') and (select relrowsecurity from pg_class where oid = ('public.' || g)::regclass), 'L3 table fermée : ' || g);
  end loop;
  perform pg_temp.ok(not exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and pg_get_function_arguments(oid) ~* 'numero'), 'L4 aucune fonction ne prend le numéro');
end $$;
do $$ begin raise notice 'TOUS LES CONTRÔLES DE LA PARTIE TROUVÉE SONT PASSÉS'; end $$;
rollback;
