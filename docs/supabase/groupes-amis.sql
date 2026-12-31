-- Groupes entre amis (31/12/2026, Louis : « faire des groupes, ajouter plusieurs personnes dans la même conversation »). Rejouable sans rien perdre.
-- NON INSTALLÉ : demande l'accord de Louis. APRÈS amis.sql, communaute.sql et amis-presence.sql. Si communaute.sql est rejoué plus tard,
-- rejouer ce fichier ensuite (il complète 5 de ses fonctions et sa liste de modération). Retrait : groupes-amis-retrait.sql, AVANT communaute-retrait.sql.
-- Contrôles : groupes-amis-tests.sql (outils/groupes-amis-pglite.mjs, en local).
-- TOUT RESTE FERMÉ après ce fichier : il manque deux réglages, hors du dépôt public, à passer par commu_admin_regler :
--   'groupes_max' (groupes par joueur), puis 'ouvert_groupes' = 1. Refermer : 'ouvert_groupes' = 0. Fermer les messages entre amis ferme aussi les groupes.
-- Règles :
--   * 8 personnes au plus. Tout membre peut ajouter un de SES amis et quitter. Seul le plus ancien membre (le créateur, tant qu'il est là) renomme et retire.
--   * Un nouveau venu ne lit pas ce qui s'est dit avant. Parti ou retiré : plus rien à lire ; revenu : seulement la suite.
--   * Un joueur que j'ai bloqué et qui est dans le même groupe : je ne vois plus aucun de ses messages, ni dans les non lus ; il ne peut pas m'ajouter.
--     Il reste dans le groupe pour les autres, voit les miens (comme dans le chat général) et n'est pas prévenu.
--   * Membres du groupe qui ne sont pas amis : ils ne se voient QUE là (aucun statut en ligne, aucun message privé).
--   * Cadence, longueur, mots, liens, téléphone, privation de parole, durée de garde : ceux des messages entre amis, comptés ENSEMBLE.
-- Gardé : le groupe (nom, date), ses membres (date d'arrivée, dernier message lu, son coupé ou non), ses messages (auteur, texte, date). Compte supprimé = effacé.
-- Un message n'arrive dans la liste de modération que s'il est signalé, comme un message entre amis.
begin;
do $$ begin
  if to_regprocedure('public.commu_non_lus(uuid)') is null or to_regprocedure('public.ami_presence(uuid)') is null then raise exception 'Installer amis.sql, communaute.sql et amis-presence.sql d''abord'; end if;
end $$;

-- ================================================================ 1. Tables
create table if not exists public.commu_groupe (
  id bigint generated always as identity primary key,
  nom text check (char_length(nom) between 1 and 24), -- vide : le jeu montre les pseudos
  cree_le timestamptz not null default now()
);
create table if not exists public.commu_groupe_membre (
  rang bigint generated always as identity primary key, -- ordre d'arrivée : le plus petit du groupe en est le responsable
  groupe bigint not null references public.commu_groupe (id) on delete cascade,
  joueur uuid not null references auth.users (id) on delete cascade,
  arrive bigint not null default 0,  -- dernier message avant son arrivée : il ne voit que la suite
  lu bigint not null default 0,      -- dernier message lu
  sourdine boolean not null default false,
  cree_le timestamptz not null default now(),
  unique (groupe, joueur)
);
create index if not exists commu_groupe_membre_joueur on public.commu_groupe_membre (joueur);
create table if not exists public.commu_groupe_message (
  id bigint generated always as identity primary key,
  groupe bigint not null references public.commu_groupe (id) on delete cascade,
  de uuid not null references auth.users (id) on delete cascade,
  texte text not null check (char_length(texte) between 1 and 500),
  cree_le timestamptz not null default now(),
  cache_le timestamptz
);
create index if not exists commu_groupe_message_fil on public.commu_groupe_message (groupe, id);
create index if not exists commu_groupe_message_de on public.commu_groupe_message (de, cree_le);
create index if not exists commu_groupe_message_date on public.commu_groupe_message (cree_le);
alter table public.commu_groupe enable row level security; -- aucune règle : personne ne lit ni n'écrit directement
alter table public.commu_groupe_membre enable row level security;
alter table public.commu_groupe_message enable row level security;
revoke all on public.commu_groupe, public.commu_groupe_membre, public.commu_groupe_message from public, anon, authenticated;
revoke all on sequence public.commu_groupe_id_seq, public.commu_groupe_membre_rang_seq, public.commu_groupe_message_id_seq from public, anon, authenticated;
alter table public.commu_signalement drop constraint if exists commu_signalement_genre_check;
alter table public.commu_signalement add constraint commu_signalement_genre_check check (genre in ('general', 'prive', 'groupe'));

-- ================================================================ 2. Outils internes
create or replace function public.groupe_ouvert() returns boolean language sql stable set search_path = '' as $$
  select public.commu_ouvert('ouvert_prive') and coalesce(public.commu_r('ouvert_groupes') = 1, false) and public.commu_r('groupes_max') is not null $$;
create or replace function public.groupe_no(p_ami text) returns bigint language sql immutable set search_path = '' as $$ -- « #12 » (aucun pseudo ne contient #)
  select case when p_ami ~ '^#[0-9]{1,15}$' then substr(p_ami, 2)::bigint end $$;
create or replace function public.groupe_dedans(p_g bigint, p_qui uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.commu_groupe_membre where groupe = p_g and joueur = p_qui) $$;
create or replace function public.groupe_chef(p_g bigint) returns uuid language sql stable set search_path = '' as $$
  select joueur from public.commu_groupe_membre where groupe = p_g order by rang limit 1 $$;
create or replace function public.groupe_verrou(p_g bigint) returns void language sql set search_path = '' as $$ -- écrire, ajouter, partir : l'un après l'autre (8 au plus, numéros de messages dans l'ordre)
  select pg_advisory_xact_lock(hashtext('commu_groupe'), hashtext(p_g::text)) $$;
create or replace function public.groupe_nombre(p_qui uuid) returns integer language sql stable set search_path = '' as $$
  select count(*)::integer from public.commu_groupe_membre where joueur = p_qui $$;
-- Les p_max derniers messages d'un groupe que ce joueur peut voir : depuis son arrivée, sans les joueurs qu'il a bloqués, ni ce qu'il a signalé, ni ce qui a été retiré (sauf le sien)
create or replace function public.groupe_vus(p_g bigint, p_moi uuid, p_depuis bigint, p_max integer) returns setof public.commu_groupe_message language sql stable set search_path = '' as $$
  select m.* from public.commu_groupe_membre x join public.commu_groupe_message m on m.groupe = x.groupe and m.id > greatest(x.arrive, p_depuis)
   where x.groupe = p_g and x.joueur = p_moi and m.cree_le > (select now() - make_interval(days => public.commu_r('garde_prive_j')::integer)) and (m.cache_le is null or m.de = p_moi)
     and not exists (select 1 from public.ami_blocage b where b.joueur = p_moi and b.bloque = m.de)
     and not exists (select 1 from public.commu_signalement s where s.genre = 'groupe' and s.message = m.id and s.par = p_moi)
   order by m.id desc limit p_max $$;
-- 100 messages comptés au plus par groupe : un groupe laissé de côté ne ralentit rien
create or replace function public.groupe_non_lus(p_g bigint, p_moi uuid) returns bigint language sql stable set search_path = '' as $$
  select count(*) from public.commu_groupe_membre x cross join lateral public.groupe_vus(p_g, p_moi, x.lu, 100) m where x.groupe = p_g and x.joueur = p_moi and m.de <> p_moi $$;
-- null si le nom convient, sinon la raison du refus
create or replace function public.groupe_nom_refus(p_nom text) returns text language sql stable set search_path = '' as $$
  select case when char_length(p_nom) > 24 then 'nom_long' when public.commu_lien(p_nom) then 'lien' when public.commu_coordonnees(p_nom) then 'coordonnees' when public.commu_mot_interdit(p_nom) then 'mot' end $$;
-- Puis-je ajouter ce joueur ? null si oui. Un blocage, dans un sens ou dans l'autre, se lit comme « pas ami » : rien n'est révélé.
create or replace function public.groupe_ajout_refus(p_moi uuid, p_lui uuid) returns text language sql stable set search_path = '' as $$
  select case when p_lui is null or p_lui = p_moi or not public.commu_amis(p_moi, p_lui)
                or exists (select 1 from public.ami_blocage where (joueur = p_moi and bloque = p_lui) or (joueur = p_lui and bloque = p_moi)) then 'pas_ami'
              when public.groupe_nombre(p_lui) >= public.commu_r('groupes_max') then 'complet_lui' end $$;

-- ================================================================ 3. Fonctions du jeu (joueur connecté)
-- LECTURE : la réponse de l'appel qui existe déjà (p_quoi : nouvelles, conversations, general, prives), plus les groupes, donc aucun appel en plus.
--   ng : messages de groupe non lus ; ns : dont ceux des groupes au son coupé ; conversations : groupes = { g, nom, p (pseudos, le responsable d'abord),
--   k (c'est moi le responsable), s (son coupé), d (auteur du dernier message), t, h, m, n }. Groupes fermés : la réponse d'avant, sans rien de plus.
-- p_quoi = 'groupe', p_ami = '#12' : ses messages depuis le n° p_depuis, qui deviennent lus. { r: 'pas_membre' } sinon.
create or replace function public.groupe_lecture(p_quoi text, p_ami text default null, p_depuis bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_g bigint := public.groupe_no(p_ami); v_max bigint; v_r jsonb;
begin
  if p_quoi = 'groupe' then
    if not public.groupe_ouvert() then return jsonb_build_object('ferme', true); end if;
    if v_g is null or not public.groupe_dedans(v_g, v_moi) then return jsonb_build_object('r', 'pas_membre'); end if;
    perform public.commu_purger();
    select jsonb_build_object('messages', coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('i', x.id, 'p', p.pseudo, 't', case when x.cache_le is null then x.texte end, 'h', extract(epoch from x.cree_le)::bigint,
             'm', case when x.de = v_moi then 1 end, 'c', case when x.cache_le is not null then 1 end)) order by x.id), '[]'::jsonb)), max(x.id) into v_r, v_max
      from public.groupe_vus(v_g, v_moi, coalesce(p_depuis, 0), 50) x join public.profil p on p.id = x.de;
    if v_max is null then select max(id) into v_max from public.groupe_vus(v_g, v_moi, 0, 1); end if; -- (onglet fermé sans l'ouvrir : tout est lu)
    update public.commu_groupe_membre set lu = v_max where groupe = v_g and joueur = v_moi and lu < v_max;
    v_r := v_r || public.ami_presence(v_moi) || jsonb_strip_nulls(jsonb_build_object('n', public.commu_non_lus(v_moi), 'muet', nullif(public.commu_muet_reste(v_moi), 0), 'max', case when coalesce(p_depuis, 0) = 0 then public.commu_r('longueur') end));
  else
    v_r := case p_quoi when 'nouvelles' then public.ami_nouvelles() when 'conversations' then public.commu_conversations()
                       when 'general' then public.commu_general(p_depuis) when 'prives' then public.commu_prives(p_ami, p_depuis) end;
    if v_r is null then raise exception 'lecture_inconnue'; end if;
    if not public.groupe_ouvert() then return v_r; end if;
  end if;
  if p_quoi = 'conversations' then
    v_r := v_r || jsonb_build_object('groupes', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('g', g.id, 'nom', g.nom,
             'p', (select jsonb_agg(p.pseudo order by y.rang) from public.commu_groupe_membre y join public.profil p on p.id = y.joueur where y.groupe = g.id),
             'k', case when public.groupe_chef(g.id) = v_moi then 1 end, 's', case when x.sourdine then 1 end, 'd', d.pseudo, 't', d.texte, 'h', extract(epoch from coalesce(d.cree_le, x.cree_le))::bigint,
             'm', case when d.de = v_moi then 1 end, 'n', nullif(public.groupe_non_lus(g.id, v_moi), 0))) order by coalesce(d.cree_le, x.cree_le) desc, g.id), '[]'::jsonb)
      from public.commu_groupe_membre x join public.commu_groupe g on g.id = x.groupe
      left join lateral (select m.cree_le, case when m.cache_le is null then m.de end as de, case when m.cache_le is null then m.texte end as texte, case when m.cache_le is null then p.pseudo end as pseudo
                           from public.groupe_vus(g.id, v_moi, 0, 1) m join public.profil p on p.id = m.de) d on true
     where x.joueur = v_moi));
  end if;
  return v_r || (select jsonb_build_object('ng', coalesce(sum(n), 0), 'ns', coalesce(sum(n) filter (where sourdine), 0))
                   from (select x.sourdine, public.groupe_non_lus(x.groupe, v_moi) as n from public.commu_groupe_membre x where x.joueur = v_moi) q);
end; $$;

-- Créer : { r: 'ok', g } ; refus : ferme, muet (reste), personne, plein, pas_ami (p), complet_lui (p), trop_groupes, limite_jour, nom_long, lien, coordonnees, mot
create or replace function public.groupe_creer(p_nom text, p_amis text[]) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_nom text := public.commu_nettoyer(p_nom); v_ids uuid[]; v_a text; v_lui uuid; v_x text; v_g bigint;
begin
  if not public.groupe_ouvert() then return jsonb_build_object('r', 'ferme'); end if;
  if public.commu_muet_reste(v_moi) > 0 then return jsonb_build_object('r', 'muet', 'reste', public.commu_muet_reste(v_moi)); end if;
  if coalesce(cardinality(p_amis), 0) = 0 then return jsonb_build_object('r', 'personne'); end if;
  if cardinality(p_amis) > 7 then return jsonb_build_object('r', 'plein'); end if;
  v_x := public.groupe_nom_refus(v_nom); if v_x is not null then return jsonb_build_object('r', v_x); end if;
  perform pg_advisory_xact_lock(hashtext('commu'), hashtext(v_moi::text)); -- deux créations au même instant : l'une après l'autre
  if public.groupe_nombre(v_moi) >= public.commu_r('groupes_max') then return jsonb_build_object('r', 'trop_groupes'); end if;
  foreach v_a in array p_amis loop
    v_lui := public.ami_id(v_a); v_x := public.groupe_ajout_refus(v_moi, v_lui);
    if v_x is not null then return jsonb_build_object('r', v_x, 'p', left(v_a, 20)); end if;
    if not v_lui = any (coalesce(v_ids, '{}')) then v_ids := array_append(v_ids, v_lui); end if;
  end loop;
  if not public.ami_compter(v_moi, 'invitations') then return jsonb_build_object('r', 'limite_jour'); end if;
  insert into public.commu_groupe (nom) values (nullif(v_nom, '')) returning id into v_g;
  insert into public.commu_groupe_membre (groupe, joueur) values (v_g, v_moi);
  foreach v_lui in array v_ids loop insert into public.commu_groupe_membre (groupe, joueur) values (v_g, v_lui); end loop;
  return jsonb_build_object('r', 'ok', 'g', v_g);
end; $$;
-- Ajouter un de mes amis : ok, ferme, pas_membre, pas_ami, complet_lui, plein, limite_jour (déjà dedans : ok)
create or replace function public.groupe_ajouter(p_g bigint, p_ami text) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := public.ami_id(p_ami); v_x text; v_n bigint;
begin
  if not public.groupe_ouvert() then return 'ferme'; end if;
  perform public.groupe_verrou(p_g);
  if not public.groupe_dedans(p_g, v_moi) then return 'pas_membre'; end if;
  if public.groupe_dedans(p_g, v_lui) then return 'ok'; end if;
  v_x := public.groupe_ajout_refus(v_moi, v_lui); if v_x is not null then return v_x; end if;
  if (select count(*) from public.commu_groupe_membre where groupe = p_g) >= 8 then return 'plein'; end if;
  if not public.ami_compter(v_moi, 'invitations') then return 'limite_jour'; end if;
  select coalesce(max(id), 0) into v_n from public.commu_groupe_message where groupe = p_g;
  insert into public.commu_groupe_membre (groupe, joueur, arrive, lu) values (p_g, v_lui, v_n, v_n);
  return 'ok';
end; $$;
-- Partir (p_pseudo vide), ou retirer quelqu'un (le responsable seulement) : ok, pas_membre, pas_chef. Marche même groupes fermés : on peut toujours partir. Le dernier parti efface le groupe.
create or replace function public.groupe_retirer(p_g bigint, p_pseudo text default null) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := case when p_pseudo is null then v_moi else public.ami_id(p_pseudo) end;
begin
  perform public.groupe_verrou(p_g);
  if not public.groupe_dedans(p_g, v_moi) then return 'pas_membre'; end if;
  if v_lui is distinct from v_moi and public.groupe_chef(p_g) <> v_moi then return 'pas_chef'; end if;
  delete from public.commu_groupe_membre where groupe = p_g and joueur = v_lui;
  delete from public.commu_groupe g where g.id = p_g and not exists (select 1 from public.commu_groupe_membre x where x.groupe = g.id);
  return 'ok';
end; $$;
-- Renommer (le responsable seulement ; vide : les pseudos) : ok, ferme, muet, pas_membre, pas_chef, nom_long, lien, coordonnees, mot
create or replace function public.groupe_nommer(p_g bigint, p_nom text) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_nom text := public.commu_nettoyer(p_nom); v_x text := public.groupe_nom_refus(v_nom);
begin
  if not public.groupe_ouvert() then return 'ferme'; end if;
  if not public.groupe_dedans(p_g, v_moi) then return 'pas_membre'; end if;
  if public.groupe_chef(p_g) <> v_moi then return 'pas_chef'; end if;
  if public.commu_muet_reste(v_moi) > 0 then return 'muet'; end if;
  if v_x is not null then return v_x; end if;
  update public.commu_groupe set nom = nullif(v_nom, '') where id = p_g;
  return 'ok';
end; $$;
-- Couper ou remettre le son de ce groupe, pour moi seulement
create or replace function public.groupe_sourdine(p_g bigint, p_oui boolean) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  update public.commu_groupe_membre set sourdine = p_oui is true where groupe = p_g and joueur = v_moi;
  return case when found then 'ok' else 'pas_membre' end;
end; $$;

-- ================================================================ 4. communaute.sql complété : son texte, plus les lignes des groupes
-- Écrire : p_ami = '#12' pour un groupe. Une réponse de plus : 'pas_membre'.
create or replace function public.commu_ecrire(p_texte text, p_ami text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid; v_p public.profil; v_t text := public.commu_nettoyer(p_texte); v_general boolean := p_ami is null; v_id bigint; v_n1 integer; v_nj integer; v_dernier timestamptz; v_g bigint := public.groupe_no(p_ami);
begin
  if not public.commu_ouvert(case when v_general then 'ouvert_general' else 'ouvert_prive' end) then return jsonb_build_object('r', 'ferme'); end if;
  if v_g is not null and not public.groupe_ouvert() then return jsonb_build_object('r', 'ferme'); end if;
  select * into v_p from public.profil where id = v_moi;
  if v_p.id is null then return jsonb_build_object('r', 'ferme'); end if;
  if public.commu_muet_reste(v_moi) > 0 then return jsonb_build_object('r', 'muet', 'reste', public.commu_muet_reste(v_moi)); end if;
  if v_g is not null then
    if not public.groupe_dedans(v_g, v_moi) then return jsonb_build_object('r', 'pas_membre'); end if;
  elsif not v_general then
    v_lui := public.ami_id(p_ami);
    if v_lui is null or v_lui = v_moi or not public.commu_amis(v_moi, v_lui) then return jsonb_build_object('r', 'pas_ami'); end if;
  end if;
  if v_t = '' then return jsonb_build_object('r', 'vide'); end if;
  if char_length(v_t) > least(500, public.commu_r('longueur')) then return jsonb_build_object('r', 'long'); end if;
  if v_general and v_p.cree_le > now() - make_interval(mins => public.commu_r('age_compte_min')::integer) then return jsonb_build_object('r', 'compte_recent'); end if;
  if public.commu_lien(v_t) then return jsonb_build_object('r', 'lien'); end if;
  if public.commu_coordonnees(v_t) then return jsonb_build_object('r', 'coordonnees'); end if;
  if public.commu_mot_interdit(v_t) then return jsonb_build_object('r', 'mot'); end if;
  if v_general and public.commu_mot_interdit(v_p.pseudo) then return jsonb_build_object('r', 'pseudo'); end if;
  perform pg_advisory_xact_lock(hashtext('commu'), hashtext(v_moi::text)); -- deux envois au même instant : l'un après l'autre
  select count(*) filter (where cree_le > now() - interval '1 minute'), count(*), max(cree_le) into v_n1, v_nj, v_dernier from
    (select cree_le from public.commu_message where de = v_moi and cree_le > now() - interval '1 day'
     union all select cree_le from public.commu_prive where de = v_moi and cree_le > now() - interval '1 day'
     union all select cree_le from public.commu_groupe_message where de = v_moi and cree_le > now() - interval '1 day') x;
  if v_nj >= public.commu_r('par_jour') then return jsonb_build_object('r', 'limite_jour'); end if;
  if v_n1 >= public.commu_r('par_minute') or v_dernier > now() - make_interval(secs => public.commu_r('ecart_s')) then return jsonb_build_object('r', 'vite'); end if;
  if v_g is not null then
    perform public.groupe_verrou(v_g); -- retiré du groupe au même instant : relu après le verrou
    if not public.groupe_dedans(v_g, v_moi) then return jsonb_build_object('r', 'pas_membre'); end if;
    insert into public.commu_groupe_message (groupe, de, texte) values (v_g, v_moi, v_t) returning id into v_id;
  elsif v_general then
    if exists (select 1 from public.commu_message where de = v_moi and cree_le > now() - interval '10 minutes' and public.commu_normal(texte) = public.commu_normal(v_t) and lower(texte) = lower(v_t)) then
      return jsonb_build_object('r', 'repete');
    end if;
    perform pg_advisory_xact_lock(hashtext('commu_general')); -- numéros dans l'ordre d'arrivée : « depuis le n° X » ne saute aucun message
    insert into public.commu_message (de, texte) values (v_moi, v_t) returning id into v_id;
  else
    perform pg_advisory_xact_lock(hashtext('commu_prive'), hashtext(least(v_moi, v_lui)::text || greatest(v_moi, v_lui)::text));
    insert into public.commu_prive (de, vers, texte) values (v_moi, v_lui, v_t) returning id into v_id;
  end if;
  return jsonb_build_object('r', 'ok', 'id', v_id);
end; $$;
create or replace function public.commu_signaler(p_genre text, p_id bigint, p_motif text) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_de uuid; v_texte text;
begin
  if p_genre = 'general' then select de, texte into v_de, v_texte from public.commu_message where id = p_id and (cache_le is null or de = v_moi) for update;
  elsif p_genre = 'prive' then select de, texte into v_de, v_texte from public.commu_prive where id = p_id and (vers = v_moi or de = v_moi);
  elsif p_genre = 'groupe' and public.groupe_ouvert() then select m.de, m.texte into v_de, v_texte from public.commu_groupe_message m join public.commu_groupe_membre x on x.groupe = m.groupe and x.joueur = v_moi and m.id > x.arrive where m.id = p_id and (m.cache_le is null or m.de = v_moi); end if;
  if v_de is null then return 'introuvable'; end if;
  if v_de = v_moi then return 'soi'; end if;
  perform pg_advisory_xact_lock(hashtext('commu_signaler'), hashtext(v_moi::text));
  if exists (select 1 from public.commu_signalement where genre = p_genre and message = p_id and par = v_moi) then return 'ok'; end if;
  if (select count(*) from public.commu_signalement where par = v_moi and cree_le > now() - interval '1 day') >= coalesce(public.commu_r('signalements_jour'), 0) then return 'limite_jour'; end if;
  insert into public.commu_signalement (genre, message, par, auteur, texte, motif)
    values (p_genre, p_id, v_moi, v_de, v_texte, case when p_motif in ('insulte', 'harcelement', 'arnaque') then p_motif else 'autre' end);
  if p_genre = 'general' then
    update public.commu_message set cache_le = now() where id = p_id and cache_le is null and not verifie
      and (select count(*) from public.commu_signalement s join public.profil p on p.id = s.par where s.genre = 'general' and s.message = p_id
             and p.cree_le < now() - make_interval(mins => public.commu_r('age_signaleur_min')::integer)) >= public.commu_r('masque_apres');
  end if;
  return 'ok';
end; $$;
create or replace function public.commu_purger(p_force boolean default false) returns void language plpgsql set search_path = '' as $$
declare v_t bigint := extract(epoch from now())::bigint; v_n integer;
begin
  insert into public.commu_reglage (cle, valeur) values ('purge_le', 0) on conflict do nothing;
  if not p_force and v_t - public.commu_r('purge_le') < 3600 then return; end if;
  update public.commu_reglage set valeur = v_t where cle = 'purge_le' and (p_force or valeur <= v_t - 3600);
  get diagnostics v_n = row_count;
  if v_n = 0 then return; end if; -- un autre appel vient de la faire
  delete from public.commu_message where cree_le < now() - make_interval(hours => public.commu_r('garde_general_h')::integer);
  delete from public.commu_prive where cree_le < now() - make_interval(days => public.commu_r('garde_prive_j')::integer);
  delete from public.commu_groupe_message where cree_le < now() - make_interval(days => public.commu_r('garde_prive_j')::integer);
  delete from public.commu_groupe g where g.cree_le < now() - interval '1 hour' and not exists (select 1 from public.commu_groupe_membre x where x.groupe = g.id); -- plus personne (comptes supprimés)
  delete from public.commu_signalement where cree_le < now() - make_interval(days => public.commu_r('garde_signalement_j')::integer);
  delete from public.commu_muet where fin < now() - interval '30 days';
end; $$;
create or replace view public.commu_a_moderer as
  select s.genre, s.message, p.pseudo as auteur, max(s.texte) as texte, count(*) as signalements, string_agg(distinct s.motif, ', ') as motifs, min(s.cree_le) as premier,
         coalesce(bool_or(g.cache_le is not null), bool_or(v.cache_le is not null), bool_or(r.cache_le is not null), true) as deja_masque
    from public.commu_signalement s join public.profil p on p.id = s.auteur
    left join public.commu_message g on s.genre = 'general' and g.id = s.message left join public.commu_prive v on s.genre = 'prive' and v.id = s.message
    left join public.commu_groupe_message r on s.genre = 'groupe' and r.id = s.message
   where not s.traite group by s.genre, s.message, p.pseudo order by count(*) desc, min(s.cree_le);
create or replace function public.commu_admin_retirer(p_genre text, p_id bigint) returns text language plpgsql set search_path = '' as $$
begin
  if p_genre = 'general' then update public.commu_message set cache_le = now(), verifie = false where id = p_id;
  elsif p_genre = 'groupe' then update public.commu_groupe_message set cache_le = now() where id = p_id;
  else update public.commu_prive set cache_le = now() where id = p_id; end if;
  update public.commu_signalement set traite = true where genre = p_genre and message = p_id;
  return 'retiré';
end; $$;
create or replace function public.commu_admin_garder(p_genre text, p_id bigint) returns text language plpgsql set search_path = '' as $$
begin -- le message reste (ou revient), et les signalements ne le masqueront plus
  if p_genre = 'general' then update public.commu_message set cache_le = null, verifie = true where id = p_id;
  elsif p_genre = 'groupe' then update public.commu_groupe_message set cache_le = null where id = p_id;
  else update public.commu_prive set cache_le = null where id = p_id; end if;
  update public.commu_signalement set traite = true where genre = p_genre and message = p_id;
  return 'gardé';
end; $$;

-- ================================================================ 5. Droits
do $$ declare f record; begin -- tout retirer (Supabase donne d'office l'exécution), puis donner les seules fonctions du jeu
  for f in select p.oid::regprocedure as s from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'groupe\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
  end loop;
end $$;
grant execute on function public.groupe_lecture(text, text, bigint) to authenticated;
grant execute on function public.groupe_creer(text, text[]) to authenticated;
grant execute on function public.groupe_ajouter(bigint, text) to authenticated;
grant execute on function public.groupe_retirer(bigint, text) to authenticated;
grant execute on function public.groupe_nommer(bigint, text) to authenticated;
grant execute on function public.groupe_sourdine(bigint, boolean) to authenticated;
revoke all on public.commu_a_moderer from public, anon, authenticated;
revoke all on function public.commu_purger(boolean) from public, anon, authenticated;
revoke all on function public.commu_admin_retirer(text, bigint) from public, anon, authenticated;
revoke all on function public.commu_admin_garder(text, bigint) from public, anon, authenticated;
revoke all on function public.commu_ecrire(text, text) from public, anon, authenticated; grant execute on function public.commu_ecrire(text, text) to authenticated;
revoke all on function public.commu_signaler(text, bigint, text) from public, anon, authenticated; grant execute on function public.commu_signaler(text, bigint, text) to authenticated;
commit;
notify pgrst, 'reload schema'; -- l'API relit les fonctions tout de suite
