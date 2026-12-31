// 16/12 (Louis : « renvoie-moi le tableau Excel qui me dit toutes les stats, comment elles sont calculées ») → docs/STATS.xlsx
// Onglets : Lisez-moi · Réglages (constantes du jeu) · Stats (calculateur : POINT et points en bleu, formules Excel = celles de
// calculer() dans src/stats.js) · Pièces (points de chaque pièce) · Valeur d'un point (mesures en parties complètes) · Modèle des bots.
// Chaque formule Excel est écrite UNE fois (petite syntaxe commune) puis vérifiée contre le vrai code du jeu avant d'écrire le fichier.
// 17/12 soir : formules mises à jour (baisses LINÉAIRES jusqu'à 0, poids de base 100 g, critique au-delà de 100 % = toujours).
// Usage : EXCELJS=<dossier contenant node_modules/exceljs> node outils/excel-stats.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ExcelJS = process.env.EXCELJS ? createRequire(path.join(process.env.EXCELJS, 'x.js'))('exceljs') : await import('./mini-xlsx.mjs'); // 25/12 : sans EXCELJS, petit écrivain maison (rien à installer)
const { CAFARDS } = await import('../src/config.js'); // 16/12 nuit : MULT_DORE
const ST = await import('../src/stats.js'), PI = await import('../src/data/pieces.js'), B = await import('../src/bots.js');
const { POINT, PENTE_GLOBALE, PIECES, SLOTS, RARETES, niveauxPiece, BUDGET_POINTS } = PI;

// ------------------------------------------------------------------ constantes (onglet Réglages)
const CONST = [
  ['MASSE_BASE', 100, 'Poids de la toupie de base en grammes (17/12 : 100 g au lieu de 20 g, tous les calculs en poids ÷ MASSE_BASE)'],
  ['PENTE', PENTE_GLOBALE, 'PENTE_GLOBALE (src/data/pieces.js) : pente commune de toutes les formules'],
  ['TAUX_INTERET', ST.TAUX_INTERET, 'Intérêts de base par manche (Tirelire à 0)'],
  ['TIRELIRE_NIV', ST.TIRELIRE_PAR_NIVEAU, 'Pente de la Tirelire'],
  ['REBOND_BASE', ST.REBOND_BASE, 'Rebond de base'],
  ['PENTE_BORD', ST.PENTE_VITESSE_BORD, 'Pente de la vitesse gardée sur un bord'],
  ['PV_VITALITE', ST.PV_PAR_VITALITE, 'PV par niveau d\'effet de Vitalité (× PENTE)'],
  ['C_PERTE', ST.COEF.perte, 'Perte de rotation par seconde sans choc (part de la rotation de départ)'],
  ['C_ENDURANCE', ST.COEF.endurance, 'Pente de l\'Endurance'],
  ['PERTE_DEPL_BASE', ST.PERTE_DEPL_BASE(), 'Vitesse de déplacement perdue par seconde, sans Glisse'],
  ['PAS_GLISSE', ST.PAS_GLISSE(), 'Glisse : baisse de cette perte par point ÷ POINT.glisse (27/12 : en ligne droite)'],
  ['PRIME_BASE', CAFARDS.prime, 'Argent d\'un gobelin normal à l\'étape 1'],
  ['PRIME_FIXE', ST.ARGENT_FIXE.prime, 'Prime : 💰 fixes par niveau d\'effet, en parts de PRIME_BASE (27/12)'],
  ['DORE_FIXE', ST.ARGENT_FIXE.dore, 'Gobelin doré : 💰 fixes en plus, en parts de PRIME_BASE (27/12)'],
  ['COMBO_FIXE', ST.ARGENT_FIXE.combo, 'Combo : 💰 fixes par gobelin de la série (27/12)'],
  ['C_FROTTEMENT', ST.COEF.frottement, 'Frottement de base'],
  ['C_EQUILIBRE', ST.COEF.equilibre, 'Pente de l\'Équilibre'],
  ['PORTEE_TOURBILLON', PI.PORTEE_TOURBILLON / POINT.tornade, 'Tourbillon : part de la valeur du point qui compte pour la portée (31/12 : plus fort, pas plus loin)'],
  ['ENDURANCE_PAR_BLOCAGE', POINT.endurance / POINT.blocage, 'Surplus de Blocage → Endurance : niveaux d\'Endurance par niveau de Blocage en trop (1 point = 1 point, 16/12 nuit)'],
  ['PLAFOND_INTERETS', ST.PLAFOND_INTERETS, 'Seuls les N premiers 💰 gardés rapportent des intérêts (16/12 nuit)'],
  ['MULT_DORE', CAFARDS.multDore, 'Argent d\'un cafard doré (× ; src/config.js)'],
  ...Object.entries(ST.REF_POUVOIR).map(([k, v]) => ['REF_' + k.toUpperCase(), v, `Pouvoir ${k} : niveau d'effet d'une pièce typique au niveau 3 (même effet qu'avant le 15/12 à ce niveau)`]),
];
const VAL = Object.fromEntries(CONST.map(([n, v]) => [n, v]));

// ------------------------------------------------------------------ formules (syntaxe commune Excel / JS)
// L = niveaux d'effet de la stat (points × POINT) ; P = MAX(0, L) ; L_xxx = niveaux d'effet d'une autre stat
const F = [
  ['endurance', 'Perte de rotation par seconde', 'C_PERTE*MAX(0,1-C_ENDURANCE*PENTE*(L+MAX(0,MAX(0,L_blocage)-1/(0.03*PENTE))*ENDURANCE_PAR_BLOCAGE)-0.12*PENTE*L_inertie)', '0.00%', 'perte', 'moins = tourne plus longtemps (l\'Inertie la baisse aussi ; le Blocage au-delà de 100 % aussi, 16/12 nuit)'],
  ['diametre', 'Rayon (cm)', '5.29*(1+0.08*PENTE*L)', '0.00', s => s.rayon * 100, 'plus large : touche plus de cafards'],
  ['poids', 'Masse (g)', 'MASSE_BASE*(1+0.15*PENTE*L)', '0.0', 'masse', 'pousse plus fort en duel'],
  ['glisse', 'Vitesse de déplacement perdue par seconde', 'MIN(0.99,PERTE_DEPL_BASE-PAS_GLISSE*L)', '0.0%', 'perteDepl', '27/12 : en ligne droite ; moins = garde sa vitesse de déplacement ; négatif = accélère'],
  ['lames', 'Dégâts (×)', '(1+0.05*PENTE*L)', '0.000', 'lames', 'dégâts aux cafards et aux toupies'],
  ['inertie', 'Rotation perdue aux chocs (×)', 'MAX(0,1-0.12*PENTE*L)', '0.000', 'inertie', 'moins = encaisse mieux les coups'],
  ['equilibre', 'Seuil de chute (part de la rotation)', '0.25*MAX(0,1-C_EQUILIBRE*PENTE*L)', '0.0%', 'seuilChute', 'tombe quand la rotation passe sous ce seuil'],
  ['rebond', 'Rotation gardée au bord', 'REBOND_BASE*(1+0.04*PENTE*L)', '0.000', 'rebond', ''],
  ['rebond', 'Vitesse gardée au bord', 'REBOND_BASE*(1+PENTE_BORD*PENTE*L)', '0.000', 'vitesseBord', ''],
  ['critique', 'Chance de coup critique', 'MIN(1,0.06*PENTE*P)', '0.0%', 'crit', 'au-delà de 100 % : toujours'],
  ['critique', 'Dégâts d\'un critique (×)', 'MAX(2,1+0.06*PENTE*P)', '0.00', 'critMult', ''],
  ['blocage', 'Coups bloqués', 'MIN(1,0.03*PENTE*P)', '0.0%', 'blocage', 'au-delà de 100 % : le surplus devient de l\'Endurance (16/12 nuit ; avant : Second souffle)'],
  ['feu', 'Feu (1 = la toupie laisse des flammes)', 'SIGN(P)', '0', 'feu', '26/12 : par seconde et par passage, 8 PV à un gobelin, 6 % de sa rotation de départ à une toupie (27/12 ; avant : 11 %), × (poids ÷ 100 g + rotation à la pose ÷ 600 + Lames − 2) depuis les valeurs fixes'],
  ['feu', 'Durée des flammes (s)', 'P', '0.00', 'feuDuree', '26/12 : les points n\'allongent que la durée'],
  ['arc', 'Arc électrique (force)', '(0.6/REF_ARC+0.1*PENTE)*P', '0.000', 'arc', ''],
  ['arc', 'Portée de l\'arc (m)', '0.22+0.015*PENTE*P', '0.000', 'arcPortee', ''],
  ['toile', 'Toile (force)', '(0.5/REF_TOILE+0.08*PENTE)*P', '0.000', 'toile', '27/12 : + une part fixe par Lames du lanceur ; ÷ poids et × part reçue (Inertie) de la cible ; vitesse ÷ (1 + 0,03 × force), rotation −1,3 % × force'],
  ['toile', 'Durée de la toile (s)', '6+PENTE*P', '0.0', 'toileDuree', ''],
  ['laser', 'Laser (force)', '(0.35/REF_LASER+0.05*PENTE)*P', '0.000', 'laser', ''],
  ['laser', 'Durée du laser (s)', '12+PENTE*P', '0.0', 'laserDuree', ''],
  ['souffle', 'Second souffle (rotation rendue au 1er cafard)', '(0.06/REF_SOUFFLE+0.025*PENTE)*P', '0.0%', 'souffle', 'divisé par 2 à chaque cafard suivant. 27/12 : prix en boutique × 3 (PRIX_PROPRE)'],
  ['deploie', 'Lames déployables : portée au-delà du bord (m, lancer normal à fond)', '0.01*P', '0.0000', 'deploie', '27/12 : × rotation du moment ÷ rotation d\'un lancer normal à fond ; aucun dégât en plus'],
  ['tornade', 'Tourbillon (force d\'aspiration)', '(0.12/REF_TORNADE+0.03*PENTE)*P', '0.000', 'tornade', 'très fort contre les cafards (mesuré 16/12)'],
  ['tornade', 'Rayon du tourbillon (m)', '0.1+0.012*PENTE*P*PORTEE_TOURBILLON', '0.000', 'tornadeRayon', ''],
  ['puissance', 'Rotation de départ (tours)', '600*(1+0.19*PENTE*L)', '0', 'tours', ''],
  ['elan', 'Vitesse de lancer', '0.95*(1+0.1*PENTE*L)', '0.000', 'vitesse', ''],
  ['pouce', 'Coup de pouce : part de l\'élan de base', 'MAX(0,0.3+0.05*PENTE*L)', '0.0%', 'pouce', '27/12 : élan de base = celui d\'une toupie sans aucun point ; l\'Élan, la jauge et le parfait n\'y changent rien'],
  ['pouce', 'Coup de pouce : vitesse ajoutée (cm/s)', '95*MAX(0,0.3+0.05*PENTE*L)', '0.0', s => 100 * s.pouce * ST.elanDeBase(), '95 cm/s = élan de base'],
  ['precision', 'Zone PARFAIT du lanceur', '0.05+0.02*PENTE*(L-MIN(0,L)/2)', '0.000', 'parfait', '27/12 : 5 % de la jauge au départ (avant : 10 %), même gain par point ; un malus de pièce retire moitié moins. Prix en boutique × 2 (PRIX_PROPRE)'],
  ['multi', 'Toupies lancées', '1+ROUND(MAX(0,L),0)', '0', 'toupies', ''],
  ['nid', 'Cafards en plus sur le bureau', 'TRUNC(2*L+SIGN(L)*0.000001)/2', '0.0', 'nid', 'au demi-cafard près (0,5 = 1 de plus un lancer sur deux)'],
  ['prime', 'Argent par cafard (×), ancienne règle', '(1+0.12*PENTE*L)*(1+MAX(0,(0.025/REF_CHANCE+0.015*PENTE)*MAX(0,L_chance)-1)*(MULT_DORE-1)/MULT_DORE)', '0.000', 'prime', 'le surplus de cafards dorés au-delà de 100 % s\'ajoute ici (16/12 nuit)'],
  ['prime', 'Argent ajouté par gobelin (💰)', 'PRIME_BASE*(PRIME_FIXE*PENTE*L+MAX(0,(0.025/REF_CHANCE+0.015*PENTE)*MAX(0,L_chance)-1)*DORE_FIXE)', '0.00', 'primePlus', '27/12 : ajouté à la valeur du gobelin, à toutes les étapes ; surplus de gobelins dorés compris'],
  ['combo', 'Argent ajouté par gobelin déjà enchaîné (💰)', 'PRIME_BASE*COMBO_FIXE*0.06*(1+0.5*PENTE*L)', '0.000', 'comboPlus', '27/12'],
  ['chance', 'Cafards dorés (+1,20 💰 chacun)', 'MIN(1,(0.025/REF_CHANCE+0.015*PENTE)*P)', '0.0%', 'chanceDore', 'proportionnel aux points ; plafonné à 100 %, le surplus va à la Prime (16/12 nuit)'],
  ['combo', 'Fenêtre pour enchaîner (s)', '(1+0.15*PENTE*L)', '0.00', 'comboFenetre', ''],
  ['combo', 'Bonus par cafard de la série, ancienne règle', '0.06*(1+0.5*PENTE*L)', '0.0%', 'comboBonus', ''],
  ['vitalite', 'PV en plus au départ', 'ROUND(PV_VITALITE*PENTE*P,0)', '0', 'pvBonus', 'seulement par des pièces'],
  ['tirelire', 'Intérêts par manche (argent gardé ×)', 'TAUX_INTERET*(1+TIRELIRE_NIV*PENTE*L)', '0.0%', 'tauxInteret', 'taux sans maximum ; seuls les PLAFOND_INTERETS premiers 💰 gardés rapportent (16/12 nuit)'],
  ['veine', 'Chance boutique (niveaux d\'effet)', 'P', '0.00', 'veine', 'offres rares ou mieux plus fréquentes'],
];
// 25/12 : le jeu n'a plus de plancher à 1 % (stats linéaires depuis le 17/12) : les formules non plus
const JSF = { MAX: Math.max, MIN: Math.min, ROUND: x => Math.round(x), TRUNC: Math.trunc, SIGN: Math.sign };
const versJS = (e, L, Lid) => new Function(...Object.keys(JSF), `return ${e.replace(/L_([a-z]+)/g, (_, id) => `(${Lid(id)})`).replace(/\bP\b/g, `Math.max(0,${L})`).replace(/\bL\b/g, `(${L})`).replace(/\b([A-Z][A-Z_]+)\b/g, (m) => (m in VAL ? VAL[m] : m))}`)(...Object.values(JSF));
// vérification contre le vrai calculer() : +2,5 points (et −1,5) de chaque stat
let erreurs = 0;
for (const [id, , e, , cle] of F) for (const pts of [2.5, -1.5, 0, -60, 40]) {
  const niv = { [id]: pts }, s = ST.calculer(niv), vrai = typeof cle === 'function' ? cle(s) : s[cle];
  const calc = versJS(e, pts * POINT[id], o => (niv[o] || 0) * POINT[o]);
  if (Math.abs(calc - vrai) > 1e-9 * Math.max(1, Math.abs(vrai))) { erreurs++; console.log('ÉCART', id, pts, calc, vrai); }
}
if (erreurs) { console.log(erreurs, 'écarts : fichier non écrit'); process.exit(1); }
console.log('formules vérifiées contre src/stats.js :', F.length * 5, "cas (dont malus et bonus extrêmes), 0 écart");

// ------------------------------------------------------------------ classeur
const wb = new ExcelJS.Workbook(); wb.creator = 'Toupie Cafard 2'; wb.calcProperties.fullCalcOnLoad = true;
const POLICE = { name: 'Arial', size: 10 }, BLEU = { ...POLICE, color: { argb: 'FF0000FF' } }, GRAS = { ...POLICE, bold: true }, VERT = { ...POLICE, color: { argb: 'FF008000' } };
const ENTETE = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDDE5F0' } }, JAUNE = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } };
const entete = (ws, r) => ws.getRow(r).eachCell(c => { c.font = GRAS; c.fill = ENTETE; c.alignment = { wrapText: true, vertical: 'middle' }; });
const police = ws => ws.eachRow(r => r.eachCell(c => { if (!c.font || !c.font.name) c.font = POLICE; }));
const NOM = Object.fromEntries(ST.STATS.map(s => [s.id, s.nom]));

// Lisez-moi
const lm = wb.addWorksheet('Lisez-moi');
[['Toupie Cafard 2 — toutes les stats et leurs formules'], [`Généré le ${new Date().toISOString().slice(0, 10)} depuis le code du jeu (outils/excel-stats.mjs) ; formules vérifiées contre src/stats.js.`], [],
  ['Principe (points fixes)'], ['• Chaque pièce et chaque achat donne des POINTS. 1 point d\'une stat = POINT niveaux d\'effet (onglet Stats, colonne C).'],
  ['• Niveaux d\'effet L = points × POINT. Presque toutes les formules sont linéaires : base × (1 + pente × PENTE × L).'],
  ['• Les pouvoirs (Feu, Arc, Toile, Laser, Second souffle, Tourbillon) et la Chance sont proportionnels aux points.'],
  [`• Une pièce donne ${BUDGET_POINTS} point de bonus ET ${BUDGET_POINTS} de malus au niveau 1 (plus aux niveaux suivants, voir Pièces).`], [],
  ['Mode d\'emploi'], ['• Texte BLEU = valeurs que tu peux changer : points de la toupie (Stats, colonne D), table POINT (Stats, colonne C), constantes (Réglages).'],
  ['• Pas de plancher : les stats sont linéaires, un gros malus peut les rendre négatives (depuis le 17/12).'], ['• Texte noir = formules : elles se recalculent. Colonne G = sans points, colonne H = avec tes points.'],
  ['• Exemple déjà rempli : 1 point dans chaque stat.'], [],
  ['Onglets'], ['Réglages : constantes du jeu.'], ['Stats : le calculateur.'], ['Pièces : points de chaque pièce au niveau 1, avec le contrôle du budget.'],
  ['Valeur des points : ce que valent +2 points de chaque stat en parties complètes (places gagnées, tournoi des bots recalé sur la physique).'],
  ['Modèle des bots : coefficients des modèles de duel et de cafards (cafards : calés sur la vraie physique le 16/12 ; duel : recalé le 25/12).']].forEach(l => lm.addRow(l));
lm.getCell('A1').font = { ...GRAS, size: 14 }; ['A4', 'A10', 'A15'].forEach(a => (lm.getCell(a).font = GRAS)); lm.getColumn(1).width = 130; police(lm);

// Réglages
const rg = wb.addWorksheet('Réglages');
rg.addRow(['Nom', 'Valeur', 'Rôle']); entete(rg, 1);
CONST.forEach(([n, v, d], i) => { rg.addRow([n, v, d]); rg.getCell(`B${i + 2}`).font = BLEU; wb.definedNames.add(`'Réglages'!$B$${i + 2}`, n); });
rg.getColumn(1).width = 16; rg.getColumn(2).width = 10; rg.getColumn(3).width = 95; police(rg);

// Stats
const ws = wb.addWorksheet('Stats', { views: [{ state: 'frozen', ySplit: 1, xSplit: 2 }] });
ws.addRow(['Stat', 'Nom', 'POINT (niveaux d\'effet par point)', 'Points de la toupie', 'Niveaux d\'effet L', 'Résultat', 'Sans points', 'Avec ces points', 'Formule (L = niveaux d\'effet, P = L si positif, sinon 0)', 'Remarque']); entete(ws, 1);
const ligneStat = {};
F.forEach(([id], i) => { if (!(id in ligneStat)) ligneStat[id] = i + 2; });
ligneStat.multi ??= null;
const versXL = (e, Lcell) => e.replace(/L_([a-z]+)/g, (_, id) => `$E$${ligneStat[id]}`).replace(/\bP\b/g, `MAX(0,${Lcell})`).replace(/\bL\b/g, Lcell);
F.forEach(([id, sortie, e, fmt, , rem], i) => {
  const r = i + 2, premiere = ligneStat[id] === r, Lc = `$E$${ligneStat[id]}`;
  const sans = versJS(e, 0, () => 0), avec = versJS(e, POINT[id], o => POINT[o]);
  ws.addRow([premiere ? id : '', premiere ? NOM[id] || id : '', premiere ? POINT[id] : '', premiere ? 1 : '', premiere ? { formula: `C${r}*D${r}`, result: POINT[id] } : '', sortie,
    { formula: versXL(e, '0').replace(/\$E\$\d+/g, '0'), result: sans }, { formula: versXL(e, Lc), result: avec }, e, rem]);
  if (premiere) { ws.getCell(`C${r}`).font = BLEU; ws.getCell(`D${r}`).font = BLEU; ws.getCell(`D${r}`).fill = JAUNE; ws.getCell(`E${r}`).numFmt = '0.000'; ws.getCell(`C${r}`).numFmt = '0.####'; }
  ws.getCell(`G${r}`).numFmt = fmt; ws.getCell(`H${r}`).numFmt = fmt;
});
[10, 16, 14, 11, 12, 40, 12, 14, 60, 50].forEach((w, i) => (ws.getColumn(i + 1).width = w)); police(ws);

// Valeur des points (mesures en parties complètes) — avant les pièces : l'onglet Pièces s'en sert
const vp = wb.addWorksheet('Valeur des points');
vp.addRow(['Stat', 'Nom', 'POINT avant la passe', 'Valeur avant (places pour +2 points)', 'POINT maintenant', 'Valeur maintenant (places pour +2 points)', 'Valeur d\'1 point (places)', 'Remarque']); entete(vp, 1);
const MES = JSON.parse(fs.readFileSync(path.join(RACINE, 'tests/equilibrage/donnees/valeur-points-16-12.json'), 'utf8'));
const ATTAQUE_25 = ['laser', 'lames', 'feu', 'arc', 'toile', 'puissance'];
Object.entries(MES.stats).forEach(([id, o], k) => { const r = k + 2;
  vp.addRow([id, NOM[id] || id, o.pointAvant ?? null, o.avant ?? null, POINT[id], o.maintenant ?? null, o.maintenant != null ? { formula: `F${r}/2`, result: o.maintenant / 2 } : null, [o.remarque, ATTAQUE_25.includes(id) ? 'POINT changé le 25/12 : ces valeurs datent du 16/12, voir l\'onglet Attaque 25-12' : ''].filter(Boolean).join(' ; ')]);
  ['D', 'F', 'G'].forEach(c => (vp.getCell(`${c}${r}`).numFmt = '0.00')); });
vp.addRow([]); vp.addRow([`Visée : environ ${MES.vise} place pour +2 points (médiane des stats). 4,5 = place moyenne à 8 joueurs ; +0,6 = 0,6 place de mieux. ${MES.note || ''}`]);
[11, 16, 12, 18, 14, 18, 14, 70].forEach((w, i) => (vp.getColumn(i + 1).width = w)); police(vp);

// Pièces : points au niveau 1, budget, valeur estimée (somme des points × valeur d'un point) et valeur mesurée
const pc = wb.addWorksheet('Pièces', { views: [{ state: 'frozen', ySplit: 4, xSplit: 1 }] });
const SID = ST.STATS.map(s => s.id), col = k => pc.getColumn(k).letter, d = col(4), fz = col(3 + SID.length);
const MP = fs.existsSync(path.join(RACINE, 'tests/equilibrage/donnees/valeur-pieces-16-12.json')) ? JSON.parse(fs.readFileSync(path.join(RACINE, 'tests/equilibrage/donnees/valeur-pieces-16-12.json'), 'utf8')).val : {};
pc.addRow(['Pièce', 'Emplacement', 'Rareté', ...SID.map(s => NOM[s] || s), 'Total bonus (valeur = points × prix)', 'Total malus (valeur = points × prix)', 'Valeur estimée niveau 1 (places)', 'Valeur estimée niveau 3', 'Valeur MESURÉE niveau 3 (places, en parties)']); entete(pc, 1);
pc.addRow(['(id de la stat)', '', '', ...SID]); pc.getRow(2).eachCell(c => (c.font = { ...POLICE, color: { argb: 'FF888888' }, size: 8 }));
const vals = Object.fromEntries(Object.entries(MES.stats).map(([id, o]) => [id, (o.maintenant ?? 0) / 2]));
pc.addRow(['Valeur d\'1 point (onglet Valeur des points)', '', '', ...SID.map((s, k) => ({ formula: `IFERROR(INDEX('Valeur des points'!$G:$G,MATCH(${col(4 + k)}$2,'Valeur des points'!$A:$A,0)),0)`, result: vals[s] ?? 0 }))]);
pc.getRow(3).eachCell((c, k) => { c.font = VERT; if (k > 3) c.numFmt = '0.000'; });
// 27/12 : prix propre d'un point (PRIX_PROPRE, src/data/pieces.js) : une pièce donne autant de bonus que de malus EN VALEUR (points × prix)
pc.addRow(['Prix d\'1 point (PRIX_PROPRE, pieces.js)', '', '', ...SID.map(s => PI.valeurStat(s, 1))]); pc.getRow(4).eachCell((c, k) => { c.font = BLEU; if (k > 3) c.numFmt = '0.0'; });
const NSLOT = Object.fromEntries(SLOTS.map(s => [s.id, s.nom])), M3 = PI.multiplicateurNiveau(3);
PIECES.forEach((p, i) => {
  const r = i + 5, n = niveauxPiece(p, 1);
  const pos = SID.reduce((a, s) => a + Math.max(0, PI.valeurStat(s, n[s] || 0)), 0), neg = SID.reduce((a, s) => a + Math.min(0, PI.valeurStat(s, n[s] || 0)), 0), est = SID.reduce((a, s) => a + (n[s] || 0) * (vals[s] ?? 0), 0);
  const cE = col(4 + SID.length + 2), cF = col(4 + SID.length + 3);
  pc.addRow([p.nom, NSLOT[p.slot] || p.slot, RARETES[p.rarete]?.nom || p.rarete, ...SID.map(s => (n[s] ? +n[s].toFixed(4) : null)),
    { formula: `SUMPRODUCT((${d}${r}:${fz}${r}>0)*${d}${r}:${fz}${r}*${d}$4:${fz}$4)`, result: pos }, { formula: `SUMPRODUCT((${d}${r}:${fz}${r}<0)*${d}${r}:${fz}${r}*${d}$4:${fz}$4)`, result: neg },
    { formula: `SUMPRODUCT(${d}${r}:${fz}${r},${d}$3:${fz}$3)`, result: est }, { formula: `${cE}${r}*${M3}`, result: est * M3 }, MP[p.id] ?? null]);
  for (const c of [cE, cF, col(4 + SID.length + 4)]) pc.getCell(`${c}${r}`).numFmt = '+0.00;-0.00;0';
});
pc.getColumn(1).width = 26; pc.getColumn(2).width = 12; pc.getColumn(3).width = 11; for (let k = 4; k <= 3 + SID.length + 5; k++) pc.getColumn(k).width = 9;
for (let k = 4 + SID.length + 2; k <= 4 + SID.length + 4; k++) pc.getColumn(k).width = 14;
pc.addRow([]); pc.addRow([`Points au niveau 1 (budget : ${BUDGET_POINTS} de bonus et ${BUDGET_POINTS} de malus EN VALEUR, points × prix de la ligne 4). Niveau k : × ${[1, 2, 3, 4, 5].map(k => PI.multiplicateurNiveau(k)).join(' / ')} (niveaux 1 à 5).`]);
pc.addRow(['Valeur estimée = somme des points × valeur d\'1 point (formule) : 0 = équilibrée. Valeur mesurée = places gagnées par un joueur qui porte la pièce (niveau 3) au lieu de celle de sa stratégie.']);
police(pc);

// Modèle des bots
const mb = wb.addWorksheet('Modèle des bots');
mb.addRow(['Duel : force = exp(Σ grandeur × poids) ; hasard ± ' + B.SIGMA_DUEL]); mb.getCell('A1').font = GRAS;
mb.addRow(['Grandeur', 'Poids']); entete(mb, 2); B.NOMS_DUEL.forEach((n, i) => mb.addRow([n, B.POIDS_DUEL[i]]));
mb.addRow([]); const r0 = mb.rowCount + 1;
mb.addRow(['Cafards : tués = exp(Σ grandeur × poids) × habileté × hasard ; argent = tués × prime × … × (1 + combo)']); mb.getCell(`A${r0}`).font = GRAS;
mb.addRow(['Grandeur', 'Poids']); entete(mb, r0 + 1); B.NOMS_CAFARDS.forEach((n, i) => mb.addRow([n, B.POIDS_CAFARDS[i]])); mb.addRow(['combo', B.COMBO_CAFARDS]);
mb.getColumn(1).width = 30; mb.getColumn(2).width = 10; police(mb);

// Stats d'attaque, avant / après le 25/12 (docs/EQUILIBRE-ATTAQUE.md)
const at = wb.addWorksheet('Attaque 25-12');
at.addRow(['Stat', 'Nom', 'POINT avant', 'POINT maintenant', 'Place avant', 'Place après les stats d\'attaque', 'Incertitude (±, 2 écarts-types)', 'Place maintenant (Rotation réglée)', 'Incertitude (±)', 'Remarque']); entete(at, 1);
const AT = JSON.parse(fs.readFileSync(path.join(RACINE, 'tests/equilibrage/donnees/attaque-places-25-12.json'), 'utf8'));
AT.lignes.forEach(o => at.addRow([o.id, NOM[o.id] || o.id, o.avant, POINT[o.id], o.placeAvant, o.placeApres, o.incertitude, o.placeRotation, o.incertitudeRotation, o.remarque || '']));
at.addRow([]); at.addRow([AT.note]); [11, 16, 12, 16, 12, 18, 18, 20, 14, 70].forEach((w, i) => (at.getColumn(i + 1).width = w)); police(at);

const SORTIE = path.join(RACINE, 'docs', 'STATS.xlsx');
await wb.xlsx.writeFile(SORTIE);
console.log('écrit', SORTIE);
