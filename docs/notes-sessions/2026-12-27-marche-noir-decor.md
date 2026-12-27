# 27/12/2026 — Décor du marché noir (Artiste → chef de projet, Développeur)

Branche `marche-noir-decor`, partie de `marche-noir` (`9ee5e1e`). Non publié. Aucun crédit Meshy.

## Ce qui a été fait
- **Étal 3D** (`src/etalNoir.js`) : trappe sous le comptoir, rideaux, lanterne, tiroir à quatre cases avec les 4 pièces du jour. Réglette à la couleur de la rareté. Pièce éteinte et médaille ✓ (déjà achetée) ou MAX (niveau maximum). Le tiroir se referme pour changer de pièces.
- **Modèle** : `outils/blender/etal.py`, puis `outils/blender/etal-finition.mjs` → `assets/boutique/etal.glb`, `etal.webp`, `etal-512.webp` (téléphone).
- **Carte** : fond, rideaux et feston en images (`outils/boutique-carte-marche.mjs`), titre doré. Textes, prix et boutons inchangés.
- **Marchand** : le gobelin voleur déjà dans la boutique ; il se redresse quand la souris vise l'étal.

## Fichiers du Développeur touchés (à surveiller à la fusion)
- `src/marcheNoir.js` : une seule fonction ajoutée, `etatMarche()`, lecture seule. Rend `null` (fermé) ou `[{ id, rarete, niveau, etat: null | 'deja' | 'max' }]`.
- `src/main.js` : 2 imports, `brancherEtal(etatMarche)`, et le clic : `'marche'` appelle `versCarteMarche()` au lieu de `proposerAchat`.
- `index.html` : styles `.carte-marche`, `.mn-decor`, `.mn-tete b`, `.mn-piece` (fond) et `.mn-appel`.
- Non touchés : `src/marcheLivraison.js`, la fiche d'achat, les fichiers serveur.

## À faire avant de publier
- `node outils/versionner.mjs` (nouveau module `src/etalNoir.js`, chargé par `import()` : il doit être dans la carte d'imports).

## À savoir
- Marché ouvert, la caméra de la boutique cadre plus bas ; fermé, le cadrage est celui d'avant.
- Défaut déjà présent dans `marche-noir`, non corrigé ici : `vignettes()` (`src/marcheNoir.js`) redessine les 4 images à chaque ouverture de la boutique, dans un second WebGL. À-coup mesuré : environ 240 ms marché ouvert, 60 ms marché fermé. Piste : ne vider `st.images` que si l'étal ou un niveau a changé.
