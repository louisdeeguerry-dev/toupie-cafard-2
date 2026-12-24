# Mettre Toupie Royale sur Cloudflare Pages (préparé le 23/12/2026, rien n'est en ligne)

Pourquoi : le jeu aura des achats intégrés. GitHub Pages interdit un site surtout commercial ; les conditions de Cloudflare
(cloudflare.com/terms et conditions de la plateforme développeur, lues le 23/12/2026) ne contiennent pas cette interdiction.
Cloudflare se réserve le droit de changer une adresse `pages.dev`, pas un domaine à nous : le .fr est l'adresse définitive.

## Louis
1. Créer un compte gratuit : https://dash.cloudflare.com/sign-up
2. Acheter toupieroyale.fr chez OVH (Cloudflare n'affiche pas le .fr parmi les domaines qu'il vend).
3. Cliquer « Autoriser » quand Claude ouvre la page de connexion de l'outil Cloudflare.
4. Chez OVH, remplacer les serveurs DNS du domaine par les deux que Cloudflare donne.

## Claude, ensuite (chaque publication attend l'accord de Louis)
1. `npx wrangler login`, puis `npx wrangler pages project create toupieroyale --production-branch main`.
   Si le nom est pris, Cloudflare ajoute une fin au nom : le dire à Louis.
2. `node outils/versionner.mjs`, puis `node outils/preparer-site.mjs https://ADRESSE/` (dossier `site-public/`, jeu seulement).
3. `npx wrangler pages deploy site-public --project-name toupieroyale --branch main`.
4. Ajouter le domaine au compte Cloudflare, puis au projet Pages ; refaire 2 et 3 avec https://toupieroyale.fr/.
5. Supabase : Site URL = la nouvelle adresse (docs/supabase/LISEZ-MOI.md).
6. Remplacer l'ancien site GitHub par un renvoi vers la nouvelle adresse, en gardant `?ami=CODE`.

À savoir : la progression gardée dans le navigateur est liée à l'adresse ; seule celle d'un compte joueur suit un changement d'adresse.
Chez OVH : 1 an, sans DNSSEC (il bloquerait le changement de serveurs DNS), sans hébergement ni e-mail.
Cloudflare conseille Workers pour les nouveaux sites ; Pages reste proposé et donne une adresse gratuite plus courte.

## État au 24/12/2026
- **Adresse officielle : https://toupieroyale.fr/** (HTTPS ; http et www y renvoient, liens `?ami=` gardés). Même site : https://toupieroyale.pages.dev/ (projet Pages `toupieroyale`, compte Cloudflare de Louis).
- Wrangler autorisé par Louis sur le PC, droits limités : `npx wrangler login --scopes account:read user:read pages:write`.
- **Mettre à jour le site (version validée)** : tout enregistrer dans git, puis `node outils/publier.mjs` (`--essai` pour contrôler sans envoyer). Il lance les tests, refuse une version qui effacerait la progression des joueurs, envoie et compare chaque fichier en ligne. Retour arrière : tableau de bord Cloudflare → toupieroyale → Déploiements → Rollback.
- Domaine toupieroyale.fr acheté chez OVH (1 an, renouvellement automatique en déc. 2027) ; serveurs DNS : aitana et pete.ns.cloudflare.com.
- E-mail : contact@toupieroyale.fr est redirigé vers le Gmail de Louis (Cloudflare → Service de messagerie → Routage des e-mails, gratuit). Réception seulement ; mail test pas encore fait.
- Cache : Mise en cache → Configuration → « Durée de vie du cache du navigateur » = « Respecter les en-têtes existants » (24/12 ; la valeur d'origine, 4 h, gardait d'anciennes images après une mise à jour).
- Reste : Site URL Supabase, redirection de l'ancienne adresse.
