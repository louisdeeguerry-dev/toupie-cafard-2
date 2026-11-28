# Styles de duel — comme en compétition de toupies (28/11)

Recherche (wikis et blogs de fans Beyblade, à recouper) : 3 styles + l'équilibre ; **Attaque > Endurance > Défense > Attaque**.
À l'impact, les DEUX toupies sont touchées (pas d'esquive). Sources : beyblade.fandom.com/wiki/Type,
digitalphablet.com (types Beyblade X), kakuchopurei.com (compétition), japan-figure.com (types).

| Style | Stats | Comment il gagne | Il perd contre |
|---|---|---|---|
| Attaque | Lames, Élan, Agressivité, Critique | gros coups rapides (vitesse d'impact, lames) avant que l'autre tienne la distance | Défense : frapper une toupie lourde fait reculer et coûte de la rotation |
| Défense | Poids, Inertie, Équilibre, Diamètre | encaisse, l'attaquant s'use en la frappant (`renvoiDefense`) | Endurance : une toupie lourde frotte plus et s'use (`usurePoids`) |
| Endurance | Endurance, Glisse, Second souffle | tourne le plus longtemps | Attaque : légère, elle encaisse mal (masse comptée en plein, `masseDuel` 1) |
| Équilibre | mélange | couvre plusieurs matchs sans exceller | — |
| Puissance | lanceur | plus de rotation ET coups plus lourds tant qu'elle tourne vite (`lourd`) → gain par niveau modéré (0,15) | Endurance |

Mesures (simulateur, 28/11, duel direct sur bureau neutre) : Attaque > Endurance 73 % · Endurance > Défense 100 % ·
Défense > Attaque 100 %. Les hybrides (« défaut » endurance + lames, « endurance » endurance + inertie) restent forts.

## Stratégie pendant la partie
Les achats entre les manches changent les stats : on voit l'adversaire suivant au bilan → on se renforce contre son style
(ex. contre une Attaque, acheter Poids/Inertie). Piste : afficher le STYLE de l'adversaire suivant (Attaque/Défense/Endurance).

## À surveiller
Contres très tranchés (100/0) : peut-être les adoucir ; terrain rebondissant (bolide 13 % contre la toupie de base) ;
Feu (variante attaque) ; Élan pur 34 %.
