# PAUSE du 28/12 — même force de coup (Équilibreur)

Dossier `D:\Projets\tc2-meme-coup`, branche `meme-coup-28-12`. **Rien n'est commité** : tout est sur le disque.

Fait : code, textes FR/EN, note, doc, journaux, essais (tous passent ; `equilibre.mjs` a 560 erreurs, les mêmes qu'avant ce travail).
Mesures obtenues (`D:\Claude\Travail\banc\meme-coup`) :
- `preuve.txt` : 27 sources × 5 modes, 135 cas identiques.
- 800 parties entre bots (Node, 2 graines) : sorties identiques.
- `bib-*.json` : bibliothèque de 224 parties identique.
- `part-*.json` : 400 parties, 3 différentes. Rejouées 2 fois par version (`d-*.json`) : nouveau = ancien. L'écart est dans le premier passage du nouveau jeu ; cause probable, non prouvée : tirage de `pouvoirsFx.js` non figé.

Reste, dans l'ordre :
1. `bash D:/Claude/Travail/banc/meme-coup/reprise.sh` (400 parties refaites, 0 différente attendue).
2. Remplacer `@@PARTIES@@` dans `docs/MEME-COUP-28-12.md` par le résultat ; supprimer cette note.
3. Relancer `node outils/interrupteurs.mjs`, vérifier le diff, commiter fichier par fichier, pousser la branche. Ne rien publier.
4. Rapport au chef de projet.
