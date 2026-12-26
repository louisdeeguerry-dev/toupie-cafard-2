# Coup de pouce : règle à coder (demande de Louis, 26/12)

Louis : « plus on augmenterait le coup de pouce, plus l'élan qu'on redonnerait serait fort », « il faudrait que la stat de coup de pouce
soit moins forte que la stat d'élan », « en combat autant que contre les cafards ». Le Fléau et les pièces viennent APRÈS : ne pas les anticiper.

## Règle
- **Un geste par lancer** : glisser le doigt (ou la souris) pendant que la toupie tourne ; elle repart dans cette direction. Toupie debout seulement.
- **Vitesse après le geste** = part × vitesse de SON lancer. La part = une base + les points de la stat « Coup de pouce ».
  Jamais plus que la vitesse du lancer, et jamais moins que la vitesse du moment (le geste ne ralentit pas). La rotation ne change pas.
- **Moins fort que l'Élan** : à points égaux, le Coup de pouce ajoute moins de vitesse que l'Élan. À vérifier par une mesure.
- **Tout le monde a le geste**, avec la petite base ; la stat le rend plus fort. La base et la valeur du point sont provisoires : l'Équilibreur les réglera.
- **Contre les gobelins ET en duel** (bots, amis, salon, mêlée). En duel, il agit seulement sur sa propre toupie : aucun frein sur l'adversaire.
- **Toupies multiples** : le geste relance toutes ses toupies encore debout, dans la même direction.
- **Bots** : ils s'en servent, de façon crédible (pas parfaite, pas instantanée).
- **En ligne** : celui qui calcule le duel applique le geste ; l'autre joueur le lui envoie, avec contrôle (un seul par lancer, valeurs valides).
  Un ancien client qui ne connaît pas le message ne doit pas planter.

## Interface (PC et téléphone)
- Un petit repère 👆 « Coup de pouce » visible tant que le geste est disponible, éteint une fois utilisé ; une aide courte la première fois.
- Le geste ne doit gêner ni la caméra, ni les boutons, ni la visée du lancer. Effet visible et son léger au départ.
- La stat apparaît comme les autres : barres, boutique, inspecteur, aide, textes français et anglais.

## Technique
- Effet = points × `POINT.<id>`, converti dans `calculer()` seulement. Interrupteur : ancien comportement derrière `globalThis.__SANS_COUP_DE_POUCE`.
- Le modèle de simulation (Monte-Carlo, tournoi) doit connaître le geste, sinon l'Équilibreur ne peut rien mesurer.
- Les anciennes sauvegardes se chargent sans erreur.
