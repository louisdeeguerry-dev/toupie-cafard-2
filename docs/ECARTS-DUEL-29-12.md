# Écart de stats plus marqué au contact (29/12)

**Dosage provisoire : écart d'attaque × 2, Inertie × 5 au contact.** Actif seulement avec les réglages du 29/12 (partie d'essai). Ancien jeu : `globalThis.__ECARTS_AVANT_29_12 = true`. Autre dosage à l'essai : `globalThis.__ECARTS = { attaque: 3, defense: 7 }`.

Demande de Louis : « il faut juste que lors des contacts, la différence de stats soit un petit peu plus marquante, c'est tout ».

## La règle
- **Attaque** (`ecartAttaque`, src/combat.js) : dans un coup, ce que la toupie a en plus ou en moins de la toupie de base (Lames, Poids, Élan, Rotation) compte × 2. Élan et Rotation comptent selon ce qu'il en reste au moment du coup. Deux toupies de base se frappent exactement comme avant, même ralenties. Même formule contre les gobelins.
- **Défense** (`partRecue`) : l'Inertie retire 5 fois plus aux coups d'une toupie. Ni l'usure, ni les murs, ni les gobelins ne changent.
- Rien d'autre n'a bougé : ni force des coups, ni usure, ni vie des gobelins, ni prix, ni points.

## Cause
Sans ce réglage, l'usure fait 72 à 79 % de la rotation perdue en duel et les coups environ 20 %, avec environ 2 contacts. À 60 ou 120 💰, l'Inertie gagnait déjà 62 à 71 % contre une toupie d'argent sans aucun effet au contact : c'est l'usure un peu plus lente qui donnait ces victoires, avec 1 % de reste.

## Mesures (vraie physique, joueurs forts ; ± 3 à 5 points)

| | Avant | × 1,25 (Inertie × 3) | × 1,5 (× 4) | **× 2 (× 5)** | × 3 (× 7) |
|---|---|---|---|---|---|
| Cas de Louis, mis / reçu par coup | 7,7 / 5,7 | 8,2 / 5,4 | 8,6 / 5,2 | **9,5 / 5,0** | 11,3 / 4,6 |
| Montage d'attaque niveau 5 contre base : victoires | 68 % | 74 % | 77 % | **86 %** | 95 % |
| … duels nuls ou sous 2,5 % | 77 % | 75 % | 69 % | **41 %** | 12 % |
| Montage le plus fort (garde-fou) : victoires / reste | 92 % / 8 | 93 % / 8 | 95 % / 9 | **95 % / 9** | 96 % / 11 |
| Forte contre argent : nuls / 0-2 % / reste | 10 / 53 / 2 | 9 / 45 / 3 | 8 / 40 / 3 | **5 / 36 / 4** | 5 / 27 / 6 |
| Pièces au hasard : nuls / 0-2 % / reste | 8 / 34 / 4 | 7 / 33 / 4 | 7 / 32 / 5 | **7 / 30 / 5** | 6 / 26 / 6 |
| Toupies identiques : nuls (normal) | 24 | 23 | 23 | **24** | 24 |
| Durée, pièces au hasard | 16,1 s | 16,3 | 16,1 | **16,1** | 15,8 |
| Un achat d'avance : Lames / Poids / Élan / Rotation / Inertie | 61/56/56/57/59 | 64/58/61/60/65 | 66/60/65/62/67 | **69/65/67/65/68** | 72/70/69/69/69 |
| Lames contre Inertie, 60 / 120 💰 | 49 / 49 % | non mesuré | 47 / 47 | **51 / 52** | 64 / 68 |
| Lames contre argent, 60 / 120 💰 (reste) | 64 / 65 (1/1) | non mesuré | 70 / 66 (1/1) | **71 / 68 (1/2)** | 75 / 76 (2/3) |
| Inertie contre argent, 60 / 120 💰 (reste) | 65 / 74 (1/1) | non mesuré | 65 / 78 (1/1) | **66 / 78 (1/1)** | 67 / 78 (1/2) |
| Reste selon les contacts : 0-1 / 2 / 3 et + | 3 / 3 / 4 | 3 / 3 / 4 | 3 / 4 / 5 | **3 / 5 / 5** | 4 / 7 / 6 |
| Gobelins tués, toupie d'attaque (étapes 1 à 20) | 1 | non mesuré | × 1,00 à 1,09 | **× 1,00 à 1,15** | × 1,00 à 1,24 |
| Gobelins tués, toupie d'argent | 1 | non mesuré | × 0,96 à 1,02 | **× 0,94 à 1,02** | × 0,85 à 1,06 |

## À savoir
- Un achat d'avance dépasse un peu les 65 % voulus en × 2 (65 à 69 %), mais le gagnant ne garde qu'environ 1 %. × 1,5 les respecte presque (60 à 67 %) mais se voit peu.
- Un seul achat d'avance finit toujours serré : trois points restent un petit écart. À l'étape 7 et plus, forte contre argent reste serrée (60 % à 0-2 % en × 2, contre 71 %).
- Une toupie qui évite les contacts reste protégée : avec 0 ou 1 contact, le reste du gagnant ne change pas.
- Les toupies d'attaque tuent un peu plus de gobelins en fin de partie (jusqu'à + 15 %). Rien n'est compensé.
- Les bots estiment encore leurs duels avec les anciens poids (`POIDS_DUEL`) : à recaler avec la valeur finale.
