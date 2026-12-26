// Edge Function Supabase « paiement-creer » (26/12/2026, mode test) : crée la page de paiement Stripe (Checkout) d'un joueur connecté.
// Le jeu envoie { produit, accord, langue } (sans accord « pas de remboursement » : refus) ; le prix vient de PRODUITS (../_partage/achats.js). Vérification du jeton : par Supabase
// (verify_jwt, par défaut) puis par /auth/v1/user dans achats.js. Variables : STRIPE_SECRET_KEY, PAIEMENT_RETOUR_URL,
// PAIEMENT_ORIGINE et PAIEMENT_FACTURE (facultatives) ; SUPABASE_URL et la clé secrète de la base sont fournies par Supabase.
import { creerPaiement, base, stripe } from '../_partage/achats.js';

const env = (n: string) => Deno.env.get(n) ?? '';
Deno.serve(req => creerPaiement(req, { env, db: base(env), st: stripe(env) }));
