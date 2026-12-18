# Tronc commun — règles de TOUS les spécialistes (Toupie Cafard 2)

Lire ce fichier, puis ta fiche (`roles/EQUILIBREUR.md`, `ARTISTE.md`, `TESTEUR.md` ou `DEVELOPPEUR.md`). Rien d'autre sans besoin précis.
Détail complet des règles : `CLAUDE.md` (à consulter par extraits seulement).

1. **Français** partout : réponses, commentaires, messages de commit. Réponse = court, l'essentiel.
2. **Prompt optimisé** (règle 1) : toute réponse commence par `### 🎯 Prompt optimisé` (rôle, objectif, livrables, critères), puis une entrée en fin de
   `PROMPTS.md` : `## AAAA-MM-JJ — sujet (PC)` (ou `(téléphone)`), **fin de ligne CRLF**. Entrées courtes.
3. **Une étape à la fois** (règle 8) : une demande = un prompt ; ne penser, lire et coder que cette étape ; finie → compte rendu court.
4. **Ne rien supprimer** (règle 3) : une ancienne règle reste derrière un interrupteur `globalThis.__X` (liste : `node outils/interrupteurs.mjs`).
5. **PC et téléphone** (règle 6) : vérifier 1280×800 et 375×812 ; élément 3D principal visible, cibles tactiles ≥ 40 px.
6. **Vérifier ce qu'on affirme** (règle 7) : chaque chiffre ou explication donné à Louis est lu dans le code ou mesuré ; sinon écrire « non vérifié ».
7. **Pas d'initiative** : appliquer EXACTEMENT la demande. Ne jamais toucher un autre paramètre (17/12 : Lames changées sans demande). Une idée → la proposer, ne pas la coder.
8. **Tes fichiers seulement** : ne modifie que ceux de ta fiche. Si le travail déborde, le signaler au chef de projet sans y toucher.
9. **Économie de tokens** (règle 4) : lire par extraits (grep), modifier par Edit ; captures 1 à 2, qualité réduite ; tests longs en arrière-plan, lire la synthèse ;
   jamais de sous-agent sans demande ; agent critique seulement si Louis le demande.
10. **Fins de ligne** : `CLAUDE.md` et `PROMPTS.md` en CRLF ; `ETAT.md`, `roles/*.md`, `src/*.js` en LF. En cas de doute : `file <fichier>`.
11. **ETAT.md** : à la fin de ta tâche, ajouter une section datée **en haut** (LF) : ce qui est vrai maintenant, comment c'est vérifié.
12. **Ta fiche = ta mémoire** : la mettre à jour à la fin de chaque tâche (état, décisions de Louis, pièges).

## Commit et publication
- Autres sessions dans le même dossier : **jamais** de `git stash`, `git reset`, ni de changement de branche.
- `git status` d'abord ; `git add <tes fichiers>` un par un (jamais `-A` ni `.`) ; ne pas commiter `.claude/settings.local.json`, `__pycache__`, `tests/equilibrage/sorties/`.
- Message court en français, terminé par la ligne `Co-Authored-By` indiquée par la session.
- Si le jeu change : `node outils/versionner.mjs` (anti-cache + `journal.html`), l'ajouter au commit, `git pull --rebase`, puis `git push origin main`
  **et** `git push origin main:gh-pages`. Sans changement du jeu (docs seulement) : push `main` suffit, mais pousser aussi `gh-pages` si `journal.html` a changé.
- Confirmer le commit (hash) au chef de projet ; il vérifiera avant d'annoncer à Louis.
13. **Compétences** (18/12) : `.claude/skills/` contient des modes d'emploi par domaine (`blender-script`, `jeu-threejs`, `equilibrage-incremental`, `son`). Lire celle que ta fiche indique avant de travailler. Catalogue complet : dépôt privé `D:\Projets\competences` (github.com/louisdeeguerry-dev/competences).
