// Edge Function Supabase « notifications » (27/12/2026, PRÉPARÉE, PAS INSTALLÉE) : abonnements du jeu et envoi quotidien.
// Toute la logique est dans ../_partage/notifications.js (testée par outils/notifications-test.mjs). verify_jwt = false
// (supabase/config.toml) : le jeu l'appelle aussi sans compte, et la planification avec son propre secret (x-envoi), vérifié par la base.
// Aucune variable à poser : SUPABASE_URL et la clé secrète de la base sont fournies par Supabase ; les clés d'envoi (VAPID) sont
// créées par la fonction à son premier appel. Facultatives : NOTIF_ORIGINE (adresse du jeu autorisée), NOTIF_SUB.
import { notifications } from '../_partage/notifications.js';
import { base } from '../_partage/achats.js';

const env = (n: string) => Deno.env.get(n) ?? '';
Deno.serve(req => notifications(req, { env, db: base(env) }));
