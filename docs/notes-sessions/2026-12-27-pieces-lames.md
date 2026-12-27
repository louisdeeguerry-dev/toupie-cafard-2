# 7 pièces des Lames déployables : formes prêtes, à brancher (Artiste, 27/12/2026)

Branche `pieces-lames`, partie de `achats-ouverts` (`23687d7`). Modèles : `outils/blender/pieces7.py`. Aucune donnée ajoutée : sans les lignes ci-dessous, le jeu ne change pas.

## Ce que le Développeur doit brancher
1. `src/data/pieces.js` : 7 lignes. L'identifiant et la forme doivent être exactement ceux-ci ; points et textes : `docs/LAMES-DEPLOYABLES-VALEURS.md`, partie 5.

| id | slot | nom | rarete | forme | couleur |
|---|---|---|---|---|---|
| `couronne-canif` | couronne | Couronne canif | rare | canif | 0xb5160f |
| `couronne-eventail` | couronne | Couronne éventail | epique | eventail | 0x7d4fd0 |
| `couronne-faucheuse` | couronne | Couronne faucheuse | legendaire | faucheuse | 0x54427f |
| `ame-parapluie` | ame | Âme parapluie | rare | parapluie | 0x2468c8 |
| `ame-libellule` | ame | Âme libellule | epique | libellule | 0x17a398 |
| `base-masselottes` | base | Base à masselottes | rare | masselottes | 0x2f6f73 |
| `base-tiroirs` | base | Base à tiroirs | epique | tiroirs | 0xa5622f |

2. Traductions des noms et des textes.
3. `node outils/versionner.mjs` avant de publier : un nouveau module, `src/lamesFormes.js`, doit recevoir son empreinte (le script parcourt déjà tout `src/`).
4. Pas de skin mythique pour ces pièces : `SKINS` (src/skins.js) n'a pas d'entrée pour elles. À vérifier : ce que la boîte de skins fait d'une pièce sans entrée.
5. Icônes : rien à brancher. L'interface montre l'icône de l'emplacement et l'image 3D de la pièce, comme pour les 8 pièces du Coup de pouce.

Déjà fait dans la branche : noms des modèles et fabriques (`src/topMesh.js`), allure des sabres (`src/lamesFormes.js`, `src/physics.js`), sons (`src/audio.js` : choc des 3 couronnes, lancer des 2 âmes).

## Allure des sabres
- Les lames qui touchent restent celles de la stat. Leur allure suit la pièce : canif, feuille d'éventail, faux (3 au lieu de 4), pan de parapluie, aile, sabre à talon de laiton, lame plate de tiroir.
- Une seule allure à la fois : la couronne d'abord, puis l'âme, puis la base.
- Les couronnes montrent leurs lames rangées en atelier ; en jeu, les vraies les remplacent. Les poids de la Base à masselottes glissent vers l'extérieur avec la rotation.
- Sans pièce de cette famille, les sabres sont ceux déjà publiés (mêmes sommets, vérifié sur 12 cas).

## Mesures
- Portée de 0,5 à 15 cm, rotation de 0 à 150 %, un échantillon de couronnes, bases et âmes, plus de 7 000 cas : lame ouverte juste à 0,8 mm près. Presque arrêtée (0 et 12 % de rotation), elle dépasse la portée d'au plus 2,2 mm (faucheuse) ; 1,3 mm pour le sabre publié.
- Emboîtement avec les autres pièces : aucune traversée. Les 111 pièces existantes sont inchangées.
- Création d'une toupie : environ 2 ms. Mouvement des lames : 0,06 ms par toupie et par image, contre 0,005 pour le sabre publié. Au plus 7 appels de dessin.
- `tests/lames-deployables.mjs` passe. 0 erreur dans la console : atelier, collection, boîtes, gobelins (PC et téléphone), duel (PC).
- Non vérifié : fluidité sur un vrai téléphone, duel en ligne entre deux appareils, sons à l'oreille.
