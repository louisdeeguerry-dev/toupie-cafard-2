# Fluidité des duels en ligne (Testeur, 30/12, version f51cf18)
Script : `node outils/mesure-duel-ligne.mjs <local|relais> <pc|tel> <pc|tel> 5` puis `node outils/analyse-duel-ligne.mjs fichier.json…`.
Salon privé à code, 2 joueurs sans bots, 5 duels par cas. tel = 412×839, processeur ×4. Relais : broker.emqx.io.
⚠️ Charge du PC 91-100 % (Équilibreur, Unreal…) : images/s à relire au calme ; Chrome sans fenêtre non bridé à 60 i/s.

| Cas (hôte / invité) | i/s hôte ; invité | >50 ms hôte ; invité | états reçus/s | écart 95 % / max | perdus | retard affiché méd./95 % | sans positions | sauts hôte ; invité (‰) |
|---|---|---|---|---|---|---|---|---|
| relais pc/tel | 194 ; 39 | 0 ; 6,7 % | 9,1 | 208 / 437 ms | 6,6 % | 235 / 308 ms | 2,8 % | 1,5 ; 9,6 |
| relais tel/pc | 41 ; 190 | 8,3 ; 0,1 % | 7,9 | 210 / 700 ms | 3 % | 224 / 288 ms | 5,9 % | 19,6 ; 1,8 |
| local pc/tel | 182 ; 23 | 0,1 ; 25 % | 9,7 | 170 / 393 ms | 0 | 205 / 299 ms | 0 % | 1,0 ; 17,6 |
| local tel/pc | 13 ; 180 | 48 ; 0 % | 5,9 | 329 / 691 ms | 0 | 169 / 290 ms | 14,6 % | 36,2 ; 0,4 |

Trajet relais : médiane 48-53 ms, 95 % 100-198, max 360-672. Aucun désordre, aucune reconnexion.
