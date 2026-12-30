-- Toupie Cafard 2 : page Communauté (30/12/2026) : messages entre amis et chat général.
-- NON INSTALLÉ. À coller dans Supabase (SQL Editor → New query → Run) APRÈS schema.sql, recherche.sql et amis.sql, avec l'accord de
-- Louis. Rejouable. Retrait : communaute-retrait.sql. Contrôles : communaute-tests.sql (outils/communaute-pglite.mjs, en local).
-- TOUT RESTE FERMÉ après ce fichier : les seuils et la liste de mots sont dans un second fichier, hors du dépôt public
-- (toupie-royale-prive/communaute/reglages.sql). Un seul réglage absent = personne ne peut écrire.
-- Si amis.sql est rejoué un jour, rejouer ce fichier ensuite (il complète ami_nouvelles).
-- Données gardées : les messages (auteur, destinataire, texte, date, lu ou non), les signalements (qui, quoi, copie du texte) et
-- les joueurs privés de parole. Ni e-mail, ni adresse IP. Compte supprimé = tout effacé (on delete cascade).
-- Aucune table n'est lisible par le jeu (RLS sans règle, aucun droit) : tout passe par 5 fonctions réservées aux joueurs connectés,
-- qui ne rendent que des pseudos. Fonctions commu_admin_… : SQL Editor seulement.

-- ================================================================ 1. Tables
create table if not exists public.commu_reglage (cle text primary key, valeur bigint not null);
create table if not exists public.commu_mot (mot text primary key check (mot ~ '^[a-z]{2,40}$'), entier boolean not null default true); -- forme de commu_normal ; entier : mot entier seulement
create table if not exists public.commu_message ( -- chat général
  id bigint generated always as identity primary key,
  de uuid not null references auth.users (id) on delete cascade,
  texte text not null check (char_length(texte) between 1 and 500),
  cree_le timestamptz not null default now(),
  cache_le timestamptz,                    -- masqué (signalements) ou retiré (Louis)
  verifie boolean not null default false   -- remis par Louis : les signalements ne le masquent plus
);
create index if not exists commu_message_de on public.commu_message (de, cree_le);
create index if not exists commu_message_date on public.commu_message (cree_le);
create index if not exists commu_message_cache on public.commu_message (cache_le) where cache_le is not null;
create table if not exists public.commu_prive ( -- messages entre amis
  id bigint generated always as identity primary key,
  de uuid not null references auth.users (id) on delete cascade,
  vers uuid not null references auth.users (id) on delete cascade,
  texte text not null check (char_length(texte) between 1 and 500),
  lu boolean not null default false,
  cree_le timestamptz not null default now(),
  cache_le timestamptz,
  check (de <> vers)
);
create index if not exists commu_prive_paire on public.commu_prive (least(de, vers), greatest(de, vers), id);
create index if not exists commu_prive_de on public.commu_prive (de, cree_le);
create index if not exists commu_prive_nonlu on public.commu_prive (vers) where not lu;
create index if not exists commu_prive_date on public.commu_prive (cree_le);
create table if not exists public.commu_signalement (
  genre text not null check (genre in ('general', 'prive')),
  message bigint not null,
  par uuid not null references auth.users (id) on delete cascade,
  auteur uuid not null references auth.users (id) on delete cascade,
  texte text not null, -- copie : le message peut avoir été effacé avant d'être examiné
  motif text not null check (motif in ('insulte', 'harcelement', 'arnaque', 'autre')),
  traite boolean not null default false,
  cree_le timestamptz not null default now(),
  primary key (genre, message, par)
);
create index if not exists commu_signalement_par on public.commu_signalement (par, cree_le);
create index if not exists commu_signalement_auteur on public.commu_signalement (auteur);
create table if not exists public.commu_muet (
  joueur uuid primary key references auth.users (id) on delete cascade,
  fin timestamptz not null, motif text, cree_le timestamptz not null default now()
);
alter table public.commu_reglage enable row level security; -- aucune règle : personne ne lit ni n'écrit directement
alter table public.commu_mot enable row level security;
alter table public.commu_message enable row level security;
alter table public.commu_prive enable row level security;
alter table public.commu_signalement enable row level security;
alter table public.commu_muet enable row level security;
revoke all on public.commu_reglage, public.commu_mot, public.commu_message, public.commu_prive, public.commu_signalement, public.commu_muet from public, anon, authenticated;
revoke all on sequence public.commu_message_id_seq, public.commu_prive_id_seq from public, anon, authenticated;

-- ================================================================ 2. Outils internes
create or replace function public.commu_r(p_cle text) returns bigint language sql stable set search_path = '' as $$
  select valeur from public.commu_reglage where cle = p_cle $$;
-- Ouvert seulement si TOUS les réglages existent et si l'interrupteur demandé vaut 1 ('ouvert_general' ou 'ouvert_prive')
create or replace function public.commu_ouvert(p_quoi text) returns boolean language sql stable set search_path = '' as $$
  select coalesce(public.commu_r(p_quoi) = 1, false) and (select count(*) = 11 from public.commu_reglage where cle in
    ('longueur', 'ecart_s', 'par_minute', 'par_jour', 'age_compte_min', 'masque_apres', 'age_signaleur_min', 'signalements_jour',
     'garde_general_h', 'garde_prive_j', 'garde_signalement_j')) $$;
-- Texte brut sur une ligne : caractères de contrôle, invisibles et inversions de sens retirés, accents empilés retirés, espaces réunis.
-- Les chevrons et guillemets restent du texte : le jeu les échappe à l'affichage.
create or replace function public.commu_nettoyer(p_texte text) returns text language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(regexp_replace(regexp_replace(normalize(left(coalesce(p_texte, ''), 4000), NFKC),
    E'[\\u00AD\\u034F\\u061C\\u115F\\u1160\\u17B4\\u17B5\\u180E\\u200B-\\u200F\\u202A-\\u202E\\u2060-\\u206F\\u3164\\uFEFF\\uFFA0]', '', 'g'),
    E'[\\u0300-\\u036F\\u0483-\\u0489\\u1AB0-\\u1AFF\\u1DC0-\\u1DFF\\u20D0-\\u20DF]', '', 'g'),
    E'[\\x01-\\x20\\x7F-\\xA0\\u2028\\u2029]+', ' ', 'g')) $$;
-- Forme comparée à la liste de mots : sans accents, chiffres et signes « déguisés » remis en lettres, lettres répétées réunies,
-- lettres écrites une par une recollées. Reste : lettres a-z et espaces.
create or replace function public.commu_normal(p_texte text) returns text language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(regexp_replace(regexp_replace(
    translate(replace(replace(regexp_replace(normalize(lower(p_texte), NFKD), E'[\\u0300-\\u036F]', '', 'g'), 'œ', 'oe'), 'æ', 'ae'),
      '013457@$€|асеорхуікмнтв', 'oieastaseiaceopxyikmhtb'),
    '[^a-z]+', ' ', 'g'), '([a-z])\1+', '\1', 'g'), '(?<=(^| )[a-z]) (?=[a-z]( |$))', '', 'g')) $$;
create or replace function public.commu_mot_interdit(p_texte text) returns boolean language sql stable set search_path = '' as $$
  with n as (select public.commu_normal(p_texte) as t), m as (select string_to_array(t, ' ') as mots, replace(t, ' ', '') as colle from n)
  select exists (select 1 from public.commu_mot w, m where case when w.entier
    then w.mot = any (m.mots) or w.mot || 's' = any (m.mots) or w.mot || 'x' = any (m.mots) else position(w.mot in m.colle) > 0 end) $$;
create or replace function public.commu_lien(p_texte text) returns boolean language sql immutable set search_path = '' as $$
  select lower(p_texte) ~ ('://|(https?|ftp|mailto):|www[.]|[.][a-z]{2,}/|@[a-z0-9-]+[.]'
    || '|[a-z0-9_-] ?([.]|[(\[] ?(dot|point|[.]) ?[)\]]) ?(com|fr|gg)([^a-z0-9]|$)'
    || '|[a-z0-9_-]([.]|[(\[](dot|point|[.])[)\]])(net|org|io|tv|co|ru|xyz|info|biz|eu|uk|ch|ca|app|dev|ly|link|site|online|shop|club|top|live|be|me|to|cc|ws|pw|tk|cn|pl|br)([^a-z0-9]|$)') $$;
create or replace function public.commu_coordonnees(p_texte text) returns boolean language sql immutable set search_path = '' as $$
  select p_texte ~ '([0-9][ ._/-]{0,2}){9,}' $$; -- numéro de téléphone (l'e-mail est refusé comme un lien)
create or replace function public.commu_amis(p_a uuid, p_b uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.ami_lien where accepte and ((de = p_a and vers = p_b) or (de = p_b and vers = p_a))) $$;
create or replace function public.commu_muet_reste(p_moi uuid) returns integer language sql stable set search_path = '' as $$
  select coalesce((select ceil(extract(epoch from fin - now()))::integer from public.commu_muet where joueur = p_moi and fin > now()), 0) $$;
create or replace function public.commu_non_lus(p_moi uuid) returns bigint language sql stable set search_path = '' as $$ -- d'amis actuels seulement
  select case when public.commu_ouvert('ouvert_prive') then (select count(*) from public.commu_prive m where m.vers = p_moi and not m.lu and m.cache_le is null and public.commu_amis(p_moi, m.de)) else 0 end $$;
-- Purge : une fois par heure au plus, au premier appel de la Communauté (et par pg_cron, partie 5)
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
  delete from public.commu_signalement where cree_le < now() - make_interval(days => public.commu_r('garde_signalement_j')::integer);
  delete from public.commu_muet where fin < now() - interval '30 days';
end; $$;

-- ================================================================ 3. Fonctions du jeu (joueur connecté)
-- Écrire : dans le chat général (p_ami vide) ou à un ami accepté. Réponse { r, … } : 'ok' (id), 'ferme', 'muet' (reste, secondes),
-- 'vide', 'long', 'lien', 'coordonnees', 'mot', 'pseudo', 'vite', 'limite_jour', 'repete', 'compte_recent', 'pas_ami'.
create or replace function public.commu_ecrire(p_texte text, p_ami text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid; v_p public.profil; v_t text := public.commu_nettoyer(p_texte); v_general boolean := p_ami is null; v_id bigint; v_n1 integer; v_nj integer; v_dernier timestamptz;
begin
  if not public.commu_ouvert(case when v_general then 'ouvert_general' else 'ouvert_prive' end) then return jsonb_build_object('r', 'ferme'); end if;
  select * into v_p from public.profil where id = v_moi;
  if v_p.id is null then return jsonb_build_object('r', 'ferme'); end if;
  if public.commu_muet_reste(v_moi) > 0 then return jsonb_build_object('r', 'muet', 'reste', public.commu_muet_reste(v_moi)); end if;
  if not v_general then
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
     union all select cree_le from public.commu_prive where de = v_moi and cree_le > now() - interval '1 day') x;
  if v_nj >= public.commu_r('par_jour') then return jsonb_build_object('r', 'limite_jour'); end if;
  if v_n1 >= public.commu_r('par_minute') or v_dernier > now() - make_interval(secs => public.commu_r('ecart_s')) then return jsonb_build_object('r', 'vite'); end if;
  if v_general then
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

-- Chat général depuis le message n° p_depuis (0 : les 50 derniers). Message : i (n°), p (pseudo), t (texte), h (heure, secondes),
-- m (le mien), c (le mien, retiré : sans texte). n : mes messages d'amis non lus, muet : secondes restantes si privé de parole. caches : numéros retirés depuis 3 min. Sans les joueurs que j'ai bloqués, ni ce que j'ai signalé.
create or replace function public.commu_general(p_depuis bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_r jsonb;
begin
  if not public.commu_ouvert('ouvert_general') then return jsonb_build_object('ferme', true); end if;
  perform public.commu_purger();
  select jsonb_build_object('messages', coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('i', x.id, 'p', x.pseudo, 't', case when x.cache_le is null then x.texte end,
           'h', extract(epoch from x.cree_le)::bigint, 'm', case when x.de = v_moi then 1 end, 'c', case when x.cache_le is not null then 1 end)) order by x.id), '[]'::jsonb)) into v_r
    from (select g.*, p.pseudo from public.commu_message g join public.profil p on p.id = g.de
           where g.id > coalesce(p_depuis, 0) and g.cree_le > now() - make_interval(hours => public.commu_r('garde_general_h')::integer)
             and (g.cache_le is null or g.de = v_moi)
             and not exists (select 1 from public.ami_blocage b where b.joueur = v_moi and b.bloque = g.de)
             and not exists (select 1 from public.commu_signalement s where s.genre = 'general' and s.message = g.id and s.par = v_moi)
           order by g.id desc limit 50) x;
  v_r := v_r || jsonb_strip_nulls(jsonb_build_object('n', public.commu_non_lus(v_moi), 'muet', nullif(public.commu_muet_reste(v_moi), 0)));
  if coalesce(p_depuis, 0) > 0 then
    return v_r || coalesce((select jsonb_build_object('caches', jsonb_agg(id)) from public.commu_message where cache_le > now() - interval '3 minutes' having count(*) > 0), '{}'::jsonb);
  end if;
  return v_r || jsonb_build_object('max', public.commu_r('longueur'));
end; $$;

-- Mes amis, avec le dernier message échangé (t, h, m) et le nombre de non lus (n) ; les plus récents d'abord
create or replace function public.commu_conversations() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  if not public.commu_ouvert('ouvert_prive') then return jsonb_build_object('ferme', true); end if;
  return jsonb_build_object('amis', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('p', p.pseudo, 't', d.texte, 'h', extract(epoch from d.cree_le)::bigint,
           'm', case when d.de = v_moi then 1 end, 'n', nullif((select count(*) from public.commu_prive n where n.vers = v_moi and n.de = p.id and not n.lu and n.cache_le is null), 0)))
           order by d.id desc nulls last, lower(p.pseudo)), '[]'::jsonb)
    from public.ami_lien l join public.profil p on p.id = case when l.de = v_moi then l.vers else l.de end
    left join lateral (select m.* from public.commu_prive m where least(m.de, m.vers) = least(v_moi, p.id) and greatest(m.de, m.vers) = greatest(v_moi, p.id)
        and m.cache_le is null and m.cree_le > now() - make_interval(days => public.commu_r('garde_prive_j')::integer)
        and not exists (select 1 from public.commu_signalement s where s.genre = 'prive' and s.message = m.id and s.par = v_moi) order by m.id desc limit 1) d on true
    where l.accepte and (l.de = v_moi or l.vers = v_moi)));
end; $$;

-- Conversation avec un ami accepté, depuis le message n° p_depuis (0 : les 50 derniers) ; ses messages deviennent lus. { r: 'pas_ami' } sinon.
create or replace function public.commu_prives(p_ami text, p_depuis bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_lui uuid := public.ami_id(p_ami); v_r jsonb;
begin
  if not public.commu_ouvert('ouvert_prive') then return jsonb_build_object('ferme', true); end if;
  if v_lui is null or v_lui = v_moi or not public.commu_amis(v_moi, v_lui) then return jsonb_build_object('r', 'pas_ami'); end if;
  perform public.commu_purger();
  update public.commu_prive set lu = true where vers = v_moi and de = v_lui and not lu;
  select jsonb_build_object('messages', coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('i', x.id, 't', case when x.cache_le is null then x.texte end, 'h', extract(epoch from x.cree_le)::bigint,
           'm', case when x.de = v_moi then 1 end, 'c', case when x.cache_le is not null then 1 end)) order by x.id), '[]'::jsonb)) into v_r
    from (select m.* from public.commu_prive m where least(m.de, m.vers) = least(v_moi, v_lui) and greatest(m.de, m.vers) = greatest(v_moi, v_lui)
             and m.id > coalesce(p_depuis, 0) and m.cree_le > now() - make_interval(days => public.commu_r('garde_prive_j')::integer) and (m.cache_le is null or m.de = v_moi)
             and not exists (select 1 from public.commu_signalement s where s.genre = 'prive' and s.message = m.id and s.par = v_moi)
           order by m.id desc limit 50) x;
  v_r := v_r || jsonb_strip_nulls(jsonb_build_object('n', public.commu_non_lus(v_moi), 'muet', nullif(public.commu_muet_reste(v_moi), 0)));
  if coalesce(p_depuis, 0) > 0 then return v_r; end if;
  return v_r || jsonb_build_object('max', public.commu_r('longueur'));
end; $$;

-- Signaler un message reçu : 'ok', 'introuvable' (pas à moi de le voir, ou effacé), 'soi', 'limite_jour'. Le message disparaît chez moi ;
-- dans le chat général, il est masqué pour tous après assez de signalements de comptes assez anciens.
create or replace function public.commu_signaler(p_genre text, p_id bigint, p_motif text) returns text language plpgsql security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi(); v_de uuid; v_texte text;
begin
  if p_genre = 'general' then select de, texte into v_de, v_texte from public.commu_message where id = p_id and (cache_le is null or de = v_moi) for update;
  elsif p_genre = 'prive' then select de, texte into v_de, v_texte from public.commu_prive where id = p_id and (vers = v_moi or de = v_moi); end if;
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

-- L'accueil (appel qui existe déjà, toutes les 20 s au plus) : même réponse que dans amis.sql, plus « messages » (non lus d'amis).
-- Aucun appel de plus pour la pastille. Un ancien jeu ignore ce champ.
create or replace function public.ami_nouvelles() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_moi uuid := public.ami_moi();
begin
  return jsonb_build_object('demandes', (select count(*) from public.ami_lien where vers = v_moi and not accepte and not masque),
                            'invitations', public.ami_invitations_de(v_moi),
                            'messages', public.commu_non_lus(v_moi));
end; $$;

-- ================================================================ 4. Modération (SQL Editor seulement) : mode d'emploi dans toupie-royale-prive/communaute/
create or replace view public.commu_a_moderer as
  select s.genre, s.message, p.pseudo as auteur, max(s.texte) as texte, count(*) as signalements, string_agg(distinct s.motif, ', ') as motifs, min(s.cree_le) as premier,
         coalesce(bool_or(g.cache_le is not null), bool_or(v.cache_le is not null), true) as deja_masque
    from public.commu_signalement s join public.profil p on p.id = s.auteur
    left join public.commu_message g on s.genre = 'general' and g.id = s.message left join public.commu_prive v on s.genre = 'prive' and v.id = s.message
   where not s.traite group by s.genre, s.message, p.pseudo order by count(*) desc, min(s.cree_le);
revoke all on public.commu_a_moderer from public, anon, authenticated;
create or replace function public.commu_admin_retirer(p_genre text, p_id bigint) returns text language plpgsql set search_path = '' as $$
begin
  if p_genre = 'general' then update public.commu_message set cache_le = now(), verifie = false where id = p_id;
  else update public.commu_prive set cache_le = now() where id = p_id; end if;
  update public.commu_signalement set traite = true where genre = p_genre and message = p_id;
  return 'retiré';
end; $$;
create or replace function public.commu_admin_garder(p_genre text, p_id bigint) returns text language plpgsql set search_path = '' as $$
begin -- le message reste (ou revient), et les signalements ne le masqueront plus
  if p_genre = 'general' then update public.commu_message set cache_le = null, verifie = true where id = p_id;
  else update public.commu_prive set cache_le = null where id = p_id; end if;
  update public.commu_signalement set traite = true where genre = p_genre and message = p_id;
  return 'gardé';
end; $$;
create or replace function public.commu_admin_muet(p_pseudo text, p_heures integer, p_motif text default null, p_retirer boolean default false) returns text language plpgsql set search_path = '' as $$
declare v_id uuid := public.ami_id(p_pseudo);
begin
  if v_id is null then return 'pseudo inconnu'; end if;
  insert into public.commu_muet (joueur, fin, motif) values (v_id, now() + make_interval(hours => p_heures), p_motif)
    on conflict (joueur) do update set fin = excluded.fin, motif = excluded.motif, cree_le = now();
  if p_retirer then update public.commu_message set cache_le = now() where de = v_id and cache_le is null; end if;
  return 'muet';
end; $$;
create or replace function public.commu_admin_parole(p_pseudo text) returns text language sql set search_path = '' as $$
  delete from public.commu_muet where joueur = public.ami_id(p_pseudo); select 'parole rendue'::text $$;
create or replace function public.commu_admin_regler(p_cle text, p_valeur bigint) returns text language sql set search_path = '' as $$
  insert into public.commu_reglage (cle, valeur) values (p_cle, p_valeur) on conflict (cle) do update set valeur = excluded.valeur; select 'réglé'::text $$;
create or replace function public.commu_admin_mot(p_mot text, p_entier boolean default true) returns text language sql set search_path = '' as $$
  insert into public.commu_mot (mot, entier) values (replace(public.commu_normal(p_mot), ' ', ''), p_entier) on conflict (mot) do update set entier = excluded.entier; select 'ajouté'::text $$;

-- ================================================================ 5. Droits, purge programmée
do $$ declare f record; begin -- Supabase donne d'office l'exécution à anon et authenticated : tout retirer, puis donner les 5 fonctions du jeu
  for f in select p.oid::regprocedure as s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'commu\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
  end loop;
end $$;
revoke all on function public.ami_nouvelles() from public, anon, authenticated;
grant execute on function public.ami_nouvelles() to authenticated;
grant execute on function public.commu_ecrire(text, text) to authenticated;
grant execute on function public.commu_general(bigint) to authenticated;
grant execute on function public.commu_conversations() to authenticated;
grant execute on function public.commu_prives(text, bigint) to authenticated;
grant execute on function public.commu_signaler(text, bigint, text) to authenticated;
-- pg_cron sert déjà aux notifications et au concours. Une fois par jour, même si personne n'ouvre la Communauté ; sans pg_cron, rien.
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    execute $c$select cron.schedule('commu-purge', '17 3 * * *', 'select public.commu_purger(true)')$c$;
  end if;
end $$;
