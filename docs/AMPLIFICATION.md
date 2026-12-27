# Amplification 🔆 (27/12)

Stat de la toupie, ajoutée le 27/12 à la demande de Louis (idée de départ : docs/IDEES-STATS.md).

## Règle (src/physics.js)
- Chaque **vrai rebond** sur un bord du terrain (les 4 terrains) donne une **charge** à la toupie, qui s'allume.
  Rester collée au bord ou glisser le long ne charge rien.
- Les charges se **cumulent** (27/12 soir). Le **prochain coup de contact** fait `+ charges × s.amplification` dégâts,
  une seule fois, jamais multipliés par le critique ; puis les charges retombent à 0.
- Un coup bloqué vide aussi les charges. Le feu et le laser ne donnent pas le bonus et ne vident pas les charges.
  Un nouveau lancer repart sans charge.
- Ancienne règle (une seule charge à la fois) : `globalThis.__AMPLI_UNE_CHARGE`.

## Valeur (valeurs fixes, src/data/pieces.js et src/stats.js)
- `POINT.amplification = 0.226` : 1 point = +0,226 dégât contre un gobelin au coup qui suit un bord
  (les anciens 4 % du coup d'une toupie de base, 5,655).
- En duel, le bonus est la même part du coup (`ampliDuel`, stats.js).
- Ancien jeu en % (1 point = +4 % du coup) : `globalThis.__MULTIPLICATIONS_27_12`.

## Prix (boutique)
- Prix propre × 2, comme la Précision (`PRIX_PROPRE`) : la stat était trop forte pour un prix normal.

## Bots (src/bots.js)
- Calés sur la vraie physique : en duel, force × exp(`AMPLI_DUEL` = 0,6 × bonus) ; contre les gobelins, presque rien.
- Nombre moyen de charges dépensées par coup, mesuré en vraie physique : `CHARGES_GOBELINS` = 1,03, `CHARGES_DUEL` = 1,07.

## Interrupteurs et test
- Sans la stat : `globalThis.__SANS_AMPLIFICATION`. Les autres : docs/INTERRUPTEURS.md.
- Test en vraie physique, Chrome sans réseau : `node tests/amplification.mjs <dossier playwright-core>`.
