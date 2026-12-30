// Essai du joueur en retard (30/12) : partie trouvée, puis un joueur figé quelques secondes (téléphone lent). Il doit jouer AVEC les autres.
// Vrai SQL dans une base locale PGlite, relais des parties en mémoire, rien ne sort de localhost.
// node outils/partie-retard-ecran.mjs <dossier de PGlite> [dossier de captures] [playwright-core] [motif des scénarios]
import { page, db, SQL, ok, deja, UID, finir, arret } from './communaute-banc.mjs';
await db.exec(SQL('partie-trouvee.sql')); await db.exec(`update public.profil set cree_le = now() - interval '9 days'`);
const MOTIF = new RegExp(process.argv[5] || '.'), dodo = ms => new Promise(r => setTimeout(r, ms));
const MQTT_FAUX = () => {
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

const abonnes = new Map();
const publier = (sujet, msg) => { for (const [pg, id] of abonnes.get(sujet) || []) if (!pg.isClosed()) pg.evaluate(([id, s, m]) => window.__mqttRecu?.(id, s, m), [id, sujet, msg]).catch(() => {}); };
const relais = async p => {
  await p.exposeBinding('__mqttAbonner', (_, id, s) => { if (!abonnes.has(s)) abonnes.set(s, new Set()); abonnes.get(s).add([p, id]); });
  await p.exposeBinding('__mqttPublier', (_, s, m) => publier(s, m));
  await p.exposeBinding('__mqttFin', (_, id) => { for (const e of abonnes.values()) for (const x of e) if (x[0] === p && x[1] === id) e.delete(x); });
};
// Vrai relais public (scénarios « réel ») : codes de salon tirés au hasard par la base locale. Chaque page peut bloquer, retarder ou couper un relais.
const VRAI = ([bloque, retard, seul, sans]) => {
  if (seul) globalThis.__UN_SEUL_RELAIS_30_12 = true; if (sans) globalThis.__SANS_RETARD_30_12 = true;
  const V = window.WebSocket, vivants = new Set(), t0 = performance.now(); window.__bloque = bloque || ''; window.__debut = null;
  const non = u => window.__bloque && new RegExp(window.__bloque).test(u) || retard && (window.__debut ??= performance.now(), performance.now() - window.__debut < retard * 1000);
  window.WebSocket = class extends V { constructor(u, p) { super(non(u) ? 'ws://127.0.0.1:9/' : u, p); this.__u = u; vivants.add(this); this.addEventListener('close', () => vivants.delete(this)); } };
  window.__couper = r => { window.__bloque = r; for (const w of vivants) if (new RegExp(r).test(w.__u)) w.close(); };
  window.__relais = () => [...vivants].filter(w => w.readyState === 1).map(w => new URL(w.__u).host.split('.')[1]).sort().join();
};
const reel = (i, o) => { const f = o.par?.[i] || {}; return { racine: f.racine, adresse: '/', init: `(${VRAI})(${JSON.stringify([f.bloque, f.retard, o.seul, o.seul])})` }; };
async function joueur(i, mode, o = {}) { if (o.reel) { const p = await page(i, reel(i, o)); await p.evaluate(m => { const s = window.__tc2.save(); s.mode = m; s.tutoFait = true; window.__tc2.allerA?.('menu'); }, mode); return p; }
  const p = await page(i, { ...o, init: o.sans ? `(${MQTT_FAUX})();globalThis.__SANS_RETARD_30_12=true` : MQTT_FAUX, adresse: '/' }); await relais(p);
  await p.evaluate(m => { const s = window.__tc2.save(); s.mode = m; s.tutoFait = true; window.__tc2.allerA?.('menu'); }, mode); return p; }
const jouer = p => p.evaluate(() => document.getElementById('jouer').click());
const clic = (p, id) => p.evaluate(id => document.getElementById(id).click(), id);
const file = m => m === 'classee' ? 'classe_file' : 'normale_file';
const heure = m => db.exec(`update public.${file(m)} set entre_le = entre_le - interval '60 seconds' where proposition is null`); // l'heure tirée est passée
const vide = async () => { await db.exec('delete from public.normale_file; delete from public.classe_file; delete from public.partie_proposition; delete from public.partie_refus; delete from public.normale_match_joueur; delete from public.normale_match; delete from public.classe_vote; delete from public.classe_match_joueur; delete from public.classe_match;'); };
const boutons = (p, ms = 3000) => p.waitForFunction(() => { const b = document.getElementById('ptAccepter'); return b.getClientRects().length && getComputedStyle(b).visibility === 'visible' && !b.disabled; }, null, { timeout: ms, polling: 50 }).then(() => true, () => false);
async function piloter(p) {
  if (p.isClosed()) return { ferme: true };
  return p.evaluate(() => {
    const vis = el => el && !el.classList.contains('cache') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const P = window.__tc2.partie, $ = id => document.getElementById(id);
    const aug = document.querySelector('.aug-carte'); if (vis(aug)) aug.click();
    if (vis($('pret'))) $('pret').click();
    const acc = $('accelerer'); if (vis(acc) && !/×3/.test(acc.textContent)) acc.click();
    const fin = $('fin'), fc = $('finClasse');
    return { phase: P.phase, type: P.type, mode: P.mode, recherche: vis($('rechercheClasse')) || vis($('barreRecherche')), etatRech: $('rechercheEtat')?.textContent,
      elimine: !!P.moi?.elimine, vies: P.moi?.vies, fin: vis(fin), finClasse: fc?.textContent || null, titreFin: vis(fin) ? $('finContenu')?.querySelector('h1')?.textContent : null,
      joueurs: P.joueurs?.length || 0, humains: (P.joueurs || []).filter(j => !j.bot).map(j => j.nom), menu: vis($('menu')) };
  }).catch(e => ({ erreur: e.message }));
}
const NOMS = { 1: 'Alpha', 2: 'Beta-2', 3: 'Gamma', 4: 'Delta' };
const hotes = async J => { const r = await Promise.all(Object.values(J).map(p => p.evaluate(async () => { const m = await import('/src/multi.js'); return m.salon.net && m.salon.hote ? 1 : 0; }).catch(() => 0))); return r.reduce((a, b) => a + b, 0); };
const vus = p => Promise.race([p.evaluate(() => { const P = window.__tc2.partie; return P.multi ? P.joueurs.filter(j => !j.bot).map(j => j.nom).sort().join() : ''; }), dodo(900).then(() => null)]).catch(() => null);
const place = async i => deja(`select coalesce((select place from public.normale_match_joueur where pseudo = '${NOMS[i]}'), (select place from public.classe_match_joueur where joueur = '${UID(i)}'), 0)`).then(Number);
const figer = (p, s) => { p.evaluate(ms => { const f = performance.now() + ms; while (performance.now() < f); }, s * 1000).catch(() => {}); };
// qui : 'tot' (invité figé dès que le match existe), 'invite' (figé à l'arrivée au salon), 'hote' (figé salon ouvert), 'avant' (hôte figé avant d'ouvrir le salon)
async function partir(ids, mode, qui, s, o = {}) {
  await vide(); const J = {}; for (const i of ids) { J[i] = await joueur(i, mode, o); } for (const i of ids) { await jouer(J[i]); await dodo(250); } await dodo(3500); await heure(mode);
  for (const i of ids) ok(await boutons(J[i], 15000), `   ${NOMS[i]} : Accepter`); for (const i of ids) await clic(J[i], 'ptAccepter');
  const P = {}; for (let k = 0; k < 400; k++) { for (const i of ids) P[i] = await place(i); if (ids.every(i => P[i])) break; await dodo(25); }
  const ordre = [...ids].sort((a, b) => P[a] - P[b]), F = qui === 'invite' || qui === 'tot' ? ordre.at(-1) : ordre[0];
  if (qui !== 'avant' && qui !== 'tot') await J[F].waitForFunction(() => /Connexion/.test(document.getElementById('rechercheEtat').textContent), null, { timeout: 20000, polling: 20 });
  if (qui === 'hote') await dodo(600);
  if (s) figer(J[F], s); return { J, F, ordre };
}
const ensemble = async (J, noms, ms) => { const t = Date.now(); let v = []; while (Date.now() - t < ms) { v = await Promise.all(Object.values(J).map(vus)); if (v.every(x => x === noms)) return [true, Math.round((Date.now() - t) / 1000), v]; await dodo(300); } return [false, 0, v]; };
const fermer = async J => { for (const p of Object.values(J)) { ok(!p.err.length, '   aucune erreur', p.err); await p.context().close(); } };
const sc = async (nom, f) => { if (!MOTIF.test(nom)) return; console.log('— ' + nom); await f(); };
try {
  for (const [nom, qui, s, mode] of [['invité figé 25 s', 'tot', 25, 'normale'], ['invité figé 38 s', 'invite', 38, 'normale'], ['hôte figé 16 s salon ouvert', 'hote', 16, 'normale'], ['hôte figé 25 s salon ouvert', 'hote', 25, 'normale'], ['hôte figé 16 s avant son salon', 'avant', 16, 'normale'], ['hôte figé 30 s avant son salon', 'avant', 30, 'normale'], ['classée, invité figé 25 s', 'invite', 25, 'classee']])
    await sc(nom, async () => { const { J } = await partir([1, 3], mode, qui, s); const [bon, t, v] = await ensemble(J, 'Alpha,Gamma', s * 1000 + 25000); ok(bon, `${nom} : ensemble${bon ? ` en ${t} s` : ''}`, v); await dodo(12000); const w = await Promise.all(Object.values(J).map(vus)); ok(w.every(x => x === 'Alpha,Gamma'), '   toujours ensemble 12 s après', w); await fermer(J); });
  await sc('trop tard', async () => { const { J, F } = await partir([1, 3], 'normale', 'tot', 80); await dodo(88000); const e = await J[F].evaluate(() => [document.getElementById('rechercheEtat').textContent, document.getElementById('rechercheAnnuler').getClientRects().length > 0, !!window.__tc2.partie.multi]); ok(/commencé sans toi/.test(e[0]) && e[1] && !e[2], 'invité figé 80 s : message clair et bouton pour sortir', e); await fermer(J); });
  await sc('ancien', async () => { const { J, F } = await partir([1, 3], 'normale', 'tot', 25, { sans: true }); await dodo(40000); const v = await Promise.all(Object.values(J).map(vus)); ok(!v[[1, 3].indexOf(F)], 'interrupteur : comme avant, il n\'entre pas', v); for (const p of Object.values(J)) await p.context().close(); });
  await sc('trois', async () => {
    const { J } = await partir([1, 2, 3], 'normale', 'tot', 25); const T = 'Alpha,Beta-2,Gamma', [bon, t, v] = await ensemble(J, T, 50000); ok(bon, `trois joueurs, le dernier figé 25 s : tous se voient${bon ? ` en ${t} s` : ''}`, v);
    const t0 = Date.now(), etats = () => Promise.all(Object.values(J).map(p => p.evaluate(() => { const P = window.__tc2.partie; return { e: P.multi?.conclu || 0, m: P.manche, ph: P.phase, h: P.joueurs.filter(j => !j.bot).map(j => j.nom).sort().join(), v: P.joueurs.map(j => j.nom + ':' + Math.round(j.vies)).sort().join(' ') }; }))); let e = [];
    while (Date.now() - t0 < 420000) { for (const p of Object.values(J)) await piloter(p); e = await etats(); if (e.every(x => x.e >= 2)) break; await dodo(700); }
    ok(e.every(x => x.e >= 2), `   deux étapes de duels jouées en ${Math.round((Date.now() - t0) / 1000)} s`, e); ok(e.every(x => x.h === T), '   toujours trois vrais joueurs', e.map(x => x.h)); const t1 = Date.now(); while (new Set(e.map(x => x.v)).size > 1 && Date.now() - t1 < 150000) { for (const p of Object.values(J)) await piloter(p); e = await etats(); await dodo(300); } // (soin d'une augmente : vu d'abord chez soi, chez les autres au classement suivant)
    ok(new Set(e.map(x => x.v)).size === 1, `   mêmes vies chez les trois (${Math.round((Date.now() - t1) / 1000)} s après)`, e.map(x => x.v)); await fermer(J);
  });
  await sc('hôte parti', async () => { // le retardataire est dans la copie de la partie : elle continue sans l'hôte
    const { J } = await partir([1, 2, 3], 'normale', 'tot', 25); const [bon, , v] = await ensemble(J, 'Alpha,Beta-2,Gamma', 50000); ok(bon, 'trois joueurs, un en retard : ensemble', v);
    const h = [1, 2, 3][(await Promise.all([1, 2, 3].map(place))).reduce((m, x, i, t) => x < t[m] ? i : m, 0)], lire = () => Promise.all(Object.values(J).map(p => p.evaluate(() => { const P = window.__tc2.partie; return { e: P.multi?.conclu || 0, h: P.joueurs.filter(j => !j.bot).map(j => j.nom).sort().join() }; })));
    const tour = async n => { const t = Date.now(); let e = []; while (Date.now() - t < 300000) { for (const p of Object.values(J)) await piloter(p); e = await lire(); if (e.every(x => x.e >= n)) return [true, e]; await dodo(700); } return [false, e]; };
    let r = await tour(1); ok(r[0], '   premier duel joué', r[1]); ok(!J[h].err.length, '   aucune erreur chez l\'hôte', J[h].err); await J[h].context().close(); delete J[h];
    r = await tour(3); const reste = [1, 2, 3].filter(i => i !== h).map(i => NOMS[i]).sort().join(); ok(r[0], '   deux étapes de plus sans lui', r[1]); ok(r[1].every(x => x.h === reste), '   les deux autres sont toujours de vrais joueurs', r[1]); await fermer(J);
  });
  // ---- Vrai relais public
  const T4 = 'Alpha,Beta-2,Delta,Gamma', bon4 = async (nom, J, noms, ms) => { const [bon, t, v] = await ensemble(J, noms, ms); ok(bon, `${nom} : ensemble${bon ? ` en ${t} s` : ''}`, v); await dodo(4000); ok(await hotes(J) === 1, '   un seul hôte', await hotes(J)); console.log('       relais :', (await Promise.all(Object.values(J).map(p => p.evaluate(() => window.__relais?.())))).join(' | ')); return bon; };
  const jouerJusque = async (J, n, ms = 400000) => { const t = Date.now(); let e = []; while (Date.now() - t < ms) { for (const p of Object.values(J)) await piloter(p); e = await Promise.all(Object.values(J).map(p => p.evaluate(() => { const P = window.__tc2.partie; return { e: P.multi?.conclu || 0, m: P.manche, ph: P.phase, h: P.joueurs.filter(j => !j.bot).map(j => j.nom).sort().join() }; }))); if (e.every(x => x.e >= n)) return [true, e, Math.round((Date.now() - t) / 1000)]; await dodo(700); } return [false, e, 0]; };
  for (const mode of ['normale', 'classee']) await sc('réel quatre ensemble ' + mode, async () => { const { J } = await partir([1, 2, 3, 4], mode, 'tot', 0, { reel: true }); await bon4('quatre joueurs ' + mode, J, T4, 60000); await fermer(J); });
  await sc('réel témoin un seul relais', async () => { const { J } = await partir([1, 3], 'normale', 'tot', 0, { reel: true, seul: true, par: { 3: { bloque: 'emqx' } } }); const [bon, , v] = await ensemble(J, 'Alpha,Gamma', 50000); ok(!bon, 'ancien comportement, un joueur sans emqx : jamais ensemble', v); console.log('       vus :', v); await fermer(J); });
  await sc('réel sans emqx', async () => { const { J } = await partir([1, 2, 3], 'normale', 'tot', 0, { reel: true, par: { 3: { bloque: 'emqx' }, 2: { bloque: 'hivemq' } } }); await bon4('un sans emqx, un sans hivemq, un avec les deux', J, 'Alpha,Beta-2,Gamma', 60000); await fermer(J); });
  for (const q of ['invité', 'hôte']) for (const s of [8, 15, 25]) await sc(`réel relais lent ${q} ${s} s`, async () => {
    // on ne sait qui sera hôte qu'une fois le match tiré : le retard se pose à ce moment-là
    const { J, F, ordre } = await partir([1, 2, 3], 'normale', q === 'hôte' ? 'avant' : 'tot', 0, { reel: true }); const p = J[q === 'hôte' ? ordre[0] : ordre.at(-1)];
    await p.evaluate(ms => { window.__couper('.'); setTimeout(() => { window.__bloque = ''; }, ms); }, s * 1000);
    await bon4(`${q} (${NOMS[F]}) sans aucun relais pendant ${s} s`, J, 'Alpha,Beta-2,Gamma', s * 1000 + 40000); await fermer(J); });
  for (const s of [8, 15, 25]) await sc(`réel hôte figé ${s} s`, async () => { const { J } = await partir([1, 2, 3], 'normale', 'avant', s, { reel: true }); await bon4(`hôte figé ${s} s`, J, 'Alpha,Beta-2,Gamma', s * 1000 + 40000); await fermer(J); });
  await sc('réel coupé pour tous', async () => { const { J } = await partir([1, 2, 3], 'normale', 'tot', 0, { reel: true }); if (!await bon4('trois joueurs', J, 'Alpha,Beta-2,Gamma', 60000)) return fermer(J);
    let r = await jouerJusque(J, 1); ok(r[0], `   premier duel joué en ${r[2]} s`, r[1]); for (const p of Object.values(J)) await p.evaluate(() => window.__couper('emqx')); r = await jouerJusque(J, 3); ok(r[0], `   emqx coupé chez tous : deux étapes de plus en ${r[2]} s`, r[1]); ok(r[1].every(x => x.h === 'Alpha,Beta-2,Gamma'), '   toujours trois vrais joueurs', r[1]); ok(await hotes(J) === 1, '   un seul hôte'); await fermer(J); });
  await sc('réel coupé en duel', async () => { const { J } = await partir([1, 3], 'normale', 'tot', 0, { reel: true }); if (!await bon4('deux joueurs', J, 'Alpha,Gamma', 60000)) return fermer(J);
    let n = 0; const t = Date.now(); while (n < 2 && Date.now() - t < 500000) { for (const p of Object.values(J)) await piloter(p); const d = await J[1].evaluate(() => { const P = window.__tc2.partie; return P.type === 'duel' && P.phase === 'jeu' && !!P.ami; }); if (d && !n) { n = 1; const e0 = await J[1].evaluate(() => window.__tc2.partie.multi.e); await J[1].evaluate(() => window.__couper('emqx')); const r = await jouerJusque(J, e0 + 1); ok(r[0], `   emqx coupé chez un seul pendant leur duel : la partie continue (${r[2]} s)`, r[1]); ok(r[1].every(x => x.h === 'Alpha,Gamma'), '   toujours deux vrais joueurs', r[1]); n = 2; } await dodo(300); } ok(n === 2, '   un duel entre eux a bien eu lieu'); await fermer(J); });
  if (process.argv[6]) for (const a of [1, 3]) await sc('réel ancienne version ' + a, async () => { const { J, ordre } = await partir([1, 3], 'normale', 'tot', 0, { reel: true, par: { [a]: { racine: process.argv[6] } } }); await bon4(`${NOMS[a]} sur l'ancienne version (${ordre[0] === a ? 'hôte' : 'invité'})`, J, 'Alpha,Gamma', 60000); const r = await jouerJusque(J, 2); ok(r[0], `   deux étapes jouées en ${r[2]} s`, r[1]); ok(r[1].every(x => x.h === 'Alpha,Gamma'), '   toujours deux vrais joueurs', r[1]); await fermer(J); });
} catch (e) { arret(e); }
await finir();
