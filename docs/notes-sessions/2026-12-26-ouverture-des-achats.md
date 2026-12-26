# Ouverture des achats en euros : préparation du code (26/12/2026)

Demande de Louis : « J'aimerais qu'on finisse maintenant là l'histoire des achats. »
But : quand Louis aura rempli ses 4 informations et collé ses 2 clés, il ne reste qu'à passer un interrupteur et publier.

## Départ
Branche neuve `achats-prets` (worktree `D:\Projets\tc2-achats-prets`) depuis `mode-bots` (`556a7df`, en ligne), puis fusion de
`origin/achats-ouverture` (`6b7663d`) : essai de fusion fait, aucun conflit.

## À faire
1. **Informations de Louis hors du dépôt** (dépôt public). Elles sont dans `D:\Projets\toupie-royale-prive\mentions-legales.txt`
   (lignes `Nom et prénom =`, `Adresse =`, `SIRET =`, `Téléphone =`). Ne jamais les afficher, les journaliser ni les committer.
   Nouveau `outils/pages-legales.mjs` : `node outils/pages-legales.mjs <dossier du site préparé> [fichier d'informations]` copie les
   3 pages légales dans ce dossier, remplace les trous (nom suivi de « EI » ; directeur de la publication = même nom), retire
   `noindex`, protège les caractères HTML. Il échoue (code 1), sans dire les valeurs, s'il manque une ligne, si le SIRET n'a pas
   14 chiffres ou une clé fausse, ou s'il reste un `[À COMPLÉTER`. Les pages du dépôt gardent leurs trous et leur `noindex`.
2. **Interrupteur** : `src/paiement.js`, une constante `VENTE_OUVERTE = false` ; `PAIEMENT_ACTIF` = `VENTE_OUVERTE` **et** adresse
   `toupieroyale.fr` ou `www.toupieroyale.fr`. Le lien d'essai et le PC ne vendent donc jamais. Garder l'accès d'essai `?achats=1`.
   Adapter `outils/achats-pret.mjs` : avec un dossier de site préparé, il contrôle les pages remplies de ce dossier.
3. **Supabase dans les mentions légales** : l'hébergeur du site est Cloudflare (nom, adresse, téléphone déjà là). Supabase est
   présenté comme prestataire de la base de données ; retirer le trou « téléphone de Supabase », sans rien inventer.
4. **Bouton de paiement** : mots de la loi, « Commander avec obligation de paiement » avec le prix, sur 2 lignes si besoin
   (source : https://entreprendre.service-public.gouv.fr/vosdroits/F23455). Lisible à 360 px, cible d'au moins 40 px. Anglais aussi.
5. **Confidentialité** : ajouter que le pseudo est gardé une dizaine de minutes pendant la recherche de joueurs.
6. **Liens des pages légales** lisibles sur leur fond (contrôler le lien du courriel).
7. **Mode normal** (`src/progression.js`, MODES) : la description parle d'entraînement, ce qui est maintenant le rôle de « Contre des
   bots ». Nouveau texte : « En ligne, pour le plaisir : pas de rang en jeu. » Anglais aussi.

Ne pas toucher : prix, contenu des boîtes, code serveur, SQL. Rien sur la vraie base ni chez Stripe.

## Contrôles
- `node outils/paiement-test.mjs`, `node outils/achats-pglite.mjs D:/Outils/pglite`, `tests/recherche-factice.mjs`.
- `pages-legales.mjs` avec un faux fichier d'informations dans le dossier temporaire : cas bon, ligne vide, SIRET faux.
- `VENTE_OUVERTE = true` essayé localement seulement : visible si l'adresse est celle du site (adresse simulée), caché sinon.
- 4 captures au plus : fenêtre d'accord et mentions légales remplies (fausses données), PC 1000×650 et téléphone, dans
  `apercus/achats-prets/`.

Rendre : commit poussé avec `VENTE_OUVERTE = false`, résultats, ce qui n'est pas vérifié. Ne pas publier.
