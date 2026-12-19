---
name: son
description: Concevoir, régler ou corriger un son, une musique ou une ambiance de Toupie Cafard 2 (src/audio.js, WebAudio synthétisé). À lire avant de toucher aux sons, à la musique, au ronron des toupies, aux bruits du décor ou au fond sonore des bureaux.
---

# Sound design de Toupie Cafard 2

Tout le son du jeu est dans `src/audio.js`, en WebAudio. Il est **synthétisé à la volée** : aucun fichier, aucune licence. Seules exceptions : les 13 bruitages Kenney CC0 de `sons/`, joués par `son(nom)`.

Louis (17/12) : « refaire tous les sons… le bruit de fond moins désagréable… une musique de fond, des ambiances ». Il veut un jeu cosy, où « les gens se sentent bien ».

## Carte des sons

| Couche | Fonction | Remarque |
|---|---|---|
| Musique | `planifierV2` (moteur v2 du 17/12 ; v1 : `__MUSIQUE_V1`) | 4 thèmes `THEMES` (menu, atelier, partie, duel), fondus à la mesure ; choisis chaque image par `themeMusique()` (main.js) |
| Instruments | `pianoFM`, `marimba`, `pince`, `basseRonde`, `batterie(t, 'kick'/'rim'/'caisse'/'shaker'/'charley'/'claves'/'tom')` | grilles de batterie `GRILLES` (8 croches, `x` = coup) ; motif mélodique de 2 mesures qui évolue (`nouveauMotif`) |
| Ronron | `ronron(ratio)` + `ronronPointe(ratio)` | v2 = souffle filtré + trémolo + sinus grave (v1 en dent de scie : `__RONRON_V1`) ; timbre par pointe : `TIMBRES_V2` |
| Chocs | `sfx.choc(force, pan, couronneA, couronneB)` | la matière de la couronne : `MATIERE_COURONNE` → `MATIERES` |
| Âme | `sfx.ame(forme)` | signature au lancer |
| Décor | `sfx.decor(matiere, force, pan, delai)` | clic sur un objet du bureau (ambiance3d.js) ; matières en plus : papier, plante, caoutchouc, plastique |
| Bureau | `ambianceBureau(id)` | nappe + événements rares, **seulement en partie** (`null` = fondu vers le silence) |

## Règles de mixage (à respecter)

- **Rien au-dessus de −12 dB de crête** en sortie : le compresseur du bus est à −14 dB, et tout ce qui le dépasse s'écrase.
- **Le jeu passe avant la musique** : chocs et cafards écrasés > ronron > musique > ambiance du bureau. Mesures du 17/12 en partie :
  - musique seule : RMS −33 dB ;
  - avec le ronron v2 : RMS −32 dB. Avant, avec la v1 : −27 dB, ce qui couvrait tout.
- **Bandes de fréquences** :
  - grave sous 120 Hz : basse et grosse caisse seulement, sans réverbération (sinon c'est boueux) ;
  - mélodie entre 500 et 2 000 Hz ;
  - tintements et sifflements au-dessus de 2 kHz, courts.
- **Aucun son continu agressif.** Pas de dent de scie ni de carré soutenu sans filtre passe-bas : c'était le « bourdonnement désagréable ». Un son continu doit **bouger** (trémolo, filtre qui suit la rotation).
- **Rien de régulier toutes les secondes dans le fond sonore.** Un tic-tac de ce genre se lit comme des « pas de cafard » (plainte de Louis du 17/12). Les événements d'ambiance sont rares et irréguliers : 4 à 9 s, avec du hasard.
- **Quand une phase finit, tout ce qui boucle s'arrête** en fondu (ronron, nappes, événements). Il faut vérifier les sons qui « restent » en fin de partie, au bilan et dans les menus.
- **Variation** : chaque son répété change un peu de hauteur et de volume (±6 %), pour éviter l'effet mitraillette.
- **Panoramique** : le son vient de l'endroit où ça se passe (`pan` = x sur le plateau, de −1 à 1).
- Règle 5 du jeu : **ce qu'on voit explique ce qu'on entend** (la matière de la couronne, la pointe, l'objet cliqué).

## Mesurer au lieu de deviner

Dans l'onglet du jeu, après un clic (l'audio n'existe qu'après un geste) :

```js
const A = await import('./src/audio.js?v=…'); // l'URL versionnée est dans l'importmap d'index.html
await A.mesurerNiveau(4); // { creteDb, rmsDb } sur 4 s
```

Il faut comparer avant et après avec l'interrupteur de l'ancienne version (`globalThis.__MUSIQUE_V1`, `__RONRON_V1`, `__TICTAC`, `__AMBIANCE_MENUS`). Je ne peux pas écouter, donc je mesure ; et je demande à Louis d'écouter sur son PC et sur son téléphone.

## Méthode pour un nouveau son

1. Décrire l'objet réel : sa matière, sa taille, ce qui le frappe. Une petite chose donne un son aigu et court ; une grosse, un son grave et long.
2. Choisir la synthèse :
   - **modale** (partiels inharmoniques + bruit de frappe) pour les objets durs : `frappe()` ;
   - **bruit filtré** pour le papier, l'air et les feuilles : `souffle()` ;
   - **FM** pour les instruments doux.
3. Enveloppe : attaque de 2 à 6 ms pour les chocs, de 20 ms ou plus pour les instruments, et une chute exponentielle.
4. Mesurer avec `mesurerNiveau`. Tout reste dans `try/catch` : un son ne doit jamais faire planter le jeu.
5. Garder l'ancien son derrière un interrupteur (règle 3), et l'écrire dans ETAT.md.

## Sons enregistrés (si on en ajoute)

Sources CC0 seulement : Kenney, Sonniss GDC (libres de droits), freesound CC0. Il faut **demander à Louis avant chaque téléchargement** (nom du fichier, source, taille). Chaque fichier doit être noté dans `sons/LICENCE.txt`. Formats : `.ogg` ou `.mp3`, mono, 22 à 44 kHz, normalisé à −14 dB.
