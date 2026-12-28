-- Marché noir (27/12/2026, Louis) : chaque jour, 4 pièces précises vendues en euros, les mêmes pour tous les joueurs.
-- À installer APRÈS schema.sql, achats.sql et achats-accord.sql. Rejouable (on peut le relancer sans rien casser).
-- Retour en arrière sans perdre un achat : marche-noir-retrait.sql.
--
-- Qui décide quoi :
-- - L'étal du jour est tiré par le SERVEUR, d'après son heure (minuit heure de Paris, changements d'heure compris) et sa
--   liste de pièces (table marche_pieces ci-dessous). Il est gardé dans marche_etal au premier appel du jour : tout le
--   monde voit le même, et une mise à jour du jeu (ou de ce fichier) en pleine journée ne change pas l'étal du jour.
-- - Le prix vient de la rareté, ici (marche_prix), et il est gardé dans l'étal : le jeu ne l'envoie jamais.
-- - Un achat = une ligne de public.paiements (produit 'marche', piece, marche_jour), livrée par achat_livrer comme les
--   boîtes : une seule fois, au prix noté. Le jeu lit le total des pièces livrées dans mes_achats() (clé 'marche').
-- Tirage : pour chacune des 4 places, une rareté à chances égales (commune, rare, épique, légendaire), puis une pièce au
-- hasard dans cette rareté. Jamais de mythique, de pièce de départ, de doublon dans l'étal ni de pièce de l'étal de la veille.

-- ---------------------------------------------------------------- Liste des pièces vendables
-- Générée depuis src/data/pieces.js par « node outils/marche-noir-pieces.mjs --ecrire » ;
-- « node outils/marche-noir-pieces.mjs » échoue si cette liste et le jeu diffèrent (à lancer avant chaque installation).
-- Une pièce qui disparaît du jeu n'est pas effacée (les anciens achats la citent) : elle passe « actif = false ».
create table if not exists public.marche_pieces (
  id text primary key,
  rarete text not null check (rarete in ('commune', 'rare', 'epique', 'legendaire')),
  niveau_max integer not null default 5 check (niveau_max between 1 and 5),
  actif boolean not null default true
);
drop table if exists pg_temp.marche_liste;
create temporary table marche_liste (id text primary key, nom text not null, nom_en text not null, rarete text not null, niveau_max integer not null);
-- PIECES DEBUT (ne pas modifier à la main)
insert into marche_liste (id, nom, nom_en, rarete, niveau_max) values
  ('ame-aimant', 'Âme aimant', 'Magnet soul', 'rare', 5),
  ('ame-araignee', 'Âme araignée', 'Spider soul', 'epique', 5),
  ('ame-avare', 'Âme avare', 'Miser soul', 'rare', 5),
  ('ame-barillet', 'Âme barillet', 'Mainspring soul', 'epique', 5),
  ('ame-boussole', 'Âme boussole', 'Compass soul', 'rare', 5),
  ('ame-carapace', 'Âme carapace', 'Shell soul', 'legendaire', 5),
  ('ame-coeur', 'Âme cœur', 'Heart soul', 'rare', 5),
  ('ame-cyclone', 'Âme cyclone', 'Cyclone soul', 'epique', 5),
  ('ame-de', 'Dé à coudre', 'Thimble', 'rare', 5),
  ('ame-diapason', 'Âme diapason', 'Tuning fork soul', 'epique', 5),
  ('ame-dragon', 'Âme dragon', 'Dragon soul', 'epique', 5),
  ('ame-echappement', 'Âme à échappement', 'Escapement soul', 'legendaire', 5),
  ('ame-ecureuil', 'Âme écureuil', 'Squirrel soul', 'rare', 5),
  ('ame-enclume', 'Âme enclume', 'Anvil soul', 'rare', 5),
  ('ame-epouvantail', 'Âme épouvantail', 'Scarecrow soul', 'rare', 5),
  ('ame-fer', 'Fer à cheval', 'Horseshoe', 'rare', 5),
  ('ame-filet', 'Âme filet', 'Net soul', 'rare', 5),
  ('ame-filiere', 'Filière d''araignée', 'Spinneret', 'epique', 5),
  ('ame-flamme', 'Âme de flamme', 'Flame soul', 'epique', 5),
  ('ame-libellule', 'Âme libellule', 'Dragonfly soul', 'epique', 5),
  ('ame-meute', 'Âme de meute', 'Pack soul', 'epique', 5),
  ('ame-miel', 'Âme de miel', 'Honey soul', 'rare', 5),
  ('ame-oeil', 'Œil de lynx', 'Lynx eye', 'rare', 5),
  ('ame-parapluie', 'Âme parapluie', 'Umbrella soul', 'rare', 5),
  ('ame-pepite', 'Pépite d''or', 'Gold nugget', 'rare', 5),
  ('ame-phenix', 'Âme de phénix', 'Phoenix soul', 'legendaire', 5),
  ('ame-ressort', 'Âme ressort', 'Spring soul', 'rare', 5),
  ('ame-ruche', 'Âme ruche', 'Hive soul', 'rare', 5),
  ('ame-sangsue', 'Âme sangsue', 'Leech soul', 'epique', 5),
  ('ame-soufflet', 'Âme soufflet', 'Bellows soul', 'epique', 5),
  ('ame-tesla', 'Bobine Tesla', 'Tesla coil', 'epique', 5),
  ('ame-trefle', 'Âme trèfle', 'Clover soul', 'epique', 5),
  ('base-aimantee', 'Base aimantée', 'Magnetic base', 'rare', 5),
  ('base-alu', 'Base alu ajourée', 'Perforated alu base', 'rare', 5),
  ('base-bouee', 'Base bouée', 'Buoy base', 'rare', 5),
  ('base-braise', 'Base à braises', 'Ember base', 'rare', 5),
  ('base-coeur', 'Base cœur de réserve', 'Spare heart base', 'epique', 5),
  ('base-coffre', 'Base coffre-fort', 'Safe base', 'epique', 5),
  ('base-compte-tours', 'Base compte-tours', 'Rev counter base', 'rare', 5),
  ('base-contrecoup', 'Base à contrecoup', 'Recoil base', 'rare', 5),
  ('base-cotte', 'Base cotte de mailles', 'Chainmail base', 'rare', 5),
  ('base-ecailles', 'Base à écailles', 'Scaled base', 'epique', 5),
  ('base-gyro', 'Base gyroscope', 'Gyroscope base', 'epique', 5),
  ('base-lestee', 'Base lestée', 'Weighted base', 'rare', 5),
  ('base-masselottes', 'Base à masselottes', 'Sliding-weight base', 'rare', 5),
  ('base-mercure', 'Base à mercure', 'Mercury base', 'epique', 5),
  ('base-noyau', 'Noyau de météorite', 'Meteorite core', 'legendaire', 5),
  ('base-pendule', 'Base à pendule', 'Pendulum base', 'epique', 5),
  ('base-plomb', 'Base en plomb', 'Lead base', 'rare', 5),
  ('base-plume', 'Base plume', 'Feather base', 'commune', 5),
  ('base-ressorts', 'Base à ressorts', 'Spring base', 'epique', 5),
  ('base-roue-libre', 'Base roue libre', 'Freewheel base', 'legendaire', 5),
  ('base-savonnette', 'Base savonnette', 'Soap bar base', 'commune', 5),
  ('base-soucoupe', 'Base soucoupe', 'Saucer base', 'commune', 5),
  ('base-tambour', 'Base tambour', 'Drum base', 'commune', 5),
  ('base-tirelire', 'Base tirelire', 'Piggy bank base', 'rare', 5),
  ('base-tiroirs', 'Base à tiroirs', 'Drawer base', 'epique', 5),
  ('base-tresor', 'Base au trésor', 'Treasure base', 'legendaire', 5),
  ('base-turbine', 'Base turbine', 'Turbine base', 'legendaire', 5),
  ('couronne-ailettes', 'Couronne à ailettes', 'Finned crown', 'epique', 5),
  ('couronne-amulettes', 'Couronne à amulettes', 'Amulet crown', 'rare', 5),
  ('couronne-bobinee', 'Couronne bobinée', 'Coiled crown', 'epique', 5),
  ('couronne-bouclier', 'Couronne bouclier', 'Shield crown', 'rare', 5),
  ('couronne-broyeuse', 'Couronne broyeuse', 'Grinder crown', 'epique', 5),
  ('couronne-canif', 'Couronne canif', 'Penknife crown', 'rare', 5),
  ('couronne-cerceau', 'Couronne cerceau', 'Hoop crown', 'commune', 5),
  ('couronne-cerclee', 'Couronne cerclée', 'Hooped crown', 'commune', 5),
  ('couronne-chaine', 'Couronne à chaîne', 'Chain crown', 'rare', 5),
  ('couronne-cloche', 'Couronne cloche', 'Bell crown', 'rare', 5),
  ('couronne-crocs', 'Couronne à crocs', 'Fang crown', 'rare', 5),
  ('couronne-dents', 'Couronne dentée', 'Toothed crown', 'rare', 5),
  ('couronne-emaillee', 'Couronne émaillée', 'Enamel crown', 'commune', 5),
  ('couronne-epines', 'Couronne d''épines', 'Thorn crown', 'commune', 5),
  ('couronne-eventail', 'Couronne éventail', 'Fan crown', 'epique', 5),
  ('couronne-faucheuse', 'Couronne faucheuse', 'Scythe crown', 'legendaire', 5),
  ('couronne-galet', 'Couronne galet', 'Pebble crown', 'rare', 5),
  ('couronne-inertie', 'Anneau d''inertie', 'Inertia ring', 'legendaire', 5),
  ('couronne-lames', 'Couronne à lames', 'Blade crown', 'epique', 5),
  ('couronne-large', 'Couronne large', 'Wide crown', 'commune', 5),
  ('couronne-masselottes', 'Couronne à masselottes', 'Flyweight crown', 'epique', 5),
  ('couronne-miroir', 'Couronne miroir', 'Mirror crown', 'epique', 5),
  ('couronne-moletee', 'Couronne moletée', 'Knurled crown', 'rare', 5),
  ('couronne-or', 'Couronne de pièces d''or', 'Gold coin crown', 'epique', 5),
  ('couronne-percuteurs', 'Couronne à percuteurs', 'Striker crown', 'legendaire', 5),
  ('couronne-prisme', 'Prisme miroir', 'Mirror prism', 'epique', 5),
  ('couronne-rateau', 'Couronne râteau', 'Rake crown', 'rare', 5),
  ('couronne-rempart', 'Couronne rempart', 'Rampart crown', 'rare', 5),
  ('couronne-roulement', 'Couronne à roulement', 'Bearing crown', 'epique', 5),
  ('couronne-tirelire', 'Couronne tirelire', 'Piggy bank crown', 'rare', 5),
  ('couronne-tisseuse', 'Couronne tisseuse', 'Weaver crown', 'rare', 5),
  ('engrenage-bois', 'Engrenage en bois', 'Wooden gear', 'commune', 5),
  ('engrenage-briquet', 'Engrenage briquet', 'Lighter gear', 'epique', 5),
  ('engrenage-conique', 'Engrenage conique', 'Bevel gear', 'rare', 5),
  ('engrenage-fin', 'Engrenage fin', 'Fine gear', 'commune', 5),
  ('engrenage-graisse', 'Engrenage graissé', 'Greased gear', 'epique', 5),
  ('engrenage-grand', 'Grand engrenage', 'Large gear', 'rare', 5),
  ('engrenage-helicoidal', 'Engrenage hélicoïdal', 'Helical gear', 'rare', 5),
  ('engrenage-horloger', 'Engrenage horloger', 'Watchmaker gear', 'rare', 5),
  ('engrenage-planetaire', 'Engrenage planétaire', 'Planetary gear', 'epique', 5),
  ('engrenage-rouille', 'Engrenage rouillé', 'Rusty gear', 'commune', 5),
  ('engrenage-turbo', 'Engrenage turbo', 'Turbo gear', 'epique', 5),
  ('pointe-bille', 'Pointe bille', 'Ball tip', 'epique', 5),
  ('pointe-bille-folle', 'Pointe à bille folle', 'Loose ball tip', 'rare', 5),
  ('pointe-brosse', 'Pointe brosse', 'Brush tip', 'rare', 5),
  ('pointe-caoutchouc', 'Pointe caoutchouc', 'Rubber tip', 'commune', 5),
  ('pointe-champignon', 'Pointe champignon', 'Mushroom tip', 'commune', 5),
  ('pointe-clou', 'Pointe clou', 'Nail tip', 'rare', 5),
  ('pointe-crampons', 'Pointe à crampons', 'Cleated tip', 'rare', 5),
  ('pointe-crayon', 'Pointe crayon', 'Pencil tip', 'rare', 5),
  ('pointe-cristal', 'Pointe de cristal', 'Crystal tip', 'epique', 5),
  ('pointe-diamant', 'Pointe diamant', 'Diamond tip', 'legendaire', 5),
  ('pointe-foreuse', 'Pointe foreuse', 'Drill tip', 'rare', 5),
  ('pointe-friction', 'Pointe à friction', 'Friction tip', 'rare', 5),
  ('pointe-givre', 'Pointe de givre', 'Frost tip', 'rare', 5),
  ('pointe-helice', 'Pointe hélice', 'Screw tip', 'rare', 5),
  ('pointe-patin', 'Pointe patin', 'Skate tip', 'commune', 5),
  ('pointe-piece', 'Pointe pièce d''or', 'Gold coin tip', 'epique', 5),
  ('pointe-pivot', 'Pointe pivot', 'Pivot tip', 'commune', 5),
  ('pointe-ressort', 'Pointe à ressort', 'Spring tip', 'rare', 5),
  ('pointe-retournable', 'Pointe retournable', 'Flip tip', 'legendaire', 5),
  ('pointe-rubis', 'Pointe rubis', 'Ruby tip', 'epique', 5),
  ('pointe-silex', 'Pointe en silex', 'Flint tip', 'rare', 5),
  ('pointe-tungstene', 'Pointe en tungstène', 'Tungsten tip', 'epique', 5),
  ('pointe-ventouse', 'Pointe ventouse', 'Suction tip', 'commune', 5),
  ('ressort-air', 'Ressort à air', 'Air spring', 'epique', 5),
  ('ressort-catapulte', 'Ressort catapulte', 'Catapult spring', 'epique', 5),
  ('ressort-detente', 'Ressort à double détente', 'Double-release spring', 'legendaire', 5),
  ('ressort-dynamo', 'Ressort dynamo', 'Dynamo spring', 'epique', 5),
  ('ressort-lamelles', 'Ressort à lamelles', 'Leaf spring', 'rare', 5),
  ('ressort-matelas', 'Ressort de matelas', 'Mattress spring', 'commune', 5),
  ('ressort-poussoir', 'Ressort poussoir', 'Push spring', 'commune', 5),
  ('ressort-renforce', 'Ressort renforcé', 'Reinforced spring', 'rare', 5),
  ('ressort-souple', 'Ressort souple', 'Soft spring', 'commune', 5),
  ('ressort-spirale', 'Ressort spirale', 'Spiral spring', 'rare', 5),
  ('ressort-titane', 'Ressort en titane', 'Titanium spring', 'epique', 5)
;
-- PIECES FIN
alter table public.marche_pieces add column if not exists nom text; -- nom affiché sur la page de paiement Stripe
alter table public.marche_pieces add column if not exists nom_en text; -- le même, pour un joueur anglais (traduction du jeu)
insert into public.marche_pieces (id, nom, nom_en, rarete, niveau_max, actif) select id, nom, nom_en, rarete, niveau_max, true from marche_liste
on conflict (id) do update set nom = excluded.nom, nom_en = excluded.nom_en, rarete = excluded.rarete, niveau_max = excluded.niveau_max, actif = true;
update public.marche_pieces set actif = false where id not in (select id from marche_liste);
drop table pg_temp.marche_liste;

-- ---------------------------------------------------------------- Prix (centimes d'euro)
-- Repère de Louis : 1 € la pièce (petite boîte), une pièce précise vaut plus ou moins selon sa rareté.
-- Minimum Stripe en euros : 0,50 € (docs.stripe.com/currencies) ; le plus petit prix ici est 0,70 €.
create or replace function public.marche_prix(p_rarete text) returns integer
language sql immutable set search_path = '' as $$
  select case p_rarete when 'commune' then 70 when 'rare' then 110 when 'epique' then 160 when 'legendaire' then 240 end;
$$;

-- ---------------------------------------------------------------- Étal du jour
create table if not exists public.marche_etal (
  jour date primary key,                       -- jour de Paris
  pieces jsonb not null,                       -- [{ piece, rarete, centimes }] × 4, dans l'ordre d'affichage
  cree_le timestamptz not null default now()
);
alter table public.marche_pieces enable row level security;
alter table public.marche_etal enable row level security;
revoke all on table public.marche_pieces, public.marche_etal from public, anon, authenticated;
-- aucune règle : personne ne lit ni n'écrit ces tables directement ; l'étal se lit par marche_du_jour().

-- Étal du jour de Paris qui contient p_moment ; tiré et gardé au premier appel. Serveur seulement (les essais lui donnent
-- n'importe quel moment ; le jeu passe par marche_du_jour(), qui donne toujours « maintenant »).
create or replace function public.marche_etal_a(p_moment timestamptz) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_jour date := (p_moment at time zone 'Europe/Paris')::date;
  v_pieces jsonb; v_hier text[]; v_pris text[] := '{}'; v_rar text; v_id text; i integer;
begin
  select pieces into v_pieces from public.marche_etal where jour = v_jour;
  if v_pieces is null then
    select coalesce(array_agg(e ->> 'piece'), '{}') into v_hier
      from public.marche_etal m, jsonb_array_elements(m.pieces) e where m.jour = v_jour - 1;
    v_pieces := '[]';
    for i in 1..4 loop
      -- rareté à chances égales parmi celles qui ont encore une pièce libre (en pratique : toujours les quatre)
      select r into v_rar from unnest(array['commune', 'rare', 'epique', 'legendaire']) r
        where exists (select 1 from public.marche_pieces p where p.actif and p.rarete = r and p.id <> all (v_pris) and p.id <> all (v_hier))
        order by random() limit 1;
      exit when v_rar is null;
      select p.id into v_id from public.marche_pieces p
        where p.actif and p.rarete = v_rar and p.id <> all (v_pris) and p.id <> all (v_hier) order by random() limit 1;
      v_pris := v_pris || v_id;
      v_pieces := v_pieces || jsonb_build_array(jsonb_build_object('piece', v_id, 'rarete', v_rar, 'centimes', public.marche_prix(v_rar)));
    end loop;
    insert into public.marche_etal (jour, pieces) values (v_jour, v_pieces) on conflict (jour) do nothing;
    select pieces into v_pieces from public.marche_etal where jour = v_jour; -- deux premiers appels en même temps : un seul étal
  end if;
  return jsonb_build_object('jour', v_jour, 'fin', ((v_jour + 1)::timestamp at time zone 'Europe/Paris'), 'pieces', v_pieces);
end; $$;

-- Pour le jeu (connecté ou non) : l'étal d'aujourd'hui, fin = minuit suivant à Paris (instant UTC).
create or replace function public.marche_du_jour() returns jsonb
language sql security definer set search_path = '' volatile as $$ select public.marche_etal_a(now()); $$;

-- ---------------------------------------------------------------- Achats du marché dans public.paiements
alter table public.paiements add column if not exists piece text;
alter table public.paiements add column if not exists marche_jour date;
do $$ declare c record; begin -- élargir la liste des produits (contrainte nommée automatiquement par achats.sql)
  for c in select conname from pg_constraint where conrelid = 'public.paiements'::regclass and contype = 'c'
    and pg_get_constraintdef(oid) like '%produit%' and pg_get_constraintdef(oid) like '%grosse%' loop
    execute format('alter table public.paiements drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.paiements add constraint paiements_produit_check check (produit in ('pass', 'petite', 'grosse', 'marche'));
alter table public.paiements drop constraint if exists paiements_marche_complet;
alter table public.paiements add constraint paiements_marche_complet
  check (produit <> 'marche' or (piece is not null and marche_jour is not null and jours = 0 and boites = 0));
-- Une seule page de paiement en attente par pièce, par joueur et par jour. « Déjà achetée aujourd'hui » est contrôlé par
-- marche_verifier et marche_noter, pas par cet index : une page fermée par le serveur mais payée juste avant (course avec
-- l'expiration chez Stripe) doit pouvoir être livrée, sinon le joueur paierait sans rien recevoir.
drop index if exists public.paiements_marche_unique;
create unique index paiements_marche_unique on public.paiements (joueur, piece, marche_jour)
  where produit = 'marche' and etat = 'en_attente';

-- Niveau de la pièce dans la sauvegarde en ligne du joueur (exemplaires possédés). Indice seulement : la sauvegarde
-- vient du jeu et peut avoir du retard ; le jeu vérifie aussi de son côté.
create or replace function public.marche_exemplaires(p_joueur uuid, p_piece text) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce((select case when jsonb_typeof(s.donnees -> 'collection' -> p_piece) = 'number'
    then floor((s.donnees -> 'collection' ->> p_piece)::numeric)::integer end from public.sauvegarde s where s.joueur = p_joueur), 0);
$$;

-- Avant d'ouvrir une page de paiement : la pièce est-elle à l'étal de ce jour, à quel prix, et le joueur peut-il l'acheter ?
-- etat : ok | absente | deja (achetée ce jour) | niveau_max ; attente = page de paiement encore ouverte pour cette pièce.
create or replace function public.marche_verifier(p_joueur uuid, p_piece text, p_jour date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v jsonb; v_max integer; v_attente text;
begin
  select e into v from public.marche_etal m, jsonb_array_elements(m.pieces) e where m.jour = p_jour and e ->> 'piece' = p_piece;
  if v is null then return jsonb_build_object('etat', 'absente'); end if;
  if exists (select 1 from public.paiements where produit = 'marche' and joueur = p_joueur and piece = p_piece
    and marche_jour = p_jour and etat = 'livre') then return jsonb_build_object('etat', 'deja'); end if;
  select niveau_max into v_max from public.marche_pieces where id = p_piece;
  if public.marche_exemplaires(p_joueur, p_piece) >= coalesce(v_max, 5) then return jsonb_build_object('etat', 'niveau_max'); end if;
  select session into v_attente from public.paiements where produit = 'marche' and joueur = p_joueur and piece = p_piece
    and marche_jour = p_jour and etat = 'en_attente';
  return jsonb_build_object('etat', 'ok', 'centimes', (v ->> 'centimes')::integer, 'rarete', v ->> 'rarete', 'attente', v_attente,
    'nom', (select nom from public.marche_pieces where id = p_piece), 'nom_en', (select nom_en from public.marche_pieces where id = p_piece));
end; $$;

-- Noter un achat du marché (page de paiement créée) ; le prix est celui de l'étal du jour choisi, jamais celui du jeu.
-- p_controle = false : reconstruction au webhook d'un paiement déjà payé (on ne refuse plus pour le niveau 5).
-- Rend : note | absente | deja (déjà livrée ce jour) | en_cours (une autre page en attente : deux demandes en même temps) | niveau_max.
create or replace function public.marche_noter(p_session text, p_joueur uuid, p_piece text, p_jour date,
  p_accord_version text, p_accord_le timestamptz, p_controle boolean default true) returns text
language plpgsql security definer set search_path = '' as $$
declare v jsonb; v_max integer;
begin
  if coalesce(p_accord_version, '') = '' or p_accord_le is null then raise exception 'accord_manquant'; end if;
  if exists (select 1 from public.paiements where session = p_session) then return 'note'; end if;
  select e into v from public.marche_etal m, jsonb_array_elements(m.pieces) e where m.jour = p_jour and e ->> 'piece' = p_piece;
  if v is null then return 'absente'; end if;
  if p_controle then -- (reconstruction d'un paiement déjà payé : on livre quoi qu'il arrive)
    if exists (select 1 from public.paiements where produit = 'marche' and joueur = p_joueur and piece = p_piece
      and marche_jour = p_jour and etat = 'livre') then return 'deja'; end if;
    select niveau_max into v_max from public.marche_pieces where id = p_piece;
    if public.marche_exemplaires(p_joueur, p_piece) >= coalesce(v_max, 5) then return 'niveau_max'; end if;
  end if;
  begin
    insert into public.paiements (session, joueur, produit, centimes, jours, boites, piece, marche_jour, accord_version, accord_le)
    values (p_session, (select id from auth.users where id = p_joueur), 'marche', (v ->> 'centimes')::integer, 0, 0,
      p_piece, p_jour, p_accord_version, p_accord_le);
  exception when unique_violation then return 'en_cours';
  end;
  return 'note';
end; $$;

revoke all on function public.marche_etal_a(timestamptz), public.marche_exemplaires(uuid, text), public.marche_verifier(uuid, text, date),
  public.marche_noter(text, uuid, text, date, text, timestamptz, boolean), public.marche_prix(text) from public, anon, authenticated;
grant execute on function public.marche_etal_a(timestamptz), public.marche_exemplaires(uuid, text), public.marche_verifier(uuid, text, date),
  public.marche_noter(text, uuid, text, date, text, timestamptz, boolean), public.marche_prix(text) to service_role;
revoke all on function public.marche_du_jour() from public;
grant execute on function public.marche_du_jour() to anon, authenticated, service_role;

-- ---------------------------------------------------------------- Total livré, lu par le jeu
-- Même principe que les boîtes : un TOTAL (pièces du marché livrées et non reprises, par pièce), jamais remis à zéro.
-- Les anciennes versions du jeu lisent fin et boites et ignorent la clé « marche ».
create or replace function public.mes_achats() returns jsonb
language sql security definer set search_path = '' stable as $$
  select jsonb_build_object(
    'fin', (select fin from public.pass_combat where joueur = auth.uid()),
    'boites', (select coalesce(sum(boites), 0) from public.paiements where joueur = auth.uid() and etat = 'livre'),
    'marche', (select coalesce(jsonb_object_agg(piece, n), '{}') from (select piece, count(*) n from public.paiements
      where joueur = auth.uid() and etat = 'livre' and produit = 'marche' group by piece) t),
    -- pièces déjà achetées pendant le jour de Paris en cours (« déjà achetée aujourd'hui » dans le jeu)
    'marche_jour', (select coalesce(jsonb_agg(distinct piece), '[]') from public.paiements where joueur = auth.uid()
      and etat = 'livre' and produit = 'marche' and marche_jour = (now() at time zone 'Europe/Paris')::date));
$$;
revoke all on function public.mes_achats() from public, anon;
grant execute on function public.mes_achats() to authenticated;
