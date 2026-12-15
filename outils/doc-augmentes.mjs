// Génère docs/AUGMENTES.md (catalogue, scénarios, équilibrage). Usage : node outils/doc-augmentes.mjs
// Places : tests/equilibrage/donnees/controle-augmentes-16-12.json (bots qui choisissent AU HASARD : mesure sans biais)
import fs from 'fs';
const { AUGMENTES, TIERS, TIER, SCENARIOS } = await import('../src/data/augmentes.js');
const CTRL = JSON.parse(fs.readFileSync(new URL('../tests/equilibrage/donnees/controle-augmentes-16-12.json', import.meta.url), 'utf8')).histo[0].ligne;
const PLACES = Object.fromEntries(Object.entries(CTRL).map(([id, v]) => [id, +v.place.toFixed(2)]));
const pc = x => String(+(x * 100).toFixed(2)).replace('.', ',') + ' %';
let md = `# Augmentes (15/12, Louis : « comme dans TFT »)

Avant chacun des **3 premiers duels**, chaque joueur choisit **1 augmente parmi 3**. Une augmente change sa partie à lui seul
(argent, toupie, PV, boutique, missions…). **La rareté est la même pour tous les joueurs** à chaque choix ; seules les 3 propositions
changent d'un joueur à l'autre. 1 relance gratuite par choix, 20 s pour choisir (puis la boutique). En multijoueur, l'hôte tire la
rareté et l'envoie à tous ; entre amis, les deux jeux la calculent pareil (à partir des deux profils et du jour).

## Pourquoi 3, aux duels 1, 2 et 3 (mesuré)
Tournoi des bots, dégâts de duel réalistes (20-70 % de vie restante au gagnant) : joueurs encore en vie au début du duel n°…

| Duel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| En vie (sur 8) | 8,0 | 8,0 | 7,3 | 6,1 | 4,9 | 3,7 | 2,3 | 0,8 | 0,1 |

Une partie dure ~8 duels. Une augmente avant CHAQUE duel en ferait 8 : la partie serait décidée par les augmentes plus que par la
toupie, et les dernières ne serviraient qu'aux 2-3 survivants. Aux duels 1-2-3, tout le monde (ou presque) a ses 3 augmentes ;
au duel 5, 4 joueurs sur 10 seraient déjà éliminés. → **3 augmentes, avant les duels 1, 2 et 3** (\`NB_AUGMENTES\`, src/data/augmentes.js).

## Les 3 raretés
| Rareté | Chance à chaque choix | Valeur visée |
|---|---|---|
${TIERS.map(t => `| ${t.icone} **${t.nom}** (${t.rarete}) | ${Math.round(t.poids * 100)} % | ${t.id === 'argent' ? '≈ 35 💰 ≈ 3 points' : t.id === 'or' ? '≈ 70 💰 ≈ 6 points' : '≈ 150 💰 ≈ 12 points'} |`).join('\n')}

## Les 27 scénarios de partie (toutes les suites possibles)
| Partie | Augmente 1 | Augmente 2 | Augmente 3 | Probabilité |
|---|---|---|---|---|
${SCENARIOS.map(s => `| **${s.lettre}** | ${s.suite.map(x => TIER[x].icone + ' ' + TIER[x].nom).join(' | ')} | ${pc(s.proba)} |`).join('\n')}

## Le catalogue (${AUGMENTES.length} augmentes)
Place moyenne = place finale moyenne des bots qui l'ont prise (tournoi de 2 500 parties, 8 bots ; 4,5 = équilibrée ; hasard ± 0,06 à 0,1).

`;
for (const t of TIERS) {
  md += `### ${t.icone} ${t.nom} (${t.rarete})\n| | Augmente | Effet | Thème | Place moyenne |\n|---|---|---|---|---|\n`;
  md += AUGMENTES.filter(a => a.tier === t.id).map(a => `| ${a.icone} | **${a.nom}** | ${a.desc} | ${a.tags.join(', ')} | ${PLACES[a.id] != null ? String(PLACES[a.id]).replace('.', ',') : '—'} |`).join('\n') + '\n\n';
}
md += `## Équilibrage
- **16/12 — grande phase d'équilibrage** : réglage AUTOMATIQUE (tests/equilibrage/reglage-augmentes.mjs : 8 tours × 16 500 parties sur tous les cœurs, bots qui prennent une augmente AU HASARD parmi les 3 pour mesurer sans biais, chaque augmente reçoit une « force » ×0,5 à ×2 sur ses bonus), avec le modèle de duel recalé sur la vraie physique et la nouvelle table POINT. Contrôle (16 500 parties) : **Argent 4,24 → 4,53 ; Or 4,23 → 4,59 ; Prisme 3,88 (Phénix, rare exprès) → 4,82**. Places du tableau ci-dessus = ce contrôle.
- **Faibles par nature : Vengeance (4,82), Tout-ou-rien (4,60), Revanche** : faire perdre plus de PV à UN adversaire aide surtout les 6 autres (à 8 joueurs) ; même ×2 ne suffit pas. À repenser (ex. PV regagnés au lieu de PV infligés).
- **Insecticides, Gladiateur, Légende** : ne répondent presque pas au réglage dans le modèle des bots (phase cafards / argent pas encore validée contre la vraie physique).
- Ancien réglage (15/12, ancien modèle de duel) :
- 4 passes de réglage au tournoi des bots (\`AUG=1\` par défaut ; \`AUG=0\` pour comparer sans) : Argent 4,06 → 4,65 ; Or 3,96 → 4,64 ; Prisme 3,72 (Phénix, très rarement proposé) → 4,97 (3 500 parties, 70 augmentes ; ensuite Kamikaze Lames 5 → 4 et Roi des cafards 6 → 8 💰, non remesurés).
- 15/12 (Louis) : **Sursis devient une augmente commune** : le prochain duel perdu ne coûte aucun PV, mais le duel perdu d'après coûte double (place 4,40). **Phénix** (5 PV) reste en Prisme et devient la plus rare : poids 0,2, proposé 5 fois moins que les autres Prismes (128 fois sur 2 500 parties, contre ~600) ; place 3,91.
- **Un peu faibles : Légende (4,94), Exterminateur total (4,71)** : le modèle rapide des bots transforme mal l'argent en force (à revérifier en vraie physique).
- Les Forges (+1 / +2 niveaux de pièces) ont été retirées dès le 1er essai : avec les points fixes, elles montent les malus autant que
  les bonus (place 4,76 et 5,11). Remplacées par **Polissage** / **Pièces parfaites** (malus des pièces réduits).
- Les bots choisissent au hasard parmi leurs 3 propositions, 2 fois plus souvent ce qui va avec leur stratégie (argent, cafards, combat, survie).

- 15/12 (Louis : « encore plus variées ») : +24 augmentes de nouveaux types : **compromis** (Canon de verre, Escargot blindé, Adrénaline, Kamikaze, Éleveur), **prime par cafard** (Chasseur de primes, Pot de miel, Roi des cafards), **régénération**, **revanche / vengeance** (la victoire après une défaite fait plus mal), **loterie / jackpot**, **mise** sur le prochain duel, **parieur**, **croissance** après chaque duel, **revenus qui grandissent** (Économie en hausse, Boom), **plafond de dégâts** (Sang-froid, Rempart), **outsider** (argent quand on a moins de la moitié de ses PV), mission **client fidèle** (8 achats). Plafonner les dégâts vaut très cher : Rempart 12 PV → 38 PV, Sang-froid 25 → 45.

## Idées pour la suite
Augmentes « héros » liées à une pièce (ex. Couronne de lames → coups critiques), augmentes de terrain (le prochain duel se joue chez toi),
augmentes à choix différé (« dans 3 manches, choisis 1 pièce gratuite niveau 5 »), augmentes négatives à gros gain (« −30 PV, +3 augmentes Argent »).
`;
fs.writeFileSync(new URL('../docs/AUGMENTES.md', import.meta.url), md.replace(/\n/g, '\r\n')); console.log('ok');
