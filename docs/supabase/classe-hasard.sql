-- Matchs classés simulés au hasard + menteurs (24/12/2026). À lancer APRÈS classe.sql (outils/classe-pglite.mjs le fait).
-- Une transaction annulée à la fin : rien ne reste. Joueurs fictifs 101 à 140 (@example.com).
-- 1. 200 matchs de 3 à 8 humains : éliminations (avec ex æquo), départs avant et après élimination, absents, éliminés qui
--    restent regarder et complètent leur envoi. Contrôles : aucune erreur SQL, aucun match bloqué ni contesté (tous honnêtes),
--    places entre 1 et 8, points appliqués une seule fois, ordre de la partie respecté entre humains restés, et aucun humain
--    encore en jeu au départ d'un autre classé derrière lui.
-- 2. Menteurs : seul parmi 3, puis parmi 5.

begin;

create function pg_temp.u(i integer) returns uuid language sql immutable as
$$ select ('00000000-0000-4000-8000-' || lpad(i::text, 12, '0'))::uuid $$;
create function pg_temp.comme(p_qui uuid, p_sql text) returns jsonb language plpgsql as $$
declare v_r jsonb; v_role text := current_user;
begin
  perform set_config('request.jwt.claims', jsonb_build_object('sub', p_qui, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);
  begin execute p_sql into v_r; exception when others then v_r := jsonb_build_object('erreur', sqlerrm); end;
  perform set_config('role', v_role, true);
  return coalesce(v_r, 'null'::jsonb);
end $$;
create function pg_temp.ok(p_cond boolean, p_nom text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'ÉCHEC : %', p_nom; end if;
  raise notice 'ok : %', p_nom;
end $$;
-- appel qui doit réussir (sinon le test s'arrête avec le message d'erreur)
create function pg_temp.sur(i integer, p_sql text) returns jsonb language plpgsql as $$
declare r jsonb := pg_temp.comme(pg_temp.u(i), p_sql);
begin
  if r ? 'erreur' then raise exception 'ÉCHEC : joueur % : % → %', i, p_sql, r->>'erreur'; end if;
  return r;
end $$;
create function pg_temp.lancer(p integer[]) returns uuid language plpgsql as $$
declare i integer; v_m uuid;
begin
  foreach i in array p loop perform pg_temp.sur(i, 'select public.classe_rejoindre()'); end loop;
  update public.classe_file set entre_le = now() - case when cardinality(p) >= 3 then interval '31 seconds' else interval '61 seconds' end
   where joueur in (select pg_temp.u(x) from unnest(p) x);
  perform pg_temp.sur(p[1], 'select public.classe_battre()');
  select mj.match into v_m from public.classe_match_joueur mj join public.classe_match m on m.id = mj.match
   where mj.joueur = pg_temp.u(p[1]) and m.etat = 'en_cours' order by m.cree_le desc, m.depart_le desc limit 1;
  if v_m is null or (select count(*) from public.classe_match_joueur where match = v_m and not bot) <> cardinality(p) then
    raise exception 'ÉCHEC : groupe mal formé pour %', p;
  end if;
  update public.classe_match set depart_le = now() - interval '4 minutes' where id = v_m;
  return v_m;
end $$;
create function pg_temp.envoi(i integer, p_m uuid, p_places smallint[]) returns jsonb language sql as
$$ select pg_temp.sur(i, format('select public.classe_rendre_resultat(%L, %L)', p_m, p_places::text)) $$;

insert into auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
select pg_temp.u(i), 'classe-hasard-' || i || '@example.com', jsonb_build_object('pseudo', 'zz_hasard_' || i),
       'authenticated', 'authenticated', now(), now()
  from generate_series(101, 190) as i;  -- 101-140 : matchs au hasard ; 141-143 : passants ; 151-175 : menteurs
insert into public.classe_rang (joueur, points) select pg_temp.u(i), 500 from generate_series(101, 140) as i
  on conflict (joueur) do update set points = 500;
delete from public.classe_file;
delete from public.classe_match where etat = 'rassemble';

-- ---------------------------------------------------------------- 1. 200 matchs au hasard
-- 25/12 : la même simulation sert deux fois : sans listes (ancien jeu : H1, H2) puis avec les listes des places envoyées à chaque
-- battement (départ = place des vivants : H3), dont un humain sur quatre, à chaque tour, ne donne pas de nouvelles (retard).
create function pg_temp.hasard(p_listes boolean, p_nb integer) returns void language plpgsql as $$
declare
  vivants smallint[]; attendu integer[]; partis_avant integer[]; retard boolean; nb_exact integer := 0; nb_pire integer := 0; nb_dep integer := 0;
  v_m uuid; n integer; ids integer[]; h integer[];      -- h[place] = numéro du joueur humain à cette place du match
  ordre integer[]; jeu smallint[]; tour integer[];      -- ordre : places du match du 1er au 8e ; jeu : place dans la partie ; tour d'élimination
  comp text[];                                          -- comportement de chaque humain
  sortie integer[];                                     -- tour de sortie (avant les éliminations de ce tour), 0 = absent dès le départ
  reste integer; t integer; taille integer; k integer; i integer; j integer; nb_tours integer;
  connu smallint[]; v_etat text; v_txt text; r record; rq record;
  nb_gagnants integer := 0; nb_leses integer := 0; nb_zero integer := 0; manque_pts integer := 0;
  nb_fini integer := 0; nb_annule integer := 0; nb_partis integer := 0; nb_exaequo integer := 0; nb_seul integer := 0;
begin
  perform setseed(case when p_listes then 0.25 else 0.24 end);
  for m in 1 .. p_nb loop
    update public.classe_rang set points = 500, parties = 0 where joueur in (select pg_temp.u(x) from generate_series(101, 140) x);
    update public.classe_match set compte = false where etat = 'fini'; -- plafond par paire neutralisé (testé à part) : chaque match compte
    n := 3 + floor(random() * 6)::integer;
    select array_agg(x order by pg_temp.u(x)) into ids from (select x from generate_series(101, 140) x order by random() limit n) s;
    v_m := pg_temp.lancer(ids);
    h := array_fill(null::integer, array[8]);
    for r in select place, joueur from public.classe_match_joueur where match = v_m and not bot loop
      h[r.place] := (select x from unnest(ids) x where pg_temp.u(x) = r.joueur);
    end loop;
    if (select count(*) from unnest(h) x where x is not null) <> n then raise exception 'ÉCHEC : places humaines (match %)', m; end if;
    -- la vraie partie : ordre au hasard, éliminations par le bas, parfois deux à la fois (ex æquo, place commune = la meilleure)
    select array_agg(x order by random()) into ordre from generate_series(1, 8) x;
    jeu := array_fill(null::smallint, array[8]); tour := array_fill(null::integer, array[8]);
    reste := 8; t := 0;
    while reste > 1 loop
      t := t + 1;
      taille := case when reste >= 3 and random() < 0.15 then 2 else 1 end;
      if taille = 2 then nb_exaequo := nb_exaequo + 1; end if;
      for k in reste - taille + 1 .. reste loop jeu[ordre[k]] := reste - taille + 1; tour[ordre[k]] := t; end loop;
      reste := reste - taille;
    end loop;
    nb_tours := t + 1; jeu[ordre[1]] := 1; tour[ordre[1]] := nb_tours;      -- le vainqueur « tombe » au dernier tour (la fin)
    -- comportements : absent, part avant son élimination, éliminé qui rend et ferme, reste jusqu'au bout (et complète)
    comp := array_fill(null::text, array[8]); sortie := array_fill(null::integer, array[8]);
    for k in 1 .. 8 loop
      continue when h[k] is null;
      comp[k] := (array['absent', 'part', 'rend_ferme', 'rend_ferme', 'reste', 'reste', 'reste'])[1 + floor(random() * 7)::integer];
      if comp[k] = 'absent' then sortie[k] := 0;
      elsif comp[k] = 'part' then sortie[k] := 1 + floor(random() * tour[k])::integer; -- un tour entre le 1er et le sien
      end if;
    end loop;
    for k in 1 .. 8 loop
      if comp[k] = 'absent' then update public.classe_match_joueur set vu_le = now() - interval '100 seconds' where match = v_m and place = k; end if;
    end loop;
    perform pg_temp.sur(141 + (m % 3), 'select public.classe_battre()'); -- un passant : le ménage marque les absents
    -- déroulé, tour par tour
    attendu := array_fill(null::integer, array[8]); partis_avant := '{}'; retard := false;
    for k in 1 .. 8 loop if comp[k] = 'absent' then attendu[k] := 8 - cardinality(partis_avant); partis_avant := partis_avant || k; end if; end loop;
    for t in 1 .. nb_tours loop
      vivants := array_fill(null::smallint, array[8]);   -- ce qu'on sait au début du tour t (éliminations des tours d'avant)
      for k in 1 .. 8 loop if tour[k] < t then vivants[k] := jeu[k]; end if; end loop;
      if p_listes then
        for k in 1 .. 8 loop
          continue when h[k] is null or comp[k] = 'absent' or (comp[k] = 'part' and sortie[k] < t) or (comp[k] = 'rend_ferme' and tour[k] < t);
          if random() < 0.25 then retard := true; continue; end if;            -- pas de nouvelles de lui à ce tour
          perform pg_temp.sur(h[k], format('select public.classe_battre(%L::smallint[])', vivants));
        end loop;
      end if;
      for k in 1 .. 8 loop
        if comp[k] = 'part' and sortie[k] = t then
          attendu[k] := (select count(*) from generate_series(1, 8) x where vivants[x] is null and x <> all (partis_avant));
          partis_avant := partis_avant || k;
          perform pg_temp.sur(h[k], case when p_listes then format('select public.classe_quitter(%L::smallint[])', vivants) else 'select public.classe_quitter()' end);
        end if;
      end loop;
      connu := array_fill(null::smallint, array[8]);
      for k in 1 .. 8 loop if tour[k] <= t then connu[k] := jeu[k]; end if; end loop;
      for k in 1 .. 8 loop
        continue when h[k] is null or tour[k] <> t or comp[k] not in ('rend_ferme', 'reste');
        if t < nb_tours then  -- éliminé : il rend ce qu'il sait
          perform pg_temp.envoi(h[k], v_m, connu);
          if comp[k] = 'rend_ferme' then perform pg_temp.sur(h[k], 'select public.classe_quitter()'); end if;
        end if;
      end loop;
    end loop;
    -- fin : le vainqueur et ceux qui sont restés rendent (ou complètent) le classement complet
    for k in 1 .. 8 loop
      continue when h[k] is null or comp[k] <> 'reste' and not (comp[k] = 'rend_ferme' and tour[k] = nb_tours);
      perform pg_temp.envoi(h[k], v_m, jeu);
    end loop;
    perform pg_temp.sur(141 + (m % 3), 'select public.classe_battre()');
    v_etat := (select etat from public.classe_match where id = v_m);
    -- 25/12 (avec listes) : place d'un parti = toupies en vie à son départ (sans les bots des partis plus anciens) ; jamais
    -- meilleure (retard : la liste la moins favorable) ; toutes les places des partis différentes, et différentes de celles des restés
    if p_listes then
      for k in 1 .. 8 loop
        continue when attendu[k] is null or comp[k] = 'absent';
        i := (select rang_final from public.classe_match_joueur where match = v_m and place = k);
        nb_dep := nb_dep + 1;
        if i < attendu[k] then raise exception 'ÉCHEC : H3 parti mieux classé que les vivants (match %, place %, attendu %, partie %, comportements %)', m, i, attendu[k], jeu, comp; end if;
        if i = attendu[k] then nb_exact := nb_exact + 1; else nb_pire := nb_pire + 1; end if;
        if not retard and i <> attendu[k] then raise exception 'ÉCHEC : H3 sans retard, place du parti % au lieu de % (match %)', i, attendu[k], m; end if;
      end loop;
      if exists (select 1 from public.classe_match_joueur a join public.classe_match_joueur b on b.match = a.match and b.place > a.place
                  where a.match = v_m and not a.bot and not b.bot and a.rang_final = b.rang_final
                    and (a.abandon_le is not null or b.abandon_le is not null or a.joueur is null or b.joueur is null)) then
        raise exception 'ÉCHEC : H3 deux joueurs à la même place dont un parti (match %, partie %, comportements %)', m, jeu, comp;
      end if;
    end if;
    if v_etat = 'fini' then nb_fini := nb_fini + 1;
    elsif v_etat = 'annule' and not exists (select 1 from public.classe_match_joueur where match = v_m and not bot and abandon_le is null) then
      nb_annule := nb_annule + 1;
    else raise exception 'ÉCHEC : match % % (comportements %, partie %)', m, v_etat, comp, jeu; end if;
    nb_partis := nb_partis + (select count(*) from public.classe_match_joueur where match = v_m and abandon_le is not null);
    nb_seul := nb_seul + (select count(*) from public.classe_match_joueur mj where match = v_m and not bot and abandon_le is null
                            and (select count(*) from public.classe_vote v where v.match = v_m
                                  and (coalesce(v.fin, v.places))[mj.place] is not null) = 1);
    -- vainqueurs humains (1ers de la partie, pas partis) : combien reçoivent moins que leurs vrais points (+40) ?
    for k in 1 .. 8 loop
      continue when h[k] is null or jeu[k] <> 1 or v_etat <> 'fini'
        or (select abandon_le from public.classe_match_joueur where match = v_m and place = k) is not null;
      nb_gagnants := nb_gagnants + 1;
      i := (select points_gagnes from public.classe_match_joueur where match = v_m and place = k);
      if i < 40 then nb_leses := nb_leses + 1; manque_pts := manque_pts + 40 - i; end if;
      if i = 0 then nb_zero := nb_zero + 1; end if;
      if i < 0 then raise exception 'ÉCHEC : H2 un vrai vainqueur perd % points (match %)', i, m; end if;
    end loop;
    -- places entre 1 et 8 ; points appliqués une fois (500 + gain) ; une partie comptée par joueur
    if exists (select 1 from public.classe_match_joueur mj left join public.classe_rang cr on cr.joueur = mj.joueur
                where mj.match = v_m and not mj.bot
                  and (mj.rang_final is null or mj.rang_final not between 1 and 8 or cr.points <> 500 + mj.points_gagnes or cr.parties <> 1)) then
      select string_agg(mj.place || ':' || coalesce(mj.rang_final::text, '-') || ':' || coalesce(mj.points_gagnes::text, '-') || ':' || coalesce(cr.points::text, '-') || ':' || coalesce(cr.parties::text, '-'), ' ') into v_txt
        from public.classe_match_joueur mj left join public.classe_rang cr on cr.joueur = mj.joueur where mj.match = v_m and not mj.bot;
      raise exception 'ÉCHEC : places ou points (match %, partie %, comportements %, lignes %)', m, jeu, comp, v_txt;
    end if;
    -- entre humains restés : l'ordre de la partie est respecté (ex æquo : même place)
    if exists (select 1 from public.classe_match_joueur a join public.classe_match_joueur b on b.match = a.match
                where a.match = v_m and not a.bot and not b.bot and a.abandon_le is null and b.abandon_le is null
                  and (jeu[a.place] < jeu[b.place] and a.rang_final >= b.rang_final or jeu[a.place] = jeu[b.place] and a.rang_final <> b.rang_final)) then
      raise exception 'ÉCHEC : ordre des humains restés (match %, partie %)', m, jeu;
    end if;
    -- aucun humain encore en jeu au départ d'un autre (éliminé au tour de ce départ ou après) n'est classé derrière lui
    if exists (select 1 from public.classe_match_joueur p join public.classe_match_joueur q on q.match = p.match
                where p.match = v_m and not p.bot and not q.bot and p.abandon_le is not null and q.abandon_le is null
                  and sortie[p.place] is not null and tour[q.place] >= sortie[p.place] and q.rang_final >= p.rang_final) then
      raise exception 'ÉCHEC : un joueur encore en jeu classé derrière un parti (match %, partie %, comportements %)', m, jeu, comp;
    end if;
  end loop;
  if p_listes then
    perform pg_temp.ok(nb_dep > 50, format('H3 %s matchs avec listes : %s départs en cours de partie, %s à la place exacte des vivants, %s plus bas (retard des listes) ; jamais mieux ; places des partis toutes différentes',
                                            p_nb, nb_dep, nb_exact, nb_pire));
  end if;
  perform pg_temp.ok(true, format('H2 vainqueurs humains : %s, dont %s reçoivent moins que +40 (%s %%, en moyenne %s points de moins ; %s à 0 ; aucun vainqueur ne perd de points)',
                                  nb_gagnants, nb_leses, round(100.0 * nb_leses / greatest(nb_gagnants, 1)), round(manque_pts::numeric / greatest(nb_leses, 1), 1), nb_zero));
  perform pg_temp.ok(true, format('H1 %s matchs au hasard' || case when p_listes then ' (avec listes)' else '' end || ' : %s finis, %s annulés (tous partis), %s départs, %s ex æquo, %s places attestées par le seul joueur ; aucun bloqué ni contesté',
                                  p_nb, nb_fini, nb_annule, nb_partis, nb_exaequo, nb_seul));
end $$;
select pg_temp.hasard(false, 200);
select pg_temp.hasard(true, 200);

-- ---------------------------------------------------------------- 2. Menteurs (joueurs neufs : le plafond par paire ne joue pas)
-- Places du match par ordre des identifiants : 1er nommé = place 1, etc. ; bots ensuite. barème : 40 30 20 10 −10 −20 −30 −40
create function pg_temp.pg(i integer) returns integer language sql as $$ select points from public.classe_rang where joueur = pg_temp.u(i) $$;
create function pg_temp.gain(p_m uuid, p integer) returns integer language sql as
$$ select points_gagnes from public.classe_match_joueur where match = p_m and place = p $$;
do $$ declare v_m uuid; r jsonb; begin
  update public.classe_rang set points = 500 where joueur in (select pg_temp.u(x) from generate_series(151, 190) x);
  -- M1. seul menteur parmi 3, tous restent jusqu'au bout ; il est 7e et se dit 1er
  v_m := pg_temp.lancer(array[151, 152, 153]);
  perform pg_temp.envoi(151, v_m, '{2,4,7,1,3,5,6,8}'); perform pg_temp.envoi(152, v_m, '{2,4,7,1,3,5,6,8}');
  r := pg_temp.envoi(153, v_m, '{2,4,1,7,3,5,6,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and (select rang_final from public.classe_match_joueur where match = v_m and place = 3) = 7
                     and pg_temp.gain(v_m, 3) = -30, 'M1 menteur seul parmi 3 : la majorité garde sa vraie place (7e, −30)');
  -- M2. seul menteur parmi 5, tous restent ; il est 8e et se dit 1er
  v_m := pg_temp.lancer(array[154, 155, 156, 157, 158]);
  perform pg_temp.envoi(154, v_m, '{1,3,5,6,8,2,4,7}'); perform pg_temp.envoi(155, v_m, '{1,3,5,6,8,2,4,7}');
  perform pg_temp.envoi(156, v_m, '{1,3,5,6,8,2,4,7}'); perform pg_temp.envoi(157, v_m, '{1,3,5,6,8,2,4,7}');
  r := pg_temp.envoi(158, v_m, '{8,3,5,6,1,2,4,7}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 5) = -40 and pg_temp.gain(v_m, 1) = 40,
                     'M2 menteur seul parmi 5 : vraie place (8e, −40), le vrai 1er garde +40');
  -- M3. CONSTAT : un témoin honnête contre le menteur (le 3e humain, éliminé, a rendu sa place puis fermé le jeu) :
  --     un contre un, le match est contesté ; le menteur (7e) ne perd pas ses 30 points, l'honnête (2e) perd son gain
  v_m := pg_temp.lancer(array[159, 160, 161]);
  perform pg_temp.envoi(159, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.comme(pg_temp.u(159), 'select public.classe_quitter()');
  perform pg_temp.envoi(160, v_m, '{8,2,7,1,3,4,5,6}');
  r := pg_temp.envoi(161, v_m, '{8,2,1,7,3,4,5,6}');
  perform pg_temp.ok((select array_agg(contestes order by joueur) from public.classe_rang where joueur in (pg_temp.u(159), pg_temp.u(160), pg_temp.u(161))) = '{1,1,1}',
                     'M3 compteur de matchs contestés : +1 pour chacun des trois, aucune sanction');
  perform pg_temp.ok(r->>'etat' = 'conteste' and pg_temp.gain(v_m, 3) = 0 and pg_temp.gain(v_m, 2) = 0,
                     'M3 CONSTAT : un contre un, le menteur fait contester (il évite −30, l''honnête perd +30)');
  -- M3 bis. même scène, mais l'éliminé est resté regarder et complète à la fin : 2 contre 1, la vérité passe
  v_m := pg_temp.lancer(array[162, 163, 164]);
  perform pg_temp.envoi(162, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}');
  perform pg_temp.envoi(163, v_m, '{8,2,7,1,3,4,5,6}');
  perform pg_temp.envoi(164, v_m, '{8,2,1,7,3,4,5,6}');
  r := pg_temp.envoi(162, v_m, '{8,2,7,1,3,4,5,6}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 3) = -30 and pg_temp.gain(v_m, 2) = 30,
                     'M3 bis l''éliminé complète à la fin : 2 contre 1, le menteur reprend sa vraie place');
  -- M4. dernier humain en jeu, les deux autres éliminés ont rendu puis fermé : il est 6e et se dit 1er.
  --     25/12 (chef de projet) : sa place annoncée s'applique, comme en solo : le menteur resté seul GAGNE (+40). Avant : classé 6e,
  --     max(0, −20) = 0. C'est le prix de la règle : les parties d'un gagnant de concours sont à vérifier avant de payer.
  v_m := pg_temp.lancer(array[165, 166, 167]);
  perform pg_temp.envoi(165, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.comme(pg_temp.u(165), 'select public.classe_quitter()');
  perform pg_temp.envoi(166, v_m, '{8,7,NULL,NULL,NULL,NULL,NULL,NULL}'); perform pg_temp.comme(pg_temp.u(166), 'select public.classe_quitter()');
  r := pg_temp.envoi(167, v_m, '{8,7,1,6,2,3,4,5}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 3) = 40 and pg_temp.gain(v_m, 1) = -40 and pg_temp.gain(v_m, 2) = -30,
                     'M4 CONSTAT : menteur resté seul (6e, se dit 1er) : cru sur parole, +40 ; les autres gardent leur perte');
  -- M5. pareil, mais les éliminés restent et complètent : 6e, −20
  v_m := pg_temp.lancer(array[168, 169, 170]);
  perform pg_temp.envoi(168, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}');
  perform pg_temp.envoi(169, v_m, '{8,7,NULL,NULL,NULL,NULL,NULL,NULL}');
  perform pg_temp.envoi(170, v_m, '{8,7,1,6,2,3,4,5}');
  perform pg_temp.envoi(168, v_m, '{8,7,6,1,2,3,4,5}');
  r := pg_temp.envoi(169, v_m, '{8,7,6,1,2,3,4,5}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 3) = -20, 'M5 les éliminés restés confirment : le menteur a sa vraie place (6e, −20)');
  -- B1. vainqueur honnête resté seul : les deux autres, éliminés 5e puis 4e, ont rendu et fermé : 1er, +40
  --     (25/12 : sa place annoncée s'applique ; avant : au pire 3e, +20)
  v_m := pg_temp.lancer(array[171, 172, 173]);
  perform pg_temp.envoi(171, v_m, '{5,NULL,NULL,NULL,NULL,6,7,8}'); perform pg_temp.comme(pg_temp.u(171), 'select public.classe_quitter()');
  perform pg_temp.envoi(172, v_m, '{5,4,NULL,NULL,NULL,6,7,8}');    perform pg_temp.comme(pg_temp.u(172), 'select public.classe_quitter()');
  r := pg_temp.envoi(173, v_m, '{5,4,1,2,3,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 3) = 40 and pg_temp.gain(v_m, 1) = -10 and pg_temp.gain(v_m, 2) = 10,
                     'B1 vainqueur honnête resté seul : sa place annoncée (1er, +40)');
  -- B2. même scène, menteur vraiment 3e qui se dit 1er : 25/12, cru sur parole (+40) ; avant : la borne (3e, +20)
  v_m := pg_temp.lancer(array[174, 175, 176]);
  perform pg_temp.envoi(174, v_m, '{5,NULL,NULL,NULL,NULL,6,7,8}'); perform pg_temp.comme(pg_temp.u(174), 'select public.classe_quitter()');
  perform pg_temp.envoi(175, v_m, '{5,4,NULL,NULL,NULL,6,7,8}');    perform pg_temp.comme(pg_temp.u(175), 'select public.classe_quitter()');
  r := pg_temp.envoi(176, v_m, '{5,4,1,3,2,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 3) = 40, 'B2 CONSTAT : menteur resté seul (vraiment 3e, se dit 1er) : +40');
  -- B2 bis. il s'annonce 3e (sa vraie place) : son annonce, barème normal (inchangé le 25/12)
  v_m := pg_temp.lancer(array[177, 178, 179]);
  perform pg_temp.envoi(177, v_m, '{5,NULL,NULL,NULL,NULL,6,7,8}'); perform pg_temp.comme(pg_temp.u(177), 'select public.classe_quitter()');
  perform pg_temp.envoi(178, v_m, '{5,4,NULL,NULL,NULL,6,7,8}');    perform pg_temp.comme(pg_temp.u(178), 'select public.classe_quitter()');
  r := pg_temp.envoi(179, v_m, '{5,4,3,1,2,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 3) = 20 and (select rang_final from public.classe_match_joueur where match = v_m and place = 3) = 3,
                     'B2 bis resté seul, il s''annonce 3e : sa place annoncée (3e, +20)');
  -- B3. ex æquo : les deux témoins éliminés ensemble, 4es tous les deux ; vainqueur seul : 1er, +40 (avant : au pire 3e, +20) ; les ex æquo +10 chacun
  v_m := pg_temp.lancer(array[180, 181, 182]);
  perform pg_temp.envoi(180, v_m, '{4,4,NULL,NULL,NULL,6,7,8}'); perform pg_temp.comme(pg_temp.u(180), 'select public.classe_quitter()');
  perform pg_temp.envoi(181, v_m, '{4,4,NULL,NULL,NULL,6,7,8}'); perform pg_temp.comme(pg_temp.u(181), 'select public.classe_quitter()');
  r := pg_temp.envoi(182, v_m, '{4,4,1,2,3,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 3) = 40 and pg_temp.gain(v_m, 1) = 10 and pg_temp.gain(v_m, 2) = 10,
                     'B3 ex æquo : témoins 4es ensemble (+10 chacun), vainqueur seul 1er (+40)');
  -- B4. parti juste avant la fin : 183 éliminé 4e (rend, ferme) ; 184 part encore en jeu juste avant la fin ; 185 gagne.
  --     184 prend la dernière place libre à son départ (3e) ; 185, seul : sa 1re place annoncée, +40 (avant : au pire 2e, +30)
  v_m := pg_temp.lancer(array[183, 184, 185]);
  perform pg_temp.envoi(183, v_m, '{4,NULL,NULL,NULL,5,6,7,8}'); perform pg_temp.comme(pg_temp.u(183), 'select public.classe_quitter()');
  perform pg_temp.comme(pg_temp.u(184), 'select public.classe_quitter()');
  r := pg_temp.envoi(185, v_m, '{4,2,1,3,5,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and (select rang_final from public.classe_match_joueur where match = v_m and place = 2) = 3
                     and (select rang_final from public.classe_match_joueur where match = v_m and place = 1) = 4 and pg_temp.gain(v_m, 3) = 40,
                     'B4 parti juste avant la fin : 3e ; le vainqueur seul 1er (+40), l''éliminé garde sa 4e place');
  perform pg_temp.ok((select sum(points_solo) from public.classe_rang where joueur in (select pg_temp.u(x) from generate_series(101, 185) x)) = 0,
                     'S0 matchs à plusieurs vrais joueurs : rien dans le cumul solo');
  -- S1. seul contre 7 bots (parti après 60 s d'attente) : sa place annoncée s'applique, barème normal
  v_m := pg_temp.lancer(array[186]);
  perform pg_temp.ok((select humains from public.classe_match where id = v_m) = 1 and (select count(*) from public.classe_match_joueur where match = v_m and bot) = 7,
                     'S1 un seul vrai joueur : 7 bots ; trace « 1 vrai joueur au départ »');
  r := pg_temp.envoi(186, v_m, '{1,2,3,4,5,6,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 1) = 40 and (select compte from public.classe_match where id = v_m)
                     and (select duree_s from public.classe_match where id = v_m) >= 240, 'S1 solo 1er : +40, le match compte, durée gardée');
  -- S2. solo 8e (complète son envoi en regardant les bots)
  v_m := pg_temp.lancer(array[187]);
  perform pg_temp.envoi(187, v_m, '{8,NULL,NULL,NULL,NULL,NULL,NULL,NULL}');
  r := pg_temp.envoi(187, v_m, '{8,1,2,3,4,5,6,7}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 1) = -40, 'S2 solo 8e : −40');
  -- S3. solo qui part sans rendre : dernière place, −40, le match se clôt sans attendre 45 min
  v_m := pg_temp.lancer(array[188]);
  perform pg_temp.comme(pg_temp.u(188), 'select public.classe_quitter()');
  perform pg_temp.ok((select etat from public.classe_match where id = v_m) = 'annule' and pg_temp.gain(v_m, 1) = -40 and pg_temp.pg(188) = 0,
                     'S3 solo qui part : 8e, −40 (rang bloqué à 0), match clos tout de suite');
  -- S4. résultat solo arrivé trop vite (appel direct) : refusé ; à 50 s : accepté
  v_m := pg_temp.lancer(array[189]);
  update public.classe_match set depart_le = now() - interval '30 seconds' where id = v_m;
  r := pg_temp.comme(pg_temp.u(189), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{1,2,3,4,5,6,7,8}'));
  perform pg_temp.ok(r->>'erreur' = 'trop_tot', 'S4 résultat solo 30 s après le départ : refusé (trop tôt)');
  update public.classe_match set depart_le = now() - interval '50 seconds' where id = v_m;
  r := pg_temp.comme(pg_temp.u(189), format('select public.classe_rendre_resultat(%L, %L)', v_m, '{1,2,3,4,5,6,7,8}'));
  perform pg_temp.ok(r->>'etat' = 'attente', 'S4 bis à 50 s : accepté (décision à 3 min, comme les autres)');
  -- S5. cumul solo exact : 186 rejoue seul et finit 6e (−20) → 40 − 20 = 20 ; 187 : −40 ; 188 : −40
  v_m := pg_temp.lancer(array[186]);
  r := pg_temp.envoi(186, v_m, '{6,1,2,3,4,5,7,8}');
  perform pg_temp.ok(r->>'etat' = 'fini' and pg_temp.gain(v_m, 1) = -20, 'S5 solo 6e : −20');
  perform pg_temp.ok((select array_agg(points_solo order by joueur) from public.classe_rang where joueur in (pg_temp.u(186), pg_temp.u(187), pg_temp.u(188)))
                       = (select array_agg(x order by pg_temp.u(i)) from (values (186, 20), (187, -40), (188, -40)) v(i, x))
                     and pg_temp.pg(186) = 20, 'S5 cumul solo exact (+40 −20 = 20 ; −40 ; −40) ; rang de 186 : 20');
end $$;

do $$ begin raise notice 'HASARD ET MENTEURS : TOUS LES CONTRÔLES SONT PASSÉS'; end $$;

rollback;
