-- Retour en arrière du marché noir (27/12/2026) SANS perdre un achat. Rejouable.
-- Ce qui s'arrête : plus aucune NOUVELLE vente (le jeu ne voit plus l'étal et cache le marché ; paiement-creer refuse
-- « marche_ferme »).
-- Ce qui reste, exprès :
-- - les tables et toutes les lignes (paiements du marché, étals passés) : la preuve des paiements ;
-- - la contrainte élargie de paiements.produit (sinon les lignes « marche » existantes la violeraient) ;
-- - achat_livrer (inchangé) et marche_noter : une page de paiement ouverte juste avant le retrait (elle vit 1 h au plus)
--   et payée ensuite est encore livrée ; un remboursement ou une contestation se traitent comme avant ;
-- - mes_achats() avec la clé « marche » : le jeu continue de livrer les pièces payées (les anciennes versions l'ignorent).
-- Pour tout retirer plus tard (après la dernière page ouverte, soit 1 h au moins) : rien d'autre n'est nécessaire ;
-- les tables peuvent rester vides d'usage.
drop function if exists public.marche_du_jour();
drop function if exists public.marche_verifier(uuid, text, date);
drop function if exists public.marche_etal_a(timestamptz);
