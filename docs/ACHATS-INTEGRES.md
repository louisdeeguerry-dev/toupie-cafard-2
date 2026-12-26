# Achats intégrés : calcul du pass de combat et des lots (26/12/2026)

Demande de Louis : un pass de combat de 30 jours qui booste toutes les missions, un lot de 1 pièce à 1,00 €, un lot de 5 pièces à 4,00 €.
**Pass validé par Louis le 26/12 : 4,99 €, 30 jours, toutes les récompenses de missions doublées. Lots : prix fixés par Louis, pièces tirées AU HASARD (Louis, 26/12), avec les mêmes chances que les boîtes du jeu : ce sont LES boîtes du jeu, petite boîte d’une pièce à 1,00 €, grosse boîte de 5 pièces à 4,00 €. Vente pas ouverte.**

## Ce que les missions donnent aujourd'hui (src/missions.js)
- Jour : 10 + 20 + 20 🔩, et 1 pièce de toupie si les 3 sont finies.
- Semaine : 3 × 60 🔩. Mois : une boîte de 5 pièces si les 3 sont finies.
- Il n'existe pas de missions de saison.

## Ce qu'un pass « récompenses doublées » ajoute en 30 jours (écrous convertis en boîtes à 100 🔩)
| Joueur | Écrous en plus | Pièces en plus | Total en pièces | Valeur à 0,80 € la pièce |
|---|---|---|---|---|
| Finit tout | 2 271 | 35 | ≈ 58 | ≈ 46 € |
| 4 jours sur 7 + missions de la semaine, pas le mois | 1 629 | 17 | ≈ 33 | ≈ 27 € |
| 2 jours sur 7 seulement | 429 | 9 | ≈ 13 | ≈ 10 € |

## Prix proposés et ce qu'il reste après les frais de carte (Stripe, carte européenne standard : 1,5 % + 0,25 €), avant impôts
| Produit | Prix | Reste |
|---|---|---|
| Pass 30 jours, récompenses doublées | 4,99 € | 4,67 € |
| 1 pièce | 1,00 € | 0,73 € |
| 5 pièces | 4,00 € | 3,69 € (0,74 € par pièce) |

## À trancher ou à faire avant de vendre
- Boîtes payantes au hasard : afficher les chances ; ne pas vendre en Belgique (interdites, plusieurs sources de presse et un jugement) ; Pays-Bas : sources contradictoires ; mineurs : la Commission européenne proposerait une interdiction (presse, 16/11/2026) ; PEGI 16 depuis juin 2026 (presse). Textes officiels non lus : à vérifier avant l’ouverture de la vente.
- Écrous et pièces vérifiés par le serveur : aujourd'hui ils sont dans la sauvegarde du joueur.
- Statut d'entreprise de Louis, TVA et moyen de paiement.
- Avantage des payeurs en classé (les pièces rendent plus fort).

---

# Pass de combat : ce qu'il faudra côté serveur (26/12, branche pass-combat)

## Ce qui est fait dans le jeu (src/pass.js)
- Le pass coûte 4,99 € et dure 30 jours. Toutes les récompenses des missions sont doublées : écrous du jour et de la semaine, 2 pièces par jour au lieu d'1, boîte du mois de 10 pièces au lieu de 5.
- C'est la date de la réclamation qui compte. Rien n'est rétroactif.
- Pour l'instant tout est caché : il faut `?achats=1` dans l'adresse. Le bouton d'achat est inactif (« Bientôt »).
- L'essai ne s'active qu'en local (localhost), avec la clé `tc2-pass-essai`, jamais par la sauvegarde.
- **Un seul point d'entrée** : `finPass()` renvoie la date de fin du pass, ou 0 sans pass. Sur le site public, elle ne regarde que `finServeur`, que seule la réponse du serveur remplira.

## Ce qu'il faudra côté serveur
1. **Paiement** : un vrai prestataire (Stripe, ou la boutique des stores sur téléphone). La confirmation arrive par un webhook signé, jamais par le navigateur.
2. **Table `pass`** : `(compte, fin)`. Le webhook fait `fin = max(fin, maintenant) + 30 jours`, ce qui permet de racheter pour prolonger.
   - L'écriture se fait seulement avec la clé secrète, côté serveur.
   - En RLS, le joueur ne peut que lire sa propre ligne.
3. **Lecture** : une fonction `ma_fin_de_pass()` est appelée à la connexion. Sa réponse est mise dans `finServeur`, et nulle part ailleurs.
4. **Empêcher de modifier ses écrous** : aujourd'hui les écrous, les boîtes et les pièces sont dans la sauvegarde du navigateur, qu'on peut modifier.
   - Pour que le pass (et les achats) aient une valeur, il faut que les réclamations de missions passent par le serveur.
   - Une fonction `reclamer(mission)` vérifierait que la mission est finie et pas déjà reçue pour cette période, puis appliquerait le ×2 si `fin > now()`.
   - Le solde serait gardé dans une table que seul le serveur écrit. Le jeu afficherait ce solde et ne le calculerait plus lui-même.
   - Tant que ce n'est pas fait, un joueur peut toujours tricher sur ses écrous, mais pas activer le pass.
5. **Remboursement ou litige** : le webhook remet `fin` à maintenant.

---

# Paiement en mode test : ce qui est écrit (26/12, branche pass-combat, RIEN d'installé ni de publié)

## Les pièces
- `supabase/functions/_partage/achats.js` : toute la logique, sans dépendance (prix des 3 produits dans `PRODUITS` : pass 4,99 € / 30 j, petite 1,00 € / 1 boîte, grosse 4,00 € / 5 boîtes).
- `supabase/functions/paiement-creer/` : le joueur connecté demande une page de paiement Stripe (Checkout) en donnant seulement le produit. Le serveur vérifie son jeton, fixe le prix, note le paiement « en attente », renvoie l'adresse de la page (valable 30 min).
- `supabase/functions/paiement-webhook/` : appelé par Stripe. Signature `Stripe-Signature` vérifiée (HMAC-SHA256, 5 min de tolérance, corps brut), puis :
  - `checkout.session.completed` / `async_payment_succeeded` payé → livré **une fois** (verrou SQL, état « en attente » obligatoire, montant et devise comparés au prix noté) ;
  - `checkout.session.expired` / `async_payment_failed` → abandonné, rien livré ;
  - `charge.refunded` (total) ou `charge.dispute.created` → le pass perd les 30 jours de ce paiement (sans finir avant maintenant), les boîtes non récupérées sont annulées, les autres seront retirées de la sauvegarde. Remboursement partiel : rien repris (à traiter à la main).
- `supabase/config.toml` : le webhook sans vérification de jeton Supabase (Stripe n'en a pas), l'autre avec.
- `docs/supabase/achats.sql` (non installé) : tables `paiements`, `pass_combat`, `boites_serveur`, `evenements_stripe`, écrites seulement par le serveur (clé secrète) ; RLS : chaque joueur lit ses lignes, rien d'autre. Joueur : `ma_fin_de_pass()`, `recuperer_mes_boites()`.
- Jeu : `src/paiement.js`, **éteint** (`PAIEMENT_ACTIF = false`), et même allumé rien sans `?achats=1`. Coupure d'urgence : `globalThis.__SANS_PAIEMENT_26_12 = true`. Il lit la fin du pass (→ `finServeur` de `src/pass.js`) et les boîtes à ajouter / retirer au démarrage, et 5 fois au retour d'un paiement réussi (le webhook peut arriver après le joueur).
- Variables (noms seulement, valeurs chez Supabase, jamais dans le dépôt) : `STRIPE_SECRET_KEY` (sk_test_…), `STRIPE_WEBHOOK_SECRET` (whsec_…), `PAIEMENT_RETOUR_URL` (adresse du jeu), `PAIEMENT_ORIGINE` (facultative : site autorisé à appeler). `SUPABASE_URL` et la clé secrète de la base sont fournies par Supabase.
- Test : `node outils/paiement-test.mjs` (faux Stripe + fausse base en mémoire, aucun réseau).
- Test du SQL : `node outils/achats-pglite.mjs D:/Outils/pglite` (Postgres embarqué PGlite, hors du dépôt) : droits de chaque rôle (anonyme, joueur, serveur), livraison unique, abandon, remboursement, contestation, compte effacé. PGlite est en PostgreSQL 19 ; Supabase propose 15 et 17. Le fichier n'utilise que des fonctions présentes depuis PostgreSQL 10 (`on conflict`, `make_interval`, `jsonb_build_object`, `generated always as identity`), vérifié à la lecture, pas exécuté sur 15 ni 17. Les envois simultanés (verrou `for update`) ne sont pas testés (une seule connexion).

## Ce qui reste trichable tant que les écrous et les pièces sont dans la sauvegarde du joueur
- Le serveur garantit seulement **qui a payé quoi** et **la fin du pass**. Tout le reste vit dans la sauvegarde, que le joueur peut modifier (console du navigateur, ou l'envoyer modifiée au serveur par `enregistrer_sauvegarde`) :
  - écrous, pièces, boîtes en stock : on peut s'en donner sans payer ;
  - « boîtes à retirer » après un remboursement : le jeu les retire, mais un tricheur peut les remettre ;
  - le doublement du pass : le pass lui-même est sûr (date du serveur), mais les récompenses doublées sont calculées et rangées dans la sauvegarde ;
  - le tirage des pièces d'une boîte payée se fait dans le navigateur (`tirerLots`) : on peut le relancer jusqu'à obtenir la pièce voulue.
- Conséquence : la triche ne vole pas d'argent (personne ne reçoit de boîte payée sans payer côté serveur), mais elle rend un achat inutile pour un tricheur, et rien n'empêche un avantage en classé.
- Pour le fermer : un **solde côté serveur** (écrous, boîtes, pièces dans une table écrite seulement par des fonctions SQL), les gains de mission réclamés par une fonction `reclamer(mission)` qui vérifie la mission et applique le ×2 du pass, le **tirage des boîtes fait par le serveur** (même table de chances), et le classé qui ne lit que ce solde serveur, jamais la sauvegarde.

## Ce que Louis devra faire lui-même (rien n'est fait)
1. Créer le compte Stripe (mode test d'abord), noter la clé test `sk_test_…` (jamais dans le dépôt ni dans le chat).
2. Installer `docs/supabase/achats.sql` dans le SQL Editor de Supabase (après relecture ou test sur une base d'essai).
3. Déployer les deux fonctions avec l'outil officiel `supabase` (`supabase functions deploy paiement-creer` et `paiement-webhook`), et poser les secrets (`supabase secrets set STRIPE_SECRET_KEY=… PAIEMENT_RETOUR_URL=…`).
4. Chez Stripe (Développeurs → Webhooks) : ajouter l'adresse de `paiement-webhook`, cocher les 6 événements listés plus haut, puis poser le `whsec_…` donné par Stripe en secret `STRIPE_WEBHOOK_SECRET`.
5. Payer en test avec la carte de test Stripe, puis rembourser depuis le tableau de bord Stripe, pour voir le pass et les boîtes arriver puis repartir.
6. Trancher la liste « À trancher » plus haut (pays, mineurs, TVA, statut) avant le mode réel ; seulement alors passer `PAIEMENT_ACTIF` à `true` et les clés en mode réel.
