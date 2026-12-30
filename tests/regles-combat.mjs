// 19/12 : les 4 TESTS REPÈRES des règles de combat de Louis (docs/REGLES-COMBAT.md), sur les formules de src/combat.js
// (celles qu'utilise src/physics.js). Usage : node tests/regles-combat.mjs  (code de sortie 1 si un repère échoue)
// Le contrôle en vraie physique (lancers, chutes, chocs au mur) : tests/regles-combat-physique.js dans l'onglet du jeu.
const C = await import('../src/combat.js');
let erreurs = 0;
const ok = (nom, obtenu, attendu, tol = 1e-6) => {
  const bon = Math.abs(obtenu - attendu) <= tol;
  if (!bon) erreurs++;
  console.log(`${bon ? 'OK ' : 'ÉCHEC'} ${nom} : ${+obtenu.toFixed(4)} (attendu ${attendu})`);
};

// 1. Base 1 000, perte 2 %/s, équilibre 10 % : seuil à 100 ; chute à 45 s (normal) et 45,45 s (parfait, +10 % depuis le 29/12), sans choc
for (const parfait of [false, true]) {
  const R = C.referencesLancer(1000, 100, parfait), seuil = C.seuilChute(R.rotationBase, 0.10), dt = 0.001;
  let w = R.rotationLancer, t = 0;
  while (!C.tombe(w, seuil) && t < 100) { w = C.rotationApresUsure(w, R.rotationLancer, 0.02, dt); t += dt; }
  ok(`seuil (${parfait ? 'parfait' : 'normal'})`, seuil, 100);
  ok(`chute à (${parfait ? 'parfait' : 'normal'}), s`, t, parfait ? 1000 / 22 : 45, 2 * dt);
}

// 2. Élan 100, glisse 10 %/s. Depuis le 20/12 (Louis) : % de la vitesse ACTUELLE → 100 → 90 → 81 (parfait 110 → 99 → 89,1).
//    Texte d'origine (perte fixe, globalThis.__GLISSE_LINEAIRE_19_12) : 100 → 90 → 80 et 110 → 99 → 88, vérifié aussi.
for (const [lineaire, parfait] of [[false, false], [false, true], [true, false], [true, true]]) {
  globalThis.__GLISSE_LINEAIRE_19_12 = lineaire;
  const R = C.referencesLancer(1000, 100, parfait), dt = 0.001, attendus = lineaire ? (parfait ? [110, 99, 88] : [100, 90, 80]) : (parfait ? [110, 99, 89.1] : [100, 90, 81]);
  let v = R.vitesseLancer;
  ok(`vitesse à 0 s (${parfait ? 'parfait' : 'normal'})`, v, attendus[0]);
  for (let s = 1; s <= 2; s++) {
    for (let k = 0; k < 1000; k++) v = C.vitesseApresGlisse(v, R.vitesseLancer, 0.10, dt);
    ok(`vitesse à ${s} s (${parfait ? 'parfait' : 'normal'}${lineaire ? ', perte fixe du 19/12' : ''})`, v, attendus[s], 1e-6);
  }
}
globalThis.__GLISSE_LINEAIRE_19_12 = false;

// 3. Coup de 10 dégâts sur une cible lancée à 1 250 : −125 tr/min sans inertie, −62,5 avec 50 % d'inertie (part reçue 0,5)
ok('coup de 10 sans inertie, tr/min', C.rotationPerdueCoup(1250, 10, 1), 125);
ok('coup de 10, 50 % d\'inertie, tr/min', C.rotationPerdueCoup(1250, 10, 0.5), 62.5);

// 4. Mur, rebond à 75 %, arrivée à 100 cm/s : départ à 75 cm/s
ok('mur : vitesse de départ, cm/s', C.vitesseApresMur(100, 0.75), 75);

// Le parfait ne donne pas de bonus de dégâts distinct (dégâts = K × vitesse × masse × lames)
ok('dégâts : K 1, vitesse 2, masse 3, lames 1,5', C.degatsCoup(1, 2, 3, 1.5), 9);

// Ajout du 19/12 (Louis) : contre un cafard, coup selon la rotation ; à mi-rotation = 50 % du coup au lancer
ok('cafard : coup à mi-rotation ÷ coup au lancer', C.degatsCafardRotation(5.66, 300, 600, 1, 1) / C.degatsCafardRotation(5.66, 600, 600, 1, 1), 0.5);
ok('cafard : 1er coup de la toupie de base, PV', C.degatsCafardRotation(2.6 * 1.45 * 1.5, 600, 600, 1, 1), 5.655);

// 28/12 (Louis) : même force de coup en duel et contre les gobelins, vie des gobelins augmentée d'autant (docs/MEME-COUP-28-12.md)
{ const G = await import('../src/config.js');
  ok('28/12 : coup sur un gobelin = coup en duel', G.COMBAT.K_CAFARD_ROTATION, G.COMBAT.K_TOUPIE);
  ok('28/12 : 1er coup de la toupie de base, PV', C.degatsCafardRotation(G.COMBAT.K_CAFARD_ROTATION, 600, 600, 1, 1), 40 / 6 * G.FORCE_COUPS);
  ok('28/12 : vie d\'un gobelin ÷ force du coup, comme avant (÷ la force des coups du 29/12)', G.CAFARDS.vieCafard(1, 1) / G.COMBAT.K_CAFARD_ROTATION, 3 / (2.6 * 1.45 * 1.5) / 1.15) /* 30/12 : les coups reviennent à × 1, la vie de départ baisse d'autant */; }

// Complément de Louis (20/12) : la toupie de base perd 33 % de sa vitesse du moment par seconde (×0,67 après 1 s, sans achat)
const S = await import('../src/stats.js'), base = S.calculer({});
ok('glisse de base, perte par seconde', base.perteDepl, 0.33);
{ let v = 100; for (let i = 0; i < 1000; i++) v = C.vitesseApresGlisse(v, 100, base.perteDepl, 0.001); ok('toupie de base : vitesse après 1 s (départ 100)', v, 67, 1e-6); }

// 21/12 (Louis) : formule UNIQUE (toupies et cafards) = K × (v ÷ 0,95 + rotation ÷ 600 + masse + lames) ÷ 4. Les repères des anciennes
// formules (degatsCoup, degatsCafardRotation, toujours utilisées avec globalThis.__DEGATS_AVANT_21_12) restent vérifiés ci-dessus.
ok('formule unique : toupie de base lancée → K', C.degats(1, 0.95, 600, 1, 1), 1);
ok('formule unique : arrêtée, sans rotation, poids et lames de base → K ÷ 2', C.degats(1, 0, 0, 1, 1), 0.5);
ok('formule unique : Louis 1, très légère + lames + vitesse (v ×1,5, masse 0,5, lames 1,5, rotation de base)', C.degats(1, 1.425, 600, 0.5, 1.5), 1.125);
ok('formule unique : Louis 2, très lourde + très rapide + sans lames (v ×1,5, masse 2, lames 0,6)', C.degats(1, 1.425, 600, 2, 0.6), 1.275);
ok('formule unique : Louis 3, lames + poids à l\'arrêt (v 0, masse 1,8, lames 1,4, rotation de base)', C.degats(1, 0, 600, 1.8, 1.4), 1.05);

console.log(erreurs ? `\n${erreurs} repère(s) en échec` : '\nTous les repères sont retrouvés.');
process.exit(erreurs ? 1 : 0);
