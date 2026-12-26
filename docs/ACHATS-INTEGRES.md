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
- `supabase/functions/paiement-creer/` : le joueur connecté demande une page de paiement Stripe (Checkout) en donnant seulement le produit. Le serveur vérifie son jeton, fixe le prix, note le paiement « en attente », renvoie l'adresse de la page (valable 1 h : Stripe refuse moins de 30 min, on garde une marge). **Verrou du mode réel** : une clé qui n'est pas `sk_test_` / `rk_test_` est refusée tant que la variable `PAIEMENT_MODE_REEL` ne vaut pas exactement `oui`.
- `supabase/functions/paiement-webhook/` : appelé par Stripe. Signature `Stripe-Signature` vérifiée (HMAC-SHA256, 5 min de tolérance, corps brut), puis :
  - événement `livemode = true` sans `PAIEMENT_MODE_REEL=oui` → refusé (400) et noté ;
  - `checkout.session.completed` / `async_payment_succeeded` payé → livré **une fois** (verrou SQL, montant et devise comparés au prix noté), aussi si le paiement avait été noté « abandonné » (il est réellement arrivé). Session inconnue de notre base mais à nous (metadata `joueur` + produit connu) → recréée avec NOS prix puis livrée ; si ça échoue → réponse 500 (Stripe renvoie) et trace dans `evenements_stripe`. Événement étranger (sans nos metadata) → 200, rien fait ;
  - `checkout.session.expired` / `async_payment_failed` → abandonné, rien livré ;
  - `charge.refunded` (total) ou `charge.dispute.created` → le pass perd les 30 jours de ce paiement (sans finir avant maintenant), les boîtes sortent du total livré. Reçu **avant** la livraison (Stripe ne garantit pas l'ordre) → noté dans `reprises_anticipees`, et la livraison qui suit ne donne rien (état « remboursé »/« contesté »). Remboursement partiel : rien repris (à traiter à la main) ;
  - erreur de la base pendant le traitement → 500 (Stripe renvoie) et trace.
- `supabase/config.toml` : le webhook sans vérification de jeton Supabase (Stripe n'en a pas), l'autre avec.
- `docs/supabase/achats.sql` (installé le 26/12 sur Supabase, mode test) : tables `paiements`, `pass_combat`, `reprises_anticipees`, `evenements_stripe`, écrites seulement par le serveur (clé secrète) ; RLS : chaque joueur lit ses lignes, rien d'autre. Joueur : `ma_fin_de_pass()`, `mes_achats()` (fin du pass + **total cumulé** des boîtes livrées moins remboursées, jamais remis à zéro). Chaque livraison ajoute aussi une ligne à l'historique `achats` de schema.sql. `paiements.joueur` est en `on delete set null` : un compte supprimé garde la preuve du paiement (sans le joueur), et un paiement reçu après la suppression est noté « sans joueur » sans planter. **À savoir (schema.sql non modifié)** : la table `achats` a le joueur obligatoire et `on delete cascade`, donc l'historique disparaît avec le compte ; la preuve durable est dans `paiements`.
- Jeu : `src/paiement.js`, **éteint** (`PAIEMENT_ACTIF = false`), et même allumé rien sans `?achats=1`. Coupure d'urgence : `globalThis.__SANS_PAIEMENT_26_12 = true`. Il lit la fin du pass (→ `finServeur` de `src/pass.js`) et le total des boîtes au démarrage, et jusqu'à 5 fois au retour d'un paiement réussi (le webhook peut arriver après le joueur). La sauvegarde garde le total déjà pris en compte (`boitesPayees`) et la fin du pass déjà vue (`passVu`) et n'applique que la différence : relire ne donne rien de plus, une réponse perdue ou une page fermée se rattrape au chargement suivant, une ancienne sauvegarde aussi.
- Variables (noms seulement, valeurs chez Supabase, jamais dans le dépôt) : `STRIPE_SECRET_KEY` (sk_test_…), `STRIPE_WEBHOOK_SECRET` (whsec_…), `PAIEMENT_RETOUR_URL` (adresse du jeu), `PAIEMENT_ORIGINE` (facultative : site autorisé à appeler), `PAIEMENT_MODE_REEL` (à **ne pas poser** en mode test ; `oui` seulement le jour du mode réel). `SUPABASE_URL` et la clé secrète de la base sont fournies par Supabase.
- Test : `node outils/paiement-test.mjs` (faux Stripe + fausse base en mémoire, aucun réseau) : 98 contrôles.
- Test du SQL : `node outils/achats-pglite.mjs D:/Outils/pglite` (Postgres embarqué PGlite, hors du dépôt) : droits de chaque rôle (anonyme, joueur, serveur), livraison unique, abandon, remboursement, contestation, compte effacé. PGlite est en PostgreSQL 19 ; la vraie base est en 17.12. Le fichier n'utilise que des fonctions présentes depuis PostgreSQL 10 (`on conflict`, `make_interval`, `jsonb_build_object`, `generated always as identity`), vérifié à la lecture, pas exécuté sur 17. 74 contrôles : schema.sql + achats.sql rejoués deux fois (puis une troisième avec des données), chaque joueur ne lit que ses lignes, écritures et fonctions serveur refusées au joueur et au visiteur, livraison unique, remboursement avant / après livraison, historique `achats`, compte supprimé. **Envois simultanés : non testé** (verrou `for update`, une seule connexion), à vérifier pendant l'essai Stripe.
- Parcours du jeu (hors dépôt, jeu servi avec `PAIEMENT_ACTIF = true` et un faux serveur, PC 1000×650 et téléphone 412×839) : retour payé, retour annulé, réponses perdues puis page rechargée, remboursement : 11/11 sur chacun.

## Ce qui reste trichable tant que les écrous et les pièces sont dans la sauvegarde du joueur
- Le serveur garantit seulement **qui a payé quoi** et **la fin du pass**. Tout le reste vit dans la sauvegarde, que le joueur peut modifier (console du navigateur, ou l'envoyer modifiée au serveur par `enregistrer_sauvegarde`) :
  - écrous, pièces, boîtes en stock : on peut s'en donner sans payer ;
  - « boîtes à retirer » après un remboursement : le jeu les retire, mais un tricheur peut les remettre (ou baisser `boitesPayees` dans sa sauvegarde pour se faire redonner des boîtes déjà reçues) ;
  - le doublement du pass : le pass lui-même est sûr (date du serveur), mais les récompenses doublées sont calculées et rangées dans la sauvegarde ;
  - le tirage des pièces d'une boîte payée se fait dans le navigateur (`tirerLots`) : on peut le relancer jusqu'à obtenir la pièce voulue.
- Conséquence : la triche ne vole pas d'argent (personne ne reçoit de boîte payée sans payer côté serveur), mais elle rend un achat inutile pour un tricheur, et rien n'empêche un avantage en classé.
- Pour le fermer : un **solde côté serveur** (écrous, boîtes, pièces dans une table écrite seulement par des fonctions SQL), les gains de mission réclamés par une fonction `reclamer(mission)` qui vérifie la mission et applique le ×2 du pass, le **tirage des boîtes fait par le serveur** (même table de chances), et le classé qui ne lit que ce solde serveur, jamais la sauvegarde.

## Ce que Louis devra faire lui-même (rien n'est fait)
1. Créer le compte Stripe (mode test d'abord), noter la clé test `sk_test_…` (jamais dans le dépôt ni dans le chat).
2. Installer `docs/supabase/achats.sql` dans le SQL Editor de Supabase (après relecture ou test sur une base d'essai).
3. Ne **pas** poser `PAIEMENT_MODE_REEL` (verrou du mode réel). Déployer les deux fonctions avec l'outil officiel `supabase` (`supabase functions deploy paiement-creer` et `paiement-webhook`), et poser les secrets (`supabase secrets set STRIPE_SECRET_KEY=… PAIEMENT_RETOUR_URL=…`).
4. Chez Stripe (Développeurs → Webhooks) : ajouter l'adresse de `paiement-webhook`, cocher les 6 événements listés plus haut, puis poser le `whsec_…` donné par Stripe en secret `STRIPE_WEBHOOK_SECRET`.
5. Payer en test avec la carte de test Stripe, puis rembourser depuis le tableau de bord Stripe, pour voir le pass et les boîtes arriver puis repartir.
6. Trancher la liste « À trancher » plus haut (pays, mineurs, TVA, statut) avant le mode réel ; seulement alors passer `PAIEMENT_ACTIF` à `true`, les clés en mode réel et `PAIEMENT_MODE_REEL=oui`.

# Pas de remboursement : achat définitif (26/12, branche pass-combat, rien d'installé ni de publié)

**Règle de Louis (26/12)** : les achats en euros (pass, petit paquet, gros carton) ne sont pas remboursés ; pas de retour en arrière.

## Pourquoi un simple texte ne suffit pas (Code de la consommation, L221-28 13°)
Le joueur a normalement 14 jours pour se rétracter. Pour un contenu numérique livré tout de suite, il ne perd ce droit que si
1) il donne son accord exprès pour recevoir l'achat tout de suite, 2) il reconnaît perdre son droit de rétractation,
3) il reçoit une confirmation écrite (un e-mail).

## Ce qui est fait
- **Jeu** (`src/paiement.js`, `demanderAccord`) : une seule fenêtre pour les trois produits, juste avant Stripe : produit, prix,
  « Achat définitif : ni remboursement, ni retour en arrière. Tu reçois ton achat tout de suite. » et une case **non cochée** :
  « Je veux recevoir mon achat tout de suite et je reconnais perdre mon droit de rétractation de 14 jours. » Le bouton
  « Payer X € » reste inactif tant que la case n'est pas cochée ; Annuler, Échap ou un clic à côté : rien ne part.
  Case remise à zéro à chaque achat (jamais mémorisée). Français et anglais.
- **Serveur** (`supabase/functions/_partage/achats.js`, préparé, PAS installé) : le jeu envoie `{ produit, accord, langue }` ;
  `paiement-creer` répond 400 `accord_manquant` sans accord valide (case cochée, bonne version du texte). La version du texte
  (`ACCORD_VERSION`, la même dans le jeu et le serveur : changer un texte = changer la version) et la date de l'accord (heure du
  serveur) sont gardées avec le paiement et dans les metadata Stripe. Le texte est aussi sur la page Stripe, à côté du bouton
  Payer (`custom_text[submit][message]`), et dans la description du paiement ; la page Stripe est dans la langue du joueur.
- **Base** : `docs/supabase/achats-accord.sql` (à coller APRÈS achats.sql, déjà installé) ajoute `accord_version` et
  `accord_le` à `paiements` ; `achat_noter` refuse un paiement sans accord. **Pas installé : attend l'accord de Louis.**
- Tests : `node outils/paiement-test.mjs` (cas 13), `node outils/achats-pglite.mjs D:/Outils/pglite`.

## Limite : la confirmation écrite par e-mail (3e condition) n'est PAS encore assurée
D'après la documentation de Stripe : les reçus automatiques n'acceptent pas de texte libre, et ne partent qu'en mode réel
(réglage du tableau de bord), jamais en test. Deux possibilités, à choisir par Louis :
- **Facture Stripe** : mettre le secret `PAIEMENT_FACTURE = oui` ; Stripe envoie alors une facture par e-mail avec le texte en
  pied de page (`invoice_creation`). Code prêt et testé, mais **Stripe facture cette option à part** (montant non vérifié :
  voir la page des prix de Stripe avant).
- **Notre propre e-mail** de confirmation après le paiement (service d'envoi à choisir) : non écrit.
Tant que ni l'un ni l'autre n'est en place, le joueur garde en droit ses 14 jours.

## Ce qui limite la règle, même avec l'accord
- **Produit défectueux ou non livré** : le joueur a droit à la livraison ou au remboursement (garantie légale de conformité).
- **Contestation bancaire** : la banque du joueur peut reprendre l'argent malgré la règle. C'est pourquoi `charge.refunded` et
  `charge.dispute.created` restent traités : les boîtes et les jours de pass repartent.
- On ne propose jamais de remboursement, mais un remboursement fait par Louis depuis Stripe (cas ci-dessus) est bien suivi.

# Ouverture des achats en euros : préparée, PAS ouverte (26/12, branche achats-ouverture)

## Ce qui est fait
- **Un seul interrupteur** : `VENTE_OUVERTE` (`src/paiement.js`, 26/12 soir), à `false` dans le dépôt. `PAIEMENT_ACTIF` = `VENTE_OUVERTE`
  **et** adresse `toupieroyale.fr` / `www.toupieroyale.fr` (le lien d'essai et le PC ne vendent jamais). Actif, le pass et les boîtes en euros
  se montrent sans `?achats=1` (`achatsVisibles`, `src/pass.js`) et le pass acheté compte partout. À `false`, rien ne change pour
  les joueurs ; `?achats=1` montre toujours tout. Retour de Stripe : `…?achats=1&paiement=ok|annule`, donc valable dans les deux cas.
- **Chances réelles** (`src/chances.js`) affichées d'office dans la fenêtre d'achat d'une boîte, et rappelées dans la fenêtre
  « Avant de payer », donc vues AVANT de payer.
- **Belgique** : pas de boîtes payantes (le pass reste vendable). Refus côté serveur dans `paiement-creer` : 403 `pays_interdit`.
  Supabase ne documente **aucun en-tête** donnant le pays de la connexion dans une Edge Function (recherche du 26/12 : la doc
  parle seulement de `x-sb-edge-region`, la région où tourne la fonction, pas le pays du joueur). Donc deux indices :
  1) un en-tête de pays, seulement si le secret `PAYS_ENTETE` nomme un en-tête dont la présence a été vérifiée (rien par défaut) ;
  2) le fuseau horaire de l'appareil envoyé par le jeu (`Europe/Brussels`) : facile à changer, c'est un indice, pas une preuve.
  Autres pistes, non faites : demander le pays au joueur à l'achat ; ou l'adresse IP + un service de géolocalisation (tiers, données
  personnelles). Côté jeu : message « 🇧🇪 Les boîtes payantes ne sont pas vendues en Belgique… » à la place du bouton.
- **Page Stripe : carte seulement** (`allowed_payment_method_types[0] = card`). D'après la doc Stripe, Apple Pay et Google Pay
  passent par la carte ; Klarna, Bancontact, WeChat… ne peuvent plus apparaître. Ce paramètre est celui des versions d'API
  `2026-09-30.endive` et suivantes (où `payment_method_types` est refusé) : la version du compte Stripe est **à vérifier**.
- **Pages légales** (brouillon, à faire relire) : `mentions-legales.html`, `conditions-de-vente.html`, `confidentialite.html`,
  liens depuis les fenêtres d'achat et ⚙️ Paramètres. Les données de Louis sont des trous `[À COMPLÉTER : …]`.
- **Garde-fou** : `node outils/achats-pret.mjs [dossier du site préparé]` échoue si `VENTE_OUVERTE` vaut `true` alors qu'il reste un `[À COMPLÉTER`.
- **Pages remplies (26/12 soir)** : `node outils/pages-legales.mjs <dossier du site préparé> [fichier d'informations]` copie les 3 pages
  dans ce dossier, remplit les trous depuis `D:\Projets\toupie-royale-prive\mentions-legales.txt` (hors dépôt : jamais affiché ni
  committé) et retire le noindex. Les pages du dépôt gardent leurs trous et leur noindex.
- Tests : `node outils/paiement-test.mjs` (132 contrôles, cas 14 = Belgique + carte seule) ; `node outils/achats-pglite.mjs
  D:/Outils/pglite` (80, aucun SQL changé).

## Ce qui reste, dans l'ordre (Louis)
1. Faire relire les trois pages légales, puis combler les trous (nom + « EI », adresse, SIRET, contact, mention TVA, directeur de
   la publication, hébergeurs, région des serveurs, durée de conservation, médiateur). Le médiateur est **obligatoire** : en
   choisir un inscrit sur la liste de la CECMC.
2. Redéployer `paiement-creer` **et** `paiement-webhook` (elles partagent `supabase/functions/_partage/achats.js`).
3. Belgique : décider de la source du pays (fuseau seul, ou un en-tête vérifié dans les journaux de la fonction → secret `PAYS_ENTETE`).
4. Vérifier la version d'API du compte Stripe (Développeurs) ; payer en test : la page ne doit montrer que la carte.
5. Mode réel : clés `sk_live_…`, webhook réel, `PAIEMENT_MODE_REEL=oui`.
6. `node outils/pages-legales.mjs <dossier>` puis `node outils/achats-pret.mjs <dossier>` doivent passer ; alors seulement
   `VENTE_OUVERTE = true`, `node outils/versionner.mjs`, publier (avec les pages remplies du dossier).

## Sources officielles
- Garantie légale de conformité des contenus numériques, Code de la consommation L224-25-12 à L224-25-26 :
  https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006069565/LEGISCTA000044132865/
- Ordonnance n° 2021-1247 du 29/09/2021 (garantie de conformité) : https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000044125847
- DGCCRF, FAQ des garanties : https://www.economie.gouv.fr/files/files/directions_services/dgccrf/Faq/FAQ-garanties.pdf
- Médiation de la consommation, obligations du professionnel (L612-1, coordonnées du médiateur sur le site et les CGV) :
  https://www.economie.gouv.fr/mediation-conso/vous-etes-un-professionnel/vos-principales-obligations-0
- Médiation, partie réglementaire (R612-1 à R616-2) : https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006069565/LEGISCTA000032808320/
- Stripe (pas officiel au sens de l'État, mais la source du fournisseur) : https://docs.stripe.com/changelog/endive/2026-09-30/remove-payment-method-types-checkout-sessions
- Supabase (région, pas de pays) : https://supabase.com/docs/guides/functions/regional-invocation
- Non trouvé sur service-public.fr pendant cette recherche : à compléter à la relecture.

## Retouches du 26/12 (soir)
- **Version d'API Stripe fixée** : `STRIPE_VERSION = '2026-12-16.endive'` (`supabase/functions/_partage/achats.js`), envoyée en en-tête
  `Stripe-Version` sur le seul appel à Stripe (création de la session) ; test cas 15. Champs lus par le webhook : événement (`id`, `type`,
  `livemode`, `data.object`), session (`id`, `payment_status`, `amount_total`, `currency`, `metadata`, `payment_intent`,
  `client_reference_id`), remboursement (`refunded`, `payment_intent`), litige (`payment_intent`). **Non relus un par un** dans la doc
  2026-12-16. Le webhook reçoit les événements dans la version **de son point d'entrée** (fixée à sa création, pas par notre en-tête) :
  créer le point d'entrée en 2026-12-16.endive pour que tout soit dans la même version.
- **Liens légaux de Paramètres** cachés tant que les achats ne se voient pas (`PAIEMENT_ACTIF` ou `?achats=1`). Les trois pages gardent
  `<meta name="robots" content="noindex">` ; `node outils/achats-pret.mjs` échoue si `VENTE_OUVERTE = true` et que la balise est encore là.
- **Trous remplis depuis une source** :
  - TVA : « TVA non applicable, art. 293 B du CGI » — BOFiP https://bofip.impots.gouv.fr/bofip/140-PGP.html/identifiant=BOI-TVA-DECLA-30-20-20-10-20131018
    et CGI 293 B https://www.legifrance.gouv.fr/codes/id/LEGIARTI000006304473/1992-07-03/
  - Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107 — https://www.cloudflare.com/website-terms/
  - Supabase Pte. Ltd., 65 Chulia Street #38-02/03, OCBC Centre, Singapore 049513 — https://supabase.com/terms (donnée par le chef de projet, non relue ici)
  - Stripe Payments Europe, Limited, One Wilton Park, Wilton Place, Dublin 2, D02 FX04, Irlande (entité des entreprises de l'EEE, dont la France) — https://stripe.com/legal/legal-process-guide
- **Laissé en trou** : durée de conservation des pièces comptables. L'ancienne rédaction de L123-22 (Code de commerce) dit 10 ans,
  mais la version datée du 1/1/2026 sur Légifrance ne reprend pas cette phrase : à confirmer à la relecture
  (https://www.legifrance.gouv.fr/loda/article_lc/LEGIARTI000006219327/2026-01-01). Téléphones de Cloudflare et Supabase, région des
  serveurs, transferts hors UE : pas trouvés dans une source sûre.
