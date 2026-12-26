# Consigne : Traînée de feu proportionnelle, Perte de vitesse, Coup de pouce en %, grande passe (26/12, soir)

Demandes de Louis, une étape à la fois, dans cet ordre, APRÈS la toile et les pièges (`toile-pieges`).

## Étape 1 : la Traînée de feu change de règle (Équilibreur, tout de suite après la toile)
**Louis, mot pour mot** : « la trainée de feu doit faire des dégats en fonction du poid de la toupie de sa rotation et de ses lames, la propagation elle va dépendre forcément de la vitesse de déplacement. calcule pour que ce soit équilibré. »

- Dégâts d'une flamme = référence × (poids ÷ poids de base) × (rotation ÷ rotation de référence) × (lames ÷ lames de base) : linéaire dans chacun. Il s'agit de la toupie qui POSE le feu.
- Rotation : celle du moment où la flamme est POSÉE (choix du chef de projet : le feu garde la force qu'il avait en naissant). La rotation de référence est à définir et à écrire dans la fiche.
- Point de départ : la toupie de référence garde environ 6 PV/s et 8 %/s par passage ; à régler par la mesure.
- Gardé : les points de Feu allongent la durée ; deux passages = deux fois les dégâts (chaque passage avec la force de SES flammes).
- Propagation : déjà le cas, une flamme tous les 3 cm parcourus (`physics.js:425`). Ne rien ajouter ; vérifier qu'une toupie rapide couvre bien plus de terrain.
- Pièges à éviter : ne pas revenir à l'ancien excès (41 %/s à 10 points) ; à 20 points la version en ligne gagne déjà 76 % des duels contre 66 pour le Critique ; attention au cumul Poids + Rotation + Lames, déjà forts en choc. Régler par la référence et `POINT.feu`.
- Interrupteur pour retrouver les dégâts fixes (`f1cf0bb`). Bots, fiche de la stat, aide FR et EN à jour.
- Mesures attendues, en vraie physique : duels et gobelins à 5, 10 et 20 points, toupie légère / moyenne / lourde, face à au moins deux autres stats d'attaque.

## Étape 2 : la Perte de vitesse (Équilibreur)
**Louis, mot pour mot** : « La perte de vitesse atteint trop rapidement 0% diminuer la diminution de perte de vitesse (donc augmenter la valeur de la perte de vitesse par rapport au points) (ne pas changer le coût en boutique mais changer le rapport de réduction) »

- Mesuré ce soir sur `f1cf0bb` : 3,33 %/s sans point ; 3,17 à 10 ; 2,51 à 50 ; 1,69 à 100 ; 0 à 203 points d'Endurance (315 points d'Inertie seule).
- Baisser `POINT.endurance` seulement. Le prix en boutique ne bouge pas. Toujours linéaire.
- D'abord mesurer jusqu'où montent les points d'Endurance dans de vraies parties (pièces + achats + surplus de Blocage + Inertie), et ce qui fait tomber à 0. Viser : 0 % seulement dans des parties exceptionnelles.
- Dire si l'Endurance devient trop faible face aux autres à points égaux. Ne pas toucher à l'Inertie sans le signaler.

## Étape 3 : le Coup de pouce (règle : Développeur ; valeurs : Équilibreur)
**Louis, mot pour mot** : « Le coup de pouce doit être en % de l'élan de base » ; « La toupie de base doit avoir un coup de pouce moyen »

- Force du Coup de pouce = X % de l'élan de lancer de la toupie. X est affiché en %.
- Toute toupie a un Coup de pouce MOYEN, sans aucun point ; les points et les pièces l'augmentent ou le baissent, en linéaire, jamais sous 0.
- La direction et l'addition des élans ne changent pas (`2026-12-26-coup-de-pouce.md`).
- À points égaux, toujours moins fort que l'Élan. Attention : des points d'Élan augmentent aussi le Coup de pouce, à compter dans la mesure.

## Étape 4 : la grande passe d'équilibrage (Équilibreur, en dernier)
**Louis, mot pour mot** : « Refaire une grande passe d'équilibrage »

- Quand les étapes 1 à 3 sont stables, avec les points des 8 pièces du Coup de pouce. La faire avant obligerait à la refaire.
- Méthode de la règle 5 bis : stat par stat, à points égaux, on monte ET on baisse, seulement par la table `POINT` ; Prime, Combo et Trèfle doré suffisent chacun seul ; pas d'argent qui s'emballe.
- Livrer un tableau avant → après et ce qui n'a pas été mesuré. Je relis avant toute publication.

**À reprendre dans la grande passe** : la toile d'une toupie Toile 40 + Lames 30 est devenue PLUS forte qu'avant (−45 % de vitesse et −35 points de rotation, contre −25 et −12,5) ; trois toiles la font tomber. Louis trouvait déjà la toile trop dure.
