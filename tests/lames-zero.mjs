// 28/12 (Développeur) : ouverture des Lames déployables = 0 % au seuil de chute, 100 % au lancer normal à fond (src/physics.js, ouvertureLames), en vraie page
// sans réseau. 1. chiffres (seuil de base, bas, négatif, haut ; parfait ; lancer faible) et pointe des lames VUES = portée, pour toutes les formes ; fermée, tout tient
// dans la toupie ; 2. l'invité (duel et mêlée) ouvre comme l'hôte, par les vrais messages ; 3. textes FR/EN ; 4. __LAMES_ZERO_AVANT_28_12 = même partie que 187e142.
// Lancer : node tests/lames-zero.mjs <dossier playwright-core>
import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PW = process.argv[2], R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), { chromium } = createRequire(path.join(PW, 'package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const ok = [], v = (nom, c, d = '') => { ok.push(!!c); console.log(`${c ? 'OK ' : 'FAUX'} ${nom}${d ? ' — ' + d : ''}`); };
const nav = await chromium.launch({ channel: 'chrome', headless: true });
const AVANT = ['physics', 'match', 'lamesFormes', 'stats'].map(f => `/src/${f}.js`);
async function page({ base = false, G = {}, langue = 'fr' } = {}) {
  const ctx = await nav.newContext({ viewport: { width: 300, height: 200 } });
  await ctx.route('**/*', rt => { const u = new URL(rt.request().url()); if (u.hostname !== 'localhost') return rt.abort();
    const p = decodeURIComponent(u.pathname); if (p === '/src/comptes-config.js') return rt.fulfill({ status: 200, contentType: 'text/javascript', body: "export const SUPABASE_URL='';export const SUPABASE_CLE_PUBLIQUE='';export const STRIPE_LIENS={};export const comptesConfigures=()=>false;" });
    if (base && AVANT.includes(p)) return rt.fulfill({ status: 200, contentType: 'text/javascript', body: execSync(`git show 187e142:${p.slice(1)}`, { cwd: R, maxBuffer: 1e8 }) + (p.endsWith('/stats.js') ? '\nexport const bornerPhysique = s => s, detteStat = () => 0, poidsCoup = s => s.masse / MASSE_BASE;' : '') /* 29/12 : fonctions que les autres fichiers, eux d’aujourd’hui, attendent */ });
    let f = path.join(R, p); if (p.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) return rt.fulfill({ status: 404, body: '' });
    rt.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  const pg = await ctx.newPage(); pg.err = []; pg.on('pageerror', e => pg.err.push(e.message));
  await pg.addInitScript(({ G, langue }) => { Object.assign(globalThis, G); localStorage.setItem('tc2-langue', langue); }, { G, langue });
  await pg.goto('https://localhost/', { waitUntil: 'domcontentloaded', timeout: 60000 }); await pg.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 });
  await pg.evaluate(() => { __tc2.acceleration = 0; const im = JSON.parse(document.querySelector('script[type=importmap]').textContent).imports; window.I = p => import(new URL(im[p] || p, location.origin + '/').href); });
  return pg;
}
const pg = await page();
// ---- 1. chiffres et lames vues
const r = await pg.evaluate(async () => {
  const ph = await I('./src/physics.js'), S = await I('./src/stats.js'), { DEPART, PIECE } = await I('./src/data/pieces.js'), F = await I('./src/lamesFormes.js'), P = __tc2.partie; P.active = false;
  const out = { cas: [], formes: [], seuils: [] };
  const vu = t => { ph.majLamesDeployees(t); const L = t.mesh.lamesDeployees.userData.lamesDeployees; return L.cible - L.rayon; };
  const top = (equipe, seuil) => { ph.viderToupies(); const s = S.statsToupie({ ...DEPART, ...equipe }, { deploie: 20 }); if (seuil != null) s.seuilChute = seuil; return s; };
  const neuve = (seuil, puiss, equipe = {}) => { ph.viderToupies(); const t = ph.creerToupieJeu({ ...DEPART, ...equipe }, { deploie: 20 }, 'joueur', {}); if (seuil != null) t.s.seuilChute = seuil; ph.lancerToupie(t, 0, 0, 1, 0, puiss); return t; };
  for (const [nom, seuil, puiss, rot, att] of [['base, à fond', .25, 1, 1, 1], ['base, 62,5 %', .25, 1, .625, .5], ['base, 40 %', .25, 1, .4, .2], ['base, au seuil', .25, 1, .25, 0], ['base, sous le seuil', .25, 1, .1, 0], ['base, parfait', .25, 1.1, 1.1, .85 / .75],
    ['parfait, même seuil de chute', .25, 1.1, .25, 0], ['seuil bas 10 %, mi-course', .1, 1, .55, .5], ['seuil haut 60 %, mi-course', .6, 1, .8, .5], ['seuil haut 60 %, parfait', .6, 1.1, 1.1, 1.25], ['seuil 0', 0, 1, .3, .3], ['seuil négatif = 0', -.2, 1, .3, .3], ['seuil négatif, arrêtée', -.2, 1, 0, 0],
    ['lancer faible (rotation 80 %), départ', .25, .45 / .65 /* 29/12 : rotation = 0,35 + 0,65 × puissance */, .8, .8], ['lancer faible, à son seuil', .25, .45 / .65, .2, 0]]) {
    const t = neuve(seuil, puiss); const depart = t.rotation / t.s.tours; t.rotation = rot * t.s.tours; const o = ph.ouvertureLames(t);
    out.cas.push({ nom, o, att, portee: ph.porteeLames(t), deploie: t.s.deploie, vu: vu(t), depart, puiss, seuil: ph.seuilDe(t) / t.s.tours });
  }
  // vraie chute : la dernière portée vue juste avant de tomber
  { const t = neuve(null, 1); let av = 1; t.vx = t.vz = 0; for (let i = 0; i < 20000 && ph.enJeu(t); i++) { av = ph.ouvertureLames(t); ph.majToupies(1 / 60, {}); } out.chute = { avant: av, apres: ph.ouvertureLames(t), tombee: !ph.enJeu(t) }; }
  // toutes les formes de lames, au parfait, pour trois seuils : la pointe (vraie géométrie) est à la portée, et fermée tout tient dans la toupie
  const styles = [{}, ...Object.values(PIECE).filter(p => ['couronne', 'ame', 'base'].includes(p.type || p.emplacement || p.slot) && F.styleLames({ [p.type || p.emplacement || p.slot]: p.id }).id !== 'sabre').map(p => ({ [p.type || p.emplacement || p.slot]: p.id }))];
  const vides = new Set(); for (const e of styles) { const St = F.styleLames(e); vides.add(St.id);
    for (const seuil of [0, .25, .6]) for (const deploie of [.0025, .02, .05]) { const R = .042, max = (1.1 - seuil) / (1 - seuil), J = F.calculerLames(R, deploie, St, max);
      let k = 0; const loin = c => { let m = 0; F.ouvrirLames(J, c, (j, i, M) => { k = Math.hypot(M.elements[0], M.elements[2]); }, (i, x, z) => { m = Math.max(m, Math.hypot(x, z)); }); return m; };
      out.formes.push({ st: St.id, seuil, deploie, ecart: Math.abs(loin(R + max * deploie) - R - max * deploie), k, n: J.n, ferme: loin(R) - R }); } }
  out.styles = [...vides]; return out;
});
for (const c of r.cas) v(c.nom, Math.abs(c.o - c.att) < 1e-9 && Math.abs(c.portee - c.o * c.deploie) < 1e-12 && Math.abs(c.vu - c.portee) < 6e-5, `ouverture ${(100 * c.o).toFixed(1)} % ; portée ${(100 * c.portee).toFixed(2)} cm ; vue ${(100 * c.vu).toFixed(2)} cm`);
v('vraie chute : 0 % au moment de tomber', r.chute.tombee && r.chute.avant < 0.002 && r.chute.apres === 0, JSON.stringify(r.chute));
v(`formes (${r.styles.join(', ')}) : pointe à la portée au parfait, sans étirer la lame`, r.styles.length >= 8 && r.formes.every(f => f.ecart < 1e-5 && f.k < 1.001), JSON.stringify(r.formes.filter(f => f.ecart >= 1e-5 || f.k >= 1.001).slice(0, 4)) + ` segments au plus : ${Math.max(...r.formes.map(f => f.n))}`);
v('formes : fermées, tout tient dans la toupie', r.formes.every(f => f.ferme < 5e-4), `au pire ${(1000 * Math.max(...r.formes.map(f => f.ferme))).toFixed(2)} mm`);
// ---- 2. hôte et invité, vrais messages
const reseau = await pg.evaluate(async () => {
  const ph = await I('./src/physics.js'), M = await I('./src/match.js'), { DEPART } = await I('./src/data/pieces.js'), P = __tc2.partie, NIV = { deploie: 20, equilibre: 8 }, out = [];
  const moi = { pseudo: 'A', equipe: { ...DEPART }, nivPieces: {}, terrain: 'aucun', bureau: 'bois', skins: [] }, etats = [1.2, .7, .3], attendre = ms => new Promise(r => setTimeout(r, ms));
  const vu = t => { const L = t.mesh.lamesDeployees.userData.lamesDeployees; return L.cible - L.rayon; }; __tc2.sansPresentation = true;
  // duel : l'hôte envoie, puis la même page joue l'invité avec ces messages
  const duel = [], env = []; M.demarrerAmi({ hote: true, envoyer: m => env.push(JSON.parse(JSON.stringify(m))), moi, ami: { ...moi } });
  for (const j of P.joueurs) j.niveaux = { ...NIV }; P.manche = 3; P.ami.go = true; M.commencerManche(); P.phase = 'jeu'; P.lachees = true;
  const a = ph.creerToupieJeu({ ...DEPART }, NIV, 'joueur', {}), b = ph.creerToupieJeu({ ...DEPART }, NIV, 'adverse', {}); ph.lancerToupie(a, -.1, 0, 1, 0, 1.1); ph.lancerToupie(b, .1, 0, 1, 0, 1); P.mesToupies = [a]; P.sesToupies = [b];
  for (const e of etats) { a.rotation = e * a.s.tours; b.rotation = Math.min(1, e) * b.s.tours * .9; await attendre(80); env.length = 0; M.majReseauDuel(0); await attendre(80); M.majReseauDuel(0); const m = env.filter(x => x.type === 'etat').at(-1); duel.push({ m, hote: [ph.porteeLames(a), ph.porteeLames(b)] }); }
  for (const { m, hote } of duel) { M.demarrerAmi({ hote: false, envoyer() {}, moi, ami: { ...moi } }); for (const j of P.joueurs) j.niveaux = { ...NIV }; P.manche = 3; P.ami.go = true; M.commencerManche(); P.phase = 'jeu'; P.monLancer = { x: 0, z: 0, dx: 0, dz: 1, puiss: 1 }; // sans son lancer, l'invité ignore les états
    for (let k = 0; k < 8; k++) { M.messageAmi({ ...m, h: m.h + 50 * k, j: m.j + .05 * k, fin: null }); M.majReseauDuel(.016); await attendre(50); } M.majReseauDuel(.016);
    out.push({ quoi: 'duel', hote, invite: [P.sesToupies[0], P.mesToupies[0]].map(t => t ? vu(t) : null) }); }
  // mêlée : même chose, l'arbitre puis un invité
  const mel = autorite => { M.demarrerAmi({ hote: true, envoyer() {}, moi, ami: { ...moi } }); P.ami = null; P.manche = 3; P.joueurs[0].id = autorite ? 'h' : 'x'; P.joueurs[1].id = autorite ? 'x' : 'h'; for (const j of P.joueurs) { j.niveaux = { ...NIV }; j.bot = false; }
    P.multi = { id: P.joueurs[0].id, go: true, e: 1, finDuel() {}, pret() {} }; const env = []; P.melee = { ids: ['h', 'x'], N: 2, e: 1, moiId: P.joueurs[0].id, theta: autorite ? 0 : Math.PI, angles: [0, Math.PI], autorite, autoriteId: 'h', envoyer: (q, d) => env.push(JSON.parse(JSON.stringify(d))), rapporter() {} }; M.commencerManche(); P.phase = 'jeu'; return env; };
  const mm = []; { const env = mel(true); for (const id of ['h', 'x']) M.messageMelee(id, { type: 'm-lancer', e: 1, x: 0, z: id === 'h' ? .15 : -.15, dx: 0, dz: id === 'h' ? -1 : 1, puiss: 1 });
    const L = Object.values(P.melee.parId).flat(); for (const e of etats) { for (const t of L) { t.rotation = e * t.s.tours; } await attendre(130); env.length = 0; M.majPartie(0, 0); const m = env.find(x => x.type === 'm-etat'); mm.push({ m, hote: L.map(t => ph.porteeLames(t)) }); } }
  for (const { m, hote } of mm) { mel(false); M.messageMelee('h', m); for (let k = 0; k < 4; k++) M.majPartie(.016, 0); out.push({ quoi: 'mêlée', hote, invite: ['h|0', 'x|0'].map(c => P.melee.fantomes.get(c)).map(t => t ? vu(t) : null) }); }
  P.active = false; return out;
});
for (const e of reseau) v(`${e.quoi} : l'invité voit les lames de l'hôte`, e.hote.length === 2 && e.invite.every((x, i) => x != null && Math.abs(x - e.hote[i]) < 2e-4), `hôte ${e.hote.map(x => (100 * x).toFixed(2))} cm ; invité ${e.invite.map(x => x == null ? 'absent' : (100 * x).toFixed(2))} cm`);
v('aucune erreur dans la page', !pg.err.length, pg.err.slice(0, 3).join(' | ')); await pg.context().close();
// ---- 3. anglais : textes traduits
{ const en = await page({ langue: 'en' }), t = await en.evaluate(async () => { const { t } = await I('./src/i18n.js'), { AIDE_STATS, ...A } = await I('./src/data/aide-stats.js'), S = await I('./src/stats.js'); const aide = (AIDE_STATS || Object.values(A).find(x => x?.deploie)).deploie; await (await I('./src/i18n.js')).demarrerLangue?.(); return [t(aide), t('7,5 cm de portée des lames au-delà du bord (lancer normal à fond ; plus au parfait, 0 quand elle tombe)')]; });
  v('anglais : aide et fiche traduites', /113 %.*exactly 0 %/.test(t[0]) && /cm of blade reach.*0 when it falls/.test(t[1]), t.map(x => x.slice(0, 170)).join(' | ')); await en.context().close(); }
// ---- 4. interrupteur : même partie que 187e142, hasard figé
const partie = async () => { const ph = await I('./src/physics.js'), bugs = await I('./src/bugs.js'), { DEPART } = await I('./src/data/pieces.js'); __tc2.partie.active = false; let x = 12345; Math.random = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; };
  const out = [], cb = { touche(c, t, d) { out.push(d); }, choc(a, b, p) { out.push(p); } };
  for (const duel of [false, true]) { ph.viderToupies(); bugs.viderCafards(); ph.choisirTerrain(null); ph.modeDuel(duel); const top = (camp, X, vx, vz, p) => { const t = ph.creerToupieJeu({ ...DEPART }, { deploie: 20, equilibre: 4 }, camp, {}); ph.lancerToupie(t, X, 0, 1, 0, p); Object.assign(t, { vx, vz }); return t; };
    const L = [top('joueur', -.08, .6, .25, 1.25)]; if (duel) L.push(top('adverse', .08, -.5, .1, 1)); else for (let i = 0; i < 12; i++) { const c = bugs.ajouterCafard({ vieBase: 1e6, type: 'cafard' }) || bugs.cafards.at(-1); c.chute = 0; c.coup = 0; c.x = Math.cos(i) * .12; c.z = Math.sin(i) * .12; }
    for (let i = 0; i < 1200; i++) { ph.majToupies(1 / 60, cb); if (i % 60 === 0) for (const t of L) { const D = t.mesh?.lamesDeployees?.userData.lamesDeployees; out.push(t.rotation, t.x, ph.porteeLames(t), D ? D.cible : 0, D ? D.J.T : 0); } } }
  return out; };
const jouer = async o => { const p = await page(o), r = await p.evaluate(partie); await p.context().close(); return r; };
const o1 = await jouer({ G: { __LAMES_ZERO_AVANT_28_12: true, __PARFAIT_25_AVANT_29_12: true, __CHOCS_AVANT_29_12: true } }), o2 = await jouer({ base: true, G: { __PARFAIT_25_AVANT_29_12: true } }), o3 = await jouer({});
v('interrupteur : même partie que 187e142 (gobelins + duel, 2 × 20 s, au bit près)', o1.length > 200 && JSON.stringify(o1) === JSON.stringify(o2), `${o1.length} / ${o2.length} valeurs`);
v('sans interrupteur : la partie change', JSON.stringify(o3) !== JSON.stringify(o2));
await nav.close(); console.log(`${ok.filter(Boolean).length}/${ok.length} OK`); process.exit(ok.every(Boolean) ? 0 : 1);
