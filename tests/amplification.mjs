// 27/12 (Équilibreur) : règle de l'Amplification (docs/AMPLIFICATION.md), en VRAIE physique (src/physics.js), Chrome sans réseau.
// Un bord touché (4 terrains) charge la toupie ; 27/12 soir : les charges se CUMULENT (une par vrai rebond, rien en restant collée ou en glissant au bord) ;
// le prochain coup de contact fait + charges × s.amplification, puis charges à 0 ; gobelins et duels ; ancienne règle (une charge) : __AMPLI_UNE_CHARGE ;
// 27/12 (valeurs fixes) : s.amplification = dégâts AJOUTÉS (contre un gobelin ; en duel ampliDuel), une seule fois, multipliés eux aussi par le critique depuis le 28/12 (avant : __CRIT_CONTACT_SEUL_28_12) ;
// ancien jeu en % (globalThis.__MULTIPLICATIONS_27_12) : critique et bonus s'ajoutent ; coup bloqué : charge vidée ; feu et laser : ni bonus ni charge vidée ; nouveau lancer : charge vide ; lueur ; invité en ligne ;
// prix ; anglais ; interrupteur __SANS_AMPLIFICATION.
// Lancer : node tests/amplification.mjs <dossier playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2], R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
async function page(globales) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } }); if (globales) await ctx.addInitScript(v => Object.assign(globalThis, v), globales);
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const comptesConfigures=()=>false;" });
    let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const pg = await ctx.newPage(); await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 180000 }); return pg;
}
const mesurer = () => (async () => {
  __tc2.acceleration = 0;
  const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports, I = p => import(new URL(im[p] || p, location.origin + '/').href);
  const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), S = await I('./src/stats.js'), P = await I('./src/data/pieces.js'), cfg = await I('./src/config.js'), B = await I('./src/data/boutique.js'), A = await I('./src/data/aide-stats.js'), EN = await I('./src/data/i18n-en.js');
  const r = { ok: [], }, v = (nom, ok, d = '') => r.ok.push([nom, !!ok, d]), PTS = 10, proche = (a, b, e = 0.002) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
  const reset = duel => { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(!!duel); cfg.rayonArene(duel ? cfg.ARENE_R_DUEL_NEUTRE : cfg.ARENE_R_BASE); };
  const T = (pts, camp = 'joueur', x = 0, z = 0) => { const t = ph.creerToupieJeu({ ...P.DEPART }, pts ? { amplification: pts } : {}, camp, {}); ph.lancerToupie(t, x, z, 1, 0, 1); t.age = 1; return t; };
  const bonus = S.calculer({ amplification: PTS }).amplification;
  if (globalThis.__SANS_AMPLIFICATION) {
    v('interrupteur : aucun bonus', bonus === 0); v('interrupteur : la stat n\'existe plus', !S.STATS.some(s => s.id === 'amplification') && !B.AMELIO.amplification);
    reset(); const t = T(PTS); t.x = cfg.ARENE_R - t.s.rayon - 0.001; t.vx = 1; ph.majToupies(1 / 60, {}); v('interrupteur : un bord ne charge plus', !t.charge && !t.mesh.lueurCharge); return r;
  }
  const une = !!globalThis.__AMPLI_UNE_CHARGE, anc = !!globalThis.__MULTIPLICATIONS_27_12, kc = globalThis.__CRIT_CONTACT_SEUL_28_12 ? 1 : 2 /* 28/12 : le critique (×2 ici) multiplie aussi les charges */, plus = (a, b) => anc ? a / b - 1 : a - b; // ancien : part du coup ; valeurs fixes : dégâts ajoutés
  if (anc) v('ancien : bonus = 4 % par point', proche(bonus, PTS * 0.04), `${PTS} points = +${(100 * bonus).toFixed(0)} %`);
  else { v('bonus = points × POINT (dégâts)', proche(bonus, PTS * P.POINT.amplification), `${PTS} points = +${bonus.toFixed(3)} dégâts`);
    const base = S.coupCafard(S.calculer({})); v('pas de départ = 4 % du coup de base d\'avant le 29/12 (valeur inchangée quand les coups ont pris + 15 %)', proche(P.POINT.amplification, 0.04 * base / cfg.FORCE_COUPS, 0.01), `${P.POINT.amplification} pour un coup de ${base.toFixed(3)}`); }
  v('linéaire, jamais sous 0', proche(S.calculer({ amplification: 30 }).amplification, 3 * bonus) && S.calculer({ amplification: -5 }).amplification === 0 && S.calculer({}).amplification === 0);
  v('prix × 3 (28/12)', B.AMELIO.amplification.prix(3) === Math.round(3 * B.PRIX_POINT(3)) && B.AMELIO.lames.prix(3) === Math.round((P.PRIX_PROPRE.lames || 1) * B.PRIX_POINT(3)) /* Lames : × 1,6 depuis le 29/12 */, `${B.AMELIO.amplification.prix(0)} contre ${B.AMELIO.lames.prix(0)}`);
  // bords
  for (const te of [null, 'rebond', 'collant', 'cuve']) {
    reset(true); ph.choisirTerrain(te); const t = T(PTS), n = T(0, 'adverse'); let m = 0, avant = t.charge; t.x = cfg.ARENE_R - t.s.rayon - 0.001; t.z = 0; t.vx = 1; t.vz = 0; n.x = -t.x; n.z = 0; n.vx = -1; n.vz = 0;
    ph.majToupies(1 / 60, { mur() { m++; } }); v(`bord ${te || 'normal'} : chargée et allumée ; sans point : rien`, avant === 0 && t.charge === 1 && t.mesh.lueurCharge?.visible && !n.charge && !n.mesh.lueurCharge && m === 2);
  }
  // gobelins : 1er coup avec bonus (après 1 ou 5 bords), 2e coup normal
  const coup = (charge, crit) => { reset(); const t = T(PTS); if (crit) { t.s.crit = 1; t.s.critMult = 2; } t.vx = 0; t.vz = 1; t.x = t.z = 0; t.charge = charge; const c = bugs.ajouterCafard({ vieBase: 1e9, type: 'cafard' }) || bugs.cafards.at(-1); c.chute = 0; c.coup = 0; c.x = t.s.rayon + c.r * 0.85 - 0.001; c.z = 0; const v0 = c.vie; ph.majToupies(1 / 60, {}); return [v0 - c.vie, t]; };
  const [d0] = coup(0), [d1, t1] = coup(1), [d2] = coup(0, true), [d3] = coup(1, true), [d4, t4] = coup(3), [d5c] = coup(3, true);
  v('gobelin : coup chargé + bonus, puis charge vide et lueur éteinte', proche(plus(d1, d0), bonus) && t1.charge === 0 && !t1.mesh.lueurCharge?.visible, `+${plus(d1, d0).toFixed(3)}`);
  v('gobelin : 3 charges = + 3 × bonus (addition), puis 0 ; avec critique : × 2 aussi (28/12)', proche(plus(d4, d0), 3 * bonus) && t4.charge === 0 && (anc ? proche(d5c / d0, 2 + 3 * bonus) : proche(d5c - d2, kc * 3 * bonus)), `+${plus(d4, d0).toFixed(3)} pour ${(3 * bonus).toFixed(3)}`);
  v(anc ? 'critique : les bonus s\'ajoutent' : 'critique : coup et bonus doublés (28/12)', proche(d2 / d0, 2) && (anc ? proche(d3 / d0, 2 + bonus) : proche(d3 - d2, kc * bonus)), `${(d3 / d0).toFixed(3)} × le coup`);
  { reset(); const t = T(PTS); let n = 0; for (let k = 0; k < 5; k++) { t.x = cfg.ARENE_R - t.s.rayon - 0.001; t.z = 0; t.vx = 1; t.vz = 0; t.auMur = false; ph.majToupies(1 / 60, { mur() { n++; } }); } const [d5] = coup(t.charge); v('collée au bord : 5 contacts sans le quitter = 1 charge', n === 5 && proche(plus(d5, d0), bonus), `${n} contacts`);
    reset(); const g = T(PTS); let ng = 0; for (let k = 0; k < 90; k++) { const dc = Math.hypot(g.x, g.z) || 1, ux = g.x / dc, uz = g.z / dc; if (k === 0) { g.x = (cfg.ARENE_R - g.s.rayon - 0.001); g.z = 0; } else { g.vx = -0.6 * uz + 0.05 * ux; g.vz = 0.6 * ux + 0.05 * uz; } ph.majToupies(1 / 60, { mur() { ng++; } }); }
    v('glisse le long du bord (90 images) = 1 charge', g.charge === 1, `${g.charge} charge(s), ${ng} contact(s)`);
    reset(); const w = T(PTS); for (let k = 0; k < 5; k++) { w.x = cfg.ARENE_R - w.s.rayon - 0.001; w.z = 0; w.vx = 1; w.vz = 0; ph.majToupies(1 / 60, {}); w.x = w.z = 0; w.vx = 0.01; w.vz = 0; ph.majToupies(1 / 60, {}); } v(une ? 'une charge : 5 vrais rebonds = 1 charge' : '5 vrais rebonds (le bord quitté entre deux) = 5 charges', w.charge === (une ? 1 : 5), `${w.charge}`);
    const [d6] = coup(w.charge); v(une ? 'une charge : 5 rebonds = 1 bord' : '5 vrais rebonds = + 5 × bonus', proche(plus(d6, d0), (une ? 1 : 5) * bonus), `+${plus(d6, d0).toFixed(3)}`);
    ph.lancerToupie(t, 0, 0, 1, 0, 1); v('nouveau lancer : charge vide', t.charge === 0); }
  // duel
  const duel = (charge, blocage = 0, crit = false) => { reset(true); const a = T(PTS), b = T(0, 'adverse'); b.s.blocage = blocage; if (crit) { a.s.crit = 1; a.s.critMult = 2; } a.x = a.z = b.z = 0; b.x = a.s.rayon + b.s.rayon - 0.001; a.vx = 0.5; a.vz = b.vx = b.vz = 0; a.charge = charge; const pertes = []; ph.majToupies(1 / 60, { choc(x, y, p) { if (x === a) pertes.push(p); } }); return [pertes[0], a, b]; };
  const [p0] = duel(0), [p1, a1, b1] = duel(1), [pb, ab] = duel(4, 1), [p2] = duel(0, 0, true), [p3] = duel(1, 0, true), [p4, a4] = duel(3);
  const attendu = anc ? bonus : b1.rotationMax * S.ampliDuel(bonus) / 100 * b1.s.inertie; // valeurs fixes : rotation perdue des dégâts ajoutés (combat.js, rotationPerdueCoup)
  v('duel : coup chargé + bonus, puis charge vide', proche(plus(p1, p0), attendu) && a1.charge === 0, `+${plus(p1, p0).toFixed(4)} (attendu ${attendu.toFixed(4)})`);
  v('duel : 3 charges = + 3 × bonus, puis 0', proche(plus(p4, p0), 3 * attendu) && a4.charge === 0, `+${plus(p4, p0).toFixed(4)} (attendu ${(3 * attendu).toFixed(4)})`);
  v(anc ? 'duel, critique : les bonus s\'ajoutent' : 'duel, critique : coup et bonus doublés (28/12)', proche(p2 / p0, 2) && (anc ? proche(p3 / p0, 2 + bonus) : proche(p3 - p2, kc * attendu)));
  v('coup bloqué (4 charges) : aucun dégât, charges vidées', pb === 0 && ab.charge === 0);
  // feu : ni bonus ni charge vidée
  { const feu = charge => { reset(); const t = ph.creerToupieJeu({ ...P.DEPART }, { amplification: PTS, feu: 10 }, 'joueur', {}); ph.lancerToupie(t, -0.2, 0, 1, 0, 1); t.charge = charge; for (let k = 0; k < 12; k++) ph.majToupies(1 / 60, {}); t.x = -0.3; t.z = 0.2; t.vx = t.vz = 0; const c = bugs.ajouterCafard({ vieBase: 1e9, type: 'cafard' }) || bugs.cafards.at(-1); c.chute = 0; c.x = -0.15; c.z = 0; const v0 = c.vie; for (let k = 0; k < 90; k++) { t.x = -0.3; t.z = 0.2; t.vx = t.vz = 0; c.x = -0.15; c.z = 0; t.rotation = t.rotationMax; ph.majToupies(1 / 60, {}); ph.majFeu?.(1 / 60, {}); } return [v0 - c.vie, t.charge]; };
    const [f0] = feu(0), [f1, ch] = feu(2); v('feu : pas de bonus, charges gardées', f0 > 0 && proche(f1, f0, 0.05) && ch === 2, `${f0.toFixed(2)} / ${f1.toFixed(2)}`); }
  // invité en ligne : majCharge allume et éteint sans physique
  { reset(true); const t = T(PTS); ph.majCharge(t, 1); const on = t.mesh.lueurCharge?.visible; ph.majCharge(t, 0); v('invité : allumée puis éteinte ; ancien hôte (rien reçu) : éteinte', on && !t.mesh.lueurCharge.visible && (ph.majCharge(t, undefined), !t.mesh.lueurCharge.visible)); }
  { reset(true); const t = T(PTS), A = t.mesh.ampli, niv = n => { ph.majCharge(t, n); return { h: A.halo.scale.x, o: A.halo.material.opacity, aura: A.aura.visible, s: A.aura.scale.x }; }, n1 = niv(1), n2 = niv(2), n3 = niv(3), n4 = niv(4), n9 = niv(9), n30 = niv(30);
    if (une) v('une charge : ancienne lueur, sans aura', n1.h === 0.135 && n1.o === 1 && !n4.aura);
    else v('niveaux : 1 discret < 2 < 3 aura < 4, taille plafonnée', A.eclairs && n1.h < n2.h && n1.o < n2.o && !n2.aura && n3.aura && n4.aura && n9.s >= n4.s * 0.9 && n30.s <= 0.25 * 1.15, `halo ${n1.h}/${n2.h}, aura ${n3.s.toFixed(3)}/${n4.s.toFixed(3)}/${n30.s.toFixed(3)}`);
    ph.majCharge(t, 0); const eclat = A.eclat.visible; ph.majCharge(t, 3); ph.majCharge(t, false); v(une ? 'une charge : pas d\'éclat' : 'dépense : éclat ; toupie tombée : tout éteint sans éclat', (une ? !eclat : eclat) && !A.halo.visible && !A.aura.visible && !A.eclat.visible && A.eclairs.every(e => !e.visible)); }
  // anglais
  { const st = S.STATS.find(s => s.id === 'amplification'), s = S.calculer({ amplification: PTS });
    const phr = une ? '+0,27 dégât au prochain coup après un bord' : '+0,27 dégât par bord touché, au prochain coup'; if (!anc) v(`affichage : « ${phr} », jamais un %`, st.fmt(S.calculer({ amplification: 1 })).startsWith(phr) && !/%/.test(st.fmt(s) + S.CONCRET.amplification.f(bonus)), st.fmt(S.calculer({ amplification: 1 })));
    const dic = Object.values(EN).find(o => o && typeof o === 'object' && Object.keys(o).length > 500), num = /[−+-]?\d+(?:[ \u00a0\u202f]\d{3})*(?:[.,]\d+)?/g /* comme NUM de i18n.js */, has = t => t in dic || t.replace(num, '{n}') in dic;
    const L = [st.nom, st.desc, A.AIDE_STATS.amplification, st.fmt(s), st.fmt(S.calculer({ amplification: 30 })), st.fmt(S.calculer({ amplification: 1 })), S.CONCRET.amplification.q, S.CONCRET.amplification.qc, ...(anc ? [] : [S.CONCRET.amplification.f(bonus), S.CONCRET.amplification.f(0.226)])], manque = L.filter(t => !has(t)); v('anglais présent partout', !manque.length, manque.join(' || ')); }
  return r;
})();
let faux = 0; for (const [titre, g] of [['jeu normal', null], ['__SANS_AMPLIFICATION', { __SANS_AMPLIFICATION: true }], ['ancien jeu en % (__MULTIPLICATIONS_27_12)', { __MULTIPLICATIONS_27_12: true }], ['une seule charge (__AMPLI_UNE_CHARGE)', { __AMPLI_UNE_CHARGE: true }]]) { const pg = await page(g), erreurs = []; pg.on('pageerror', e => erreurs.push(e.message)); const r = await pg.evaluate(mesurer); console.log('—', titre);
  for (const [n, ok, d] of r.ok) { console.log(ok ? 'OK ' : 'FAUX', n, d ? `(${d})` : ''); if (!ok) faux++; } if (erreurs.length) { faux++; console.log('ERREURS', erreurs); } }
await nav.close(); console.log(faux ? `${faux} ÉCHEC(S)` : 'TOUT EST BON'); process.exit(faux ? 1 : 0);
