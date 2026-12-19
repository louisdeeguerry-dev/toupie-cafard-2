# Passation — reprendre Toupie Cafard 2 avec ChatGPT / Codex (19/12/2026)

But : continuer le travail sans Claude (crédits épuisés), avec ChatGPT / Codex, sans rien perdre.
Tout ce qui compte est dans le dépôt GitHub `louisdeeguerry-dev/toupie-cafard-2` (branche `main`), pas dans une conversation.

## 1. Démarrer
1. Ouvrir le dossier `D:\Projets\toupie-cafard-2` dans Codex (ou le dépôt GitHub dans ChatGPT).
2. Codex lit tout seul **`AGENTS.md`** (mêmes règles que CLAUDE.md, adaptées : sous-agents, `.agents/skills/`).
   Le hook `.codex/hooks.json` → `.codex/hooks/recuperer-depots.sh` met à jour les dépôts liés (lecture seule).
3. Premier message conseillé :
   > Tu es le chef de projet de Toupie Cafard 2. Lis AGENTS.md puis la section « REPRISE RAPIDE » d'ETAT.md, et rien d'autre.
   > Réponds en 5 lignes : où en est le jeu, et ce qui reste ouvert.
4. Pour un spécialiste : « Tu es l'Équilibreur (ou Artiste, Testeur, Développeur). Lis roles/TRONC-COMMUN.md et roles/EQUILIBREUR.md, rien d'autre. »

## 2. Fichiers partagés par les deux outils
| Quoi | Où |
|---|---|
| Règles | `CLAUDE.md` (Claude) = `AGENTS.md` (Codex) — garder les deux à jour ensemble |
| État du jeu | `ETAT.md` (section « REPRISE RAPIDE » en tête) |
| Journal unique | `PROMPTS.md` (fins de ligne **CRLF**, entrée ajoutée **en fin de fichier**) → `journal.html` (téléphone) |
| Mémoire des spécialistes | `roles/TRONC-COMMUN.md`, `EQUILIBREUR.md`, `ARTISTE.md`, `TESTEUR.md`, `DEVELOPPEUR.md` |
| Savoir-faire | `.claude/skills/` (Claude) = `.agents/skills/` (Codex) : son, blender-script, jeu-threejs, equilibrage-incremental |
| Anciennes règles | `docs/INTERRUPTEURS.md` (`globalThis.__XXX`), refait par `node outils/interrupteurs.mjs` |
| Notes entre sessions | `docs/notes-sessions/` |

## 3. Commandes utiles (vérifiées le 19/12)
- Jeu en local : `node outils/serveur-local.js` → http://localhost:8123
- Tournoi de bots : `node tests/equilibrage/tournoi-strategies.mjs [parties=400] [niveau=3] [jeu|reel]` (long : en arrière-plan, ne lire que la synthèse)
- Recherche de l'atelier : `node tests/recherche-atelier.mjs`
- Emboîtement des pièces : `outils/emboitement/controle.mjs` (dans l'onglet du jeu)
- **Publier** : `node outils/versionner.mjs` (anti-cache + journal.html) → commit → `git push origin main` → `git push origin main:gh-pages`
- Jeu en ligne : https://louisdeeguerry-dev.github.io/toupie-cafard-2/ — journal : …/journal.html

## 4. Pièges connus
- Dépôt partagé : **jamais** de `git stash`, `--autostash`, `reset`, ni de changement de branche ; `git add` de ses propres fichiers seulement.
- Ne pas faire travailler Claude et Codex **en même temps** sur le dépôt (ils écrivent les mêmes fichiers).
- Ne jamais rien supprimer (règle 3) : une entrée de PROMPTS.md effacée le 18/12 a été restaurée le 19/12.
- Équilibrage **uniquement** par la table `POINT` (src/data/pieces.js) et `calculer()` (src/stats.js) ; raisonner par stat.
- Tout chiffre donné à Louis est vérifié (code + mesure), sinon « non vérifié ».
- Ne jamais commiter `.claude/settings.local.json`, `__pycache__`, `tests/equilibrage/sorties/`.
- `outils/excel-stats.mjs` est cassé (STATS.xlsx pas à jour) ; ne pas s'y fier.

## 5. Questions en attente de Louis
- Avis sur les sons organiques et sur les pièces 3D finies (à regarder en ligne).
- Compenser ou non les ~15 % de cafards tués en moins depuis la Glisse de base faible.
- Vérification en vraie physique de la Jumelle à 1,07 (proposée, non lancée).
