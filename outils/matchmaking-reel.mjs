// Matchmaking à 4 joueurs : base locale PGlite (vrai SQL), 4 contextes Chrome séparés, VRAI relais MQTT du jeu (30/12).
// Usage : node outils/matchmaking-reel.mjs <dossier de PGlite> "" [playwright-core] [--modes=classee,normale] [--cas=motif] [--passages=3] [--sortie=resultats.json]
// Cas : normal ; emqx (un joueur sans broker.emqx.io) ; lent (un joueur, processeur ×8) ; retard8/15/25 (un invité apprend le match N s
// plus tard) ; hote15 / hote25 (le joueur de la première place, qui doit accueillir, l'apprend N s plus tard).
// Réussi = les 4 sont entrés, avec la même liste, 4 humains chez chacun et un seul hôte. Aucun appel au vrai Supabase (voir communaute-banc.mjs).
import { page, db, SQL, texte, deja, journal, dehors, nav } from './communaute-banc.mjs';
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
await db.exec(SQL('partie-trouvee.sql')); await db.exec(`update public.profil set cree_le = now() - interval '9 days'`);
const args = process.argv.slice(2), opt = (n, d) => args.find(a => a.startsWith('--' + n + '='))?.split('=')[1] ?? d;
const MODES = opt('modes', 'classee,normale').split(','), MOTIF = new RegExp(opt('cas', '.')), PASSAGES = +opt('passages', 3), SORTIE = opt('sortie', 'matchmaking-resultats.json');
const dodo = ms => new Promise(r => setTimeout(r, ms));
const CAS = { normal: {}, emqx: { sansEmqx: true }, lent: { cpu: 8 }, retard8: { retard: 8, qui: 'invite' }, retard15: { retard: 15, qui: 'invite' }, retard25: { retard: 25, qui: 'invite' }, hote15: { retard: 15, qui: 'hote' }, hote25: { retard: 25, qui: 'hote' } };

// Avant le jeu : relais utilisé noté (et emqx rendu injoignable si demandé)
const INIT = sansEmqx => {
  window.__relais = { essais: [], connecte: null, erreurs: 0 };
  let lib;
  Object.defineProperty(window, 'mqtt', { configurable: true, get: () => lib, set: v => {
    lib = { ...v, connect: (url, o) => {
      window.__relais.essais.push(url);
      const c = v.connect(sansEmqx && /emqx/.test(url) ? 'wss://127.0.0.1:1/mqtt' : url, o);
      c.on('connect', () => { window.__relais.connecte = new URL(url).hostname; });
      c.on('error', () => window.__relais.erreurs++);
      return c;
    } };
  } });
};
const file = m => (m === 'classee' ? 'classe_file' : 'normale_file');
const vide = () => db.exec('delete from public.normale_file; delete from public.classe_file; delete from public.partie_proposition; delete from public.partie_refus; delete from public.normale_match_joueur; delete from public.normale_match; delete from public.classe_vote; delete from public.classe_match_joueur; delete from public.classe_match;');
const etat = p => p.evaluate(async () => {
  const P = window.__tc2.partie, url = performance.getEntriesByType('resource').find(e => /\/src\/multi\.js/.test(e.name))?.name;
  const S = url ? (await import(url)).salon : null, vu = s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ').trim().slice(0, 120) : ''; };
  const textes = [...document.querySelectorAll('body *')].filter(e => !e.children.length && e.getClientRects().length && /attente|Aucun salon|sans toi|Connexion|erreur|injoignable|répond/i.test(e.textContent)).map(e => e.textContent.trim().slice(0, 90));
  return { entre: !!(P.multi && P.joueurs?.length), hote: !!P.multi?.hote, liste: P.multi ? P.joueurs.map(j => (j.bot ? 'bot:' : '') + j.nom) : [], salonHote: !!S?.hote, salonLance: !!S?.lance, salon: S?.net || S?.lance ? (S.joueurs || []).map(j => j.profil?.pseudo) : [], code: S?.code || '', textes: [...new Set([vu('#rechercheClasse'), ...textes].filter(Boolean))].slice(0, 4), relais: window.__relais };
});
const charge = () => cpus().reduce((s, c) => { const t = c.times; s.i += t.idle; s.t += t.user + t.nice + t.sys + t.idle + t.irq; return s; }, { i: 0, t: 0 });

async function passage(mode, nom, k) {
  const C = CAS[nom], avant = charge();
  await vide();
  const joueurs = [];
  for (const i of [1, 2, 3, 4]) {
    const p = await page(i, { adresse: '/', init: `(${INIT})(${!!(C.sansEmqx && i === 3)});` });
    await p.setViewportSize({ width: 640, height: 420 }); // moins de pixels : le PC est partagé
    await p.evaluate(m => { const s = window.__tc2.save(); s.mode = m; s.tutoFait = true; window.__tc2.allerA?.('menu'); }, mode);
    if (C.retard) await p.evaluate(([n, qui]) => { // le match (réponse du serveur qui porte « match » et « joueurs ») arrive n s plus tard chez l'invité de la dernière place, ou chez celui de la première (l'hôte attendu)
      const vrai = window.__base; let vu = 0, avant = null; // l'annonce du match est retenue n s (le serveur répond toujours vite : le jeu coupe un appel à 8 s)
      window.__base = async (...a) => { const x = await vrai(...a); const trouve = o => o && typeof o === 'object' && (o.match && o.joueurs ? o : Object.values(o).map(trouve).find(Boolean)); const m = trouve(x?.r);
        if (!m) { if (/file|recherche|chercher|battement|entrer|accepter|etat/.test(a[0])) avant = x; return x; }
        const l = m.joueurs.filter(j => !j.bot).map(j => j.place), cible = qui === 'hote' ? Math.min(...l) : Math.max(...l);
        if (m.moi !== cible || !avant) return x;
        vu ||= Date.now(); if (Date.now() - vu < n * 1000) { window.__retarde = true; return JSON.parse(JSON.stringify(avant)); }
        return x; };
    }, [C.retard, C.qui]);
    if (C.cpu && i === 3) { const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: C.cpu }); }
    joueurs.push(p);
  }
  const t0jeu = Date.now();
  await Promise.all(joueurs.map(p => p.evaluate(() => document.getElementById('jouer').click())));
  for (let i = 0; i < 40 && await deja(`select count(*)::int from public.${file(mode)}`) < 4; i++) await dodo(500);
  const enFile = await deja(`select count(*)::int from public.${file(mode)}`);
  if (enFile < 4) { console.log('  textes :', JSON.stringify((await Promise.all(joueurs.map(p => etat(p)))).map(x => x.textes[0] || '')), 'erreurs serveur :', JSON.stringify(journal.slice(-40).filter(j => j.erreur))); for (const p of joueurs) await p.context().close(); throw new Error(`banc : ${enFile}/4 joueurs dans la file (appel serveur trop lent)`); }
  await db.exec(`update public.${file(mode)} set entre_le = entre_le - interval '60 seconds' where proposition is null`);
  const acceptes = await Promise.all(joueurs.map(p => p.waitForFunction(() => { const b = document.getElementById('ptAccepter'); return b.getClientRects().length && getComputedStyle(b).visibility === 'visible' && !b.disabled; }, null, { timeout: 30000, polling: 100 }).then(() => p.evaluate(() => document.getElementById('ptAccepter').click()).then(() => true), () => false)));
  if (acceptes.some(x => !x)) { for (const p of joueurs) await p.context().close(); throw new Error('banc : « Accepter » jamais apparu chez un joueur'); }
  const debut = [null, null, null, null];
  const t0 = Date.now(), entrees = [null, null, null, null];
  const limite = t0 + 75000 + (C.retard || 0) * 1000;
  let e = [], complet = 0;
  while (Date.now() < limite) {
    await dodo(1000);
    e = await Promise.all(joueurs.map(p => etat(p).catch(x => ({ erreur: x.message, liste: [], textes: [], relais: {} }))));
    e.forEach((x, i) => { if (x.entre && entrees[i] == null) { entrees[i] = +((Date.now() - t0) / 1000).toFixed(1); debut[i] = x.liste; } });
    if (entrees.every(x => x != null)) { complet ||= Date.now(); if (Date.now() - complet > 4000) break; }
  }
  const listes = debut.map(l => [...(l || [])].sort().join()), humains = debut.map(x => (x || []).filter(n => !n.startsWith('bot:')).length), hotes = e.filter(x => x.entre && x.hote).length;
  const reussi = entrees.every(x => x != null) && new Set(listes).size === 1 && humains.every(n => n === 4) && hotes === 1;
  const a = charge(), res = { mode, cas: nom, passage: k, reussi, acceptes, entrees, hotes, humains, chargePC: Math.round(100 * (1 - (a.i - avant.i) / (a.t - avant.t))), duree: Math.round((Date.now() - t0jeu) / 1000),
    joueurs: e.map((x, i) => ({ j: i + 1, relais: x.relais.connecte, essais: x.relais.essais?.length, role: x.entre ? (x.hote ? 'hôte' : 'invité') : (x.salonHote ? 'hôte d\'un salon non lancé' : 'pas entré'), listeEntree: debut[i], liste: x.liste, salon: x.salon, code: x.code, textes: x.textes, entreEn: entrees[i], retarde: undefined })),
    erreurs: joueurs.map(p => p.err.slice(0, 3)) };
  res.retardes = await Promise.all(joueurs.map(p => p.evaluate(() => !!window.__retarde).catch(() => false)));
  for (const p of joueurs) await p.context().close();
  return res;
}

const tous = [];
for (const mode of MODES) for (const nom of Object.keys(CAS)) {
  if (!MOTIF.test(nom)) continue;
  for (let k = 1; k <= PASSAGES; k++) {
    let r;
    for (let essai = 1; essai <= 6; essai++) { // un défaut du banc (PC trop chargé) n'est pas un résultat : on rejoue
      try { r = await passage(mode, nom, k); r.essai = essai; break; }
      catch (x) { r = { mode, cas: nom, passage: k, erreur: x.message.split('\n')[0].slice(0, 300) }; console.log(`${mode} ${nom} #${k} essai ${essai} à rejouer : ${r.erreur}`); for (const c of nav.contexts()) await c.close().catch(() => {}); if (!/banc|imeout/.test(r.erreur)) break; }
    }
    tous.push(r); writeFileSync(SORTIE, JSON.stringify(tous, null, 1));
    console.log(`${mode} ${nom} #${k} : ${r.erreur ? 'ERREUR ' + r.erreur : `${r.reussi ? 'RÉUSSI' : 'ÉCHEC'} entrés ${r.entrees.join('/')} s ; humains ${r.humains.join('/')} ; hôtes ${r.hotes} ; relais ${r.joueurs.map(j => (j.relais || '-').split('.').slice(-2, -1)[0]).join('/')} ; charge ${r.chargePC} %`}`);
  }
}
console.log('\n| mode | cas | réussis |'); console.log('|---|---|---|');
for (const mode of MODES) for (const nom of Object.keys(CAS)) { const l = tous.filter(r => r.mode === mode && r.cas === nom && !r.erreur); if (l.length) console.log(`| ${mode} | ${nom} | ${l.filter(r => r.reussi).length}/${l.length} |`); }
console.log('appels vers la vraie base :', [...dehors].filter(h => /supabase/.test(h)).join() || 'aucun');
await nav.close(); process.exit(0);
