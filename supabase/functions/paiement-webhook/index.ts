// Edge Function Supabase « paiement-webhook » (26/12/2026, mode test) : reçue de Stripe, jamais du jeu.
// Pas de jeton Supabase ici (verify_jwt = false dans supabase/config.toml) : c'est la signature Stripe-Signature qui est
// vérifiée (secret STRIPE_WEBHOOK_SECRET, whsec_…). Événements à cocher chez Stripe : checkout.session.completed,
// checkout.session.async_payment_succeeded, checkout.session.async_payment_failed, checkout.session.expired,
// charge.refunded, charge.dispute.created.
import { webhook, base } from '../_partage/achats.js';

const env = (n: string) => Deno.env.get(n) ?? '';
Deno.serve(req => webhook(req, { env, db: base(env) }));
