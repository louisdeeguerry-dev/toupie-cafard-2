# Idées de nouvelles pièces (26/12, Équilibreur)

**Propositions seulement** : rien n'est codé, aucune valeur n'a changé. Points calculés sur la version en ligne
(`gh-pages`, b8ce8e0), au niveau 1. Force en partie et en duel : **non mesurée** pour les 8.

## Ce qui manque aujourd'hui (95 pièces)

| Emplacement | Pièces | Constat |
|---|---|---|
| Âme | 25 | le plus fourni : aucune proposition ici |
| Couronne | 21 | fourni |
| Base | 17 | rien pour le Diamètre, le Combo n'y est qu'une miette |
| Pointe | 17 | rien pour la Vitalité ni le Tourbillon |
| Ressort | 8 | pauvre : Élan, Rotation, Précision, un Rebond |
| Engrenage | 7 | le plus pauvre : Rotation ou Précision, plus l'Engrenage double (deux toupies) |

- **Stats portées par une seule pièce** (au moins 1 point avant réduction ×0,6) : Équilibre, Glisse, Diamètre, Combo, Trèfle doré,
  Multi-lancer. **Par deux** : Tourbillon, Arc, Laser, Vitalité, Blocage, Prime, Second souffle.
- **Style sans pièce** : aucune pièce du lanceur n'aide une toupie d'attaque spéciale (feu, arc, laser, toile).
- **Trois pièces identiques en points** : Grand engrenage (rare), Engrenage turbo (épique) et Ressort souple (commune) donnent toutes
  Rotation +0,84, Élan −0,34, Précision −0,50.
- **Le lanceur pèse moins que la toupie** : 0,37 à 1,21 point de bonus par pièce, contre 1,60 pour la plupart des pièces de toupie. Le jeu
  rabote les gros malus de Rotation, d'Élan et de Précision, et baisse le bonus d'autant.

## Les 8 idées, par ordre d'intérêt

Aucune ne demande de stat nouvelle. Bonus = malus pour chacune : la rareté ne donne pas plus de points.

| # | Pièce | Emplacement, rareté | Bonus | Malus | Gobelins / duel / argent |
|---|---|---|---|---|---|
| 1 | Ressort dynamo | ressort, épique | Arc +0,71 | Rotation −0,37, Élan −0,34 | oui / oui / non |
| 2 | Base soucoupe | base, commune | Diamètre +1,00, Équilibre +0,60 | Rebond −1,00, Glisse −0,60 | oui / un peu / non |
| 3 | Pointe retournable | pointe, légendaire | Vitalité +1,10, Rebond +0,50 | Équilibre −1,00, Endurance −0,60 | non / oui / non |
| 4 | Engrenage briquet | engrenage, épique | Feu +0,63, Critique +0,21 | Précision −0,50, Élan −0,34 | oui / oui / non |
| 5 | Engrenage conique | engrenage, rare | Équilibre +0,44, Précision +0,27 | Rotation −0,37, Élan −0,34 | un peu / oui / non |
| 6 | Pointe hélice | pointe, rare | Tourbillon +1,46 | Endurance −0,80, Glisse −0,66 | oui / non / indirect |
| 7 | Couronne à masselottes | couronne, épique | Inertie +0,90, Endurance +0,70 | Équilibre −0,80, Rebond −0,80 | un peu / oui / non |
| 8 | Base compte-tours | base, rare | Combo +1,60 | Inertie −0,90, Poids −0,70 | non / non / oui |

La dernière colonne vient du rôle des stats, pas d'une mesure.

### 1. Ressort dynamo
- **Effet** : en se détendant, il charge la toupie, qui lance de petits éclairs.
- **Forme** : fil de cuivre enroulé autour d'un aimant. L'aimant freine la détente : moins de rotation et moins d'élan.
- **La plus proche** : Bobine Tesla (âme). **Chiffre calculé** : Arc de 0 à 7,6 % au niveau 1.
- **Risque : moyen.** Trois pièces d'Arc deviendraient cumulables (âme, couronne, ressort). À mesurer ensemble au niveau 5.
- **Travail** : simples points + dessin 3D.

### 2. Base soucoupe
- **Effet** : une toupie plus large et mieux posée, qui touche plus de gobelins.
- **Forme** : disque plat et bas, comme les toupies de combat malaises en forme d'assiette. Le bord bas cogne le mur (Rebond −) et la
  grande surface frotte (Glisse −).
- **La plus proche** : Base aimantée ; pour la taille, Couronne cerceau. **Chiffre calculé** : rayon de 5,29 à 5,65 cm.
- **Risque : moyen.** Très large si on l'ajoute à la Couronne cerceau.
- **Travail** : simples points + dessin 3D.

### 3. Pointe retournable
- **Effet** : la toupie a une pointe de secours, donc plus de vie.
- **Forme** : boule arrondie en bas et tige utilisable en haut, comme la vraie toupie qui se retourne toute seule. C'est le frottement qui la
  retourne (Endurance −), et elle penche facilement (Équilibre −).
- **La plus proche** : Pointe à ressort ; pour la vie, Base cœur de réserve. **Chiffre calculé** : +14 points de vie.
- **Risque : faible à moyen.** Trois pièces de Vitalité cumulables (âme, base, pointe).
- **Travail** : simples points + dessin 3D. La voir se retourner vraiment demanderait du nouveau code ; ce n'est pas nécessaire.

### 4. Engrenage briquet
- **Effet** : ses dents font des étincelles au lancer, la toupie part enflammée.
- **Forme** : roue striée qui frotte une pierre à feu, comme un briquet. Le frottement prend de l'élan et fait trembler le lancer (Précision −).
- **La plus proche** : Âme de flamme.
- **Risque : moyen.** Quatre emplacements porteraient du Feu (âme, base, pointe, engrenage).
- **Travail** : simples points + dessin 3D.

### 5. Engrenage conique
- **Effet** : la toupie part bien droite et vacille moins.
- **Forme** : deux roues en cône qui transmettent la rotation à angle droit, l'axe reste vertical. Ce renvoi perd de la force (Rotation −, Élan −).
- **La plus proche** : Engrenage horloger.
- **Risque : faible.** Le danger est plutôt qu'elle soit trop faible, comme tout le lanceur.
- **Travail** : simples points + dessin 3D.

### 6. Pointe hélice
- **Effet** : elle brasse l'air au ras du plateau et attire les gobelins.
- **Forme** : pointe à rainures en spirale. Brasser l'air la freine (Endurance −, Glisse −).
- **La plus proche** : Âme cyclone, presque les mêmes stats mais dans un autre emplacement.
- **Risque : moyen.** Attirer plus de gobelins rapporte plus d'argent. En duel, le Tourbillon peut toujours attirer un adversaire qui tape plus fort.
- **Travail** : simples points + dessin 3D.

### 7. Couronne à masselottes
- **Effet** : ses poids s'écartent quand elle tourne vite et gardent la rotation.
- **Forme** : petits poids sur des bras à ressort. Ils bougent, donc l'axe tremble (Équilibre −), et ils amortissent les chocs (Rebond −).
- **La plus proche** : Anneau d'inertie. **Risque : faible**, mais elle ressemble à des pièces existantes.
- **Travail** : simples points + dessin 3D. Une inertie qui change vraiment avec la vitesse demanderait du nouveau code.

### 8. Base compte-tours
- **Effet** : elle compte les gobelins écrasés à la suite, le Combo paie mieux.
- **Forme** : base creuse avec une roue à chiffres visible. Le creux l'allège (Poids −, Inertie −).
- **La plus proche** : Pointe pivot. **Chiffre calculé** : bonus de Combo de 0,06 à 0,13 ; temps pour enchaîner de 1 à 1,35.
- **Risque : le plus fort des 8.** Avec la Pointe pivot, l'argent peut s'emballer. À ne pas ajouter sans mesure.
- **Travail** : simples points + dessin 3D.

## Vérifié et non vérifié
- **Vérifié** (copie de travail, hors du projet) : ajouter les 8 ensemble ne change les points d'**aucune** des 95 pièces existantes.
- **Piège trouvé** : une première recette avec un gros malus de Précision sur une couronne changeait 13 pièces existantes. À recontrôler si on modifie une recette.
- **Un malus de Critique ne coûte rien** (la stat ne descend pas sous zéro) : ne pas s'en servir comme malus.
- **Non mesuré** : force contre les gobelins, en duel, argent gagné, cumuls au niveau 5.
- **Argent réel** : aucune pièce n'est prévue pour être réservée à l'achat ; toutes sortiraient des boîtes comme les autres.

## Inspirations
- Toupie qui se retourne, à cause du frottement : https://en.wikipedia.org/wiki/Tippe_top (pièce 3)
- Toupies de combat malaises, cinq formes dont l'assiette : https://www.scribd.com/document/49087159/ActMalaysia (pièce 2)
- Poids qui s'écartent avec la vitesse : https://www.physics.wisc.edu/ingersollmuseum/exhibits/mechanics/centrifugalgovernor (pièce 7)
- Rapprocher les poids fait tourner plus vite : https://www2.oberlin.edu/physics/catalog/demonstrations/mech/flyball.html (pièce 7)
- Pièces mobiles et poids dans les toupies de combat du commerce (idée générale, aucune forme reprise) : https://kids.kiddle.co/Beyblade
- Jeu à objets combinés, miser sur un seul style : https://casualgameguides.com/walkthroughs/backpack-battles/item-synergies-and-scaling

Lu par les résumés de recherche, pas page par page. Le ressort dynamo, le briquet, le renvoi conique, l'hélice et le compte-tours viennent de mécanismes courants, sans source cherchée.
