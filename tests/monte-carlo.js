// Simulation MASSIVE (demande de Louis, 28/11) : des centaines de parties à 8 joueurs totalement aléatoires.
// Chaque joueur : 6 pièces tirées au hasard (toutes au niveau 5), achats au hasard en fin de manche tant qu'il peut payer
// (jamais de relance, de priorité de terrain ni de bannissement), puis « prêt ». Vraie physique (src/physics.js), vrais cafards,
// vrais prix (boutique.js), sans affichage. On relève : pièces, achats, place finale, durée des duels.
// STRATEGIES=1 (7/12) : chaque joueur joue une stratégie de src/data/strategies.js (pièces + achats) ; sortie : strat par joueur.
// THESAURISE=1 [SEUIL=1000] [PART=0.5] (7/12) : le joueur 0 = meilleures pièces Tirelire, n'achète rien avant SEUIL 💰 puis dépense PART de son argent.
// SANS_POUCE=1 (26/12) : sans le Coup de pouce (ni geste ni stat), pour comparer avec et sans. Par défaut, chaque joueur fait son geste
// une fois par lancer, comme un bot du jeu (match.js, pouceBots) : après 1 à 3 s, vers la cible la plus proche, en tenant compte de sa vitesse.
// 27/12 : sans attendre que la toupie ralentisse (l'élan du geste s'ajoute, plus de vitesse remplacée).
// Lancer d'abord : python3 -m http.server 8123   puis : node tests/monte-carlo.js [parties = 100] [pages en parallèle = 4] [sortie.json]
const { chromium } = require('playwright');
const fs = require('fs');
const ARCS = [], TOILES = [];
const PARTIES = +(process.argv[2] || 100), PAGES = +(process.argv[3] || 4), SORTIE = process.argv[4] || 'monte-carlo.json';

async function jouer(b, n, graine) {
  const p = await b.newPage({ viewport: { width: 200, height: 150 } });
  await p.goto(`http://localhost:${process.env.PORT || 8123}/`); await p.waitForTimeout(1500);
  const res = await p.evaluate(async ({ SANS_POUCE, ARENE, n, CHOC, PV, DEG_MIN, MULT_ETAPE, ARC, PREC, LANCEUR, VISER, UNE, GRILLE, VARIANTES, DOUBLE, PARFAIT, THES, STRATS }) => {
    if (ARC) { globalThis.__arcMesures = []; globalThis.__toileMesures = []; } // ARC=1 : mesure de la force électrique de la Bobine Tesla à chaque tir
    __tc2.acceleration = 0;
    globalThis.__SANS_COUP_DE_POUCE = !!SANS_POUCE; // 26/12 : avec ou sans le Coup de pouce
    const ph = await import('./src/physics.js'), bugs = await import('./src/bugs.js'), st = await import('./src/stats.js');
    const { PIECES, SLOTS, DEPART, PIECE, multiplicateurNiveau, FORCE_PIECES, normaliserNiveaux } = await import('./src/data/pieces.js'), bt = await import('./src/data/boutique.js');
    const cfg = await import('./src/config.js'), cd = await import('./src/data/cafards.js');
    const SG = STRATS ? await import('./src/strategies.js') : null; // STRATEGIES=1 (7/12) : chaque joueur joue une stratégie de build
    { const { COEF, ...autres } = CHOC; Object.assign(ph.CHOC, autres); if (COEF) Object.assign((await import('./src/stats.js')).COEF, COEF); }
    const { PARTIE, CAFARDS, ECONOMIE, railZ } = cfg; // (RAIL_XMAX lu en direct : il change avec la taille de l'arène)
    const ARENE_DUEL = ARENE || cfg.ARENE_R_DUEL_NEUTRE; // 6/12 : les duels se jouent dans l'arène de duel (comme le jeu), les cafards dans le grand bureau
    const hasard = a => a[Math.floor(Math.random() * a.length)];
    const ACHETABLES = bt.STAT_ACHATS.filter(a => a.id !== 'priorite');
    const lancersEtape = e => (e >= PARTIE.etapeCourte ? 2 : 3);
    const dt = 1 / 60, rnd = (a, c) => a + Math.random() * (c - a);
    // 5/12 : PLUSIEURS toupies par joueur (engrenage double, Multi-lancer), comme src/match.js (lancerGroupe) : avant, 1 seule
    function groupe(j, camp, duel) {
      const nb = st.calculer(st.niveauxToupie(j.equipe, j.niveaux, j.nivPieces)).toupies;
      return Array.from({ length: nb }, () => { const t = ph.creerToupieJeu(j.equipe, j.niveaux, camp, j.nivPieces, { duel }); return t; });
    }
    const enJeuG = g => g.some(ph.enJeu);
    // 26/12 : le Coup de pouce du joueur simulé (même logique que les bots du jeu, habileté moyenne 0,5) ; à appeler à chaque pas
    function pouceG(g, cibles, temps) {
      if (SANS_POUCE) return;
      const a = g[0]; if (a.__pt == null) a.__pt = 1 + Math.random() * 2;
      if (a.__pfin || temps < a.__pt) return;
      const m = g.filter(t => ph.enJeu(t) && !t.pouceFait); if (!m.length) { a.__pfin = true; return; }
      a.__pfin = true;
      const cx = m.reduce((s, t) => s + t.x, 0) / m.length, cz = m.reduce((s, t) => s + t.z, 0) / m.length;
      let best = null, bd = Infinity; for (const c of cibles()) { const d = Math.hypot(c.x - cx, c.z - cz); if (d < bd) { bd = d; best = c; } }
      if (!best) return;
      const ang = Math.atan2(best.z - cz, best.x - cx) + 0.3 * (Math.random() - 0.5);
      ph.coupDePouce(g, ...viserPouce(m[0], Math.cos(ang), Math.sin(ang)));
    }
    function viserPouce(t, cx, cz) { // copie de match.js (non exportée) : le geste qui amène la vitesse vers la cible
      const a = Math.max(0, t.s.pouce || 0) * (t.vPouce0 || t.s.vitesse); if (a < 1e-6) return [cx, cz];
      const vp = t.vx * cx + t.vz * cz, qx = t.vx - vp * cx, qz = t.vz - vp * cz, q = Math.hypot(qx, qz), v = Math.hypot(t.vx, t.vz);
      if (q < a) { const lam = vp + Math.sqrt(a * a - q * q); if (lam > 1e-9) return [(lam * cx - t.vx) / a, (lam * cz - t.vz) / a]; }
      const an = Math.asin(Math.min(1, a / v)), si = Math.sin(an) * (Math.sign(t.vx * cz - t.vz * cx) || 1), co = Math.cos(an), ux = t.vx / v, uz = t.vz / v, r = Math.sqrt(Math.max(0, v * v - a * a));
      return [((ux * co - uz * si) * r - t.vx) / a, ((ux * si + uz * co) * r - t.vz) / a];
    }
    function lancerG(g, haut = false, viserCafards = false) { // même point de départ, en éventail (0,22 rad), comme le jeu
      const a = g[0]; lancer(a, haut, viserCafards);
      const ang = Math.atan2(a.vz, a.vx);
      g.forEach((t, i) => { if (!i) return; const da = (i - (g.length - 1) / 2) * 0.22; ph.lancerToupie(t, a.x + (i - (g.length - 1) / 2) * 0.03, a.z, Math.cos(ang + da), Math.sin(ang + da), a.__p || 1); });
    }
    function lancer(t, haut = false, viserCafards = false) {
      let x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = railZ(x, haut) * 0.92, ang = Math.atan2(-z, -x) + rnd(-0.35, 0.35);
      // BON JOUEUR (3/12) : vise le cafard qui a le plus de voisins (le plus gros paquet), depuis le meilleur endroit du rail
      if (viserCafards && bugs.cafards.length) {
        const vivants = bugs.cafards.filter(c => !c.mort), voisins = c => vivants.filter(o => Math.hypot(o.x - c.x, o.z - c.z) < 0.12).length;
        const cible = vivants.reduce((b, c) => (voisins(c) > voisins(b) ? c : b), vivants[0]);
        x = Math.max(-0.8, Math.min(0.8, cible.x / cfg.RAIL_XMAX)) * cfg.RAIL_XMAX; z = railZ(x, haut) * 0.92;
        ang = Math.atan2(cible.z - z, cible.x - x) + rnd(-0.08, 0.08); // petite erreur de visée
      }
      // PREC (2/12) : joueur précis à PREC (ex. 0,7) : il touche la zone PARFAIT (+25 %) avec PREC × √(taille de zone ÷ 10 %), sinon lancer moyen
      const zone = t.s.parfait, p = PREC ? Math.min(0.97, PREC * Math.sqrt(zone / 0.1)) : 0;
      // PARFAIT (5/12) : probabilité fixe de lancer parfait (ex. 0,8), sinon un lancer correct
      const puiss = PARFAIT ? (Math.random() < PARFAIT ? 1.25 : rnd(0.7, 0.95)) : PREC ? (Math.random() < p ? 1.25 : rnd(0.55, 0.95)) : rnd(0.75, 1);
      t.__p = puiss;
      ph.lancerToupie(t, x, z, Math.cos(ang), Math.sin(ang), puiss);
    }
    // Un lancer contre les cafards : argent gagné (prime × étape × espèce × doré), comme src/match.js (sans le combo)
    function lancerCafards(j, e, numLancer) {
      ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE);
      const g = groupe(j, 'joueur', false), t = g[0];
      const s = t.s, nid = s.nid || 0, nb = Math.max(1, 10 + Math.trunc(nid) + (nid % 1 && numLancer % 2 === 0 ? Math.sign(nid) : 0)), /* demi-cafard : un lancer sur deux (comme match.js) */ vieBase = CAFARDS.vieCafard(numLancer, e);
      cd.especesVague(nb, e).forEach(type => bugs.ajouterCafard({ vieBase, type, dore: Math.random() < (s.chanceDore || 0) }));
      let argent = 0, tues = 0, temps = 0;
      const cb = { tue: (c) => { tues++; argent += CAFARDS.prime * CAFARDS.primeEtape(e) * (c.t?.prime || 1) * s.prime * (c.dore ? CAFARDS.multDore : 1); } };
      for (let k = 0; k < 30; k++) bugs.majCafards(dt, k * dt, []); // les cafards se posent avant le lancer (comme en jeu)
      lancerG(g, false, VISER);
      while (temps < 30 && enJeuG(g) && bugs.cafards.some(c => !c.mort)) { pouceG(g, () => bugs.cafards.filter(c => !c.mort), temps); ph.majToupies(dt, cb); bugs.majCafards(dt, temps, g); temps += dt; }
      return { argent, tues };
    }
    // Un duel : la première toupie arrêtée perd ; à moins de 0,3 s d'écart = égalité ; au chrono, la plus forte rotation relative
    function duel(A, B) {
      ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(true); cfg.rayonArene(ARENE_DUEL);
      const ga = groupe(A, 'joueur', true), gc = groupe(B, 'adverse', true); // 5/12 : toutes les toupies de chaque joueur
      lancerG(ga, false); lancerG(gc, true);
      let temps = 0, chuteA = null, chuteC = null, contacts = 0, premier = null;
      const cbD = { choc: (a, b, p) => { if (a.camp === 'joueur') { contacts++; if (premier == null) premier = temps; } } }; // (un choc compté une fois)
      while (temps < PARTIE.dureeMaxDuel) {
        pouceG(ga, () => gc.filter(ph.enJeu), temps); pouceG(gc, () => ga.filter(ph.enJeu), temps); // 26/12 : Coup de pouce des deux joueurs
        ph.majToupies(dt, cbD); temps += dt;
        if (chuteA == null && !enJeuG(ga)) chuteA = temps;
        if (chuteC == null && !enJeuG(gc)) chuteC = temps;
        if ((chuteA != null || chuteC != null) && temps - Math.min(chuteA ?? 99, chuteC ?? 99) >= PARTIE.fenetreEgalite) break;
      }
      const pct = x => (ph.enJeu(x) ? Math.max(0, (x.rotation / x.rotationMax - x.s.seuilChute) / (1 - x.s.seuilChute)) : 0); // % de la barre du duel (5/12)
      const force = g => Math.max(...g.map(x => (ph.enJeu(x) ? x.rotation / x.rotationMax : 0)));
      let gagneA;
      if (chuteA != null && chuteC != null && Math.abs(chuteA - chuteC) < PARTIE.fenetreEgalite) gagneA = null;
      else if (chuteA != null || chuteC != null) gagneA = chuteA == null;
      else gagneA = force(ga) >= force(gc);
      // PV : somme des % des toupies gagnantes ÷ √(nombre de toupies), comme le jeu
      const reste = g => g.reduce((s, x) => s + pct(x), 0) / g.length; // moyenne, comme la barre du duel
      return { contacts, premier, gagneA, duree: temps, chrono: chuteA == null && chuteC == null, reste: gagneA === true ? reste(ga) : gagneA === false ? reste(gc) : 0 };
    }

    // Fin de manche : revenu + intérêts, puis achats au hasard tant qu'il peut payer (pas de relance)
    function boutique(j) {
      const s = st.calculer(st.niveauxToupie(j.equipe, j.niveaux, j.nivPieces));
      const int = st.interets(j.argent, s, ECONOMIE.interetPour);
      j.argent += ECONOMIE.revenuManche + int; j.interets += int; j.argentMax = Math.max(j.argentMax, j.argent);
      // THESAURISE (7/12, Louis) : le thésauriseur n'achète rien sous THES.seuil 💰, puis ne dépense que THES.part de son argent
      let garde = j.thes ? (j.argent < THES.seuil ? Infinity : j.argent * (1 - THES.part)) : 0;
      if (j.strat) { // stratège : la phase de sa stratégie fixe le budget et l'ordre des achats
        const st = SG.STRATEGIE[j.strat], ph = SG.phaseDe(st, { argent: j.argent, pv: j.vies, etape: j.etape || 1 });
        let budget = SG.budgetDe(ph, { argent: j.argent, pv: j.vies, etape: j.etape || 1, tauxInteret: s.tauxInteret });
        for (let k = 0; k < 40; k++) {
          const offres = ACHETABLES.map(a => ({ a, pq: bt.paquet(bt.AMELIO[a.id], j.achats[a.id] || 0) })).filter(o => o.pq && (j.achats[o.a.id] || 0) < o.a.max).map(o => ({ id: o.a.id, prix: o.pq.prix, niveaux: o.pq.niveaux, o }));
          const c = SG.choisirAchat(ph, offres, Math.min(budget, j.argent), j.niveaux); if (!c) break;
          j.argent -= c.prix; budget -= c.prix; j.achats[c.id] = (j.achats[c.id] || 0) + c.o.pq.achats; j.niveaux[c.id] = (j.niveaux[c.id] || 0) + c.o.pq.niveaux; j.depense[c.id] = (j.depense[c.id] || 0) + c.prix;
        }
        return;
      }
      for (let k = 0; k < 40; k++) {
        const possibles = ACHETABLES.map(a => ({ a, pq: bt.paquet(bt.AMELIO[a.id], j.achats[a.id] || 0) })).filter(o => o.pq && o.pq.prix <= j.argent - garde && (j.achats[o.a.id] || 0) < o.a.max);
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
        // DOUBLE (5/12) : part des joueurs qui jouent l'engrenage double (les autres : un autre engrenage au hasard)
        if (DOUBLE) equipe.engrenage = Math.random() < DOUBLE ? 'engrenage-double' : hasard(PIECES.filter(p => p.slot === 'engrenage' && p.id !== 'engrenage-double')).id;
        // THESAURISE (7/12, Louis) : le joueur 0 prend les MEILLEURES pièces Tirelire (pointe, base, couronne, âme) et thésaurise (voir boutique)
        // STRATEGIES (7/12) : chaque joueur prend une stratégie (à tour de rôle) et ses pièces préférées
        const strat = SG ? SG.STRATEGIES[(g * 8 + i) % SG.STRATEGIES.length] : null;
        if (strat) { Object.assign(equipe, SG.piecesDe(strat, equipe)); change = change || 'STRAT ' + strat.id; } // avec GRILLE : on garde l'étiquette de la stat testée (la stratégie est dans strat)
        const thes = !!(THES && i === 0);
        if (thes) { for (const sl of ['pointe', 'base', 'couronne', 'ame']) equipe[sl] = PIECES.filter(p => p.slot === sl).sort((a, b) => (b.niveaux.tirelire || 0) - (a.niveaux.tirelire || 0))[0].id; change = 'THESAURISE'; }
        const nivPieces = Object.fromEntries(Object.values(equipe).map(id => [id, 5]));
        return { i, equipe, change, nivPieces, niveaux: {}, achats: {}, depense: {}, thes, strat: strat?.id || null, interets: 0, argentMax: 0,
          argent: PARTIE.argentSansTerrain, vies: PV ? st.pvDepart(PV, equipe, nivPieces) : PARTIE.vies, place: 0, tues: 0, lancers: 0, duelsG: 0, duelsP: 0, duelsE: 0 };
      });
      const durees = [], restes = [], contactsL = [], premiers = [];
      let elimines = 0, numLancer = 0;
      let e = 1;
      for (e = 1; e <= 30 && joueurs.filter(j => !j.place).length > 1; e++) {
        for (let r = 0; r < lancersEtape(e); r++) {
          numLancer++;
          for (const j of joueurs) if (!j.place) { const l = lancerCafards(j, e, numLancer); j.argent += l.argent; j.tues += l.tues; j.lancers++; j.etape = e; boutique(j); }
        }
        const vivants = joueurs.filter(j => !j.place).sort(() => Math.random() - 0.5);
        for (let k = 0; k + 1 < vivants.length; k += 2) {
          const A = vivants[k], B = vivants[k + 1], d = duel(A, B);
          // PV (en %) : le perdant perd le % de rotation qui reste au gagnant (au moins DEG_MIN) ; égalité : les deux perdent DEG_MIN
          const deg = PV ? (d.gagneA === null ? DEG_MIN : Math.round(Math.max(PARTIE.degatsMin, 100 * d.reste) * PARTIE.multDegats(e))) : PARTIE.degatsDuel(e); // au moins degatsMin (7/12), ×2 à partir de l'étape 6 (Louis)
          restes.push(+d.reste.toFixed(2)); contactsL.push(d.contacts); premiers.push(d.premier);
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
      parties.push({ durees, restes, contacts: contactsL, premiers, etapes: e - 1, joueurs: joueurs.map(j => ({ place: j.place, change: j.change, equipe: j.equipe, niveaux: j.niveaux, depense: j.depense, tues: j.tues, lancers: j.lancers, duelsG: j.duelsG, duelsP: j.duelsP, duelsE: j.duelsE, thes: j.thes, strat: j.strat, interets: j.interets, argentMax: j.argentMax })) });
    }
    return parties;
  }, { SANS_POUCE: !!process.env.SANS_POUCE, STRATS: !!process.env.STRATEGIES, THES: process.env.THESAURISE ? { seuil: +(process.env.SEUIL || 1000), part: +(process.env.PART || 0.5) } : null, ARENE: +(process.env.ARENE || 0), n, CHOC: JSON.parse(process.env.CHOC || '{}'), PV: +(process.env.PV || 0), DEG_MIN: +(process.env.DEG_MIN || 10), MULT_ETAPE: !!process.env.MULT_ETAPE, ARC: !!process.env.ARC, PREC: +(process.env.PREC || 0), LANCEUR: !!process.env.LANCEUR, DOUBLE: +(process.env.DOUBLE || 0), PARFAIT: +(process.env.PARFAIT || 0), VISER: !!process.env.VISER, UNE: !!process.env.UNE, GRILLE: process.env.GRILLE ? JSON.parse(process.env.GRILLE) : null, VARIANTES: process.env.VARIANTES ? JSON.parse(process.env.VARIANTES) : null });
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
