-- Marché noir (28/12/2026) : les 24 nouvelles pièces (docs/NOUVELLES-PIECES-28-12.md) entrent dans la liste du serveur.
-- Accord de Louis donné au chef de projet ; installé par le chef de projet (SQL Editor de Supabase), jamais par une autre session.
-- À installer APRÈS marche-noir.sql (déjà en place). Rejouable. Retour en arrière : marche-noir-pieces-28-12-retrait.sql.
-- Ce qui change : 24 lignes de plus dans public.marche_pieces (5 communes, 9 rares, 7 épiques, 3 légendaires), actives.
-- Ce qui NE change PAS :
-- - les prix : marche_prix (rareté → 70 / 110 / 160 / 240 centimes) n'est pas touchée ;
-- - l'étal du jour déjà tiré : il est gardé dans marche_etal (marche_etal_a ne retire jamais un jour déjà noté) ; les nouvelles
--   pièces peuvent sortir au prochain tirage (le lendemain minuit, heure de Paris, ou aujourd'hui si personne n'a encore ouvert le marché) ;
-- - les achats passés (public.paiements) et les autres pièces de la liste ;
-- - les fonctions de paiement (paiement-creer, paiement-webhook) : elles lisent le nom et le prix sur le serveur, rien à redéployer.
-- Le jeu doit connaître ces pièces AVANT (version avec les 24 pièces publiée) : sinon il cache la pièce de l'étal (marcheNoir.js).
-- Contrôle sans Supabase : node outils/marche-noir-pieces-28-12-pglite.mjs D:/Outils/pglite
-- Liste tirée du jeu (src/data/pieces.js, noms anglais de src/data/i18n-en.js), identique au bloc de marche-noir.sql.
begin;
insert into public.marche_pieces (id, nom, nom_en, rarete, niveau_max, actif) values
  ('ame-barillet', 'Âme barillet', 'Mainspring soul', 'epique', 5, true),
  ('ame-diapason', 'Âme diapason', 'Tuning fork soul', 'epique', 5, true),
  ('ame-echappement', 'Âme à échappement', 'Escapement soul', 'legendaire', 5, true),
  ('ame-filet', 'Âme filet', 'Net soul', 'rare', 5, true),
  ('ame-soufflet', 'Âme soufflet', 'Bellows soul', 'epique', 5, true),
  ('base-bouee', 'Base bouée', 'Buoy base', 'rare', 5, true),
  ('base-contrecoup', 'Base à contrecoup', 'Recoil base', 'rare', 5, true),
  ('base-mercure', 'Base à mercure', 'Mercury base', 'epique', 5, true),
  ('base-tambour', 'Base tambour', 'Drum base', 'commune', 5, true),
  ('base-turbine', 'Base turbine', 'Turbine base', 'legendaire', 5, true),
  ('couronne-cerclee', 'Couronne cerclée', 'Hooped crown', 'commune', 5, true),
  ('couronne-cloche', 'Couronne cloche', 'Bell crown', 'rare', 5, true),
  ('couronne-emaillee', 'Couronne émaillée', 'Enamel crown', 'commune', 5, true),
  ('couronne-percuteurs', 'Couronne à percuteurs', 'Striker crown', 'legendaire', 5, true),
  ('couronne-rateau', 'Couronne râteau', 'Rake crown', 'rare', 5, true),
  ('engrenage-bois', 'Engrenage en bois', 'Wooden gear', 'commune', 5, true),
  ('engrenage-helicoidal', 'Engrenage hélicoïdal', 'Helical gear', 'rare', 5, true),
  ('engrenage-planetaire', 'Engrenage planétaire', 'Planetary gear', 'epique', 5, true),
  ('pointe-brosse', 'Pointe brosse', 'Brush tip', 'rare', 5, true),
  ('pointe-champignon', 'Pointe champignon', 'Mushroom tip', 'commune', 5, true),
  ('pointe-givre', 'Pointe de givre', 'Frost tip', 'rare', 5, true),
  ('pointe-tungstene', 'Pointe en tungstène', 'Tungsten tip', 'epique', 5, true),
  ('ressort-air', 'Ressort à air', 'Air spring', 'epique', 5, true),
  ('ressort-lamelles', 'Ressort à lamelles', 'Leaf spring', 'rare', 5, true)
on conflict (id) do update set nom = excluded.nom, nom_en = excluded.nom_en, rarete = excluded.rarete, niveau_max = excluded.niveau_max, actif = true;
commit;
-- Vérification après installation (doit rendre 24) :
-- select count(*) from public.marche_pieces where actif and id in ('ame-barillet', 'ame-diapason', 'ame-echappement', 'ame-filet', 'ame-soufflet', 'base-bouee', 'base-contrecoup', 'base-mercure', 'base-tambour', 'base-turbine', 'couronne-cerclee', 'couronne-cloche', 'couronne-emaillee', 'couronne-percuteurs', 'couronne-rateau', 'engrenage-bois', 'engrenage-helicoidal', 'engrenage-planetaire', 'pointe-brosse', 'pointe-champignon', 'pointe-givre', 'pointe-tungstene', 'ressort-air', 'ressort-lamelles');
