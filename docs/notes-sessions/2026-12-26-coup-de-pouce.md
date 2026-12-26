# Coup de pouce : règle à coder (demande de Louis, 26/12)

Louis : « plus on augmenterait le coup de pouce, plus l'élan qu'on redonnerait serait fort », « il faudrait que la stat de coup de pouce
soit moins forte que la stat d'élan », « en combat autant que contre les cafards ». Le Fléau et les pièces viennent APRÈS : ne pas les anticiper.

## RÈGLE PRÉCISÉE PAR LOUIS (26/12 au soir) : elle REMPLACE la direction et la vitesse décrites plus bas
Louis : « la direction du coup de pouce va être entre le premier point lorsqu'on clique et le dernier point lorsqu'on relâche. On peut faire un dessin si on veut, tout ce qui compte, c'est le premier point et le dernier point. » « Ça va donner un élan dans ce sens-là, mais ça ne va pas annuler l'élan de base. Tout droit avec un élan de 100, et un coup de pouce de 100 horizontal : elle va partir à 45 degrés. »
- **Quand on veut** après le lancer, tant que la toupie est debout. Toujours un seul par lancer.
- **Le geste part au RELÂCHEMENT** (doigt ou souris). Direction = premier point → dernier point. Le tracé entre les deux et sa longueur ne comptent pas.
  Trait trop court (simple clic) ou geste annulé par le système : rien ne part, le geste reste disponible.
  Aujourd'hui (src/coupDePouce.js) il part dès les premiers pixels, sans attendre : à changer.
- **Les élans s'ADDITIONNENT** : vitesse après = vitesse du moment + (part × vitesse de son lancer) dans la direction du geste.
  100 vers le haut + 100 vers la droite → 45°, vitesse 141. Même sens : ils s'ajoutent. Sens contraire : ils se retranchent.
  Aujourd'hui (src/physics.js, coupDePouce) la direction est remplacée et la vitesse plafonnée à celle du lancer : à changer. Contrôler qu'une toupie très rapide ne traverse ni bord ni adversaire.
- La rotation ne change pas. La part = base + points de la stat, comme avant ; toujours moins fort que l'Élan à points égaux.
- Bots : ils doivent viser en tenant compte de l'élan qu'ils ont déjà, et ne plus attendre d'avoir ralenti (l'ancienne règle les y poussait).
- Invité en ligne, salon, mêlée : même calcul chez celui qui calcule le duel.
- **Réussi si** : le cas 100 + 100 donne 45° à 1° près ; un dessin en zigzag donne le même départ qu'un trait droit entre les mêmes points ; souris et doigt ; PC et téléphone.
- **Ensuite l'Équilibreur refait les réglages** (base, POINT.pouce, modèle des bots) : ceux de `e0c3588` ont été mesurés avec l'ancienne règle, ils ne valent plus. Revoir en même temps la faiblesse en duel.

## Règle (première version)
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
