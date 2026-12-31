// Aides communes des essais de partie en ligne (partie-retard-ecran, alt-tab-ecran) : base locale PGlite, relais des parties en mémoire.
import { page, db, SQL, ok, deja, UID } from './communaute-banc.mjs';
await db.exec(SQL('partie-trouvee.sql')); await db.exec(`update public.profil set cree_le = now() - interval '9 days'`);
export const MOTIF = new RegExp(process.argv[5] || '.'), dodo = ms => new Promise(r => setTimeout(r, ms));
export const MQTT_FAUX = () => {
  const clients = new Map(); let n = 0;
  window.__mqttRecu = (id, sujet, msg) => { const c = clients.get(id); if (c && !c.fini) for (const f of c.ecoute.message) f(sujet, msg); };
  window.mqtt = { connect() {
    const id = 'c' + (++n), ecoute = { connect: [], message: [], reconnect: [] };
    const c = { fini: false, ecoute,
      on(ev, f) { (ecoute[ev] ||= []).push(f); return c; },
      once(ev, f) { const g = (...a) => { ecoute[ev] = ecoute[ev].filter(x => x !== g); f(...a); }; return c.on(ev, g); },
      subscribe(s) { for (const x of [].concat(s)) window.__mqttAbonner(id, x); return c; },
      publish(s, m) { if (!c.fini) window.__mqttPublier(s, String(m)); return c; },
      end() { c.fini = true; window.__mqttFin(id); } };
    clients.set(id, c); setTimeout(() => ecoute.connect.forEach(f => f()), 30);
    return c;
  } };
};

export const abonnes = new Map();
export const publier = (sujet, msg) => { for (const [pg, id] of abonnes.get(sujet) || []) if (!pg.isClosed() && !pg.gele) pg.evaluate(([id, s, m]) => window.__mqttRecu?.(id, s, m), [id, sujet, msg]).catch(() => {}); };
export const relais = async p => {
  await p.exposeBinding('__mqttAbonner', (_, id, s) => { if (!abonnes.has(s)) abonnes.set(s, new Set()); abonnes.get(s).add([p, id]); });
  await p.exposeBinding('__mqttPublier', (_, s, m) => publier(s, m));
  await p.exposeBinding('__mqttFin', (_, id) => { for (const e of abonnes.values()) for (const x of e) if (x[0] === p && x[1] === id) e.delete(x); });
};
// Vrai relais public (scénarios « réel ») : codes de salon tirés au hasard par la base locale. Chaque page peut bloquer, retarder ou couper un relais.
export const VRAI = ([bloque, retard, seul, sans]) => {
  if (seul) globalThis.__UN_SEUL_RELAIS_30_12 = true; if (sans) globalThis.__SANS_RETARD_30_12 = true;
  const V = window.WebSocket, vivants = new Set(), t0 = performance.now(); window.__bloque = bloque || ''; window.__debut = null;
  const non = u => window.__bloque && new RegExp(window.__bloque).test(u) || retard && (window.__debut ??= performance.now(), performance.now() - window.__debut < retard * 1000);
  window.WebSocket = class extends V { constructor(u, p) { super(non(u) ? 'ws://127.0.0.1:9/' : u, p); this.__u = u; vivants.add(this); this.addEventListener('close', () => vivants.delete(this)); } };
  window.__couper = r => { window.__bloque = r; for (const w of vivants) if (new RegExp(r).test(w.__u)) w.close(); };
  window.__relais = () => [...vivants].filter(w => w.readyState === 1).map(w => new URL(w.__u).host.split('.')[1]).sort().join();
};
export const reel = (i, o) => { const f = o.par?.[i] || {}; return { racine: f.racine, adresse: '/', init: `(${VRAI})(${JSON.stringify([f.bloque, f.retard, o.seul, o.seul])})` }; };
export async function joueur(i, mode, o = {}) { if (o.reel) { const p = await page(i, reel(i, o)); await p.evaluate(m => { const s = window.__tc2.save(); s.mode = m; s.tutoFait = true; window.__tc2.allerA?.('menu'); }, mode); return p; }
  const p = await page(i, { ...o, ...o.par?.[i], init: `${o.avantInit || ''}(${MQTT_FAUX})();${o.sans ? 'globalThis.__SANS_RETARD_30_12=true' : ''}`, adresse: '/' }); await relais(p);
  await p.evaluate(m => { const s = window.__tc2.save(); s.mode = m; s.tutoFait = true; window.__tc2.allerA?.('menu'); }, mode); return p; }
export const jouer = p => p.evaluate(() => document.getElementById('jouer').click());
export const clic = (p, id) => p.evaluate(id => document.getElementById(id).click(), id);
export const file = m => m === 'classee' ? 'classe_file' : 'normale_file';
export const heure = m => db.exec(`update public.${file(m)} set entre_le = entre_le - interval '60 seconds' where proposition is null`); // l'heure tirée est passée
export const vide = async () => { await db.exec('delete from public.normale_file; delete from public.classe_file; delete from public.partie_proposition; delete from public.partie_refus; delete from public.normale_match_joueur; delete from public.normale_match; delete from public.classe_vote; delete from public.classe_match_joueur; delete from public.classe_match;'); };
export const boutons = (p, ms = 3000) => p.waitForFunction(() => { const b = document.getElementById('ptAccepter'); return b.getClientRects().length && getComputedStyle(b).visibility === 'visible' && !b.disabled; }, null, { timeout: ms, polling: 50 }).then(() => true, () => false);
export async function piloter(p) {
  if (p.isClosed()) return { ferme: true };
  return p.evaluate(() => {
    const vis = el => el && !el.classList.contains('cache') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const P = window.__tc2.partie, $ = id => document.getElementById(id);
    const aug = document.querySelector('.aug-carte'); if (vis(aug)) aug.click();
    if (vis($('pret'))) $('pret').click();
    if (vis($('choixBuild')) && /^Valider/.test($('cbValider').textContent)) $('cbValider').click(); // 31/12 : choix du build
    const acc = $('accelerer'); if (vis(acc) && !/×3/.test(acc.textContent)) acc.click();
    const fin = $('fin'), fc = $('finClasse');
    return { phase: P.phase, type: P.type, mode: P.mode, recherche: vis($('rechercheClasse')) || vis($('barreRecherche')), etatRech: $('rechercheEtat')?.textContent,
      elimine: !!P.moi?.elimine, vies: P.moi?.vies, fin: vis(fin), finClasse: fc?.textContent || null, titreFin: vis(fin) ? $('finContenu')?.querySelector('h1')?.textContent : null,
      joueurs: P.joueurs?.length || 0, humains: (P.joueurs || []).filter(j => !j.bot).map(j => j.nom), menu: vis($('menu')) };
  }).catch(e => ({ erreur: e.message }));
}
export const NOMS = { 1: 'Alpha', 2: 'Beta-2', 3: 'Gamma', 4: 'Delta' };
export const hotes = async J => { const r = await Promise.all(Object.values(J).map(p => p.evaluate(async () => { const m = await import('/src/multi.js'); return m.salon.net && m.salon.hote ? 1 : 0; }).catch(() => 0))); return r.reduce((a, b) => a + b, 0); };
export const vus = p => Promise.race([p.evaluate(() => { const P = window.__tc2.partie; return P.multi ? P.joueurs.filter(j => !j.bot).map(j => j.nom).sort().join() : ''; }), dodo(900).then(() => null)]).catch(() => null);
export const place = async i => deja(`select coalesce((select place from public.normale_match_joueur where pseudo = '${NOMS[i]}'), (select place from public.classe_match_joueur where joueur = '${UID(i)}'), 0)`).then(Number);
export const figer = (p, s) => { p.evaluate(ms => { const f = performance.now() + ms; while (performance.now() < f); }, s * 1000).catch(() => {}); };
// qui : 'tot' (invité figé dès que le match existe), 'invite' (figé à l'arrivée au salon), 'hote' (figé salon ouvert), 'avant' (hôte figé avant d'ouvrir le salon)
export async function partir(ids, mode, qui, s, o = {}) {
  await vide(); const J = {}; for (const i of ids) { J[i] = await joueur(i, mode, o); } for (const i of ids) { await jouer(J[i]); await dodo(250); } await dodo(3500); await heure(mode);
  for (const i of ids) ok(await boutons(J[i], 15000), `   ${NOMS[i]} : Accepter`); for (const i of ids) await clic(J[i], 'ptAccepter');
  const P = {}; for (let k = 0; k < 400; k++) { for (const i of ids) P[i] = await place(i); if (ids.every(i => P[i])) break; await dodo(25); }
  const ordre = [...ids].sort((a, b) => P[a] - P[b]), F = qui === 'invite' || qui === 'tot' ? ordre.at(-1) : ordre[0];
  if (qui !== 'avant' && qui !== 'tot') await J[F].waitForFunction(() => /Connexion/.test(document.getElementById('rechercheEtat').textContent), null, { timeout: 20000, polling: 20 });
  if (qui === 'hote') await dodo(600);
  if (s) figer(J[F], s); return { J, F, ordre };
}
export const ensemble = async (J, noms, ms) => { const t = Date.now(); let v = []; while (Date.now() - t < ms) { v = await Promise.all(Object.values(J).map(vus)); if (v.every(x => x === noms)) return [true, Math.round((Date.now() - t) / 1000), v]; await dodo(300); } return [false, 0, v]; };
export const fermer = async J => { for (const p of Object.values(J)) { ok(!p.err.length, '   aucune erreur', p.err); await p.context().close(); } };
export const sc = async (nom, f) => { if (!MOTIF.test(nom)) return; console.log('— ' + nom); await f(); };
