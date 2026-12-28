-- Retour en arrière de marche-noir-pieces-28-12.sql (28/12/2026) SANS perdre un achat. Rejouable.
-- Les 24 nouvelles pièces ne sortent plus aux PROCHAINS tirages (actif = false). Rien n'est effacé :
-- - leurs achats passés restent (public.paiements) et sont livrés comme avant (mes_achats) ;
-- - l'étal du jour déjà tiré ne change pas : une de ces pièces déjà affichée aujourd'hui reste achetable jusqu'à minuit (heure de Paris).
-- Côté jeu, l'interrupteur globalThis.__SANS_PIECES_28_12 = true les retire aussi des boîtes (celles déjà possédées restent).
update public.marche_pieces set actif = false where id in ('ame-barillet', 'ame-diapason', 'ame-echappement', 'ame-filet', 'ame-soufflet', 'base-bouee', 'base-contrecoup', 'base-mercure', 'base-tambour', 'base-turbine', 'couronne-cerclee', 'couronne-cloche', 'couronne-emaillee', 'couronne-percuteurs', 'couronne-rateau', 'engrenage-bois', 'engrenage-helicoidal', 'engrenage-planetaire', 'pointe-brosse', 'pointe-champignon', 'pointe-givre', 'pointe-tungstene', 'ressort-air', 'ressort-lamelles');
-- Vérification (doit rendre 0) :
-- select count(*) from public.marche_pieces where actif and id in ('ame-barillet', 'ame-diapason', 'ame-echappement', 'ame-filet', 'ame-soufflet', 'base-bouee', 'base-contrecoup', 'base-mercure', 'base-tambour', 'base-turbine', 'couronne-cerclee', 'couronne-cloche', 'couronne-emaillee', 'couronne-percuteurs', 'couronne-rateau', 'engrenage-bois', 'engrenage-helicoidal', 'engrenage-planetaire', 'pointe-brosse', 'pointe-champignon', 'pointe-givre', 'pointe-tungstene', 'ressort-air', 'ressort-lamelles');
