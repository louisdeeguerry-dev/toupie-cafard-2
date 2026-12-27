// Journal de progression (27/12/2026) : chaque gain et chaque dépense d'écrous, chaque boîte et chaque ouverture garde son origine
// (partie, mission, succès, achat…), pour vérifier côté serveur que la progression d'un compte vient bien du jeu.
// Rien ne change pour le joueur : aucun gain, aucun prix, aucun écran ; le jeu ne l'attend jamais, un envoi raté ne bloque rien.
// - Lots « premier gagné, premier dépensé » dans save.origines (petit, plafonné) : une boîte achetée 100 écrous peut venir de
//   50 écrous d'une victoire et de 50 d'une mission ; elle garde cette origine jusqu'à son ouverture.
// - Les lignes du journal attendent dans une file À PART sur l'appareil (jamais dans la sauvegarde), plafonnée, vidée quand le
//   serveur a répondu. Sans compte, rien n'est envoyé : la file part à la connexion.
// - Lignée (j) : change à chaque reprise d'une copie en ligne ; une copie abandonnée (conflit, fusion) envoie une ligne « ecarte ».
// - Tant que le serveur ne connaît pas l'envoi, le jeu marche exactement comme avant (essai coupé pour la session).
const COUPE = () => !!globalThis.__SANS_SUIVI_BOITES; // coupe le journal de progression envoyé au serveur
const CLE_FILE = 'toupie-cafard-2-journal', CLE_APPAREIL = 'toupie-cafard-2-appareil';
const MAX_FILE = 2000, MAX_LOTS = 30, MAX_ANC = 5, PAQUET = 200;

const uuid = () => { try { return crypto.randomUUID(); } catch { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12); } };
const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const poser = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage plein ou bloqué : tant pis */ } };
const nb = x => (Number.isFinite(+x) ? +x : 0);
const arrondi = x => Math.round(x * 100) / 100;
let appareil = null;
const idAppareil = () => appareil ||= (lire(CLE_APPAREIL) || (() => { const a = uuid(); poser(CLE_APPAREIL, a); return a; })());

// ---------------------------------------------------------------- file d'attente de l'appareil
export const file = () => { const f = lire(CLE_FILE); return Array.isArray(f) ? f : []; };
function ajouter(o, ligne) {
  o.n = (o.n || 0) + 1;
  const l = { id: uuid(), t: Date.now(), j: o.j, n: o.n, a: idAppareil(), ...ligne };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) l.hl = 1;
  let f = file(); f.push(l);
  if (f.length > MAX_FILE) f = resumer(f);
  poser(CLE_FILE, f);
  return l;
}
// File pleine (longtemps sans connexion ni compte) : les plus anciennes lignes deviennent des lignes de résumé par genre et source
function resumer(f) {
  const vieilles = f.slice(0, MAX_FILE / 2), groupes = new Map();
  for (const l of vieilles) {
    const cle = `${l.j}|${l.k}|${l.s}`, g = groupes.get(cle) || { id: uuid(), t: l.t, j: l.j, n: l.n, a: l.a, k: 'resume', s: l.s, e: 0, b: 0, d: { k: l.k, nb: 0 } };
    g.e = arrondi(g.e + nb(l.e)); g.b += nb(l.b); g.d.nb += l.k === 'resume' ? nb(l.d?.nb) : 1; g.n = Math.max(g.n, l.n || 0);
    if (l.hl) g.hl = 1;
    groupes.set(cle, g);
  }
  return [...groupes.values(), ...f.slice(MAX_FILE / 2)];
}

// ---------------------------------------------------------------- lots de la sauvegarde
// o = save.origines : { j lignée, n numéro de la dernière ligne, anc [{j,n}] lignées d'avant, e lots d'écrous [{source: montant}],
//   b lots de boîtes [{s source, n nombre, e? écrous payés par boîte}], vuE / vuB : soldes déjà expliqués par le journal }
function etat(save) {
  if (!save || typeof save !== 'object' || COUPE()) return null;
  let o = save.origines;
  if (o && typeof o === 'object' && o.j) return o;
  // Premier passage : le solde actuel devient « avant le suivi » (jamais suspect) ; partie neuve : la boîte offerte
  const neuve = !nb(save.parties) && !nb(save.ecrous) && nb(save.boites) === 1;
  const s = neuve ? 'offerte' : 'avant', e = nb(save.ecrous), b = nb(save.boites);
  o = save.origines = { j: uuid(), n: 0, anc: [], e: e > 0 ? [{ [s]: e }] : [], b: b > 0 ? [{ s, n: b }] : [], vuE: e, vuB: b };
  ajouter(o, { k: 'depart', s, e, b });
  return o;
}
function gagnerE(o, s, n) {
  const der = o.e[o.e.length - 1];
  if (der && Object.keys(der).length === 1 && der[s] != null) der[s] = arrondi(der[s] + n); else o.e.push({ [s]: n });
  while (o.e.length > MAX_LOTS) { const [a, b2] = o.e.splice(0, 2), m = { ...a }; for (const [k, v] of Object.entries(b2)) m[k] = arrondi((m[k] || 0) + v); o.e.unshift(m); }
}
function depenserE(o, n) { // premier gagné, premier dépensé : rend la composition de la dépense { source: montant }
  const compo = {}; let reste = n;
  while (reste > 1e-9 && o.e.length) {
    const lot = o.e[0], tot = Object.values(lot).reduce((t, v) => t + v, 0);
    const pris = Math.min(reste, tot), part = pris / tot;
    for (const [k, v] of Object.entries(lot)) { compo[k] = arrondi((compo[k] || 0) + v * part); lot[k] = arrondi(v * (1 - part)); if (lot[k] <= 0) delete lot[k]; }
    if (!Object.keys(lot).length || pris >= tot) o.e.shift();
    reste -= pris;
  }
  if (reste > 1e-9) compo.inconnue = arrondi((compo.inconnue || 0) + reste); // plus dépensé que le journal n'en connaît
  return compo;
}
function gagnerB(o, s, n, e) {
  const der = o.b[o.b.length - 1];
  if (der && der.s === s && !der.e && !e) der.n += n; else o.b.push(e ? { s, n, e } : { s, n });
  while (o.b.length > MAX_LOTS) { const [a, b2] = o.b.splice(0, 2); o.b.unshift({ s: a.s === b2.s ? a.s : 'melange', n: a.n + b2.n }); }
}
function prendreB(o) { // la boîte ouverte : la plus ancienne
  const lot = o.b[0]; if (!lot) return { s: 'inconnue' };
  lot.n--; if (lot.n <= 0) o.b.shift();
  return lot.e ? { s: lot.s, e: lot.e } : { s: lot.s };
}

// ---------------------------------------------------------------- ce que le jeu note (APRÈS avoir changé save)
// Écrous gagnés (partie, mission, bonus, succes, coffre…)
export function gainEcrous(save, s, n, d) {
  const o = etat(save); n = nb(n); if (!o || !n) return;
  if (n > 0) gagnerE(o, s, n); else depenserE(o, -n);
  o.vuE = arrondi(o.vuE + n);
  ajouter(o, d ? { k: 'gain', s, e: n, d } : { k: 'gain', s, e: n });
}
// Boîtes reçues sans écrous (tutoriel, niveau, succes, rang, cadeau, payee…)
export function gainBoites(save, s, n, d) {
  const o = etat(save); n = Math.round(nb(n)); if (!o || !n) return;
  if (n > 0) gagnerB(o, s, n); else for (let i = 0; i < -n; i++) prendreB(o);
  o.vuB += n;
  ajouter(o, d ? { k: 'boite', s, b: n, d } : { k: 'boite', s, b: n });
}
// Achat en écrous : prix dépensé (premier gagné, premier dépensé), boîtes reçues qui gardent cette origine
export function achat(save, s, prix, boites) {
  const o = etat(save); prix = nb(prix); boites = Math.round(nb(boites)); if (!o) return;
  const compo = depenserE(o, prix);
  if (boites > 0) { const parBoite = {}; for (const [k, v] of Object.entries(compo)) parBoite[k] = arrondi(v / boites); gagnerB(o, 'ecrous', boites, parBoite); }
  o.vuE = arrondi(o.vuE - prix); o.vuB += boites;
  ajouter(o, { k: 'depense', s, e: -prix, b: boites, d: { e: compo } });
}
// Ouverture d'une boîte : son origine et son contenu (lot de tirerLots)
export function ouverture(save, lot) {
  const o = etat(save); if (!o) return;
  const orig = prendreB(o); o.vuB -= 1;
  const c = !lot ? null : lot.type === 'piece' ? { piece: lot.piece?.id } : lot.type === 'skin' ? { skin: lot.piece?.id, famille: lot.famille }
    : lot.type === 'bureau' ? { bureau: lot.bureau?.id } : lot.type === 'terrain' ? { terrain: lot.terrain?.id } : lot.type === 'coffre' ? { coffre: nb(lot.coffre?.ecrous) } : { type: lot.type };
  ajouter(o, { k: 'ouverture', s: orig.s, b: -1, d: orig.e ? { contenu: c, e: orig.e } : { contenu: c } });
}
// Au chargement de la partie (avant tout gain) : crée les lots si la sauvegarde n'en a pas encore
export function demarrer(save) { etat(save); }
// Pièce reçue sans boîte (missions, bonus, marché noir)
export function piece(save, s, id) { const o = etat(save); if (o && id) ajouter(o, { k: 'piece', s, d: { piece: id } }); }

// Rapprochement (avant chaque sauvegarde) : ce que le journal n'explique pas (endroit non noté, fusion de comptes) devient une ligne
// « ecart », de source donnée (fusion) ou inconnue ; le solde de la sauvegarde ne change jamais.
export function rapprocher(save, s = 'inconnue') {
  const o = etat(save); if (!o) return;
  const dE = arrondi(nb(save.ecrous) - o.vuE), dB = Math.round(nb(save.boites) - o.vuB);
  if (!dE && !dB) return;
  if (dE > 0) gagnerE(o, s, dE); else if (dE < 0) depenserE(o, -dE);
  if (dB > 0) gagnerB(o, s, dB); else for (let i = 0; i < -dB; i++) prendreB(o);
  o.vuE = arrondi(o.vuE + dE); o.vuB += dB;
  ajouter(o, { k: 'ecart', s, e: dE, b: dB });
}

// ---------------------------------------------------------------- copies de sauvegarde (src/comptes.js)
const objet = x => { try { return typeof x === 'string' ? JSON.parse(x) : x; } catch { return null; } };
// Une copie en ligne reprise sur cet appareil : nouvelle lignée (l'ancienne continue peut-être sur l'autre appareil)
export function nouvelleLignee(d) {
  if (COUPE() || !d || typeof d !== 'object' || !d.origines?.j) return;
  const o = d.origines; o.anc = [{ j: o.j, n: o.n || 0 }, ...(o.anc || [])].slice(0, MAX_ANC); o.j = uuid(); o.n = 0;
}
// gardee remplace remplacees : chaque copie abandonnée envoie « ecarte » (ses lignes après le point commun ne comptent plus)
export function ecarter(gardee, remplacees) {
  const g = objet(gardee); if (COUPE() || !g) return;
  const o = etat(g); if (!o) return;
  for (const r of remplacees || []) {
    const ro = objet(r)?.origines; if (!ro?.j || ro.j === o.j) continue;
    const commun = (o.anc || []).find(a => a.j === ro.j);
    ajouter(o, { k: 'ecarte', s: 'copie', d: { j: ro.j, apres: commun ? commun.n : 0, e: nb(objet(r).ecrous), b: nb(objet(r).boites) } });
  }
}

export function viderFile() { try { localStorage.removeItem(CLE_FILE); } catch { /* rien */ } }

// ---------------------------------------------------------------- envoi (compte connecté seulement)
let enCours = null, absentDuServeur = false, attendreJusqua = 0;
// envoyer(lignes) → promesse ; rejet = on garde les lignes. Rien sans compte (l'appelant ne passe la fonction qu'avec un compte).
export function envoyerJournal(envoyer) {
  if (COUPE() || absentDuServeur || enCours || Date.now() < attendreJusqua || typeof envoyer !== 'function') return enCours || Promise.resolve(false);
  const paquet = file().slice(0, PAQUET); if (!paquet.length) return Promise.resolve(true);
  enCours = (async () => {
    try {
      await envoyer(paquet);
      const partis = new Set(paquet.map(l => l.id));
      poser(CLE_FILE, file().filter(l => !partis.has(l.id)));
      return true;
    } catch (e) {
      // Partie serveur pas encore installée : plus d'essai pendant cette session (le jeu reste exactement comme avant)
      if (e?.code === 'PGRST202' || e?.code === '42883' || /suivi_boites_envoyer/.test(e?.message || '')) absentDuServeur = true;
      else attendreJusqua = Date.now() + 5 * 60 * 1000; // réseau : on réessaiera plus tard
      return false;
    } finally { enCours = null; }
  })();
  return enCours;
}
