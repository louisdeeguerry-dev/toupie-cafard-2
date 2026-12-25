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
