// 26/12 (Équilibreur) : le Coup de pouce en VRAIE PHYSIQUE (docs/EQUILIBRE-COUP-DE-POUCE.md). Sans affichage, réseau coupé, profil vide.
// Usage : node tests/equilibrage/pouce.mjs <dossier playwright-core> <taches.json> <sortie.json> [N = 500] [pages = 3]
// Tâche gobelins : { nom, k: 'g', etape, j: joueur }   Tâche duel : { nom, k: 'd', a: joueur, b: joueur } (égalité = 0,5)
// joueur = { pts, eq, niv, charge: n° de donnees/duels-strategies-25-12.json, plus: points ajoutés, base, pente (essai ; sinon ceux de stats.js), visee }
// visee : 'sans' (pas de geste) · 'robot' (gobelin le plus proche, ± 9°, entre 1 et 3 s, comme les bots du jeu) ·
// 'humain' (HYPOTHÈSE, pas mesurée sur de vrais joueurs : geste oublié 1 fois sur 10, entre 1,5 et 5 s, vers un des 3 gobelins les plus proches,
// vu 0,25 s plus tôt, erreur d'angle d'écart-type 17°, trait tiré droit vers la cible) · 'habile' (le même joueur, mais son trait tient compte de
// la vitesse de sa toupie, comme les bots du jeu : viserPouce, match.js) · 'hasard' (n'importe où)
// 27/12 : nouvelle règle (l'élan du geste s'AJOUTE, part sans maximum). « moyen » et « point » (joueur) essaient d'autres valeurs de POUCE_MOYEN et POINT.pouce.
// 27/12 : CHARGES=<fichier de charges-etapes.mjs> ; REMPLACER='[["src/physics.js","ancien texte","nouveau texte"]]' essaie une règle SANS toucher au jeu ; une charge accepte « eq2 » (pièces remplacées).
// 27/12 (banc) : GRAINE=<nombre> : tirages FIXES : l'essai n° i est le même pour toutes les tâches et d'un passage à l'autre. LOTS=1 garde le détail par lot de 50 (écart apparié avant / après).
// 27/12 (banc) : joueur.niveau = 'debutant' · 'moyen' (= visee 'humain') · 'fort' : HYPOTHÈSES sur le geste, la jauge et la direction du lancer.
// 27/12 : joueur.parfait = part de lancers PARFAITS (0 à 1, 0 par défaut), joueur.bonusParfait = leur puissance (1,25).
const REMPLACER = JSON.parse(process.env.REMPLACER || '[]');
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [PW, FT, SORTIE] = process.argv.slice(2), N = +(process.argv[5] || 500), PAGES = +(process.argv[6] || 3);
const ICI = path.dirname(fileURLToPath(import.meta.url)), R = path.resolve(ICI, '../..'), taches = JSON.parse(fs.readFileSync(FT, 'utf8'));
const charges = JSON.parse(fs.readFileSync(process.env.CHARGES || path.join(ICI, 'donnees/duels-strategies-25-12.json'), 'utf8')).charges;
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const GRAINE = process.env.GRAINE == null ? null : +process.env.GRAINE;
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function page() {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } }); await ctx.addInitScript(() => { globalThis.__alea = Math.random; }); if (process.env.GLOBALES) await ctx.addInitScript(v => Object.assign(globalThis, v), JSON.parse(process.env.GLOBALES)); // ex. GLOBALES='{"__POINT":{"lames":1.8}}' : essai d'un réglage sans toucher à src/
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    let corps = fs.readFileSync(f); for (const [q, a, b] of REMPLACER) if (p === '/' + q) { corps = corps.toString(); if (!corps.includes(a)) throw new Error('REMPLACER introuvable : ' + a); corps = corps.replace(a, () => b); }
    if (GRAINE != null && /^\/(vendor\/three\.module|src\/(fx|decorTerrains|ambiance3d|audio|pouvoirsFx))\.js$/.test(p)) corps = corps.toString().replaceAll('Math.random()', 'globalThis.__alea()'); // les effets visuels ne consomment pas les tirages fixes
    if (GRAINE != null && p === '/vendor/three.module.js') { corps = corps.toString(); const a = /(class AnimationMixer [\s\S]*?\n\tupdate\( deltaTime \) \{)/; if (!a.test(corps)) throw new Error('AnimationMixer introuvable'); corps = corps.replace(a, '$1 return this; '); } // pas d'animation des gobelins : 80 % du temps, aucun effet sur les résultats (vérifié à l'essai près)
    if (GRAINE != null && p === '/src/physics.js') { corps = corps.toString(); const d = corps.indexOf('if (now >= A.prochain[k])'), z = corps.indexOf('e.scale.set(l * 0.5, l, 1);', d); if (d < 0 || z < 0) throw new Error('éclairs de l\'Amplification introuvables'); corps = corps.slice(0, d) + corps.slice(d, z).replaceAll('Math.random()', 'globalThis.__alea()') + corps.slice(z); } // 28/12 : ces éclairs (visuels) suivent l'horloge réelle
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: corps }); });
  const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 });
  if (GRAINE != null) await pg.evaluate(() => { window.requestAnimationFrame = () => 0; }); // le menu n'est plus dessiné : tout le calcul va à la physique
  await pg.evaluate(async charges => {
    __tc2.acceleration = 0;
    const im = JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
    const NIVEAU = { // oubli du geste, moment, erreur d'angle (écart-type, rad), jauge la plus basse, écart de direction du lancer (rad)
      debutant: { oubli: 0.5, de: 2, a: 7, angle: 0.6, jauge: 0.5, lancer: 0.6 }, moyen: { oubli: 0.1, de: 1.5, a: 5, angle: 0.3, jauge: 0.75, lancer: 0.35 }, fort: { oubli: 0, de: 1, a: 3, angle: 0.12, jauge: 0.92, lancer: 0.15 } };
    const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), st = await I('./src/stats.js'), cfg = await I('./src/config.js'), CAF = await I('./src/data/cafards.js'), M = await I('./src/match.js'), P = await I('./src/data/pieces.js'), B = await I('./src/data/boutique.js'), bots = await I('./src/bots.js'), DP = await I('./src/decisionPouce.js');
    const dt = 1 / 60, rnd = (a, c) => a + Math.random() * (c - a), g01 = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    // 27/12 (valeurs fixes) : l'argent d'un gobelin vient de la fonction du jeu (gainGobelin, stats.js). Ancienne formule seulement avec __MULTIPLICATIONS_27_12 ou un jeu d'avant.
    const paie = (e, espece, s, dore, rang) => { const base = cfg.CAFARDS.prime * cfg.CAFARDS.primeEtape(e) * espece; return st.VALEURS_FIXES?.() ? st.gainGobelin(base, s, dore, rang) : base * s.prime * (dore ? cfg.CAFARDS.multDore : 1) * M.multCombo(1 + s.comboBonus * (rang - 1)); };
    const EQ = { ...P.DEPART }, NIV = Object.fromEntries(Object.values(EQ).map(p => [p, 1]));
    function prep(j) {
      const c = j.charge != null ? charges[j.charge] : {}, pts = { ...(c.pts || {}), ...(j.pts || {}) }; for (const [k, v] of Object.entries(j.plus || {})) pts[k] = (pts[k] || 0) + v;
      const eq = { ...(j.eq || c.eq || EQ), ...(j.eq2 || {}) }, niv = j.niv || c.niv || (j.eq ? Object.fromEntries(Object.values(j.eq).map(p => [p, 1])) : NIV), s = st.statsToupie(eq, pts, niv);
      if (j.moyen != null || j.point != null) { const n = (pts.pouce || 0) + Object.values(eq).reduce((a, i) => a + (P.niveauxPiece(P.PIECE[i], niv[i] || 1).pouce || 0), 0); s.pouce = Math.max(0, (j.moyen ?? st.BASE_POUCE) + st.PENTE_POUCE * P.PENTE_GLOBALE * n * (j.point ?? P.POINT.pouce)); } /* sinon : le vrai calcul du jeu, pièces comprises */ return { eq, niv, pts, s, pouce: j.pouce, niveau: j.niveau, visee: j.visee || 'robot', parfait: j.table /* 28/12 : adresse du joueur fort, zone PARFAIT comprise */ ? j.table[Math.min(j.table.length - 1, Math.max(0, Math.round(100 * s.parfait)))] : j.parfait || 0, bonusParfait: j.bonusParfait || cfg.COMBAT.FACTEUR_PARFAIT };
    }
    const groupe = (j, camp, duel) => Array.from({ length: j.s.toupies }, () => { const t = ph.creerToupieJeu(j.eq, j.pts, camp, j.niv, duel ? { duel: true } : {}); t.s.multCafards = 1; t.s.pouce = j.s.pouce; return t; });
    const lance = (g, haut, j) => { const x = rnd(-0.8, 0.8) * cfg.RAIL_XMAX, z = cfg.railZ(x, haut) * 0.92, a = Math.atan2(-z, -x) + rnd(-1, 1) * (NIVEAU[j.niveau] || NIVEAU.moyen).lancer, p = Math.random() < j.parfait ? j.bonusParfait : rnd((NIVEAU[j.niveau] || NIVEAU.moyen).jauge, 1); g.forEach((t, i) => { const o = i - (g.length - 1) / 2; ph.lancerToupie(t, x + o * 0.03, z, Math.cos(a + o * 0.22), Math.sin(a + o * 0.22), p); }); };
    const vider = () => { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); };
    const viser = (t, cx, cz) => { // copie de viserPouce (match.js, non exportée)
      const a = ph.poussee(t); if (a < 1e-6) return [cx, cz];
      const vp = t.vx * cx + t.vz * cz, qx = t.vx - vp * cx, qz = t.vz - vp * cz, q = Math.hypot(qx, qz), v = Math.hypot(t.vx, t.vz);
      if (q < a) { const lam = vp + Math.sqrt(a * a - q * q); if (lam > 1e-9) return [(lam * cx - t.vx) / a, (lam * cz - t.vz) / a]; }
      const ang = Math.asin(Math.min(1, a / v)), si = Math.sin(ang) * (Math.sign(t.vx * cz - t.vz * cx) || 1), co = Math.cos(ang), ux = t.vx / v, uz = t.vz / v, m = Math.sqrt(Math.max(0, v * v - a * a));
      return [((ux * co - uz * si) * m - t.vx) / a, ((ux * si + uz * co) * m - t.vz) / a];
    };
    // Un geste : fonction appelée à chaque pas (g = mes toupies, cibles = () => cibles debout, T = temps depuis le lancer)
    function geste(visee, niveau, choix) {
      // 28/12 (Louis : « leur coup de pouce, faut qu'il ait un sens ») : src/decisionPouce.js. joueur.pouce = 'decide' | 'forcer' | 'eviter' | 'sans' | 'hasard' (l'ancien geste, vers l'adversaire à un
      // moment tiré au sort). Par défaut 'decide' pour un joueur qui a un niveau ; globalThis.__POUCE_HASARD : l'ancien partout.
      const mode = choix || (niveau && !globalThis.__POUCE_HASARD ? 'decide' : 'hasard'); if (mode === 'sans') return () => {};
      if (mode !== 'hasard') { const plan = DP.planPouce({ debutant: 0.1, moyen: 0.5, fort: 1 }[niveau] ?? 1, Math.random); plan.oublie = Math.random() < (NIVEAU[niveau]?.oubli ?? 0); /* l oubli du niveau simulé, comme avant */ const intention = mode === 'decide' ? undefined : mode; let fait = false, n = 0, B = (globalThis.__mes ||= {});
        return (g, cibles, T, duel) => { if (fait || n++ % (duel ? 6 : 12)) return; const d = DP.decisionPouce({ mes: g.filter(ph.enJeu), cibles: cibles(), duel, temps: T, plan, intention }); if (d) { fait = true; if (choix) { const q = d.but + (T < 5 ? " <5s" : T < 12 ? " 5-12s" : " >12s"); B[q] = (B[q] || 0) + 1; } ph.coupDePouce(g, d.dx, d.dz); } }; }
      const H = NIVEAU[niveau] || NIVEAU.moyen; if (niveau) visee = niveau === 'fort' ? 'habile' : 'humain';
      if (visee === 'sans') return () => {};
      const humain = visee === 'humain' || visee === 'habile';
      if (humain && Math.random() < H.oubli) return () => {};
      const t0 = visee === 'robot' ? rnd(1, 3) : rnd(H.de, H.a); let fait = false; const passe = [];
      return (g, cibles, T) => {
        if (fait) return; const m = g.filter(ph.enJeu); if (!m.length) return;
        const cx = m.reduce((a, t) => a + t.x, 0) / m.length, cz = m.reduce((a, t) => a + t.z, 0) / m.length;
        if (humain && T > t0 - 0.3) { passe.push(cibles().map(c => ({ x: c.x, z: c.z }))); if (passe.length > 15) passe.shift(); }
        if (T < t0) return;
        fait = true; const L = (humain ? passe[0] : cibles()).map(c => [Math.hypot(c.x - cx, c.z - cz), c]).sort((a, b) => a[0] - b[0]); if (!L.length) return;
        const c = L[humain ? Math.floor(Math.random() * Math.min(3, L.length)) : 0][1];
        const a = visee === 'hasard' ? rnd(0, 2 * Math.PI) : Math.atan2(c.z - cz, c.x - cx) + (humain ? H.angle * g01() : rnd(-0.15, 0.15));
        const u = visee === 'robot' || visee === 'habile' ? viser(m[0], Math.cos(a), Math.sin(a)) : [Math.cos(a), Math.sin(a)]; ph.coupDePouce(g, u[0], u[1]);
      };
    }
    function gobelins(e, j) {
      vider(); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE); const s = j.s, vieBase = cfg.CAFARDS.vieCafard(1, e); let T = 0, tues = 0, or = 0, combo = 0, der = -99;
      CAF.especesVague(Math.max(1, cfg.CAFARDS.capacite + Math.round(s.nid)), e).forEach((type, i) => bugs.ajouterCafard({ vieBase, type, dore: Math.random() < s.chanceDore, delai: i * 0.05 }));
      for (let k = 0; k < 60; k++) { bugs.majCafards(dt, T, []); T += dt; }
      const g = groupe(j, 'joueur', false), f = geste(j.visee, j.niveau, j.pouce); lance(g, false, j); const t0 = T;
      const cb = { tue(c) { combo = T - der < s.comboFenetre ? combo + 1 : 1; der = T; tues++; or += paie(e, c.t?.prime || 1, s, c.dore, combo); const w = globalThis.__mes ||= {}; w.or1 = (w.or1 || 0) + paie(e, 1, s, c.dore, combo); /* 27/12 : le même argent si chaque espèce payait comme un gobelin normal */ } };
      while (T - t0 < 90) { f(g, () => bugs.cafards.filter(c => !c.mort), T - t0); const en = g.filter(ph.enJeu); bugs.majCafards(dt, T, en); ph.majToupies(dt, cb); T += dt; if (!en.length || !bugs.cafards.some(c => !c.mort)) break; }
      return [tues, or];
    }
    // 27/12 : PARTIE ENTIÈRE à 8 joueurs (tâche « p ») : gobelins (les survivants restent pendant l'étape), vraie boutique (4 offres, raretés, relances) après chaque lancer,
    // duels en vraie physique, vraies pertes de vies. Chaque joueur a UNE stat favorite tirée au hasard : au moins la moitié de son argent quand elle sort, le reste dans l'offre la plus
    // rentable (points ÷ prix) parmi les 6 stats équilibrées et la sienne. HYPOTHÈSES : pièces de départ, pas d'augmentes, de terrains ni de bannissements. Joueurs « moyens ».
    const FAV6 = ['poids', 'lames', 'elan', 'endurance', 'equilibre', 'puissance'];
    function manger(b, e, T0) { const s = b.j.s, C = cfg.CAFARDS, cap = Math.max(1, C.capacite + Math.round(s.nid)), viv = bugs.cafards.filter(c => !c.mort).length; let T = T0, combo = 0, der = -99; ph.viderToupies(); b.n++;
      const vieBase = C.vieCafard(b.n, e); CAF.especesVague(Math.max(0, cap - viv), e).forEach((type, i) => bugs.ajouterCafard({ vieBase, type, dore: Math.random() < s.chanceDore, delai: i * 0.05 }));
      for (let k = 0; k < 60; k++) { bugs.majCafards(dt, T, []); T += dt; } const g = groupe(b.j, 'joueur', false), f = geste(null, b.j.niveau), t0 = T; lance(g, false, b.j);
      const cb = { tue(c) { combo = T - der < s.comboFenetre ? combo + 1 : 1; der = T; const v = paie(e, c.t?.prime || 1, s, c.dore, combo) * (b.riche || 1); /* riche : étalon des abus (abus.mjs), le même joueur avec plus d'argent */ b.reste += v; const y = Math.floor(b.reste); b.reste -= y; b.argent += y; b.or += y; } };
      while (T - t0 < 90) { f(g, () => bugs.cafards.filter(c => !c.mort), T - t0); const en = g.filter(ph.enJeu); bugs.majCafards(dt, T, en); ph.majToupies(dt, cb); T += dt; if (!en.length || !bugs.cafards.some(c => !c.mort)) break; } return T; }
    // 27/12 (abus.mjs) : achats d'une STRATÉGIE. b.plan.phases = [{ jusqua: étape, w: { stat: part de l'argent } }] : on achète l'offre voulue la plus en retard sur sa part, sinon on relance
    // (tant qu'il reste de quoi acheter), on bannit les offres inutiles, et on garde l'argent si rien ne convient. Le Multi-lancer est toujours acheté quand il sort et qu'on peut le payer.
    function acheterPlan(b, e) { const phase = b.plan.phases.find(p => e <= p.jusqua) || b.plan.phases.at(-1), w = phase.w, W = Object.keys(w), dep = b.depPhase = b.wPhase === w ? b.depPhase : {}; b.wPhase = w; let rel = 0; const tirer = () => B.tirerOffresPour(b.achats, b.j.s.veine, b.bans); let of = tirer();
      // 28/12 : phase.plafond = [stats] qu'on n'achète pas au-delà de leur part (un lot bon marché est toujours payable : sans plafond, le Coup de pouce prenait 37 % de l'argent au lieu de 25 %)
      const trop = x => phase.plafond?.includes(x.aff) && ((dep[x.aff] || 0) + x.pq.prix) / (Object.values(dep).reduce((a, v) => a + v, 0) + x.pq.prix) > w[x.aff] / W.reduce((a, k) => a + w[k], 0) + 0.03;
      for (let k = 0; k < 120; k++) { const L = of.map(x => ({ ...bots.offreBot(x, b.achats), aff: x.id })).filter(x => x.pq && x.pq.prix <= b.argent), ok = L.find(x => x.id === 'multi') || L.filter(x => (w[x.id] || w[x.aff]) && !trop(x)).sort((x, y) => (dep[x.aff] || 0) / (w[x.aff] || 0.1) - (dep[y.aff] || 0) / (w[y.aff] || 0.1))[0];
        if (ok) { b.argent -= ok.pq.prix; dep[ok.aff] = (dep[ok.aff] || 0) + ok.pq.prix; b.dep[ok.id] = (b.dep[ok.id] || 0) + ok.pq.prix; b.pts[ok.id] = (b.pts[ok.id] || 0) + ok.pq.niveaux; const ia = ok.pq.idAchats || ok.id; b.achats[ia] = (b.achats[ia] || 0) + ok.pq.achats; b.j.s = st.statsToupie(b.j.eq, b.pts, b.j.niv); of = tirer(); continue; }
        for (const x of of) if (b.bans.length < M.BANNISSEMENTS_MAX && x.id !== 'multi' && !b.plan.phases.some(p => p.w[x.id])) b.bans.push(x.id);
        const p = cfg.BOUTIQUE.relance(rel), min = Math.min(...W.map(id => bots.offreBot({ id, rarete: id === 'nid' ? 'rare' : 'commune' }, b.achats).pq?.prix ?? Infinity)); if (rel < 8 && b.argent - p >= min) { b.argent -= p; rel++; of = tirer(); continue; } break; } }
    function acheter(b, table, e = 1) { if (b.plan) acheterPlan(b, e); else acheterSimple(b); fin(b, table); }
    function acheterSimple(b) { const mien = b.fav, voulu = new Set([mien, ...FAV6]); let rel = 0, of = B.tirerOffresPour(b.achats, b.j.s.veine, []);
      for (let k = 0; k < 80; k++) { const L = of.map(x => bots.offreBot(x, b.achats)).filter(x => x.pq && (voulu.has(x.id) || x.id === 'multi') && x.pq.prix <= b.argent).sort((x, y) => y.pq.niveaux / y.pq.prix - x.pq.niveaux / x.pq.prix), ok = L.find(x => x.id === 'multi') || (b.da <= b.db && L.find(x => x.id === mien)) || L[0];
        if (ok) { b.argent -= ok.pq.prix; b[ok.id === mien ? 'da' : 'db'] += ok.pq.prix; b.dep[ok.id] = (b.dep[ok.id] || 0) + ok.pq.prix; b.pts[ok.id] = (b.pts[ok.id] || 0) + ok.pq.niveaux; const ia = ok.pq.idAchats || ok.id; b.achats[ia] = (b.achats[ia] || 0) + ok.pq.achats; b.j.s = st.statsToupie(b.j.eq, b.pts, b.j.niv); of = B.tirerOffresPour(b.achats, b.j.s.veine, []); continue; }
        const p = cfg.BOUTIQUE.relance(rel), min = Math.min(...[...voulu].map(id => bots.offreBot({ id, rarete: 'commune' }, b.achats).pq?.prix ?? Infinity)); if (rel < 4 && b.argent - p >= min) { b.argent -= p; rel++; of = B.tirerOffresPour(b.achats, b.j.s.veine, []); continue; } break; } }
    function fin(b, table) { const s = b.j.s = st.statsToupie(b.j.eq, b.pts, b.j.niv); b.j.pts = b.pts; b.j.parfait = table[Math.min(table.length - 1, Math.max(0, Math.round(100 * s.parfait)))]; const [v, r] = st.interetsManche(b.argent, s, cfg.ECONOMIE.interetPour, b.ri); b.ri = r; b.argent += v; }
    const melange = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // 27/12 (abus.mjs) : BIBLIOTHÈQUE d'adversaires (tâche « l ») : les achats d'un joueur ne dépendent pas des autres, donc on joue une fois ses gobelins et ses boutiques, étape par étape, puis on le
    // ressort dans toutes les parties (BIBLIO=<fichier>). Seul le joueur n° 0 (la stratégie essayée) joue ses gobelins à chaque partie ; tous les duels sont en vraie physique. La partie s'arrête quand sa place est connue.
    const neuf = (q, fav, i) => { const plan = i === 0 && q.plan || null, m = plan || q.pieces?.[fav] || {}, j = prep({ niveau: q.niveau || 'moyen', ...(m.eq ? { eq: m.eq, niv: m.niv } : {}) }); return { fav: plan ? 'plan' : fav, plan, riche: i === 0 && q.riche || 1, bans: [], argent: cfg.PARTIE.argentSansTerrain, vies: st.pvDepart(cfg.PARTIE.pv, j.eq, j.niv), /* pièces de Vitalité comprises */ n: 0, reste: 0, ri: 0, or: 0, da: 0, db: 0, pts: {}, achats: {}, dep: {}, j: { ...j, parfait: q.table[Math.min(q.table.length - 1, Math.max(0, Math.round(100 * j.s.parfait)))] } }; };
    async function trajet(q, lot) { const b = neuf(q, q.stats[lot % q.stats.length], 1), E = []; acheter(b, q.table); for (let e = 1; e <= 26; e++) { vider(); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE); let T = 0; for (let k = e >= cfg.PARTIE.etapeCourte ? 2 : 3; k > 0; k--) { T = manger(b, e, T); acheter(b, q.table, e); } E.push({ pts: { ...b.pts }, p: b.j.parfait }); await new Promise(o => setTimeout(o)); } return { fav: b.fav, eq: b.j.eq, niv: b.j.niv, or: b.or, E }; }
    // 27/12 (Louis : « 3 stats bannies chacun, toupies de base ») : LIGUE (parties-bannies.mjs). q.ligue = { bannies: 3, stats: 4 } : chaque joueur tire ses bannies, puis ses stats parmi les permises, à parts égales
    const ligueur = q => { const m = melange([...q.stats]), bans = m.slice(0, q.ligue.bannies), w = Object.fromEntries(m.slice(q.ligue.bannies, q.ligue.bannies + q.ligue.stats).map(x => [x, 1])), b = neuf(q, null, 1); return Object.assign(b, { fav: 'ligue', plan: { phases: [{ jusqua: 99, w }] }, bans, orE: [] }); };
    async function partie(q) { const js = q.ligue ? Array.from({ length: 8 }, () => ligueur(q)) : melange([...q.stats]).slice(0, 8).map((fav, i) => neuf(q, fav, i)); const bib = globalThis.__bib; if (bib) { const L = melange([...bib.keys()]).slice(0, 7); L.forEach((x, i) => { js[i + 1].traj = bib[x]; js[i + 1].fav = bib[x].fav; }); } let viv = [...js], e = 1; for (const b of viv) if (!b.traj) acheter(b, q.table);
      for (; e <= 40 && viv.length > 1; e++) { for (const b of viv) { if (b.traj) { const t = b.traj, x = t.E[Math.min(e, t.E.length) - 1]; b.j = { ...prep({ niveau: q.niveau, eq: t.eq, niv: t.niv, pts: x.pts }), parfait: x.p }; continue; } vider(); ph.modeDuel(false); cfg.rayonArene(cfg.ARENE_R_BASE); let T = 0; for (let k = e >= cfg.PARTIE.etapeCourte ? 2 : 3; k > 0; k--) { T = manger(b, e, T); acheter(b, q.table, e); } b.orE?.push(b.or); await new Promise(o => setTimeout(o)); }
        const v = melange([...viv]); if (v.length % 2) v.push({ ...v[Math.floor(Math.random() * (v.length - 1))], fantome: true });
        for (let i = 0; i < v.length; i += 2) { const [x] = duel(v[i].j, v[i + 1].j); if (x === 0.5) { v[i].vies -= M.degatsPV(null, e); v[i + 1].vies -= M.degatsPV(null, e); } else v[i + (x ? 1 : 0)].vies -= M.degatsPV(dernier, e); }
        const m = viv.filter(b => b.vies <= 0); viv = viv.filter(b => b.vies > 0); for (const b of m) b.place = viv.length + (m.length + 1) / 2; if (bib && js[0].place) { e++; break; } }
      for (const b of viv) b.place = (viv.length + 1) / 2; return (bib ? js.slice(0, 1) : js).map(b => ({ s: b.fav, place: b.place, or: b.or, pts: b.pts, dep: b.dep, e: e - 1, ...(q.ligue ? { bans: b.bans, plan: Object.keys(b.plan.phases[0].w), orE: b.orE } : {}) })); }
    let dernier = 0; // rotation restante du gagnant du dernier duel
    function duel(p1, p2) {
      vider(); ph.modeDuel(true); cfg.rayonArene(cfg.ARENE_R_DUEL_NEUTRE || cfg.ARENE_R_BASE);
      const a = groupe(p1, 'joueur', true), b = groupe(p2, 'adverse', true), fa = geste(p1.visee, p1.niveau, p1.pouce), fb = geste(p2.visee, p2.niveau, p2.pouce); lance(a, false, p1); lance(b, true, p2);
      let t = 0, ca = null, cb = null;
      while (t < cfg.PARTIE.dureeMaxDuel) { fa(a, () => b.filter(ph.enJeu), t, true); fb(b, () => a.filter(ph.enJeu), t, true); ph.majToupies(dt, {}); t += dt; if (ca == null && !a.some(ph.enJeu)) ca = t; if (cb == null && !b.some(ph.enJeu)) cb = t; if ((ca != null || cb != null) && t - Math.min(ca ?? 1e9, cb ?? 1e9) >= cfg.PARTIE.fenetreEgalite) break; }
      if (ca != null && cb != null) return [0.5, t]; const g = ca == null && cb == null ? M.resteCamp(a) >= M.resteCamp(b) : ca == null; dernier = M.resteCamp(g ? a : b); return [g ? 1 : 0, t];
    }
    const vrai = Math.random, semer = (g, i) => { let a = (g * 1000003 + i * 7919 + 1) >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    window.__lot = async (q, n, lot, graine) => { q = JSON.parse(JSON.stringify(q)); for (const j of [q.j, q.a, q.b]) if (j?.charges) j.charge = j.charges[0] + lot % (j.charges[1] - j.charges[0] + 1); // charges: [de, à] = chacune à son tour, les mêmes pour toutes les tâches
      if (q.k === 'l') { semer(graine ?? 1, lot); const x = await trajet(q, lot); Math.random = vrai; return { parties: [x], r: [n, 0, 0, 0, 0] }; }
      if (q.k === 'p') { const parties = []; for (let i = 0; i < n; i++) { semer(graine ?? Math.floor(vrai() * 1e6), lot * n + i); parties.push(await partie(q)); Math.random = vrai; } return { parties, r: [n, 0, 0, 0, 0] }; }
      globalThis.__mes = undefined; const r = [0, 0, 0, 0, 0]; const A = prep(q.k === 'g' ? q.j : q.a), B = q.k === 'd' && prep(q.b);
      for (let i = 0; i < n; i++) { const pair = graine != null && q.k === 'd'; if (graine != null) semer(graine, pair ? (lot * n + i) >> 1 : lot * n + i); const envers = pair && i % 2, [x0, y] = q.k === 'g' ? gobelins(q.etape, A) : envers ? duel(B, A) : duel(A, B), x = envers ? 1 - x0 : x0; /* tirages fixes : chaque duel est rejoué camps échangés, la chance du lancer s'annule */ r[0]++; r[1] += x; r[2] += x * x; r[3] += y; r[4] += y * y; Math.random = vrai; if (i % 5 === 0) await new Promise(o => setTimeout(o)); }
      return { mes: globalThis.__mes, r, part: A.s.pouce, v: A.s.vitesse, toupies: A.s.toupies }; };
  }, charges);
  if (process.env.BIBLIO) await pg.evaluate(b => { globalThis.__bib = b; }, JSON.parse(fs.readFileSync(process.env.BIBLIO, 'utf8'))[0].parties);
  return pg;
}
const LOT = 50, file = []; const NM = Math.max(...taches.map(t => t.n || N)); for (let k = 0; k < NM; k += LOT) for (let i = 0; i < taches.length; i++) if (!'pl'.includes(taches[i].k) && k < (taches[i].n || N)) file.push([i, k / LOT]); taches.forEach((t, i) => { if ('pl'.includes(t.k)) for (let k = 0; k < t.n; k++) file.push([i, k]); }); // tâche.n : son propre nombre d'essais
const res = taches.map(() => ({ r: [0, 0, 0, 0, 0] })), t0 = Date.now(); let t1 = 0;
const ecrire = () => fs.writeFileSync(SORTIE, JSON.stringify(taches.map((q, i) => { const [n, x, x2, y, y2] = res[i].r, m = x / n; return { nom: q.nom, k: q.k, n, moy: +m.toFixed(3), err: +Math.sqrt(Math.max(0, x2 / n - m * m) / n).toFixed(3), [q.k === 'g' ? 'or' : 'duree']: +(y / n).toFixed(2), err2: +Math.sqrt(Math.max(0, y2 / n - (y / n) ** 2) / n).toFixed(2), part: +res[i].part?.toFixed(3), v: +res[i].v?.toFixed(3), toupies: res[i].toupies, ...(res[i].parties ? { parties: res[i].parties } : {}), ...(res[i].lots ? { lots: res[i].lots } : {}), ...(res[i].mes ? { mes: Object.fromEntries(Object.entries(res[i].mes).map(([k, v]) => [k, +(v / n).toFixed(4)])) } : {}) }; }), null, 0).replace(/\},/g, '},\n'));
let tour = Promise.resolve(); // une page se charge à la fois : 8 chargements ensemble dépassent parfois le délai sur ce PC
const ouvrir = () => tour = tour.catch(() => {}).then(async () => { for (let k = 0; ; k++) try { return await page(); } catch (e) { if (k > 3) throw e; } });
await Promise.all(Array.from({ length: PAGES }, async (_, moi) => { const pg = await ouvrir(); if (GRAINE != null) for (let k = 0; k < 2; k++) { const pts = { arc: 10, feu: 10, laser: 10, toile: 10, souffle: 10, tornade: 10, deploie: 10, multi: 10, critique: 10, nid: 10 }, j = { visee: 'humain', pts }; for (const q of [{ k: 'g', etape: 10, j }, { k: 'd', a: j, b: j }]) await pg.evaluate(a => window.__lot(...a), [q, 3, 0, 0]); await pg.waitForTimeout(1500); } /* échauffement : les objets créés une seule fois ne décalent plus les tirages */ t1 ||= Date.now(); for (let rang = moi; rang < file.length; rang += PAGES) { const [i, lot] = file[rang], x = await pg.evaluate(a => window.__lot(...a), [taches[i], 'pl'.includes(taches[i].k) ? 1 : LOT, lot, GRAINE]); if (x.parties) (res[i].parties ||= [])[lot] = x.parties[0]; x.r.forEach((v, k) => res[i].r[k] += v); if (process.env.LOTS && !x.parties) (res[i].lots ||= [])[lot] = [+(x.r[1] / LOT).toFixed(4), +(x.r[3] / LOT).toFixed(3)]; if (x.mes) { const m = res[i].mes ||= {}; for (const [k, v] of Object.entries(x.mes)) m[k] = (m[k] || 0) + v; } Object.assign(res[i], { part: x.part, v: x.v, toupies: x.toupies }); } }));
ecrire(); await nav.close(); if (!taches.some(t => 'pl'.includes(t.k))) console.log(fs.readFileSync(SORTIE, 'utf8')); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s, dont ' + ((t1 - t0) / 1000).toFixed(0) + ' s avant le premier essai');
