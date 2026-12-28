// Pseudos des adversaires contrôlés par l'ordinateur (24/12/2026, Louis : « ça serait bien qu'on ne sache pas que c'est des
// bots… des noms générés aléatoirement qui seraient plausibles »).
// Tous INVENTÉS par combinaison de mots courants : aucun vrai joueur, streamer ni personne connue. Styles mélangés comme dans
// un vrai salon : prénom + chiffres, un mot en minuscules, deux mots collés, surnom absurde, anglais simple, abréviation…
// 3 à 16 caractères ; filtre : rien de vulgaire, sexuel, politique, religieux, haineux ni qui imite l'équipe du jeu.
// Ancien comportement (liste fixe NOMS_BOTS + symbole 🤖) : globalThis.__BOTS_VISIBLES = true.
export const BOTS_VISIBLES = !!globalThis.__BOTS_VISIBLES;

const PRENOMS = ['Lucas', 'Léa', 'Hugo', 'Emma', 'Louis', 'Chloé', 'Nathan', 'Inès', 'Théo', 'Manon', 'Enzo', 'Jade', 'Tom', 'Lina',
  'Mathis', 'Zoé', 'Noah', 'Lola', 'Kévin', 'Sarah', 'Maxime', 'Camille', 'Romain', 'Julie', 'Antoine', 'Clara', 'Baptiste', 'Eva',
  'Quentin', 'Lisa', 'Mathéo', 'Anaïs', 'Yanis', 'Océane', 'Dylan', 'Margaux', 'Adrien', 'Pauline', 'Bastien', 'Elsa', 'Jules',
  'Alice', 'Gabin', 'Rose', 'Sacha', 'Nina', 'Arthur', 'Louna', 'Raphaël', 'Maël', 'Léo', 'Axel', 'Timéo', 'Noé', 'Agathe',
  'Florian', 'Céline', 'Jérémy', 'Laura', 'Marius', 'Victor', 'Anna', 'Paul', 'Nolan', 'Kylian', 'Ambre', 'Mila', 'Loïc', 'Yasmine',
  'Karim', 'Sofia', 'Ibrahim', 'Amel', 'Mehdi', 'Rayan', 'Malik', 'Aya', 'Selim', 'Mamadou', 'Awa', 'Kenji', 'Mei', 'Diego', 'Lucia'];
const SURNOMS = ['Titi', 'Lulu', 'Nono', 'Jojo', 'Mimi', 'Zaza', 'Kiki', 'Fifi', 'Doudou', 'Pépito', 'Bichon', 'Loulou', 'Juju', 'Pupuce',
  'Choupi', 'Gégé', 'Dédé', 'Bébert', 'Riri', 'Toto', 'Momo', 'Nounours', 'Tatoo', 'Pilou', 'Ziggy', 'Bubu', 'Coco', 'Didi'];
// mots simples (noms communs, adjectifs), pour « un mot » et « deux mots collés »
const MOTS = ['brindille', 'pastèque', 'nuage', 'caillou', 'radis', 'tornade', 'moustache', 'cornichon', 'grenouille', 'patate', 'biscotte',
  'crêpe', 'chaussette', 'renard', 'hibou', 'loutre', 'castor', 'pingouin', 'escargot', 'poulpe', 'tortue', 'blaireau', 'marmotte',
  'citron', 'navet', 'brioche', 'galette', 'tartine', 'fromage', 'noisette', 'myrtille', 'cerise', 'pomme', 'poire', 'kiwi', 'mangue',
  'éclair', 'orage', 'tonnerre', 'volcan', 'comète', 'étoile', 'lune', 'soleil', 'glaçon', 'flocon', 'brume', 'vent', 'rocher',
  'boulon', 'écrou', 'ressort', 'engrenage', 'piston', 'turbine', 'rouage', 'pivot', 'clou', 'vis', 'toupie', 'spirale', 'vrille',
  'chausson', 'parapluie', 'trottinette', 'savon', 'bouton', 'grelot', 'sifflet', 'bonnet', 'écharpe', 'moufle', 'casserole'];
// mots masculins commençant par une consonne (pour « LeRenardFou »)
const MASCULINS = ['renard', 'hibou', 'castor', 'pingouin', 'poulpe', 'blaireau', 'citron', 'navet', 'radis', 'nuage', 'caillou', 'volcan',
  'grelot', 'boulon', 'piston', 'rouage', 'pivot', 'clou', 'bonnet', 'sifflet', 'chausson', 'savon', 'bouton', 'rocher', 'glaçon', 'flocon', 'fromage'];
const ADJ = ['petit', 'grand', 'gros', 'vieux', 'rapide', 'lent', 'fou', 'joyeux', 'tranquille', 'sauvage', 'timide', 'malin', 'rusé',
  'brave', 'calme', 'rouge', 'bleu', 'vert', 'jaune', 'gris', 'noir', 'blanc', 'doré', 'mini', 'super', 'méga', 'vif', 'zen'];
const TITRES = ['Tonton', 'Tata', 'Papy', 'Mamie', 'Capitaine', 'Baron', 'Comte', 'Docteur', 'Professeur', 'Chef', 'Maître', 'Sergent',
  'Monsieur', 'Madame', 'Prince', 'Duc', 'Cousin'];
const CHOSES = ['Clafoutis', 'Brioche', 'Moustache', 'Cornichon', 'Patate', 'Biscotte', 'Radis', 'Tartiflette', 'Chaussette', 'Gratin',
  'Navet', 'Pistache', 'Croquette', 'Grenadine', 'Saucisson', 'Camembert', 'Pancake', 'Nougat', 'Choucroute', 'Madeleine', 'Pruneau',
  'Bretzel', 'Ravioli', 'Quiche', 'Flan', 'Beignet', 'Toupie', 'Boulon', 'Ressort', 'Vrille'];
const EN = ['fox', 'wolf', 'tiger', 'shark', 'storm', 'pixel', 'rocket', 'spin', 'turbo', 'blaze', 'frost', 'shadow', 'ghost', 'lucky',
  'happy', 'silent', 'crazy', 'swift', 'iron', 'golden', 'little', 'big', 'blue', 'red', 'dark', 'cool', 'sunny', 'mighty', 'lazy',
  'cookie', 'muffin', 'panda', 'koala', 'bunny', 'dragon', 'falcon', 'comet', 'bolt', 'nova', 'echo', 'zero', 'spark', 'drift'];
const EN_FIN = ['player', 'gamer', 'fan', 'boy', 'girl', 'man', 'kid', 'master', 'king', 'queen', 'pro', 'ace', 'star', 'rider', 'top'];

// Refusé où qu'il soit dans le pseudo (minuscules, sans accents ni séparateurs), y compris en collant deux mots
const INTERDIT = ['admin', 'modo', 'moder', 'officiel', 'official', 'staff', 'support', 'equipe', 'team', 'toupieroyale', 'royale', 'systeme',
  'pute', 'putain', 'merde', 'connard', 'conne', 'bite', 'sexe', 'sex', 'porn', 'xxx', 'nique', 'encul', 'salop', 'chatte', 'couille',
  'zizi', 'fdp', 'ntm', 'tg', 'boob', 'dick', 'cock', 'pussy', 'fuck', 'shit', 'bitch', 'slut', 'cum', 'anal', 'horny', 'sexy', 'nude',
  'nazi', 'hitler', 'adolf', 'sieg', 'heil', 'reich', 'kkk', 'negr', 'nigg', 'bougn', 'youpin', 'fag', 'pd', 'raci', 'facho', 'jihad',
  'allah', 'jesus', 'christ', 'dieu', 'satan', 'diable', 'pape', 'imam', 'rabbin', 'coran', 'bible',
  'macron', 'lepen', 'trump', 'poutine', 'putin', 'staline', 'lenine', 'marx', 'zemmour', 'melenchon', 'biden',
  'drogue', 'weed', 'coke', 'cocaine', 'mort', 'tueur', 'kill', 'suicide', 'cul', 'gros con', 'mongol', 'autiste',
  // vrais joueurs, streamers, personnes connues (pas d'imitation)
  'squeez', 'zerator', 'gotaga', 'ninja', 'pokimane', 'shroud', 'kameto', 'inoxtag', 'michou', 'amixem', 'sardoche', 'faker', 'xqc',
  'mistermv', 'domingo', 'locklear', 'joyca', 'mbappe', 'zidane', 'messi', 'ronaldo'];
// suites de chiffres refusées (symboles haineux ou sexuels) : 88, 18, 14, 69, 666, 1312, 420, 33 n'est PAS refusé (Gironde)
const CHIFFRES_INTERDITS = /88|18|14|69|666|1312|420|1488|28/;
const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// 25/12 : joueur sans compte : « Joueur » + 4 chiffres, tirés une fois et gardés sur l'appareil (jamais une suite refusée)
const CLE_NOM_APPAREIL = 'tc2-nom-appareil';
export function pseudoAppareil() {
  try { const d = localStorage.getItem(CLE_NOM_APPAREIL); if (/^Joueur\d{4}$/.test(d || '')) return d; } catch { /* stockage bloqué */ }
  let n; do n = 'Joueur' + String(1000 + Math.floor(Math.random() * 9000)); while (!pseudoAcceptable(n));
  try { localStorage.setItem(CLE_NOM_APPAREIL, n); } catch { /* rien */ }
  return n;
}
// 28/12 : « Joueur » + chiffres est réservé aux joueurs sans compte (inscription refusée ici et dans docs/supabase/amis.sql)
export const pseudoReserve = p => /^joueur\d*$/i.test(String(p ?? '').trim());
// 28/12 : deux joueurs du même nom dans une partie : le premier garde son nom, les suivants « Nom (2) », « Nom (3) »…
export function nomsDistincts(noms) {
  if (globalThis.__SANS_AMIS_28_12) return noms;
  const pris = new Set(noms.map(n => n.toLowerCase())), vus = new Set();
  return noms.map(n => {
    let r = n; if (vus.has(n.toLowerCase())) for (let k = 2; pris.has(r.toLowerCase()) || vus.has(r.toLowerCase()); k++) r = `${n} (${k})`;
    vus.add(r.toLowerCase()); return r;
  });
}
// Nom reçu d'un autre joueur : donnée non fiable (texte, 20 caractères au plus ; l'affichage l'échappe)
export const nomRecu = (p, defaut = 'Joueur') => (typeof p === 'string' && p.trim() ? p.trim().slice(0, 20) : defaut);
export function pseudoAcceptable(p) {
  if (typeof p !== 'string' || p.length < 3 || p.length > 16) return false;
  const plat = sansAccent(p).toLowerCase().replace(/[^a-z0-9]/g, '');
  if (INTERDIT.some(m => plat.includes(m.replace(/\s/g, '')))) return false;
  if (/^(rn|fn|lfi|ps|lr|ss|sa|eelv|ump|cgt)\d*$/.test(plat)) return false; // sigles de partis ou de groupes
  const nombres = p.match(/\d+/g) || [];
  return !nombres.some(n => CHIFFRES_INTERDITS.test(n));
}

// Hasard reproductible : même graine (ex. identifiant du match classé + place) → même pseudo pour tout le monde
function hasardDe(graine) {
  let h = 1779033703 ^ String(graine).length;
  for (const c of String(graine)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; }
  let a = h >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const cap = s => s[0].toUpperCase() + s.slice(1);
const sansVoyelles = s => s[0] + sansAccent(s.slice(1)).replace(/[aeiouy]/gi, '');
// fautes de frappe volontaires, rares (doublement, lettre sautée, k pour c…)
function faute(s, r) {
  const k = Math.floor(r() * 3);
  if (k === 0) return s.replace(/c(?=[aou])/, 'k');
  if (k === 1) { const i = 1 + Math.floor(r() * (s.length - 2)); return s.slice(0, i) + s[i] + s.slice(i); }
  const i = 1 + Math.floor(r() * (s.length - 2)); return s.slice(0, i) + s.slice(i + 1);
}

function inventerUn(r) {
  const pris = l => l[Math.floor(r() * l.length)];
  const annee = () => String(pris([1985, 1988, 1990, 1992, 1995, 1997, 1999, 2000, 2002, 2003, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012]));
  const chiffres = () => { const t = r();
    if (t < 0.35) return annee().slice(r() < 0.5 ? 2 : 0);                  // année de naissance (ou ses 2 derniers chiffres)
    if (t < 0.65) return String(1 + Math.floor(r() * 95)).padStart(2, '0'); // département
    return String(Math.floor(r() * 100)).padStart(2, '0'); };              // 2 chiffres
  const t = r(); let p;
  if (t < 0.26) { // prénom ou surnom + chiffres
    const n = r() < 0.75 ? pris(PRENOMS) : pris(SURNOMS), sep = pris(['', '', '', '_', '.']);
    p = (r() < 0.3 ? n.toLowerCase() : n) + sep + chiffres();
  } else if (t < 0.40) { // un seul mot en minuscules (parfois un prénom)
    p = r() < 0.7 ? pris(MOTS) : pris(PRENOMS).toLowerCase();
    if (r() < 0.25) p += chiffres();
  } else if (t < 0.58) { // deux mots collés : majuscules, tiret bas ou point
    const a = r() < 0.5 ? pris(ADJ) : pris(MOTS), b = pris(MOTS); const s = r();
    p = s < 0.55 ? cap(a) + cap(b) : s < 0.8 ? a + '_' + b : a + '.' + b;
  } else if (t < 0.70) { // surnom absurde à la française
    const s = r();
    const m = pris(MASCULINS); // « Le… Fou / Masqué » : mots masculins seulement
    p = s < 0.6 ? pris(TITRES) + ' ' + pris(CHOSES) : s < 0.85 ? pris(TITRES) + pris(CHOSES) : 'Le' + cap(m) + (r() < 0.5 ? 'Fou' : 'Masqué');
  } else if (t < 0.86) { // anglais simple
    const a = pris(EN), s = r();
    p = s < 0.4 ? a + pris(EN_FIN) : s < 0.7 ? cap(a) + cap(pris(EN)) : s < 0.85 ? a + chiffres() : cap(a) + '_' + pris(EN_FIN);
  } else if (t < 0.95) { // abréviation sans voyelles (prénom) + parfois chiffres
    const n = pris(PRENOMS.filter(x => sansVoyelles(x).length >= 3)); p = sansVoyelles(n); if (p.length < 4 || r() < 0.4) p += chiffres();
  } else if (t < 0.985) { // prénom + initiale, ou prénom collé à un mot
    p = pris(PRENOMS) + (r() < 0.5 ? pris('BCDFGLMPRST'.split('')) : cap(pris(MOTS)));
  } else { // rare : xX…Xx
    p = 'xX' + cap(pris(EN)) + (r() < 0.5 ? cap(pris(EN_FIN)) : '') + 'Xx';
  }
  if (r() < 0.06 && p.length > 4) p = faute(p, r);
  const c = r(); // casse variée
  if (c < 0.05) p = p.toLowerCase(); else if (c < 0.07) p = p.toUpperCase();
  return p;
}
// un pseudo de 3 à 16 caractères (on retire au sort plutôt que de couper un mot)
export function inventerPseudo(r = Math.random) {
  for (let k = 0; k < 50; k++) { const p = inventerUn(r); if (p.length >= 3 && p.length <= 16) return p; }
  return 'Pivot' + Math.floor(10 + r() * 80);
}

// n pseudos différents, jamais celui d'un joueur présent (casse et accents ignorés) ; graine = même liste partout
export function pseudosAdversaires(n, { exclus = [], graine = null } = {}) {
  const r = graine == null ? Math.random : hasardDe(graine);
  const vus = new Set(exclus.filter(Boolean).map(e => sansAccent(String(e)).toLowerCase()));
  const L = [];
  for (let essai = 0; L.length < n && essai < n * 200; essai++) {
    const p = inventerPseudo(r), cle = sansAccent(p).toLowerCase();
    if (!pseudoAcceptable(p) || vus.has(cle)) continue;
    vus.add(cle); L.push(p);
  }
  while (L.length < n) L.push('Joueur' + (100 + L.length)); // ne devrait jamais servir
  return L;
}
