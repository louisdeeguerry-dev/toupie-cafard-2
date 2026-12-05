// Simulation MASSIVE (demande de Louis, 28/11) : des centaines de parties à 8 joueurs totalement aléatoires.
// Chaque joueur : 6 pièces tirées au hasard (toutes au niveau 5), achats au hasard en fin de manche tant qu'il peut payer
// (jamais de relance, de priorité de terrain ni de bannissement), puis « prêt ». Vraie physique (src/physics.js), vrais cafards,
// vrais prix (boutique.js), sans affichage. On relève : pièces, achats, place finale, durée des duels.
// Lancer d'abord : python3 -m http.server 8123   puis : node tests/monte-carlo.js [parties = 100] [pages en parallèle = 4] [sortie.json]
const { chromium } = require('playwright');
const fs = require('fs');
const ARCS = [], TOILES = [];
const PARTIES = +(process.argv[2] || 100), PAGES = +(process.argv[3] || 4), SORTIE = process.argv[4] || 'monte-carlo.json';

async function jouer(b, n, graine) {
  const p = await b.newPage({ viewport: { width: 200, height: 150 } });
  await p.goto('http://localhost:8123/'); await p.waitForTimeout(1500);
  const res = await p.evaluate(async ({ n, CHOC, PV, DEG_MIN, MULT_ETAPE, ARC, PREC, LANCEUR, VISER, UNE, GRILLE, VARIANTES }) => {
    if (ARC) { globalThis.__arcMesures = []; globalThis.__toileMesures = []; } // ARC=1 : mesure de la force électrique de la Bobine Tesla à chaque tir
    __tc2.acceleration = 0;
    const ph = await import('./src/physics.js'), bugs = await import('./src/bugs.js'), st = await import('./src/stats.js');
    const { PIECES, SLOTS, DEPART, PIECE, multiplicateurNiveau, FORCE_PIECES, normaliserNiveaux } = await import('./src/data/pieces.js'), bt = await import('./src/data/boutique.js');
    const cfg = await import('./src/config.js'), cd = await import('./src/data/cafards.js');
    { const { COEF, ...autres } = CHOC; Object.assign(ph.CHOC, autres); if (COEF) Object.assign((await import('./src/stats.js')).COEF, COEF); }
    const { PARTIE, CAFARDS, ECONOMIE, RAIL_XMAX, railZ } = cfg;
    const hasard = a => a[Math.floor(Math.random() * a.length)];
    const ACHETABLES = bt.STAT_ACHATS.filter(a => a.id !== 'priorite');
    const lancersEtape = e => (e >= PARTIE.etapeCourte ? 2 : 3);
    const dt = 1 / 60, rnd = (a, c) => a + Math.random() * (c - a);
    function lancer(t, haut = false, viserCafards = false) {
      let x = rnd(-0.8, 0.8) * RAIL_XMAX, z = railZ(x, haut) * 0.92, ang = Math.atan2(-z, -x) + rnd(-0.35, 0.35);
      // BON JOUEUR (3/12) : vise le cafard qui a le plus de voisins (le plus gros paquet), depuis le meilleur endroit du rail
      if (viserCafards && bugs.cafards.length) {
        const vivants = bugs.cafards.filter(c => !c.mort), voisins = c => vivants.filter(o => Math.hypot(o.x - c.x, o.z - c.z) < 0.12).length;
        const cible = vivants.reduce((b, c) => (voisins(c) > voisins(b) ? c : b), vivants[0]);
        x = Math.max(-0.8, Math.min(0.8, cible.x / RAIL_XMAX)) * RAIL_XMAX; z = railZ(x, haut) * 0.92;
        ang = Math.atan2(cible.z - z, cible.x - x) + rnd(-0.08, 0.08); // petite erreur de visée
      }
      // PREC (2/12) : joueur précis à PREC (ex. 0,7) : il touche la zone PARFAIT (+25 %) avec PREC × √(taille de zone ÷ 10 %), sinon lancer moyen
      const zone = t.s.parfait, p = PREC ? Math.min(0.97, PREC * Math.sqrt(zone / 0.1)) : 0;
      ph.lancerToupie(t, x, z, Math.cos(ang), Math.sin(ang), PREC ? (Math.random() < p ? 1.25 : rnd(0.55, 0.95)) : rnd(0.75, 1));
    }
    // Un lancer contre les cafards : argent gagné (prime × étape × espèce × doré), comme src/match.js (sans le combo)
    function lancerCafards(j, e, numLancer) {
      ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false);
      const t = ph.creerToupieJeu(j.equipe, j.niveaux, 'joueur', j.nivPieces, { duel: false });
      const s = t.s, nb = Math.max(4, 10 + (s.nid || 0)), vieBase = CAFARDS.vieCafard(numLancer, e);
      cd.especesVague(nb, e).forEach(type => bugs.ajouterCafard({ vieBase, type, dore: Math.random() < (s.chanceDore || 0) }));
      let argent = 0, tues = 0, temps = 0;
      const cb = { tue: (c) => { tues++; argent += CAFARDS.prime * CAFARDS.primeEtape(e) * (c.t?.prime || 1) * s.prime * (c.dore ? CAFARDS.multDore : 1); } };
      for (let k = 0; k < 30; k++) bugs.majCafards(dt, k * dt, []); // les cafards se posent avant le lancer (comme en jeu)
      lancer(t, false, VISER);
      while (temps < 30 && ph.enJeu(t) && bugs.cafards.some(c => !c.mort)) { ph.majToupies(dt, cb); bugs.majCafards(dt, temps, [t]); temps += dt; }
      return { argent, tues };
    }
    // Un duel : la première toupie arrêtée perd ; à moins de 0,3 s d'écart = égalité ; au chrono, la plus forte rotation relative
    function duel(A, B) {
      ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true);
      const a = ph.creerToupieJeu(A.equipe, A.niveaux, 'joueur', A.nivPieces, { duel: true });
      const c = ph.creerToupieJeu(B.equipe, B.niveaux, 'adverse', B.nivPieces, { duel: true });
      lancer(a, false); lancer(c, true);
      let temps = 0, chuteA = null, chuteC = null;
      while (temps < PARTIE.dureeMaxDuel + PARTIE.dureeMortSubite) {
        ph.majToupies(dt, {}); temps += dt;
        if (temps > PARTIE.dureeMaxDuel) for (const t of [a, c]) if (ph.enJeu(t)) t.rotation -= t.rotationMax * PARTIE.mortSubite * (temps - PARTIE.dureeMaxDuel) * dt; // mort subite
        if (chuteA == null && !ph.enJeu(a)) chuteA = temps;
        if (chuteC == null && !ph.enJeu(c)) chuteC = temps;
        if ((chuteA != null || chuteC != null) && temps - Math.min(chuteA ?? 99, chuteC ?? 99) >= PARTIE.fenetreEgalite) break;
      }
      let gagneA;
      if (chuteA != null && chuteC != null && Math.abs(chuteA - chuteC) < PARTIE.fenetreEgalite) gagneA = null;
      else if (chuteA != null || chuteC != null) gagneA = chuteA == null;
      else gagneA = a.rotation / a.rotationMax >= c.rotation / c.rotationMax;
      // Rotation qui reste à la toupie gagnante (0 à 1) : sert au système de points de vie en %
      const pct = x => x.rotation / x.rotationMax - x.s.seuilChute; // % affiché (depuis le seuil de chute)
      const reste = gagneA === true ? pct(a) : gagneA === false ? pct(c) : 0;
      return { gagneA, duree: temps, chrono: chuteA == null && chuteC == null, reste: Math.max(0, reste) };
    }
    // Fin de manche : revenu + intérêts, puis achats au hasard tant qu'il peut payer (pas de relance)
    function boutique(j) {
      const s = st.calculer(st.niveauxToupie(j.equipe, j.niveaux, j.nivPieces));
      j.argent += ECONOMIE.revenuManche + st.interets(j.argent, s, ECONOMIE.interetPour);
      for (let k = 0; k < 40; k++) {
        const possibles = ACHETABLES.map(a => ({ a, pq: bt.paquet(bt.AMELIO[a.id], j.achats[a.id] || 0) })).filter(o => o.pq && o.pq.prix <= j.argent && (j.achats[o.a.id] || 0) < o.a.max);
        if (!possibles.length) break;
        const o = hasard(possibles);
        j.argent -= o.pq.prix; j.achats[o.a.id] = (j.achats[o.a.id] || 0) + o.pq.achats; j.niveaux[o.a.id] = (j.niveaux[o.a.id] || 0) + o.pq.niveaux;
        j.depense[o.a.id] = (j.depense[o.a.id] || 0) + o.pq.prix;
      }
    }
    const parties = [];
    for (let g = 0; g < n; g++) {
      const joueurs = Array.from({ length: PARTIE.joueurs }, (_, i) => {
        // LANCEUR (2/12) : toupie standard pour tous, seuls l'engrenage et le ressort changent (sans l'engrenage double : 1 toupie simulée)
        const STD = { base: 'base-standard', couronne: 'couronne-standard', pointe: 'pointe-standard', ame: 'ame-vide' };
        const equipe = Object.fromEntries(SLOTS.map(sl => [sl.id, LANCEUR && STD[sl.id] ? STD[sl.id] : hasard(PIECES.filter(p => p.slot === sl.id && !(LANCEUR && p.id === 'engrenage-double'))).id]));
        // UNE (4/12, Louis) : toupie et lanceur 100 % de départ, sauf UNE pièce changée au hasard (1 joueur sur 9 : tout de base, témoin)
        let change = null;
        if (UNE) {
          Object.assign(equipe, DEPART);
          if (Math.random() > 1 / 9) { const autres = PIECES.filter(p => !Object.values(DEPART).includes(p.id) && p.id !== 'engrenage-double'); const c = hasard(autres); equipe[c.slot] = c.id; change = c.id; }
          else change = 'TOUT-DE-BASE';
        }
        // GRILLE (4/12, Louis : équilibrage le plus juste) : toupie de départ + UNE stat modifiée d'un nombre de niveaux donné
        // (pièce virtuelle « test »), pour mesurer la courbe de valeur de chaque stat, indépendamment des pièces.
        if (GRILLE) {
          Object.assign(equipe, DEPART);
          if (Math.random() > 1 / 9) {
            const [s, L] = hasard(GRILLE), id = `__${s}_${L}`;
            if (!PIECE[id]) PIECE[id] = { id, slot: 'test', rarete: 'commune', nom: id, niveaux: { [s]: L / (multiplicateurNiveau(5) * FORCE_PIECES) } };
            equipe.test = id; change = `${s} ${L}`;
          } else change = 'TOUT-DE-BASE';
        }
        // VARIANTES (5/12) : toupie de départ + UNE pièce recomposée à l'essai ({ nom: { slot, niveaux } }, normalisée comme le jeu)
        if (VARIANTES) {
          Object.assign(equipe, DEPART);
          const noms = Object.keys(VARIANTES);
          if (Math.random() > 1 / (noms.length + 1)) {
            const nom = hasard(noms), id = `__v_${nom}`;
            if (!PIECE[id]) PIECE[id] = { id, slot: VARIANTES[nom].slot, rarete: 'commune', nom, niveaux: normaliserNiveaux(VARIANTES[nom].niveaux) };
            equipe[VARIANTES[nom].slot] = id; change = nom;
          } else change = 'TOUT-DE-BASE';
        }
        const nivPieces = Object.fromEntries(Object.values(equipe).map(id => [id, 5]));
        return { i, equipe, change, nivPieces, niveaux: {}, achats: {}, depense: {},
          argent: PARTIE.argentSansTerrain, vies: PV ? st.pvDepart(PV, equipe, nivPieces) : PARTIE.vies, place: 0, tues: 0, lancers: 0, duelsG: 0, duelsP: 0, duelsE: 0 };
      });
      const durees = [], restes = [];
      let elimines = 0, numLancer = 0;
      let e = 1;
      for (e = 1; e <= 30 && joueurs.filter(j => !j.place).length > 1; e++) {
        for (let r = 0; r < lancersEtape(e); r++) {
          numLancer++;
          for (const j of joueurs) if (!j.place) { const l = lancerCafards(j, e, numLancer); j.argent += l.argent; j.tues += l.tues; j.lancers++; boutique(j); }
        }
        const vivants = joueurs.filter(j => !j.place).sort(() => Math.random() - 0.5);
        for (let k = 0; k + 1 < vivants.length; k += 2) {
          const A = vivants[k], B = vivants[k + 1], d = duel(A, B);
          // PV (en %) : le perdant perd le % de rotation qui reste au gagnant (au moins DEG_MIN) ; égalité : les deux perdent DEG_MIN
          const deg = PV ? (d.gagneA === null ? DEG_MIN : Math.round(100 * d.reste * (e >= 6 ? 2 : 1))) : PARTIE.degatsDuel(e); // ×2 à partir de l'étape 6 (Louis)
          restes.push(+d.reste.toFixed(2));
          durees.push(+d.duree.toFixed(2));
          if (d.gagneA !== false) B.vies -= deg; if (d.gagneA !== true) A.vies -= deg;
          if (d.gagneA === true) { A.duelsG++; B.duelsP++; } else if (d.gagneA === false) { B.duelsG++; A.duelsP++; } else { A.duelsE++; B.duelsE++; }
        }
        // Éliminations (les vies tombent à 0) : place = 8, 7, … ; à égalité de chute, le plus d'argent dépensé passe devant
        const morts = joueurs.filter(j => !j.place && j.vies <= 0);
        for (const j of morts) j.place = PARTIE.joueurs - elimines++;
        for (const j of joueurs) if (!j.place) boutique(j);
      }
      const restants = joueurs.filter(j => !j.place).sort((a, b) => b.vies - a.vies);
      restants.forEach((j, k) => { j.place = k + 1; });
      parties.push({ durees, restes, etapes: e - 1, joueurs: joueurs.map(j => ({ place: j.place, change: j.change, equipe: j.equipe, niveaux: j.niveaux, depense: j.depense, tues: j.tues, lancers: j.lancers, duelsG: j.duelsG, duelsP: j.duelsP, duelsE: j.duelsE })) });
    }
    return parties;
  }, { n, CHOC: JSON.parse(process.env.CHOC || '{}'), PV: +(process.env.PV || 0), DEG_MIN: +(process.env.DEG_MIN || 10), MULT_ETAPE: !!process.env.MULT_ETAPE, ARC: !!process.env.ARC, PREC: +(process.env.PREC || 0), LANCEUR: !!process.env.LANCEUR, VISER: !!process.env.VISER, UNE: !!process.env.UNE, GRILLE: process.env.GRILLE ? JSON.parse(process.env.GRILLE) : null, VARIANTES: process.env.VARIANTES ? JSON.parse(process.env.VARIANTES) : null });
  if (process.env.ARC) { ARCS.push(...await p.evaluate(() => globalThis.__arcMesures || [])); TOILES.push(...await p.evaluate(() => globalThis.__toileMesures || [])); }
  await p.close();
  return res;
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const parPage = Math.ceil(PARTIES / PAGES), t0 = Date.now();
  const lots = await Promise.all(Array.from({ length: PAGES }, (_, i) => jouer(b, parPage, i)));
  await b.close();
  const parties = lots.flat();
  fs.writeFileSync(SORTIE, JSON.stringify(parties));
  if (process.env.ARC) { const d = ARCS.filter(x => x > 0), c = ARCS.filter(x => x < 0).map(x => -x), m = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
    console.log(`ARC : ${ARCS.length} éclairs, poids moyen (÷20 g) ${m(ARCS).toFixed(4)} · vitesse moyenne pendant la charge ${m(TOILES).toFixed(4)} m/s (${TOILES.length} relevés)`); }
  console.log(`${parties.length} parties en ${Math.round((Date.now() - t0) / 1000)} s → ${SORTIE} (analyse : node tests/monte-carlo-analyse.js ${SORTIE})`);
})();
