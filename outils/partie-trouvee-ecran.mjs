// Essai d'écran de « Partie trouvée » (30/12) : vrai SQL (partie-trouvee.sql) dans une base locale PGlite, 2 et 3 navigateurs séparés, relais
// des parties en mémoire. Lancement : node outils/partie-trouvee-ecran.mjs <dossier de PGlite> [dossier de captures] [playwright-core] [motif des scénarios]
import { page, db, SQL, UID, ok, texte, attendre, photo, finir, arret, journal, dehors, deja } from './communaute-banc.mjs';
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
const EC = '#partieTrouvee', RE = '#rechercheClasse';
async function joueur(i, mode, o = {}) { const p = await page(i, { ...o, init: MQTT_FAUX, adresse: '/' }); await relais(p);
  await p.evaluate(m => { const s = window.__tc2.save(); s.mode = m; s.tutoFait = true; window.__tc2.allerA?.('menu'); }, mode); return p; }
const jouer = p => p.evaluate(() => document.getElementById('jouer').click());
const clic = (p, id) => p.evaluate(id => document.getElementById(id).click(), id);
const file = m => m === 'classee' ? 'classe_file' : 'normale_file';
const heure = m => db.exec(`update public.${file(m)} set entre_le = entre_le - interval '60 seconds' where proposition is null`); // l'heure tirée est passée
const vide = async () => { await db.exec('delete from public.normale_file; delete from public.classe_file; delete from public.partie_proposition; delete from public.partie_refus; delete from public.normale_match_joueur; delete from public.normale_match; delete from public.classe_vote; delete from public.classe_match_joueur; delete from public.classe_match;'); };
const enJeu = (p, ms = 40000) => p.waitForFunction(() => window.__tc2.partie.multi && document.getElementById('numeroPartie').textContent, null, { timeout: ms }).then(() => p.evaluate(() => { const e = document.getElementById('numeroPartie'), r = e.getBoundingClientRect(); return { n: e.textContent.replace(/\D/g, ''), vu: e.getClientRects().length > 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.left >= 0, joueurs: window.__tc2.partie.joueurs.map(j => (j.bot ? 'bot:' : '') + j.nom) }; }), () => null);
const boutons = (p, ms = 3000) => p.waitForFunction(() => { const b = document.getElementById('ptAccepter'); return b.getClientRects().length && getComputedStyle(b).visibility === 'visible' && !b.disabled; }, null, { timeout: ms, polling: 50 }).then(() => true, () => false);
const accueil = p => p.evaluate(() => { const v = id => document.getElementById(id).getClientRects().length > 0; return v('menu') && !v('rechercheClasse') && !v('partieTrouvee'); });
const reseau = (p, oui) => p.evaluate(oui => { window.__vrai ||= window.__base; window.__base = oui ? window.__vrai : async () => ({ erreur: { code: 'reseau', message: 'Failed to fetch (essai)' } }); }, oui);
const fermer = async (...l) => { for (const p of l) { if (p.isClosed()) continue; ok(!p.err.length, '   aucune erreur', p.err); await p.context().close(); } };
const sc = async (nom, f) => { if (!MOTIF.test(nom)) return; console.log('— ' + nom); await vide(); await f(); };
try {
  for (const mode of ['normale', 'classee']) await sc('tous acceptent ' + mode, async () => {
    const a = await joueur(1, mode), b = await joueur(2, mode, { tel: true }); await jouer(a); await dodo(1500); await jouer(b); await dodo(6500);
    const t = await texte(a, RE); ok(/0:0[6-9]|0:1\d/.test(t) && /2 \/ 8/.test(t), 'le chronomètre monte, 2 joueurs', t);
    const t0 = Date.now(); await heure(mode); ok(await attendre(a, '', EC, 5000) && await attendre(b, '', EC, 5000), `écran « Partie trouvée » chez les deux (${Date.now() - t0} ms)`);
    const v = await Promise.all([a, b].map(p => p.evaluate(async () => { const t = performance.now(); while (!document.getElementById('partieTrouvee').classList.contains('pret')) await new Promise(r => setTimeout(r, 30)); return performance.now() - t; }))); ok(v.every(x => x < 1600), 'boutons en moins de 1,5 s', v);
    await dodo(600); await photo(a, mode + '-pc'); await photo(b, mode + '-tel');
    const [x, y] = await Promise.all([texte(a, EC), texte(b, EC)]); const n = x.match(/Partie n° (\d{4})\b/)?.[1]; ok(n && y.includes(n), 'même numéro à 4 chiffres', [x, y]); ok(!/joueurs? (ont|a) accepté|\/ 8|ordinateur/.test(x), 'aucun compte de joueurs', x);
    const c = await b.evaluate(() => ['ptAccepter', 'ptRefuser'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return r.width >= 40 && r.height >= 40 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })); ok(c.every(Boolean), 'boutons ≥ 40 px, à l\'écran');
    await a.evaluate(() => { const b = document.getElementById('ptAccepter'); b.click(); b.click(); b.click(); }); await dodo(1500);
    ok(journal.filter(j => /_repondre/.test(j.nom) && j.t > t0).length === 1, 'triple clic : une seule réponse'); const w = await texte(a, EC); ok(/En attente des autres joueurs…/.test(w) && !/\b\d{1,2}\b(?!\d)/.test(w.replace(/n° \d+/, '')), 'en attente, sans décompte', w); await photo(a, mode + '-attente');
    ok(await deja('select count(*)::int from public.' + (mode === 'classee' ? 'classe_match' : 'normale_match')) === 0, 'pas de partie avant l\'accord de tous');
    const t1 = Date.now(); await clic(b, 'ptAccepter'); const [ja, jb] = await Promise.all([enJeu(a), enJeu(b)]); ok(ja && jb, `les deux sont en jeu en ${Date.now() - t1} ms`); ok(ja?.n === n && jb?.n === n && ja.vu && jb.vu, 'le même numéro, visible en jeu', [n, ja, jb]);
    ok(ja?.joueurs.filter(j => !/^bot:/.test(j)).length === 2, 'même partie, 2 vrais joueurs', ja?.joueurs); await dodo(2500); await photo(a, mode + '-jeu-pc'); await photo(b, mode + '-jeu-tel');
    await fermer(a, b);
  });
  for (const mode of ['normale', 'classee']) await sc('un refuse à trois ' + mode, async () => {
    const l = []; for (const i of [1, 2, 3]) l.push(await joueur(i, mode, { tel: i === 2 })); for (const p of l) { await jouer(p); await dodo(300); } await dodo(3500);
    const rangs = await deja("select string_agg(points::text, ',') from public.classe_rang"); await heure(mode); for (const p of l) ok(await boutons(p, 8000), '3 écrans');
    const [a, b, c] = l; const avant = await deja(`select min(entre_le)::text from public.${file(mode)}`); await clic(a, 'ptAccepter'); await clic(c, 'ptAccepter'); await dodo(500); await clic(b, 'ptRefuser'); await dodo(2500);
    ok(await accueil(b), 'celui qui refuse est à l\'accueil'); const t = await texte(a, RE); ok(/Un joueur n'a pas accepté\. La recherche continue\./.test(t) && /2 \/ 8/.test(t) && !await texte(a, EC), 'les autres cherchent encore, avec le message', t); await photo(a, 'suite-' + mode);
    ok(await deja(`select min(entre_le)::text from public.${file(mode)}`) === avant, 'ancienneté gardée'); ok(await deja("select string_agg(points::text, ',') from public.classe_rang") === rangs && await deja('select count(*)::int from public.classe_match') === 0, 'aucun point, aucune partie');
    const t1 = Date.now(); ok(await boutons(a, 13000) && await boutons(c, 3000), `nouvelle proposition sans lui (${((Date.now() - t1) / 1000).toFixed(1)} s)`); await clic(a, 'ptAccepter'); await clic(c, 'ptAccepter'); const j = await Promise.all([enJeu(a), enJeu(c)]); ok(j[0] && j[0].n === j[1]?.n, 'la partie part à deux', j); ok(await accueil(b), 'celui qui a refusé n\'y est pas');
    await fermer(...l);
  });
  await sc('sans réponse', async () => {
    const a = await joueur(1, 'normale'), b = await joueur(2, 'normale', { tel: true }); await jouer(a); await jouer(b); await dodo(3500); await heure('normale'); ok(await boutons(a, 6000) && await boutons(b, 3000), 'proposition'); const t = Date.now(); await clic(a, 'ptAccepter');
    ok(await attendre(b, 'pas répondu à temps', 'body', 16000), `le silencieux est prévenu (${((Date.now() - t) / 1000).toFixed(1)} s)`); const vu = await b.evaluate(() => { const r = document.getElementById('succesAnnonce').getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth && getComputedStyle(document.getElementById('succesAnnonce')).opacity > 0.5; }); ok(vu, 'message visible à l\'accueil'); await photo(b, 'silence-tel'); ok(await accueil(b), 'retour à l\'accueil');
    ok(await attendre(a, 'La recherche continue', RE, 4000), 'l\'autre cherche encore'); await jouer(b); ok(await attendre(b, '2 / 8', RE, 6000), 'il peut relancer tout de suite'); await fermer(a, b);
  });
  await sc('onglet fermé et réseau coupé', async () => {
    const a = await joueur(1, 'normale'), b = await joueur(2, 'normale'), c = await joueur(3, 'normale'); for (const p of [a, b, c]) await jouer(p); await dodo(3500); await heure('normale'); for (const p of [a, b, c]) await boutons(p, 6000);
    await clic(a, 'ptAccepter'); await clic(c, 'ptAccepter'); const t = Date.now(); await b.goto('about:blank'); ok(await attendre(a, 'La recherche continue', RE, 15000), `page fermée : les autres repartent (${((Date.now() - t) / 1000).toFixed(1)} s)`);
    ok(await boutons(a, 14000) && await boutons(c, 3000), 'nouvelle proposition'); await reseau(c, false); await clic(c, 'ptAccepter'); await dodo(2500); await reseau(c, true); await clic(a, 'ptAccepter'); const j = await Promise.all([enJeu(a), enJeu(c)]); ok(j[0] && j[1] && j[0].n === j[1].n, 'coupure de 2,5 s en acceptant : la partie part quand même', j); await fermer(a, c); await b.context().close();
  });
  await sc('coupure longue', async () => {
    const a = await joueur(1, 'normale'), c = await joueur(1, 'classee'); await jouer(a); await jouer(c); await dodo(3500); await heure('normale'); await heure('classee'); await boutons(a, 6000); await boutons(c, 6000); await reseau(a, false); await reseau(c, false);
    ok(await attendre(a, 'pas répondu à temps', 'body', 18000) && await accueil(a), 'normale, sans réponse : accueil'); ok(await attendre(c, 'pas répondu à temps', 'body', 9000) && await accueil(c), 'classée, sans réponse : accueil');
    await reseau(a, true); await jouer(a); await dodo(3000); await reseau(a, false); const t = Date.now(); const bots = await a.waitForFunction(() => window.__tc2.partie.active && !window.__tc2.partie.multi, null, { timeout: 45000 }).then(() => true, () => false); ok(bots, `normale sans serveur : partie contre l'ordinateur (${((Date.now() - t) / 1000).toFixed(0)} s)`); ok(!await texte(a, '#numeroPartie'), 'sans numéro'); await fermer(a, c);
  });
  await sc('seul', async () => { const a = await joueur(1, 'normale'); await jouer(a); await dodo(3500); await heure('normale'); ok(await boutons(a, 6000), 'proposition'); let vu = false; const t = Date.now(); await clic(a, 'ptAccepter'); while (Date.now() - t < 6000 && await texte(a, EC)) { vu ||= /autres joueurs/.test(await texte(a, EC) || ''); await dodo(40); } ok(!vu, 'seul : jamais « en attente des autres joueurs »'); ok(await enJeu(a), 'la partie part'); await fermer(a); });
  await sc('onglet caché et sons', async () => {
    for (const muet of [false, true]) { const a = await joueur(1, 'normale'); if (muet) { await a.evaluate(() => localStorage.setItem('tc2-parametres', localStorage.getItem('tc2-parametres') || '{}')); await a.evaluate(async () => { (await import('/src/parametres.js' + (performance.getEntriesByType('resource').find(e => /\/src\/parametres\.js/.test(e.name))?.name.match(/\?.*/)?.[0] || ''))).parametres.effets = 0; }); }
      const titre = await a.title(); await a.mouse.click(5, 5); await jouer(a); await a.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); }); await dodo(3500); await heure('normale'); await attendre(a, '', EC, 6000); await dodo(300);
      ok(await a.title() === 'Partie trouvée !', 'titre de l\'onglet caché', await a.title()); const n = await a.evaluate(() => globalThis.__partieTrouveeSons || 0); ok(n === (muet ? 0 : 1), muet ? 'effets à 0 : aucun son' : 'un son court', n);
      await a.evaluate(() => { delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }); ok(await a.title() === titre, 'titre rendu au retour', await a.title()); await boutons(a); await clic(a, 'ptRefuser'); await dodo(500); ok(await accueil(a) && await a.title() === titre, 'refus : accueil'); await fermer(a); }
  });
  await sc('deux onglets', async () => { const a = await joueur(1, 'normale'); const b = await a.context().newPage(); b.err = []; await b.goto(a.url()); await b.waitForFunction(() => window.__tc2?.save, null, { timeout: 90000 }); await b.waitForTimeout(2500); await jouer(a); await dodo(1500); await b.evaluate(() => { const s = window.__tc2.save(); s.mode = 'normale'; s.tutoFait = true; }); await jouer(b); ok(await attendre(b, 'déjà ouverte dans un autre onglet', RE), 'le second onglet attend'); await heure('normale'); ok(await boutons(a, 6000) && !await texte(b, EC), 'une seule proposition, dans le premier'); await clic(a, 'ptAccepter'); ok(await enJeu(a), 'la partie part'); await fermer(a); });
  await sc('anglais, mouvement réduit', async () => { const a = await joueur(1, 'normale', { langue: 'en' }); await a.emulateMedia({ reducedMotion: 'reduce' }); await jouer(a); await dodo(3500); await heure('normale'); await attendre(a, '', EC, 6000); await dodo(400); const t = await texte(a, EC); ok(/Game found!.*Accept.*Decline.*Game no\. \d{4}/.test(t), 'tout est traduit, sans attendre l\'animation', t); await clic(a, 'ptAccepter'); ok(await enJeu(a), 'en jeu'); ok(/^no\. \d{4}$/.test(await texte(a, '#numeroPartie')), 'numéro en anglais', await texte(a, '#numeroPartie')); await fermer(a); });
  await sc('interrupteur (ancien jeu)', async () => { const a = await page(1, { adresse: '/', init: `(${MQTT_FAUX})(); globalThis.__SANS_ACCEPTER_30_12 = true;` }), b = await joueur(2, 'normale'); await relais(a); await a.evaluate(() => { const s = window.__tc2.save(); s.mode = 'normale'; s.tutoFait = true; }); await jouer(a); await jouer(b); await dodo(3500); ok(/0:2\d/.test(await texte(a, RE)), 'ancien jeu : compte à rebours', await texte(a, RE)); await heure('normale'); ok(await boutons(b, 6000), 'le nouveau reçoit la proposition'); ok(!await texte(a, EC), 'l\'ancien ne voit rien'); await clic(b, 'ptAccepter'); const j = await enJeu(b); const g = await a.waitForFunction(() => window.__tc2.partie.multi, null, { timeout: 40000 }).then(() => true, () => false); ok(j && g && j.joueurs.filter(x => !/^bot:/.test(x)).length === 2, 'ils jouent ensemble', j); await fermer(a, b); });
  await sc('serveur ancien', async () => { await db.exec(SQL('partie-trouvee-retrait.sql')); for (const mode of ['normale', 'classee']) { const t0 = Date.now(), a = await joueur(1, mode); await jouer(a); await dodo(3000); const t = await texte(a, RE); ok(/0:2\d/.test(t) && /Recherche d'adversaires/.test(t), 'compte à rebours comme avant (' + mode + ')', t); ok(journal.filter(j => j.t > t0 && /_chercher/.test(j.nom)).length === 1, 'une seule demande au nouveau serveur'); if (mode === 'normale') { await db.exec("update public.normale_file set entre_le = entre_le - interval '40 seconds'"); ok(await a.waitForFunction(() => window.__tc2.partie.multi, null, { timeout: 40000 }).then(() => true, () => false), 'la partie part'); ok(!await texte(a, '#numeroPartie'), 'sans numéro'); } await fermer(a); } });
  ok(![...dehors].some(h => /supabase/.test(h)), 'aucun appel à la vraie base', [...dehors]);
} catch (e) { arret(e); }
await finir();
