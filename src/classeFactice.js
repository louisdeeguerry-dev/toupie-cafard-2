// Faux serveur du classé (24/12) : tests en local seulement, avec le service factice de comptes.js (localhost + 'tc2-comptes-factices').
// Mêmes noms, mêmes paramètres et mêmes réponses que docs/supabase/classe.sql, en plus simple (pas de fenêtre de rang, place annoncée
// = place gardée). La « base » est dans localStorage 'tc2-factice-classe' : tous les onglets la partagent, comme un vrai serveur.
// Réglages de test (localStorage) : 'tc2-factice-classe-autres' = n faux joueurs qui attendent (ils ne viennent jamais en partie :
// hôte absent, joueurs partis) ; 'tc2-factice-classe-decision' = délai avant le résultat en ms (3 min comme le serveur, par défaut).
const CLE = 'tc2-factice-classe';
const BAREME = [40, 30, 20, 10, -10, -20, -30, -40];
const lireBase = () => { try { return JSON.parse(localStorage.getItem(CLE)) || null; } catch { return null; } };
const base = () => lireBase() || { file: {}, matchs: {}, rang: {}, pseudos: {} };
let aEcrire = null; // base à enregistrer à la fin de l'appel en cours
const ecrire = b => { aEcrire = b; localStorage.setItem(CLE, JSON.stringify(b)); }; // (copie lisible dans localStorage : pilotes, essais)
// 25/12 : comme le vrai serveur (verrou puis relecture), un appel à la fois pour TOUS les onglets : verrou du navigateur
// (navigator.locks) et base dans IndexedDB, à jour d'un onglet à l'autre. Avant, deux onglets qui écrivaient localStorage
// au même instant pouvaient perdre un envoi (partie jamais tranchée). Ancien : globalThis.__FACTICE_CLASSE_SANS_VERROU.
const idb = () => new Promise((ok, ko) => { const r = indexedDB.open('tc2-factice-classe', 1); r.onupgradeneeded = () => r.result.createObjectStore('b'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const lireIDB = async () => { const d = await idb(); try { return await new Promise((ok, ko) => { const q = d.transaction('b').objectStore('b').get('base'); q.onsuccess = () => ok(q.result ?? null); q.onerror = () => ko(q.error); }); } finally { d.close(); } };
const ecrireIDB = async v => { const d = await idb(); try { await new Promise((ok, ko) => { const tx = d.transaction('b', 'readwrite'); tx.objectStore('b').put(v, 'base'); tx.oncomplete = ok; tx.onerror = () => ko(tx.error); }); } finally { d.close(); } };
const refus = code => Object.assign(new Error(code), { code: 'P0001' });
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => x.toString(16).padStart(2, '0')).join('');
const reglage = (k, def) => { const v = +localStorage.getItem(k); return Number.isFinite(v) && v > 0 ? v : def; };

function fauxJoueurs(b, t) {
  const n = Math.min(7, reglage('tc2-factice-classe-autres', 0) | 0);
  for (let k = 0; k < n; k++) {
    const id = 'autre-' + k; b.pseudos[id] = 'Autre' + (k + 1);
    const enPartie = Object.values(b.matchs).some(m => m.etat === 'en_cours' && m.joueurs.some(j => j.uid === id));
    if (!enPartie && !b.file[id]) b.file[id] = { entre: t, vu: t, points: b.rang[id] || 0 };
    if (b.file[id]) b.file[id].vu = t;
  }
}
function nettoyer(b, t) {
  for (const [id, f] of Object.entries(b.file)) if (t - f.vu > 30000) delete b.file[id];
  for (const m of Object.values(b.matchs)) {
    if (m.etat !== 'en_cours') continue;
    for (const j of m.joueurs) if (!j.bot && !j.abandon && !m.votes[j.place] && t - j.vu > 90000) j.abandon = j.vu; // absent : parti
    if (t - m.depart > 45 * 60000) { m.etat = 'annule'; m.fini = t; continue; }
    trancher(b, m, t);
  }
}
// 25/12 : départ = place parmi les toupies encore en vie (comme classe_noter_vus / classe_instantane / classe_places_partis).
// Chaque humain envoie les places qu'il connaît ; son « instantané » = ce que savent tous les humains présents ; un parti finit
// au rang du nombre de toupies sans place dans son instantané (sans les partis d'avant), toujours devant le parti précédent.
// Ancien (partis aux dernières places) : globalThis.__CLASSE_DEPART_AVANT.
const placesValides = p => Array.isArray(p) && p.length === 8 && !p.some(x => x != null && (x < 1 || x > 8))
  && ![...new Set(p.filter(x => x != null))].some(x => p.filter(y => y != null && y >= x).length !== 9 - x);
const presents = m => m.joueurs.filter(j => !j.bot && !j.abandon && !j.sorti && j.vus);
function instantane(m) {
  const ps = presents(m);
  return Array.from({ length: 8 }, (_, k) => ps.length && ps.every(j => j.vus[k] != null) ? Math.max(...ps.map(j => j.vus[k])) : null);
}
function noterVus(m, j, p, t) {
  if (globalThis.__CLASSE_DEPART_AVANT || p == null || !placesValides(p)) return;
  if (t < m.depart + 45000 && p.some(x => x != null)) return; // aucune élimination possible si tôt
  if (j.vus && j.vus.some((x, k) => x != null && x !== p[k])) return; // une place connue ne change plus
  j.vus = [...p]; j.inst = instantane(m);
}
function placesPartis(m) {
  const res = new Map(), avant = []; let prec = 9;
  for (const j of m.joueurs.filter(x => !x.bot && x.abandon).sort((a, c) => a.abandon - c.abandon || a.place - c.place)) {
    const l = globalThis.__CLASSE_DEPART_AVANT ? null : j.inst;
    let n = [...Array(8).keys()].filter(k => !avant.includes(k + 1) && (!l || l[k] == null)).length;
    n = Math.max(1, Math.min(n, prec - 1));
    res.set(j.place, n); prec = n; avant.push(j.place);
  }
  return res;
}
function siDepart(m, j) {
  const pp = placesPartis(m), l = j.inst || instantane(m);
  const n = [...Array(8).keys()].filter(k => !pp.has(k + 1) && l[k] == null).length;
  return Math.max(1, Math.min(n, Math.min(9, ...pp.values()) - 1));
}
// Résultat : chaque humain qui a rendu sa place la garde ; les partis : place parmi les toupies en vie à leur départ ; barème normal
function trancher(b, m, t) {
  if (m.etat !== 'en_cours' || t < m.depart + reglage('tc2-factice-classe-decision', 180000)) return;
  const humains = m.joueurs.filter(j => !j.bot);
  if (humains.some(j => !j.abandon && !m.votes[j.place])) return; // on attend encore quelqu'un
  // comme classe_trancher : on attend le complément d'un éliminé tant qu'il n'est pas sorti (classe_quitter) ni absent depuis 90 s
  if (humains.some(j => !j.abandon && !j.sorti && !m.votes[j.place].fin && m.votes[j.place].p.includes(null) && t - j.vu < 90000)) return;
  const pp = placesPartis(m);
  for (const j of humains.filter(j => j.abandon)) j.rang = pp.get(j.place);
  for (const j of humains.filter(j => !j.abandon)) j.rang = m.votes[j.place].p[j.place - 1]; // (version simple : place annoncée, comme classe_trancher depuis le 25/12 pour un témoin de lui-même)
  for (const j of humains) {
    j.points = BAREME[j.rang - 1];
    b.rang[j.uid] = Math.max(0, (b.rang[j.uid] || 0) + j.points);
    (b.meilleur ||= {})[j.uid] = Math.max(b.meilleur[j.uid] || 0, b.rang[j.uid]); // 25/12 : meilleur total (boîtes de rang)
    (b.parties ||= {})[j.uid] = (b.parties[j.uid] || 0) + 1; // 25/12 : matchs comptés (classement : au moins un)
  }
  m.etat = 'fini'; m.fini = t;
}
function apparier(b, t) {
  const file = Object.entries(b.file).sort((a, c) => a[1].entre - c[1].entre);
  if (!file.length) return;
  const groupe = file.slice(0, 8), age = t - groupe[0][1].entre, n = groupe.length;
  // 26/12 (étape 4, recherche.sql) : 8 tout de suite, sinon 30 s après le plus ancien. Ancien (3 à 30 s, sinon 60 s) : globalThis.__RECHERCHE_AVANT.
  if (globalThis.__RECHERCHE_AVANT ? !(n >= 8 || (n >= 3 && age >= 30000) || age >= 60000) : !(n >= 8 || age >= 30000)) return;
  const id = crypto.randomUUID(), joueurs = [];
  groupe.forEach(([uid], k) => joueurs.push({ place: k + 1, bot: false, uid, vu: t }));
  for (let k = n; k < 8; k++) joueurs.push({ place: k + 1, bot: true });
  const pointsBots = Math.round(groupe.reduce((s, [uid]) => s + (b.rang[uid] || 0), 0) / n); // comme classe_apparier (25/12)
  b.matchs[id] = { id, code: hex(32), depart: t, humains: n, etat: 'en_cours', joueurs, votes: {}, pointsBots };
  for (const [uid] of groupe) delete b.file[uid];
}
function etatDe(b, uid, t) {
  const mes_points = b.rang[uid] ?? null, mon_meilleur = mes_points == null ? null : Math.max(b.meilleur?.[uid] || 0, mes_points);
  // comme classe_etat_de : d'abord la partie où je joue encore (pas d'envoi), sinon la plus récente déjà rendue
  const vote = x => !!x.votes[x.joueurs.find(j => j.uid === uid).place];
  const m = Object.values(b.matchs).filter(x => x.etat === 'en_cours' && x.joueurs.some(j => j.uid === uid && !j.abandon && !j.sorti))
    .sort((x, y) => vote(x) - vote(y) || y.depart - x.depart)[0];
  if (m) {
    const moi = m.joueurs.find(j => j.uid === uid);
    return { etat: 'partie', match: m.id, code: m.code, moi: moi.place, mes_points, mon_meilleur, compte: true, points_bots: m.pointsBots ?? 0,
      debut: new Date(m.depart).toISOString(), decision_des: new Date(m.depart + 180000).toISOString(),
      joueurs: m.joueurs.map(j => ({ place: j.place, bot: j.bot, id: j.bot ? 'bot-' + (j.place - m.humains) : 'joueur-' + j.place,
        pseudo: j.bot ? null : (b.pseudos[j.uid] || '—'), points: j.bot ? (m.pointsBots ?? 0) : null, parti: !j.bot && !!j.abandon })),
      mon_envoi: m.votes[moi.place]?.p || null,
      si_je_pars: m.votes[moi.place] || globalThis.__CLASSE_DEPART_AVANT ? null : (x => ({ place: x, points: BAREME[x - 1] }))(siDepart(m, moi)) };
  }
  const f = b.file[uid];
  if (f && globalThis.__RECHERCHE_AVANT) return { etat: 'file', mes_points, mon_meilleur, max: 8, attente: Math.floor((t - f.entre) / 1000), joueurs: Math.min(8, Object.keys(b.file).length) };
  if (f) { const g = groupeDe(b.file, uid); return { etat: 'file', mes_points, mon_meilleur, max: 8, attente: Math.floor((t - g[0][1].entre) / 1000), joueurs: g.length }; } // 26/12 : âge du plus ancien de mon groupe
  const d = Object.values(b.matchs).filter(x => x.joueurs.some(j => j.uid === uid && (x.etat !== 'en_cours' && t - x.fini < 15 * 60000 || x.etat === 'en_cours' && j.abandon)))
    .sort((a, c) => (c.fini || c.depart) - (a.fini || a.depart))[0];
  const j = d?.joueurs.find(x => x.uid === uid);
  return { etat: 'aucun', mes_points, mon_meilleur, dernier: d ? { match: d.id, etat: d.etat, compte: true, rang: j.rang ?? null, points: j.points ?? null, parti: !!j.abandon } : null };
}

// 26/12 (étape 4) : mon groupe = mon paquet de 8 dans l'ordre d'arrivée (comme normale_etat_de ; le classé factice n'a pas de fenêtre de rang)
function groupeDe(file, id) {
  const l = Object.entries(file).sort((a, c) => a[1].entre - c[1].entre || (a[0] < c[0] ? -1 : 1)), k = l.findIndex(([x]) => x === id);
  return l.slice(k - k % 8, k - k % 8 + 8);
}
// 26/12 (étape 4) : partie NORMALE sans compte, comme normale_rejoindre / normale_battre / normale_quitter (recherche.sql) : file à part,
// joueur reconnu par son jeton, aucun rang ; 8 tout de suite, sinon 30 s ; matchs oubliés après 10 min.
function normale(nom, args, b, t, joueur = null) {
  const n = (b.normale ||= { file: {}, matchs: {} }), jeton = args?.p_jeton;
  if (typeof jeton !== 'string' || !/^[a-z0-9]{24,64}$/.test(jeton)) throw refus('jeton_invalide');
  const fin = r => { ecrire(b); return r; };
  for (const [j, f] of Object.entries(n.file)) if (t - f.vu > 30000) delete n.file[j];
  for (const [id, m] of Object.entries(n.matchs)) if (t - m.depart > 600000) delete n.matchs[id];
  if (nom === 'normale_quitter') { delete n.file[jeton]; return fin({ etat: 'aucun' }); }
  if (nom === 'normale_rejoindre') {
    if (!n.file[jeton] && Object.keys(n.file).length >= 200) throw refus('file_pleine');
    let pseudo = String(args.p_pseudo ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) || 'Joueur';
    let comptes = {}; try { comptes = JSON.parse(localStorage.getItem('tc2-factice-base'))?.comptes || {}; } catch { /* vide */ } // 28/12 : comme amis.sql : le pseudo d'un compte n'est qu'à ce compte
    if (/[^A-Za-z0-9_À-ÖØ-öø-ÿ -]/.test(pseudo) || Object.values(comptes).some(c => c.pseudo.toLowerCase() === pseudo.replace(/ /g, '').toLowerCase() && c.uid !== joueur?.uid)) pseudo = 'Joueur';
    if (n.file[jeton]) Object.assign(n.file[jeton], { vu: t, pseudo }); else n.file[jeton] = { entre: t, vu: t, pseudo };
  } else if (nom === 'normale_battre') { if (n.file[jeton]) n.file[jeton].vu = t; }
  else throw refus('fonction_inconnue');
  for (;;) {
    const g = Object.entries(n.file).sort((a, c) => a[1].entre - c[1].entre || (a[0] < c[0] ? -1 : 1)).slice(0, 8);
    if (!g.length || !(g.length === 8 || t - g[0][1].entre >= 30000)) break;
    const id = crypto.randomUUID();
    n.matchs[id] = { id, code: hex(32), depart: t, joueurs: Array.from({ length: 8 }, (_, k) => g[k] ? { place: k + 1, jeton: g[k][0], pseudo: g[k][1].pseudo } : { place: k + 1, jeton: null, pseudo: null }) };
    for (const [j] of g) delete n.file[j];
  }
  if (n.file[jeton]) { const g = groupeDe(n.file, jeton); return fin({ etat: 'file', max: 8, joueurs: g.length, attente: Math.floor((t - g[0][1].entre) / 1000) }); }
  const m = Object.values(n.matchs).filter(x => t - x.depart < 120000 && x.joueurs.some(j => j.jeton === jeton)).sort((x, y) => y.depart - x.depart)[0];
  if (!m) return fin({ etat: 'aucun' });
  return fin({ etat: 'partie', match: m.id, code: m.code, moi: m.joueurs.find(j => j.jeton === jeton).place, debut: new Date(m.depart).toISOString(),
    joueurs: m.joueurs.map(j => ({ place: j.place, bot: !j.jeton, pseudo: j.pseudo })) });
}

export async function appeler(nom, args, joueur) {
  if (/^ami_/.test(nom)) return (await import('./amisFactice.js')).appelerAmis(nom, args, joueur); // 28/12 : amis
  if (globalThis.__FACTICE_CLASSE_SANS_VERROU || !globalThis.navigator?.locks || !globalThis.indexedDB) return appelerSeul(nom, args, joueur, base());
  return navigator.locks.request(CLE, async () => {
    const b = (await lireIDB()) || base(); aEcrire = null;
    try { return appelerSeul(nom, args, joueur, b); }
    finally { if (aEcrire) await ecrireIDB(aEcrire); aEcrire = null; }
  });
}
function appelerSeul(nom, args, joueur, b) {
  if (/^normale_/.test(nom)) return normale(nom, args, b, Date.now(), joueur); // sans compte (28/12 : joueur = pour garder son pseudo)
  if (!joueur) throw refus('non_connecte');
  const t = Date.now(), uid = joueur.uid;
  b.pseudos[uid] = joueur.pseudo;
  fauxJoueurs(b, t);
  const fin = r => { ecrire(b); return r; };
  const enCours = () => Object.values(b.matchs).filter(m => m.etat === 'en_cours' && m.joueurs.some(j => j.uid === uid && !j.abandon && !j.sorti))
    .sort((x, y) => !!x.votes[x.joueurs.find(j => j.uid === uid).place] - !!y.votes[y.joueurs.find(j => j.uid === uid).place])[0];
  if (nom === 'classe_rejoindre') {
    nettoyer(b, t);
    const m = enCours(), moi = m?.joueurs.find(j => j.uid === uid);
    if (m && !m.votes[moi.place]) throw refus('deja_en_partie');
    b.rang[uid] ??= 0;
    for (const x of Object.values(b.matchs)) { const j = x.etat === 'en_cours' && x.joueurs.find(y => y.uid === uid && !y.abandon && !y.sorti); if (j && x.votes[j.place]) j.sorti = t; } // comme classe_rejoindre (25/12)
    if (b.file[uid]) b.file[uid].vu = t; else b.file[uid] = { entre: t, vu: t, points: b.rang[uid] };
    apparier(b, t);
    return fin(etatDe(b, uid, t));
  }
  if (nom === 'classe_battre') {
    if (b.file[uid]) b.file[uid].vu = t;
    const m = enCours(); if (m) { const j = m.joueurs.find(x => x.uid === uid); j.vu = t; noterVus(m, j, args?.p_places, t); }
    nettoyer(b, t); apparier(b, t);
    return fin(etatDe(b, uid, t));
  }
  if (nom === 'classe_quitter') {
    delete b.file[uid];
    const m = enCours();
    if (m) {
      const j = m.joueurs.find(x => x.uid === uid);
      if (m.votes[j.place]?.p[j.place - 1] != null) j.sorti = t;
      else { noterVus(m, j, args?.p_places, t); if (j.vus) j.inst = instantane(m); j.abandon = t; }
    }
    nettoyer(b, t);
    return fin(etatDe(b, uid, t));
  }
  if (nom === 'classe_rendre_resultat') {
    const m = b.matchs[args.p_match], j = m?.joueurs.find(x => x.uid === uid);
    if (!j) throw refus('pas_dans_ce_match');
    if (m.etat !== 'en_cours') throw refus('match_termine');
    if (j.abandon) throw refus('abandonne');
    const effectifs = m.joueurs.filter(x => !x.bot && !(x.abandon && x.abandon < m.depart + 60000)).length; // classe_seul (25/12)
    if ((m.humains === 1 || effectifs === 1) && t < m.depart + 45000) throw refus('trop_tot');
    const p = args.p_places;
    if (!Array.isArray(p) || p.length !== 8 || p[j.place - 1] == null || p.some(x => x != null && (x < 1 || x > 8))
      || [...new Set(p.filter(x => x != null))].some(x => p.filter(y => y != null && y >= x).length !== 9 - x)) throw refus('places_invalides'); // comme classe_places_valides
    const avant = m.votes[j.place];
    if (avant?.fin) throw refus('deja_rendu');
    if (avant) { if (avant.p.some((x, k) => x != null && x !== p[k])) throw refus('places_changees'); m.votes[j.place] = { p: [...p], fin: true }; }
    else m.votes[j.place] = { p: [...p], fin: false };
    j.vu = t; noterVus(m, j, p, t);
    trancher(b, m, t);
    return fin({ etat: m.etat, moi: { rang: j.rang ?? null, points: j.points ?? null } });
  }
  if (nom === 'classe_ladder') return fin(ladder(b, uid));
  throw refus('fonction_inconnue');
}
// 25/12 : comme classe_ladder : les 100 meilleurs (au moins un match compté), ex aequo à la même place, ordre stable par pseudo
function ladder(b, uid) {
  const liste = Object.keys(b.parties || {}).filter(id => b.parties[id] > 0)
    .map(id => ({ id, points: b.rang[id] || 0, pseudo: b.pseudos[id] || '—' }))
    .sort((x, y) => y.points - x.points || x.pseudo.toLowerCase().localeCompare(y.pseudo.toLowerCase()) || (x.id < y.id ? -1 : 1));
  const place = p => 1 + liste.filter(x => x.points > p).length;
  const ligne = x => ({ place: place(x.points), pseudo: x.pseudo, points: x.points, moi: x.id === uid });
  const moi = liste.find(x => x.id === uid);
  return { top: liste.slice(0, 100).map(ligne), moi: moi ? ligne(moi) : null };
}
