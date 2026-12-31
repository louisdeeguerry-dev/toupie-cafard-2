// Sons : échantillons Kenney (CC0, repris du jeu 1) joués via WebAudio. Silencieux si l'audio est indisponible.
const FICHIERS = {
  toc: ['toc0.wav', 'toc1.wav'],
  ecrase: ['ecrase0.wav', 'ecrase1.wav'],
  gros: ['ecraseGros0.wav'],
  piece: ['piece0.wav', 'piece1.wav'],
  chute: ['chute0.wav'],
  achat: ['achat0.wav'],
  choix: ['choix0.wav'],
  refus: ['refus0.wav'],
  boite: ['evolution0.mp3'],
  critique: ['critique0.wav'],
  // 17/12 (Louis : « refaire tous les sons… avec des meilleurs logiciels ») : vrais bruitages enregistrés, packs Kenney CC0
  // (Impact Sounds, Interface Sounds, Casino Audio, Music Jingles), convertis avec Blender (outils : voir sons/LICENCE.txt).
  // Ils REMPLACENT les sons synthétisés équivalents ; ancienne version : globalThis.__SONS_SYNTH = true.
  jetons: ['jetons0.wav', 'jetons1.wav', 'jetons2.wav'], // achat : pile de jetons
  bois: ['bois0.wav', 'bois1.wav'], metalLeger: ['metalLeger0.wav', 'metalLeger1.wav'], plastique: ['plastique0.wav'],
  verreLeger: ['verreLeger0.wav'], mou: ['mou0.wav'], papier: ['papier0.wav', 'papier1.wav'], // objets du décor au clic
  cloche: ['cloche0.wav'],
  victoire: ['victoire0.wav'], defaite: ['defaite0.wav'], finBien: ['finBien0.wav'], finMal: ['finMal0.wav'], // jingles (montant / descendant)
};
const echantillons = () => !globalThis.__SONS_SYNTH;
let ctx = null, gain = null, bus = null;
let volEffets = 1, volMusique = 1; // réglés dans les Paramètres (0 à 1)
const tampons = {};
const dernier = {};

async function charger(nom) {
  tampons[nom] = [];
  for (const f of FICHIERS[nom]) {
    try {
      const r = await fetch('sons/' + f);
      tampons[nom].push(await ctx.decodeAudioData(await r.arrayBuffer()));
    } catch { /* son manquant : on continue sans */ }
  }
}

// À appeler sur un geste du joueur (les navigateurs bloquent l'audio avant)
export function activerAudio() {
  if (ctx) { if (coupeHorsFenetre) { sonFenetre(); return; } if (ctx.state === 'suspended') ctx.resume(); return; } // 17/12 soir : pas de reprise si la fenêtre est cachée
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    // Bus de sortie : gain maître → compresseur (évite la saturation quand les sons s'empilent) → enceintes
    gain = ctx.createGain();
    gain.gain.value = 0.55 * volEffets;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18;
    gain.connect(comp); comp.connect(ctx.destination); bus = comp;
    Object.keys(FICHIERS).forEach(charger);
    prechaufferGobelins();
  } catch { ctx = null; }
}

// pan : −1 (gauche) … +1 (droite), d'après la position de l'impact sur le plateau
// (17/12) delai : en secondes ; renvoie true si le son a été joué (sinon l'appelant garde son son synthétisé)
export function son(nom, { volume = 1, hauteur = 1, pan = 0, delai = 0, vers = null } = {}) {
  if (sonGobelin(nom, volume, hauteur, pan)) return true; // 24/12 : les bruits de cafards deviennent des voix de gobelins (voir « Gobelins » plus bas)
  if (muet()) return true;
  if (!ctx || !tampons[nom]?.length) return false;
  const t = ctx.currentTime;
  if (dernier[nom] && t - dernier[nom] < 0.035) return true; // pas d'empilement
  dernier[nom] = t;
  const src = ctx.createBufferSource();
  src.buffer = tampons[nom][Math.floor(Math.random() * tampons[nom].length)];
  src.playbackRate.value = hauteur * (0.94 + Math.random() * 0.12);
  const g = ctx.createGain();
  g.gain.value = volume;
  src.connect(g);
  g.connect(vers || sortie(pan));
  src.start(t + delai);
  return true;
}
const ech = (nom, o) => echantillons() && son(nom, o); // bruitage enregistré si chargé, sinon false

// ---------------------------------------------------------------- Sons procéduraux (WebAudio, aucun fichier)
// Chacun colle à la mécanique : le ressort se détend, le métal frappe le métal, l'engrenage cliquette.
const bruit = (() => { let b = null; return () => { if (!b) { b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return b; }; })();
function sortie(pan = 0, vers = gain) {
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(vers); return p; }
  return vers;
}
function ton(f, t, duree, vol, type = 'sine', vers = sortie(), fin = null) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (fin) o.frequency.exponentialRampToValueAtTime(fin, t + duree);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  // 18/12 (sons moins électroniques) : un carré ou une dent de scie brute « bipe » ; on lui retire ses harmoniques aiguës (filtre qui suit la note),
  // ce qui donne un son plus boisé ou cuivré. Ancien : globalThis.__SONS_ELECTRO = true.
  if ((type === 'square' || type === 'sawtooth') && organique()) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 0.7; fl.frequency.setValueAtTime(Math.min(8000, f * 2.5), t); if (fin) fl.frequency.exponentialRampToValueAtTime(Math.min(8000, fin * 2.5), t + duree); o.connect(fl); fl.connect(g); } else
  o.connect(g); g.connect(vers); o.start(t); o.stop(t + duree + 0.02);
}
function souffle(t, duree, vol, f0, f1, vers = sortie(), q = 1.2, attaque = 0) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = bruit(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + duree);
  g.gain.setValueAtTime(attaque ? 0.0001 : vol, t);
  if (attaque) g.gain.exponentialRampToValueAtTime(vol, t + attaque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  s.connect(f); f.connect(g); g.connect(vers); s.start(t); s.stop(t + duree + 0.02);
}
const dernierP = {};
const pret = (nom, ecart = 0.03) => { if (!ctx) return false; const t = ctx.currentTime; if (dernierP[nom] && t - dernierP[nom] < ecart) return false; dernierP[nom] = t; return true; };
export const sfx = {
  // Skins mythiques : petit son d'impact propre à la famille, joué EN PLUS du son normal (discret, aucune incidence)
  skin(famille, force = 0.5, pan = 0) {
    if (!famille || !pret('skin', 0.07)) return;
    const t = ctx.currentTime, o = sortie(pan), v = 0.05 + force * 0.07;
    switch (famille) {
      case 'G': [2093, 2637, 3136].forEach((f, i) => ton(f, t + i * 0.035, 0.35, v * 0.7, 'sine', o)); break; // galaxie : arpège d'étoiles
      case 'L': souffle(t, 0.25, v * 2.2, 900, 200, o, 0.7); ton(90, t, 0.2, v * 1.2, 'sawtooth', o, 50); break; // lave : grésillement grave
      case 'N': ton(880, t, 0.12, v, 'square', o, 1760); break; // néon : « bzzip » électrique
      case 'C': for (const k of [1, 1.47, 2.09, 2.76]) ton(3200 * k, t, 0.18, v * 0.5, 'sine', o); souffle(t, 0.04, v, 9000, 6000, o, 4); break; // cristal : craquement aigu
      case 'H': ton(660, t, 0.3, v, 'triangle', o, 1320); ton(990, t + 0.03, 0.3, v * 0.6, 'triangle', o, 1980); break; // holo : glissando irisé
      case 'O': ton(1760, t, 0.5, v, 'sine', o); ton(1760 * 2.4, t, 0.3, v * 0.4, 'sine', o); ton(2637, t + 0.05, 0.4, v * 0.6, 'sine', o); break; // or : tintement de pièce
      case 'B': souffle(t, 0.06, v * 2, 1200, 800, o, 3); ton(240, t, 0.1, v, 'triangle', o, 180); break; // bois : « toc » sec
      case 'X': for (let i = 0; i < 4; i++) ton(300 + Math.random() * 1500, t + i * 0.03, 0.025, v * 0.8, 'square', o); break; // glitch : bips hachés
    }
  },
  // Lancer : le ressort se détend (« fwoung » descendant) + le cliquetis de l'engrenage
  lancer(force = 0.7) {
    if (!pret('lancer')) return;
    const t = ctx.currentTime;
    souffle(t, 0.28, 0.35 + 0.3 * force, 2400, 300);
    if (organique()) for (const [k, a] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) ton((220 + 160 * force) * k, t, 0.35, 0.1 * a, 'sine', sortie(), 120 * k); // 18/12 : le ressort d'acier vibre (partiels de ressort), au lieu d'une onde triangle
    else ton(420 + 300 * force, t, 0.3, 0.12, 'triangle', sortie(), 90);
    for (let i = 0; i < 5; i++) souffle(t + i * 0.025, 0.02, 0.18, 5000, 4000, sortie(), 8);
  },
  // PARFAIT : « ding » métallique clair (deux partiels inharmoniques)
  // 26/12 : Coup de pouce : petit souffle léger qui monte + une note claire (plus doux que le lancer)
  pouce() {
    if (!pret('pouce', 0.15)) return;
    const t = ctx.currentTime;
    souffle(t, 0.22, 0.09, 700, 2600, sortie(), 1.4, 0.01); ton(1046, t + 0.03, 0.18, 0.05, 'triangle', sortie(), 1568);
  },
  // 30/12 : « Partie trouvée » (src/partieTrouvee3d.js) : la toupie approche (souffle et ronflement qui montent, à gauche), frôle l'écran
  // dans `passage` secondes (coup sourd), s'éloigne à droite (plus grave), puis trois notes claires. passage = 0 : les notes seules.
  partieTrouvee(passage = 0.86) {
    if (!pret('partieTrouvee', 0.5)) return;
    const t = ctx.currentTime + 0.01, p = t + passage;
    if (passage > 0.2) {
      const g = sortie(-0.35), d = sortie(0.4);
      souffle(t, passage + 0.05, 0.3, 320, 2100, g, 0.9, passage - 0.04); souffle(t, passage + 0.05, 0.22, 190, 300, g, 9, passage - 0.04); // l'air, et la toupie qui ronfle
      souffle(p - 0.03, 0.5, 0.3, 1900, 260, d, 0.8, 0.02); souffle(p - 0.03, 0.4, 0.2, 280, 130, d, 9, 0.02);
      ton(105, p - 0.02, 0.3, 0.17, 'sine', sortie(), 44);
      for (let i = 0; i < 5; i++) souffle(p + 0.05 + i * 0.05 + Math.random() * 0.03, 0.03, 0.05, 4800, 3200, d, 5); // crépitement
    }
    const n = p + (passage > 0.2 ? 0.24 : 0);
    [587, 880, 1175].forEach((f, i) => { ton(f, n + i * 0.085, 0.9 - i * 0.1, 0.085, 'triangle'); ton(f * 2.76, n + i * 0.085, 0.25, 0.012); });
  },
  // 30/12 : message d'un ami (src/messageRecu.js) : deux gouttes rondes qui DESCENDENT, sans métal ni triangle (« Partie trouvée » monte, en trois notes claires)
  messageRecu() {
    if (!pret('messageRecu', 0.5)) return;
    const t = ctx.currentTime + 0.01, h = 0.97 + Math.random() * 0.06, v = 0.94 + Math.random() * 0.12, o = sortie();
    [[988, 0, 0.3], [740, 0.13, 0.42]].forEach(([f, d, duree]) => { for (const [k, a] of [[1, 0.13], [2, 0.022]]) {
      const osc = ctx.createOscillator(), g = ctx.createGain(), n = t + d; osc.frequency.value = f * h * k;
      g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(a * v, n + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, n + duree / k);
      osc.connect(g); g.connect(o); osc.start(n); osc.stop(n + duree + 0.02);
    } });
  },
  parfait() {
    if (!pret('parfait')) return;
    const t = ctx.currentTime;
    ton(1568, t, 0.9, 0.16); ton(1568 * 2.76, t, 0.5, 0.05); ton(2349, t + 0.06, 0.7, 0.08);
  },
  // Choc de toupies : métal contre métal (partiels inharmoniques + claquement), plus grave et fort si le choc est violent
  metal(force = 0.5, pan = 0) {
    if (!pret('metal', 0.04)) return;
    const t = ctx.currentTime, f = 520 + Math.random() * 120 - force * 160, v = Math.min(0.5, 0.12 + force * 0.35), o = sortie(pan);
    for (const [k, a, d] of [[1, 1, 0.35], [2.32, 0.55, 0.22], [4.1, 0.35, 0.12], [6.8, 0.2, 0.07]]) ton(f * k, t, d + force * 0.2, v * a, 'sine', o);
    souffle(t, 0.05, v * 0.8, 6000, 2500, o, 0.8);
    ech('metalLeger', { volume: 0.25 + force * 0.45, hauteur: 1.15 - force * 0.3, pan }); // (17/12) + vrai choc de métal enregistré, sous la synthèse
  },
  // 26/12 : ouverture des boîtes (src/ouverture-niche.js). Trois petits sons calés sur ce qu'on voit, plus discrets quand ils se suivent de près.
  // La vis du couvercle crisse : un grain de frottement par demi-tour vu à l'écran, donc le son ralentit et s'arrête avec elle. k : avancement 0…1 ;
  // retard : clics en attente (la vis va plus vite, on l'entend moins).
  visBoite(k = 0, retard = 0) {
    if (!pret('visBoite', 0.055)) return;
    const t = ctx.currentTime, h = (0.95 + Math.random() * 0.1) * (1 + 0.28 * k), v = (0.9 + Math.random() * 0.2) / (1 + 0.5 * retard), o = sortie(k % 0.2 < 0.1 ? 0.08 : -0.08);
    souffle(t, 0.1, 0.42 * v, 1500 * h, 2100 * h, o, 7, 0.018); // l'acier frotte dans le filet
    ton(980 * h, t, 0.085, 0.028 * v, 'sine', o, 1090 * h); ton(980 * 2.31 * h, t, 0.06, 0.011 * v, 'sine', o, 1090 * 2.31 * h); // et chante un peu, plus aigu en sortant
  },
  // Le ressort sous le plateau se détend : souffle court, puis l'acier vibre et s'éteint. Gros carton : ressort plus long, donc plus grave.
  ressortBoite(gros = false) {
    const depuis = ctx.currentTime - (dernierP.ressortBoite ?? -9); if (!pret('ressortBoite', 0.1)) return;
    const t = ctx.currentTime, f = (gros ? 165 : 215) * (0.95 + Math.random() * 0.1), v = 0.55 + 0.45 * Math.min(1, depuis / 4);
    souffle(t, 0.16, 0.24 * v, 500, 1900, sortie(), 1.1, 0.02);
    for (const [k, a, d] of [[1, 1, 0.65], [2.76, 0.45, 0.45], [5.4, 0.13, 0.25]]) ton(f * 1.5 * k, t, d, 0.14 * a * v, 'sine', sortie(), f * k);
    for (let i = 1; i < 4; i++) ton(f * 2.76 * (1.25 - 0.06 * i), t + i * 0.085, 0.11, 0.05 * v / i, 'sine', sortie(), f * 2.76); // les spires rebondissent, de moins en moins fort
  },
  // Un lot sort : petit tintement, une note de plus à chaque lot (gamme pentatonique). Il dit « un de plus », jamais la rareté.
  lotBoite(i = 0, pan = 0) {
    const depuis = ctx.currentTime - (dernierP.lotBoite ?? -9); if (!pret('lotBoite', 0.05)) return;
    const t = ctx.currentTime, f = [1175, 1319, 1568, 1760, 2093][i % 5] * (0.995 + Math.random() * 0.01), v = (0.94 + Math.random() * 0.12) * (0.45 + 0.55 * Math.min(1, depuis / 0.45)), o = sortie(pan);
    ton(f, t, 0.5, 0.12 * v, 'sine', o); ton(f * 2.76, t, 0.18, 0.028 * v, 'sine', o); souffle(t, 0.02, 0.09 * v, 5200, 3800, o, 2);
  },
  // Dernières secondes du minuteur : tic d'horloge, plus aigu à la fin
  // 18/12 : tic d'horloge mécanique (petite frappe de bois + ressort d'échappement) au lieu du bip carré ; ancien : __SONS_ELECTRO
  tic(urgence = 0) { if (!pret('tic', 0.2)) return; const t = ctx.currentTime;
    if (organique()) { const o = sortie(); souffle(t, 0.025, 0.3, 2600 + urgence * 1200, 1800, o, 5); for (const [k, a, d] of [[1, 1, 0.05], [2.7, 0.4, 0.03]]) ton((900 + urgence * 400) * k, t, d, 0.045 * a, 'sine', o); return; }
    souffle(t, 0.03, 0.25, 3000 + urgence * 1500, 2500, sortie(), 6); ton(1200 + urgence * 500, t, 0.05, 0.05, 'square'); },
  // Achat : petit « ding » + caisse
  achat() { if (!pret('achat')) return; const t = ctx.currentTime; if (ech('jetons', { volume: 0.9 })) { ton(1568, t + 0.05, 0.3, 0.05); return; } ton(1046, t, 0.25, 0.12); ton(1568, t + 0.07, 0.35, 0.12); }, // (17/12) pile de jetons + petit « ding »
  // Offre légendaire qui apparaît : carillon scintillant
  legendaire() { if (!pret('legendaire', 0.5)) return; const t = ctx.currentTime; ech('cloche', { volume: 0.7 }); [1318, 1568, 1976, 2637].forEach((f, i) => ton(f, t + i * 0.07, 0.8, 0.07)); },
  // Jingles (accords de la musique d'ambiance) : victoire montante, défaite descendante, fin de partie
  victoire() { if (ech('victoire', { volume: 0.8 })) return; const t = ctx.currentTime; [523, 659, 784, 1046].forEach((f, i) => { ton(f, t + i * 0.09, 0.5, 0.13, 'triangle'); ton(f * 2, t + i * 0.09, 0.3, 0.03); }); ton(1046, t + 0.4, 1.1, 0.12, 'triangle'); },
  defaite() { if (ech('defaite', { volume: 0.8 })) return; const t = ctx.currentTime; [392, 349, 311, 262].forEach((f, i) => ton(f, t + i * 0.14, 0.5, 0.12, 'triangle')); ton(131, t + 0.56, 0.9, 0.15, 'sine'); },
  finPartie(bien = true) { if (ech(bien ? 'finBien' : 'finMal', { volume: 0.85 })) return; const t = ctx.currentTime; (bien ? [523, 659, 784, 988, 1046, 1318] : [440, 392, 349, 330, 294, 262]).forEach((f, i) => ton(f, t + i * 0.12, 0.6, 0.11, 'triangle')); },
};
// Sans audio activé (avant le premier clic) ou en cas d'erreur WebAudio : silence, jamais de plantage
for (const k of Object.keys(sfx)) { const f = sfx[k]; sfx[k] = (...args) => { if (!ctx) return; try { f(...args); } catch { /* silence */ } }; }
// Volumes (Paramètres) : effets et musique séparés, de 0 à 1
export function reglerVolumes(effets, mus) {
  volEffets = effets; volMusique = mus;
  if (!ctx) return;
  gain.gain.setTargetAtTime(0.55 * volEffets, ctx.currentTime, 0.05);
  if (musGain && musiqueActive) musGain.gain.setTargetAtTime(0.5 * volMusique, ctx.currentTime, 0.1);
}
// La musique s'efface un instant pendant un jingle
export function baisserMusique(duree = 1.5) {
  if (!ctx || !musGain || !musiqueActive) return;
  const t = ctx.currentTime;
  musGain.gain.cancelScheduledValues(t); musGain.gain.setTargetAtTime(0.12 * volMusique, t, 0.05); musGain.gain.setTargetAtTime(0.5 * volMusique, t + duree, 0.5);
}

// Ronronnement de ta toupie : sa hauteur suit la rotation (on « entend » la toupie faiblir)
let osc = null, oscGain = null, filtre = null, ronronV2 = null;
export function ronron(ratio) {
  if (!ctx) return;
  if (!osc) {
    osc = ctx.createOscillator(); osc.type = 'sawtooth';
    filtre = ctx.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = 500;
    oscGain = ctx.createGain(); oscGain.gain.value = 0;
    osc.connect(filtre); filtre.connect(oscGain); oscGain.connect(gain);
    osc.start();
  }
  const t = ctx.currentTime;
  if (!Number.isFinite(ratio)) ratio = 0; // (2/12) une valeur invalide ici arrêtait toute la boucle du jeu
  if (globalThis.__RONRON_V1) { osc.frequency.setTargetAtTime(70 + 170 * Math.max(0, ratio), t, 0.05); oscGain.gain.setTargetAtTime(ratio > 0 ? 0.035 + 0.03 * ratio : 0, t, 0.08); return; }
  // 17/12 (Louis : « rendre le son des toupies, le bruit de fond, moins désagréable ») : RONRON v2. Avant : dent de scie à 70–240 Hz
  // en continu (bourdonnement agressif). Maintenant : un « vrombissement » doux = souffle filtré dont la hauteur suit la rotation,
  // modulé par une pulsation lente (la toupie qui tourne), et un sinus grave très bas ; ~2 fois moins fort. Ancien : __RONRON_V1.
  if (!ronronV2) {
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    src.buffer = bruit(); src.loop = true; bp.type = 'bandpass'; bp.Q.value = 3.5; g.gain.value = 0;
    lfo.frequency.value = 6; lg.gain.value = 0; lfo.connect(lg); lg.connect(g.gain); // pulsation (trémolo)
    src.connect(bp); bp.connect(g); g.connect(gain); src.start(); lfo.start();
    ronronV2 = { bp, g, lfo, lg };
    osc.type = 'sine'; filtre.frequency.value = 300;
  }
  const r = Math.max(0, ratio), V = ronronV2;
  osc.frequency.setTargetAtTime(55 + 70 * r, t, 0.08); oscGain.gain.setTargetAtTime(r > 0 ? 0.018 + 0.018 * r : 0, t, 0.1);
  V.bp.frequency.setTargetAtTime(300 + 900 * r, t, 0.08); V.lfo.frequency.setTargetAtTime(3 + 9 * r, t, 0.1);
  const v = r > 0 ? 0.045 + 0.06 * r : 0; // (mesuré : à 0,03 + 0,04 il passait sous la musique) V.g.gain.setTargetAtTime(v, t, 0.1); V.lg.gain.setTargetAtTime(v * 0.35, t, 0.1);
}

// ---------------------------------------------------------------- Musique d'ambiance (lo-fi douce, générée à la volée)
// 4 accords jazzy au piano électrique, une basse ronde, un charleston feutré. Volume bas, coupable (bouton 🔊 du menu).
const ACCORDS = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]]; // Am7, Fmaj7, G7, Em7
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
let musGain = null, musTimer = null, musPas = 0, musProchain = 0;
export let musiqueActive = (() => { try { return localStorage.getItem('tc2-musique') !== 'non'; } catch { return true; } })();

function note(f, t, duree, vol, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g); g.connect(musGain); o.start(t); o.stop(t + duree + 0.05);
}
function charleston(t, vol) {
  const b = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(musGain); s.start(t);
}
// 16/12 (Louis : « des musiques d'ambiance ») : 4 AMBIANCES qui se fondent l'une dans l'autre à la mesure suivante
// (menu calme, atelier « bricolage », partie rythmée, duel tendu), une réverbération de pièce pour la chaleur, un léger
// craquement de vinyle (lo-fi) au menu et à l'atelier, une nappe douce derrière les accords.
const THEMES = {
  menu: { acc: ACCORDS, tempo: 0.36, swing: 0.15, pad: 0.018, vinyle: 0.5, melodie: 0.25, basse: [0, 5], perc: 'charleston', ep: 'triangle' },
  atelier: { acc: [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]], tempo: 0.31, swing: 0.2, pad: 0.012, vinyle: 0.35, melodie: 0.45, basse: [0, 3, 6], perc: 'bois', ep: 'sine', marimba: true }, // Cmaj7 Am7 Dm7 G7
  partie: { acc: [[62, 65, 69, 72], [58, 62, 65, 69], [60, 64, 67, 70], [57, 60, 64, 67]], tempo: 0.27, swing: 0.1, pad: 0.012, vinyle: 0, melodie: 0.5, basse: [0, 2, 4, 6], perc: 'rythme', ep: 'triangle' }, // Dm7 B♭maj7 C7 Am7
  duel: { acc: [[57, 60, 64], [53, 57, 60], [52, 56, 59, 62], [57, 60, 64]], tempo: 0.25, swing: 0, pad: 0.022, vinyle: 0, melodie: 0.2, basse: [0, 1, 2, 3, 4, 5, 6, 7], perc: 'tambour', ep: 'sawtooth', sombre: true }, // Am F E7 Am : ostinato tendu
};
let theme = THEMES.menu, themeVoulu = 'menu', reverb = null, musSec = null;
// 17/12 soir (Louis : « au menu une musique, très bien ; juste avant la partie la musique du menu se baisse et une nouvelle démarre
// contre les cafards ; contre un joueur, elle se baisse et une autre démarre, avec des rythmes différents ») : MUSIQUE PAR MOMENT.
// Menu et atelier : les morceaux lo-fi (v3). En partie : la musique synthétisée v2, thème « partie » (cafards, rythmé) puis « duel »
// (tendu, sans swing). Chaque changement : fondu vers le silence, puis la nouvelle musique. Une seule musique partout (avant) :
// globalThis.__MUSIQUE_UNIQUE = true.
const hybride = () => lofiActif() && !globalThis.__MUSIQUE_UNIQUE;
let modePartie = false, bascule = null;
function basculerMusique2(enPartie) {
  modePartie = enPartie; if (enPartie) theme = THEMES[themeVoulu] || THEMES.partie; // (même si le son n'est pas encore activé)
  if (!ctx || !musGain) return;
  const t = ctx.currentTime; clearTimeout(bascule);
  if (enPartie) {
    if (lofiGain) { lofiGain.gain.cancelScheduledValues(t); lofiGain.gain.setTargetAtTime(0, t, 0.35); } // le lo-fi du menu se baisse…
    bascule = setTimeout(() => { if (lofi && modePartie) lofi.pause(); }, 1600);
    theme = THEMES[themeVoulu] || THEMES.partie; musPas = 0; musProchain = t + 1.4; // …puis la musique de partie démarre
    if (musiqueActive && !musTimer) musTimer = setInterval(planifier, 100);
  } else {
    if (musTimer) { clearInterval(musTimer); musTimer = null; } // plus de notes de partie
    if (lofiGain) { lofiGain.gain.cancelScheduledValues(t); lofiGain.gain.setValueAtTime(0, t); lofiGain.gain.setTargetAtTime(lofiNiveau, t + 0.2, 0.6); }
    if (musiqueActive && !coupeHorsFenetre) lofiJouer(true);
  }
}
globalThis.__etatMusique = () => ({
  voulu: themeVoulu,
  joue: modePistes ? musiqueEnCours() : organique() && !globalThis.__MUSIQUE_V1 ? nom4 : Object.keys(THEMES).find(k => THEMES[k] === theme),
  modePartie: modePistes ? themeVoulu === 'partie' || themeVoulu === 'duel' : modePartie,
  synth: !!musTimer,
}); // tests
export function themeMusique(nom) {
  if (!THEMES[nom]) return;
  const changement = nom !== themeVoulu;
  themeVoulu = nom;
  if (musGain && modePistes !== pistesActives()) { musique(); return; }
  if (pistesActives()) {
    if (changement && lecteurMusique) actualiserPiste();
    return;
  }
  if (hybride()) { const p = nom === 'partie' || nom === 'duel'; if (p !== modePartie) basculerMusique2(p); }
}
function chaine() { // sortie de la musique : sec + réverbération (impulsion synthétique de 2,4 s)
  if (reverb || !ctx) return;
  const n = ctx.sampleRate * 2.4, b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
  reverb = ctx.createConvolver(); reverb.buffer = b;
  const mouille = ctx.createGain(); mouille.gain.value = 0.32; musSec = ctx.createGain();
  musSec.connect(musGain); musSec.connect(reverb); reverb.connect(mouille); mouille.connect(musGain);
}
const dest = () => musSec || musGain;
function noteM(f, t, duree, vol, type = 'sine', attaque = 0.02) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  if (type === 'sawtooth') { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900; o.connect(fl); fl.connect(g); } else o.connect(g);
  g.connect(dest()); o.start(t); o.stop(t + duree + 0.05);
}
function percM(t, type) {
  const bruitCourt = (dur, f0, typeF, vol) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = bruit(); f.type = typeF; f.frequency.value = f0; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest()); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); };
  if (type === 'charleston') bruitCourt(0.05, 6000, 'highpass', 0.025);
  if (type === 'bois') { bruitCourt(0.04, 1800, 'bandpass', 0.05); noteM(900, t, 0.06, 0.02, 'triangle', 0.002); } // claves de bois
  if (type === 'rythme') bruitCourt(0.04, 7000, 'highpass', 0.03);
  if (type === 'tambour') { noteM(110, t, 0.25, 0.08, 'sine', 0.002); bruitCourt(0.08, 400, 'lowpass', 0.05); } // tom sourd
}
function vinyle(t, dens) { // craquements de vinyle : des « pops » au hasard
  if (Math.random() > dens) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = bruit(); f.type = 'highpass'; f.frequency.value = 3000; g.gain.setValueAtTime(0.015 + Math.random() * 0.02, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.01);
  s.connect(f); f.connect(g); g.connect(musGain); s.start(t + Math.random() * 0.3, Math.random()); s.stop(t + 0.4);
}
function planifierV1() {
  chaine();
  while (musProchain < ctx.currentTime + 0.4) {
    const T = theme, t = musProchain, mesure = Math.floor(musPas / 8) % T.acc.length, acc = T.acc[mesure], pas = musPas % 8;
    if (pas === 0) {
      acc.forEach((n, i) => { noteM(hz(n), t + i * 0.015, 2.6, 0.045, T.ep); noteM(hz(n + 12), t + i * 0.015, 1.2, 0.01); });
      if (T.pad) acc.slice(0, 3).forEach(n => { noteM(hz(n - 12), t, T.tempo * 8.4, T.pad, 'sawtooth', 0.6); noteM(hz(n - 12) * 1.004, t, T.tempo * 8.4, T.pad * 0.7, 'sawtooth', 0.6); }); // nappe désaccordée
    }
    if (T.basse.includes(pas)) noteM(hz(acc[0] - 24) * (T.sombre && pas % 2 ? 1 : 1), t, T.sombre ? 0.22 : 0.9, T.sombre ? 0.09 : 0.11, T.sombre ? 'triangle' : 'sine');
    if (T.perc === 'charleston' && pas % 2 === 1) percM(t, 'charleston');
    if (T.perc === 'bois' && (pas === 2 || pas === 5 || pas === 7)) percM(t, 'bois');
    if (T.perc === 'rythme') { if (pas % 2 === 1) percM(t, 'rythme'); if (pas === 0 || pas === 4) noteM(55, t, 0.18, 0.08, 'sine', 0.002); }
    if (T.perc === 'tambour' && (pas === 0 || pas === 3 || pas === 6)) percM(t, 'tambour');
    if (Math.random() < T.melodie && pas % 2 === 1) { // petite mélodie dans la gamme de l'accord
      const n = acc[Math.floor(Math.random() * acc.length)] + 12 + (Math.random() < 0.3 ? 12 : 0);
      noteM(hz(n), t, T.marimba ? 0.35 : 0.6, T.marimba ? 0.03 : 0.022, T.marimba ? 'sine' : 'triangle', T.marimba ? 0.003 : 0.02);
    }
    if (T.vinyle) vinyle(t, T.vinyle);
    musPas++; musProchain += T.tempo * (pas % 2 ? 1 - T.swing : 1 + T.swing);
    // changement d'ambiance à la fin de la mesure, avec un petit creux de volume (fondu)
    if (musPas % 8 === 0 && THEMES[themeVoulu] !== theme) { theme = THEMES[themeVoulu]; musPas = 0;
      if (musiqueActive) { const g = musGain.gain, tt = musProchain; g.setTargetAtTime(0.18 * volMusique, tt - 0.4, 0.15); g.setTargetAtTime(0.5 * volMusique, tt + 0.2, 0.6); } }
  }
}
// ================================================================ 17/12 (Louis : « refaire tous les sons… avec de meilleures connaissances…
// ajouter une musique de fond, des ambiances ») : MUSIQUE v2. Toujours synthétisée (aucun fichier, aucune licence), mais avec de vrais
// instruments : piano électrique en synthèse FM (attaque brillante qui s'adoucit, légèrement stéréo), basse ronde filtrée, batterie lo-fi
// douce (grosse caisse, caisse claire « rim », shaker), marimba à partiels, pincé ; MOTIFS mélodiques de 2 mesures qui reviennent avec de
// petites variations (avant : notes tirées au hasard à chaque temps). Ancienne musique : globalThis.__MUSIQUE_V1 = true.
// Règles de mixage (voir .claude/skills/son/SKILL.md) : rien au-dessus de −12 dB, basse et grosse caisse sous 120 Hz seulement,
// mélodie dans 500–2000 Hz (au-dessus des chocs de toupies graves, en dessous des tintements), réverbération sur tout sauf la basse.
function panneau(p) { if (!ctx.createStereoPanner) return dest(); const n = ctx.createStereoPanner(); n.pan.value = p; n.connect(dest()); return n; }
function pianoFM(f, t, duree, vol, pan = 0) { // piano électrique : porteuse sinus + modulateur à l'unisson dont l'indice retombe
  const sortieP = panneau(pan);
  for (const [det, pp] of [[1, -0.25], [1.003, 0.25]]) {
    const o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    o.frequency.value = f * det; m.frequency.value = f * det * 1; mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * 0.12, t + 0.35);
    m.connect(mg); mg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * 0.5, t + 0.006); g.gain.exponentialRampToValueAtTime(vol * 0.22, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g); if (p) { p.pan.value = pp; g.connect(p); p.connect(sortieP); } else g.connect(sortieP);
    o.start(t); m.start(t); o.stop(t + duree + 0.05); m.stop(t + duree + 0.05);
  }
}
function marimba(f, t, vol, pan = 0) { const o = panneau(pan); for (const [k, a, d] of [[1, 1, 0.45], [3.9, 0.25, 0.12], [9.2, 0.08, 0.05]]) noteMVers(f * k, t, d, vol * a, 'sine', 0.002, o); }
function pince(f, t, vol, pan = 0, sombre = false) { // corde pincée : triangle filtré dont le filtre se referme
  const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = sombre ? 'sawtooth' : 'triangle'; o.frequency.value = f; fl.type = 'lowpass'; fl.Q.value = 2; fl.frequency.setValueAtTime(f * 6, t); fl.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.3);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  o.connect(fl); fl.connect(g); g.connect(panneau(pan)); o.start(t); o.stop(t + 0.7);
}
function noteMVers(f, t, duree, vol, type, attaque, vers) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g); g.connect(vers); o.start(t); o.stop(t + duree + 0.05);
}
function basseRonde(f, t, duree, vol) { // sinus + un peu d'harmonique 2, filtrée, SANS réverbération (le grave reste net)
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f * 2; fl.type = 'lowpass'; fl.frequency.value = 380;
  const g2 = ctx.createGain(); g2.gain.value = 0.25; o2.connect(g2); g2.connect(fl); o.connect(fl); fl.connect(g);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.setTargetAtTime(vol * 0.6, t + 0.05, 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  g.connect(musGain); o.start(t); o2.start(t); o.stop(t + duree + 0.05); o2.stop(t + duree + 0.05);
}
function batterie(t, quoi, vol = 1) {
  const bruitC = (dur, f0, typeF, v, q = 1, vers = dest()) => { const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = bruit(); fl.type = typeF; fl.frequency.value = f0; fl.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(vers); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02); };
  if (quoi === 'kick') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); o.connect(g); g.connect(musGain); o.start(t); o.stop(t + 0.35); }
  if (quoi === 'rim') { bruitC(0.07, 1900, 'bandpass', 0.05 * vol, 1.2); noteMVers(330, t, 0.05, 0.02 * vol, 'triangle', 0.001, dest()); }
  if (quoi === 'caisse') { bruitC(0.16, 2200, 'bandpass', 0.06 * vol, 0.7); noteMVers(185, t, 0.09, 0.035 * vol, 'triangle', 0.001, dest()); }
  if (quoi === 'shaker') bruitC(0.06, 8000, 'highpass', 0.016 * vol, 0.7, panneau(0.35));
  if (quoi === 'charley') bruitC(0.035, 9000, 'highpass', 0.02 * vol, 0.7, panneau(-0.3));
  if (quoi === 'claves') { bruitC(0.03, 2500, 'bandpass', 0.03 * vol, 4); noteMVers(1250, t, 0.05, 0.022 * vol, 'sine', 0.001, panneau(0.4)); }
  if (quoi === 'tom') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.2);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09 * vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(dest()); o.start(t); o.stop(t + 0.4); }
}
// Grilles de batterie : 8 croches par mesure (x = coup, . = rien) ; une variante sur la 4e mesure
const GRILLES = {
  menu: { kick: 'x....x..', rim: '..x...x.', shaker: '.x.x.x.x' },
  atelier: { kick: 'x...x...', claves: '..x..x.x', shaker: 'xxxxxxxx' },
  partie: { kick: 'x..xx...', caisse: '..x...x.', charley: 'xxxxxxxx' },
  duel: { kick: 'x..x..x.', caisse: '....x...', tom: '.......x', charley: 'x.x.x.x.' },
};
let motif = null, motifTheme = null;
function nouveauMotif(T) { // 2 mesures × 8 croches : notes de l'accord (indices) ou silence ; ~40 % de notes
  const m = []; for (let i = 0; i < 16; i++) m.push(Math.random() < (i % 2 ? 0.25 : 0.5) * (T.melodie + 0.4) ? Math.floor(Math.random() * 4) : null); return m;
}
function planifierV2() {
  chaine();
  while (musProchain < ctx.currentTime + 0.4) {
    const T = theme, t = musProchain, nbMes = T.acc.length, mesure = Math.floor(musPas / 8) % nbMes, acc = T.acc[mesure], pas = musPas % 8, nomT = Object.keys(THEMES).find(k => THEMES[k] === T) || 'menu', G = GRILLES[nomT] || GRILLES.menu;
    if (motifTheme !== T) { motif = nouveauMotif(T); motifTheme = T; }
    if (pas === 0) {
      acc.forEach((n, i) => T.sombre ? noteMVers(hz(n), t + i * 0.012, 2.2, 0.02, 'triangle', 0.02, dest()) : pianoFM(hz(n), t + i * 0.018, 2.6, 0.05, (i - 1.5) * 0.2));
      if (T.pad) acc.slice(0, 3).forEach(n => { noteM(hz(n - 12), t, T.tempo * 8.4, T.pad * 0.8, 'sawtooth', 0.8); noteM(hz(n - 12) * 1.005, t, T.tempo * 8.4, T.pad * 0.55, 'sawtooth', 0.8); });
      if (mesure === 0 && Math.floor(musPas / (8 * nbMes)) % 2 === 1) motif = motif.map(n => Math.random() < 0.25 ? (Math.random() < 0.5 ? null : Math.floor(Math.random() * 4)) : n); // le motif évolue un peu
    }
    if (T.basse.includes(pas)) basseRonde(hz(acc[pas === 6 && !T.sombre ? 2 : 0] - 24), t, T.sombre ? 0.25 : 0.8, T.sombre ? 0.1 : 0.12);
    const variante = mesure === nbMes - 1;
    for (const [inst, grille] of Object.entries(G)) { const c = grille[pas]; if (c === 'x' || (variante && inst === 'kick' && pas === 7)) batterie(t, inst, inst === 'shaker' || inst === 'charley' ? 0.7 + 0.3 * (pas % 2 === 0) : 1); }
    const idx = motif[(Math.floor(musPas / 8) % 2) * 8 + pas];
    if (idx !== null && idx !== undefined) { const n = acc[idx % acc.length] + 12 + (idx === 3 ? 0 : 0), pan = (Math.random() - 0.5) * 0.5;
      if (T.marimba) marimba(hz(n), t, 0.035, pan); else if (T.sombre) pince(hz(n), t, 0.03, pan, true); else if (nomT === 'partie') pince(hz(n + 12), t, 0.028, pan); else pianoFM(hz(n + 12), t, 0.9, 0.035, pan); }
    if (T.vinyle) vinyle(t, T.vinyle);
    musPas++; musProchain += T.tempo * (pas % 2 ? 1 - T.swing : 1 + T.swing);
    if (musPas % 8 === 0 && THEMES[themeVoulu] !== theme) { theme = THEMES[themeVoulu]; musPas = 0;
      if (musiqueActive) { const g = musGain.gain, tt = musProchain, bas = hybride() ? 0.01 : 0.18; if (hybride()) musProchain += 0.8; g.setTargetAtTime(bas * volMusique, tt - 0.6, hybride() ? 0.2 : 0.15); g.setTargetAtTime(0.5 * volMusique, tt + (hybride() ? 0.9 : 0.2), 0.6); } } // 17/12 soir : nette baisse puis la nouvelle musique
  }
}
// ================================================================ 18/12 (Louis : « les sons sont très bien mais trop électroniques ; plus
// organiques, plus chill au menu, à l'atelier et à la boutique, plus épiques en combat ») : MUSIQUE v4 « ORGANIQUE ». Toujours synthétisée
// (aucun fichier, aucune licence), mais par MODÈLES PHYSIQUES au lieu d'oscillateurs électroniques :
// - corde pincée Karplus-Strong (une impulsion de bruit qui circule dans une « corde » et s'amortit) : guitare, contrebasse, cordes en spiccato ;
// - piano feutré : partiels légèrement inharmoniques (raideur de la corde) qui s'éteignent vite, + bruit du marteau ;
// - taïkos : modes inharmoniques d'une membrane + claquement de la peau ; chœur « ah » (formants de la voix) ; cor (filtre qui s'ouvre).
// Menu / boutique / atelier : guitare en arpèges, piano feutré, contrebasse pincée, balais (chill). Partie : cordes en ostinato, taïkos,
// chœur, cor (épique). Duel : la même chose, plus sombre et plus serré. Tout l'ancien son (lo-fi + v2 + sons durs) : globalThis.__SONS_ELECTRO = true
// (à poser avant le chargement de la page).
export const organique = () => !globalThis.__SONS_ELECTRO;
const cacheT = new Map();
function tamponCorde(f, dur, brillance, amorti) { // Karplus-Strong ; renvoie [tampon, vitesse de lecture] (accord exact par la vitesse)
  const sr = ctx.sampleRate, N = Math.max(4, Math.round(sr / f)), cle = `c${N}|${brillance}|${amorti}|${dur}`;
  if (!cacheT.has(cle)) {
    const n = Math.floor(sr * dur), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), L = new Float32Array(N);
    let p = 0, m = 0; for (let i = 0; i < N; i++) { p += brillance * ((Math.random() * 2 - 1) - p); L[i] = p; m += p; }
    m /= N; for (let i = 0; i < N; i++) L[i] -= m;
    let k = 0, crete = 1e-6;
    for (let i = 0; i < n; i++) { const a = L[k], s = L[(k + 1) % N]; d[i] = a; L[k] = amorti * 0.5 * (a + s); k = (k + 1) % N; crete = Math.max(crete, Math.abs(a)); }
    const fin = Math.floor(sr * 0.05); for (let i = 0; i < n; i++) d[i] = d[i] / crete * (i > n - fin ? (n - i) / fin : 1);
    cacheT.set(cle, b);
  }
  return [cacheT.get(cle), f / (sr / (N + 0.5))];
}
function tamponPiano(f) { // piano feutré : 7 partiels inharmoniques (B = 0,0004), les aigus s'éteignent plus vite, + « toc » du marteau
  const cle = 'p' + Math.round(f * 10);
  if (!cacheT.has(cle)) {
    const sr = ctx.sampleRate, n = Math.floor(sr * 2.6), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (let k = 1; k <= 7; k++) { const fk = k * f * Math.sqrt(1 + 0.0004 * k * k), a = 1 / Math.pow(k, 1.6), r = 1.1 + 0.9 * k, w = 2 * Math.PI * fk / sr, ph = Math.random() * 6.28;
      if (fk > sr / 2.2) break; for (let i = 0; i < n; i++) d[i] += a * Math.sin(w * i + ph) * Math.exp(-r * i / sr); }
    let lp = 0; for (let i = 0; i < sr * 0.03; i++) { lp += 0.08 * ((Math.random() * 2 - 1) - lp); d[i] += lp * 0.6 * (1 - i / (sr * 0.03)); }
    let crete = 1e-6; for (let i = 0; i < n; i++) crete = Math.max(crete, Math.abs(d[i]));
    for (let i = 0; i < n; i++) d[i] = d[i] / crete * Math.min(1, i / (sr * 0.004)) * (i > n - 2000 ? (n - i) / 2000 : 1);
    cacheT.set(cle, b);
  }
  return cacheT.get(cle);
}
function tamponTaiko(f) { // membrane : modes 1 ; 1,59 ; 2,14 ; 2,30 ; 2,65 (la peau tendue « tombe » un peu en hauteur) + claquement
  const cle = 't' + f;
  if (!cacheT.has(cle)) {
    const sr = ctx.sampleRate, n = Math.floor(sr * 1.4), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
    [[1, 1, 4], [1.59, 0.45, 7], [2.14, 0.3, 10], [2.3, 0.25, 12], [2.65, 0.15, 15]].forEach(([k, a, r]) => { let ph = 0;
      for (let i = 0; i < n; i++) { const t = i / sr; ph += 2 * Math.PI * f * k * (1 + 0.25 * Math.exp(-t * 25)) / sr; d[i] += a * Math.sin(ph) * Math.exp(-r * t); } });
    let lp = 0; for (let i = 0; i < sr * 0.08; i++) { lp += 0.15 * ((Math.random() * 2 - 1) - lp); d[i] += lp * 1.2 * Math.exp(-i / (sr * 0.015)); }
    let crete = 1e-6; for (let i = 0; i < n; i++) crete = Math.max(crete, Math.abs(d[i]));
    for (let i = 0; i < n; i++) d[i] = d[i] / crete * Math.min(1, i / (sr * 0.002));
    cacheT.set(cle, b);
  }
  return cacheT.get(cle);
}
function jouerTampon(b, t, vol, vers, vitesse = 1, pan = 0) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = vitesse * (0.995 + Math.random() * 0.01);
  g.gain.value = vol * (0.94 + Math.random() * 0.12); s.connect(g);
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(vers); } else g.connect(vers);
  s.start(t);
}
const guitare = (f, t, vol, pan = 0) => { const [b, v] = tamponCorde(f, 2.2, 0.55, 0.997); jouerTampon(b, t, vol, dest(), v, pan); };
const contrebasse = (f, t, vol) => { const [b, v] = tamponCorde(f, 1.4, 0.25, 0.996); jouerTampon(b, t, vol, musGain, v); }; // grave : sans réverbération
const spiccato = (f, t, vol, pan = 0) => { const [b, v] = tamponCorde(f, 0.35, 0.4, 0.99); jouerTampon(b, t, vol, dest(), v, pan); };
const pianoF = (f, t, vol, pan = 0) => jouerTampon(tamponPiano(f), t, vol, dest(), 1, pan);
function taiko(f, t, vol, pan = 0) { // le corps du tambour sec (grave net), une part dans la réverbération (la salle)
  jouerTampon(tamponTaiko(f), t, vol, musGain, 1, pan);
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180; hp.connect(musSec || musGain); jouerTampon(tamponTaiko(f), t, vol * 0.5, hp, 1, pan);
}
function voixFormants(f, t, duree, vol, attaque, formants, vers = dest()) { // 3 cordes vocales légèrement désaccordées, vibrato, filtres de formants
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attaque); g.gain.setTargetAtTime(0.0001, t + duree - 0.3, 0.25); g.connect(vers);
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 4.6 + Math.random() * 0.8; lg.gain.value = f * 0.006; lfo.connect(lg);
  const fins = formants.map(([ff, q, a]) => { const bp = ctx.createBiquadFilter(), ga = ctx.createGain(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; ga.gain.value = a; bp.connect(ga); ga.connect(g); return bp; });
  for (const det of [-0.004, 0, 0.005]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * (1 + det); lg.connect(o.frequency); fins.forEach(bp => o.connect(bp)); o.start(t); o.stop(t + duree + 0.5); }
  lfo.start(t); lfo.stop(t + duree + 0.5);
}
const choeur = (f, t, duree, vol) => voixFormants(f, t, duree, vol, 0.7, [[700, 6, 1], [1150, 8, 0.5], [2600, 10, 0.18]]); // « ah »
function cor(f, t, duree, vol, pan = 0) { // cuivre : le filtre s'ouvre à l'attaque (le souffle met la colonne d'air en vibration)
  const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.value = f; lfo.frequency.value = 5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.005, t + 0.4); lfo.connect(lg); lg.connect(o.frequency);
  fl.type = 'lowpass'; fl.Q.value = 0.8; fl.frequency.setValueAtTime(f * 1.2, t); fl.frequency.exponentialRampToValueAtTime(f * 3.5, t + 0.12); fl.frequency.setTargetAtTime(f * 2.4, t + 0.15, 0.3);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.07); g.gain.setTargetAtTime(0.0001, t + duree - 0.15, 0.12);
  o.connect(fl); fl.connect(g); g.connect(panneau(pan)); o.start(t); lfo.start(t); o.stop(t + duree + 0.6); lfo.stop(t + duree + 0.6);
}
function balai(t, vol, long = false) { // balai sur la caisse claire : un « chhh » doux
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bruit(); f.type = 'bandpass'; f.frequency.value = 3500; f.Q.value = 0.6;
  const d = long ? 0.28 : 0.09; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (long ? 0.08 : 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f); f.connect(g); g.connect(panneau(0.25)); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
}
// Accords en notes MIDI ; arpège = indices dans l'accord (null = silence) ; grilles de 8 croches.
const THEMES4 = {
  menu: { acc: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], tempo: 0.4, swing: 0.12, genre: 'chill', arpege: [0, 2, 1, 3, 2, 1, 3, 2], basse: [0, 5], melodie: 0.3, balai: '..x...x.' }, // Fmaj7 Em7 Dm7 Cmaj7
  atelier: { acc: [[48, 52, 55, 59], [45, 48, 52, 55], [50, 53, 57, 60], [43, 47, 50, 53]], tempo: 0.34, swing: 0.15, genre: 'chill', arpege: [0, 1, 2, 3, 1, 2, 3, 1], basse: [0, 3, 6], melodie: 0.45, balai: 'x.x.x.x.' }, // Cmaj7 Am7 Dm7 G7
  partie: { acc: [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]], tempo: 0.2, swing: 0, genre: 'epique', ostinato: [0, 0, 1, 0, 0, 1, 0, 2], grand: 'x.....x.', petit: '...x.x.x', melodie: 0.5 }, // Dm B♭ F C
  duel: { acc: [[45, 48, 52], [41, 45, 48], [50, 53, 57], [52, 56, 59]], tempo: 0.18, swing: 0, genre: 'epique', ostinato: [0, 0, 0, 1, 0, 0, 2, 1], grand: 'x..x..x.', petit: '.x.x.xxx', melodie: 0.35, sombre: true }, // Am F Dm E
};
let nom4 = 'menu', motif4 = null;
function planifierV4() {
  chaine();
  while (musProchain < ctx.currentTime + 0.4) {
    const T = THEMES4[nom4] || THEMES4.menu, t = musProchain, nbMes = T.acc.length, mesure = Math.floor(musPas / 8) % nbMes, acc = T.acc[mesure], pas = musPas % 8;
    if (!motif4) motif4 = nouveauMotif({ melodie: T.melodie });
    if (pas === 0 && mesure === 0 && Math.floor(musPas / (8 * nbMes)) % 2 === 1) motif4 = motif4.map(n => Math.random() < 0.25 ? (Math.random() < 0.5 ? null : Math.floor(Math.random() * 4)) : n);
    const idx = motif4[(Math.floor(musPas / 8) % 2) * 8 + pas], pan = (Math.random() - 0.5) * 0.5;
    if (T.genre === 'chill') {
      const a = T.arpege[pas]; if (a !== null) guitare(hz(acc[a % acc.length] + 12), t + Math.random() * 0.012, 0.09, (a - 1.5) * 0.25); // guitare en arpèges (doigts)
      if (T.basse.includes(pas)) contrebasse(hz(acc[pas >= 5 ? 2 : 0] - 12), t, 0.16);
      if (T.balai[pas] === 'x') balai(t, 0.02, pas % 4 === 2);
      if (idx !== null && idx !== undefined && pas % 2 === 0) pianoF(hz(acc[idx % acc.length] + 24), t, 0.07, pan); // piano feutré, clairsemé
    } else {
      const o = T.ostinato[pas], racine = acc[0] - 12; // cordes graves en spiccato : la colonne vertébrale épique
      spiccato(hz(racine + (o === 1 ? 12 : o === 2 ? 7 : 0)), t, 0.09, -0.2); spiccato(hz(racine + 12 + (o === 2 ? 7 : 0)), t + 0.005, 0.05, 0.2);
      if (pas === 0) { acc.forEach(n => choeur(hz(n + 12), t, T.tempo * 8 + 0.3, T.sombre ? 0.022 : 0.018)); contrebasse(hz(acc[0] - 24), t, 0.14); }
      if (T.grand[pas] === 'x') taiko(T.sombre ? 62 : 70, t, 0.2, (Math.random() - 0.5) * 0.3);
      if (T.petit[pas] === 'x') taiko(150 + Math.random() * 20, t, 0.06, 0.35);
      if (mesure === nbMes - 1 && pas >= 6) taiko(95, t, 0.12, -0.3); // roulement de fin de phrase
      const phrase = Math.floor(musPas / (8 * nbMes)) % 2; // le cor entre une phrase sur deux (respiration)
      if (phrase === 1 && idx !== null && idx !== undefined && pas % 2 === 0) cor(hz(acc[idx % acc.length] + 12), t, T.tempo * 2.2, T.sombre ? 0.05 : 0.045, pan);
    }
    musPas++; musProchain += T.tempo * (pas % 2 ? 1 - T.swing : 1 + T.swing);
    if (musPas % 8 === 0 && themeVoulu !== nom4 && THEMES4[themeVoulu]) { // changement de moment : nette baisse, puis la nouvelle musique
      nom4 = themeVoulu; musPas = 0; motif4 = null;
      if (musiqueActive) { const g = musGain.gain, tt = musProchain; musProchain += 0.8; g.setTargetAtTime(0.01 * volMusique, tt - 0.6, 0.2); g.setTargetAtTime(0.5 * volMusique, tt + 0.9, 0.6); }
    }
  }
}
const planifier = () => (globalThis.__MUSIQUE_V1 ? planifierV1 : organique() ? planifierV4 : planifierV2)();

// 17/12 (Louis : « ajouter une musique de fond ») : MUSIQUE v3 = vrais morceaux lo-fi enregistrés, album « Winter Lofi » de
// HoliznaCC0 (CC0, domaine public, freemusicarchive.org), réencodés en MP3 96 kb/s avec Blender (~2 Mo par morceau).
// Lus en continu (pas chargés d'avance), dans un ordre au hasard, puis le suivant. Passent par musGain : volume des
// Paramètres, bouton musique et baisse pendant les jingles marchent pareil. Musique synthétisée v2 : globalThis.__MUSIQUE_SYNTH = true.
const LOFI = ['2-hour-delay', 'fire-place', 'first-snow', 'snow-drift', 'winter-blues'];
const NIVEAU_LOFI = 0.5; // (mesuré au navigateur : à 0,32 → −37 dB RMS ; à 0,5 ≈ −33 dB, comme la musique v2)
// Les morceaux n'ont pas le même volume (RMS mesuré dans Blender : de −11,7 dB pour Fire Place à −5,8 dB pour Snow Drift) :
// chacun est ramené au niveau de Fire Place.
const RMS_LOFI = { '2-hour-delay': -8.8, 'fire-place': -11.7, 'first-snow': -10.7, 'snow-drift': -5.8, 'winter-blues': -8.8 };
let lofiGain = null, lofiNiveau = NIVEAU_LOFI;
let lofi = null, lofiPiste = Math.floor(Math.random() * LOFI.length);
const lofiActif = () => !globalThis.__MUSIQUE_SYNTH && !globalThis.__MUSIQUE_V1 && !organique() && typeof Audio !== 'undefined'; // (18/12 : le lo-fi revient avec __SONS_ELECTRO)
function lofiSuivant() {
  lofiPiste = (lofiPiste + 1 + Math.floor(Math.random() * (LOFI.length - 1))) % LOFI.length; // jamais deux fois le même
  lofi.src = 'sons/musique/' + LOFI[lofiPiste] + '.mp3';
  lofiNiveau = NIVEAU_LOFI * Math.pow(10, (-11.7 - RMS_LOFI[LOFI[lofiPiste]]) / 20); if (lofiGain && !modePartie) lofiGain.gain.value = lofiNiveau;
  lofi.play().catch(() => { /* bloqué avant un geste : repartira au prochain musique() */ });
}
function lofiJouer(oui) {
  if (!oui) { if (lofi) setTimeout(() => { if (!musiqueActive) lofi.pause(); }, 1500); return; }
  if (modePartie && hybride()) return; // en partie : pas de lo-fi (musique de partie)
  if (!lofi) {
    try {
      lofi = new Audio(); lofi.preload = 'auto';
      const g = lofiGain = ctx.createGain(); g.gain.value = NIVEAU_LOFI;
      ctx.createMediaElementSource(lofi).connect(g); g.connect(musGain);
      lofi.addEventListener('ended', lofiSuivant);
      lofi.addEventListener('error', () => setTimeout(() => { if (!modePistes && musiqueActive) lofiSuivant(); }, 3000));
      // Sur téléphone, le 1er appui (pointerdown) ne compte pas toujours comme un « geste » pour lancer un son : on relance au suivant
      const relance = () => { if (coupeHorsFenetre) sonFenetre(); if (!modePistes && !coupeHorsFenetre && musiqueActive && lofiActif() && !(modePartie && hybride()) && lofi.paused) lofi.play().catch(() => {}); };
      for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(ev, relance, { passive: true });
      lofiSuivant();
    } catch { lofi = null; }
  } else if (lofi.paused) lofi.play().catch(() => {});
}
// Enregistrements acoustiques locaux. Un seul fichier à la fois, sans préchargement des autres scènes.
let modePistes = null, lecteurMusique = null;
const pistesActives = () => !globalThis.__MUSIQUE_AVANT && typeof Audio !== 'undefined';

function reglerPiste(lecteur, niveau, constante) {
  const t = ctx.currentTime, g = lecteur.gain.gain;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(niveau, t, constante);
}

// 24/12 (Louis : « la musique du jeu, elle est un peu insupportable… quelque chose de très lisse, de très chill ») : quatre ambiances maison d'environ
// 5 minutes, composées par outils/musique/composer.mjs (page d'écoute : ecoute-musique.html). Anciennes (Bach) : globalThis.__MUSIQUE_BACH = true.
// Un seul morceau chargé à la fois ; en revenant à une ambiance, elle reprend où elle s'était arrêtée au lieu de rejouer toujours son début.
// 26/12 (Louis : « refaire un peu la musique de l'accueil […] un peu plus agréable, un peu plus douce ») : nouveau morceau d'accueil. Ancien : globalThis.__MUSIQUE_ACCUEIL_AVANT = true.
const PISTES_CALMES = { menu: globalThis.__MUSIQUE_ACCUEIL_AVANT ? 'accueil' : 'accueil-doux', atelier: 'atelier', partie: 'manche', duel: 'duel' };
const fichierPiste = nom => 'sons/musique/' + (globalThis.__MUSIQUE_BACH ? 'acoustique-' + nom : 'calme-' + PISTES_CALMES[nom]) + '.mp3';
function actualiserPiste() {
  const l = lecteurMusique;
  clearTimeout(l.transition);
  l.transition = null;
  if (!l.voulue || coupeHorsFenetre) {
    if (coupeHorsFenetre) { l.audio.pause(); return; }
    reglerPiste(l, 0, 0.06);
    l.transition = setTimeout(() => { l.transition = null; l.audio.pause(); }, 320);
    return;
  }
  const charger = () => {
    l.transition = null;
    if (l.nom) l.positions[l.nom] = l.audio.currentTime;
    l.nom = themeVoulu;
    l.gain.gain.cancelScheduledValues(ctx.currentTime); l.gain.gain.setValueAtTime(0, ctx.currentTime);
    l.audio.src = fichierPiste(l.nom);
    l.audio.play().catch(() => { /* on réessaie au prochain geste si nécessaire */ });
  };
  if (l.nom === themeVoulu) {
    if (l.audio.paused) l.audio.play().catch(() => {});
    else reglerPiste(l, 1, 0.18);
  } else if (l.audio.paused) charger();
  else {
    // Sortie d'une partie vers le menu : coupure nette (demande de Louis du 17/12). Partout ailleurs : fondu doux d'environ une seconde.
    const net = globalThis.__MUSIQUE_BACH || (themeVoulu === 'menu' && l.nom !== 'atelier');
    reglerPiste(l, 0, net ? 0.06 : 0.3);
    l.transition = setTimeout(charger, net ? 360 : 1200);
  }
}

function musiqueAcoustique(oui) {
  if (!lecteurMusique && oui) {
    try {
      const audio = new Audio(), gain = ctx.createGain();
      audio.preload = 'none';
      audio.loop = true;
      gain.gain.value = 0;
      ctx.createMediaElementSource(audio).connect(gain); gain.connect(musGain);
      const l = lecteurMusique = { audio, gain, nom: null, voulue: false, transition: null, positions: {} };
      audio.addEventListener('loadedmetadata', () => { const p = l.positions[l.nom]; if (p > 1 && p < audio.duration - 8 && !globalThis.__MUSIQUE_BACH) audio.currentTime = p; });
      audio.addEventListener('playing', () => {
        if (l.voulue && !coupeHorsFenetre && l.nom === themeVoulu) reglerPiste(l, 1, globalThis.__MUSIQUE_BACH ? 0.18 : 0.6);
      });
      const relance = () => {
        if (coupeHorsFenetre) sonFenetre();
        if (l.voulue && !coupeHorsFenetre && l.audio.paused && l.transition === null && !l.audio.error) actualiserPiste();
      };
      for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(ev, relance, { passive: true });
    } catch { return; }
  }
  if (lecteurMusique && lecteurMusique.voulue !== oui) {
    lecteurMusique.voulue = oui;
    actualiserPiste();
  }
}

export const musiqueEnCours = () => {
  if (modePistes) return lecteurMusique && !lecteurMusique.audio.paused ? lecteurMusique.nom : null;
  return lofi && !lofi.paused ? LOFI[lofiPiste] : null;
};

export function musique(oui = musiqueActive) {
  if (!ctx) return;
  if (!musGain) { musGain = ctx.createGain(); musGain.gain.value = 0; musGain.connect(bus); }
  musGain.gain.setTargetAtTime(oui ? 0.5 * volMusique : 0, ctx.currentTime, 0.6);
  const pistes = pistesActives();
  if (modePistes !== pistes) {
    modePistes = pistes;
    if (pistes) {
      clearInterval(musTimer); musTimer = null;
      clearTimeout(bascule);
      lofi?.pause();
    } else {
      musiqueAcoustique(false);
      if (hybride()) basculerMusique2(themeVoulu === 'partie' || themeVoulu === 'duel');
    }
  }
  if (pistes) { musiqueAcoustique(oui); return; }
  if (lofiActif() && !(modePartie && hybride())) { lofiJouer(oui); return; } // (en partie, mode hybride : la musique synthétisée ci-dessous)
  if (oui && !musTimer) { musProchain = ctx.currentTime + 0.1; musTimer = setInterval(planifier, 100); }
  if (!oui && musTimer) setTimeout(() => { if (!musiqueActive) { clearInterval(musTimer); musTimer = null; } }, 1500);
}
export function basculerMusique() {
  musiqueActive = !musiqueActive;
  try { localStorage.setItem('tc2-musique', musiqueActive ? 'oui' : 'non'); } catch { /* rien */ }
  musique(musiqueActive);
  return musiqueActive;
}

// ================================================================ 16/12 (Louis) : « un jeu joli, avec une ambiance, des musiques
// d'ambiance, des bruitages selon les pièces (selon la couronne, des bruitages différents) ». Tout est SYNTHÉTISÉ (aucun fichier).

// ---------------------------------------------------------------- 1) Chocs : le son vient de la MATIÈRE de la couronne (règle 5)
// [fréquence de base, partiels [rapport, volume, durée], bruit de frappe [f0, f1, volume], extra]
const MATIERES = {
  acier: { f: 520, p: [[1, 1, 0.35], [2.32, 0.55, 0.22], [4.1, 0.35, 0.12], [6.8, 0.2, 0.07]], b: [6000, 2500, 0.8] },
  blinde: { f: 210, p: [[1, 1, 0.55], [2.05, 0.5, 0.3], [3.4, 0.3, 0.16]], b: [2600, 700, 1] }, // plaques épaisses : « bong » grave
  fonte: { f: 150, p: [[1, 1, 0.18], [2.6, 0.4, 0.1]], b: [1800, 500, 1.3] }, // fonte : sourd, mat
  pierre: { f: 330, p: [[1, 0.7, 0.07], [2.9, 0.3, 0.05]], b: [3200, 1100, 1.6] }, // galet : « toc » sec de caillou
  roulement: { f: 600, p: [[1, 0.8, 0.3], [2.4, 0.4, 0.18], [5.2, 0.25, 0.1]], b: [7000, 3000, 0.6], extra: 'billes' }, // + cliquetis des billes
  lame: { f: 1350, p: [[1, 0.8, 0.7], [2.76, 0.35, 0.45], [5.4, 0.15, 0.3]], b: [4000, 9000, 0.7] }, // « shing » de lame
  laiton: { f: 370, p: [[1, 1, 0.8], [2.0, 0.45, 0.5], [3.0, 0.25, 0.3]], b: [3000, 1200, 0.5] }, // anneau massif : cloche chaude
  breloques: { f: 1900, p: [[1, 0.5, 0.25]], b: [8000, 5000, 0.4], extra: 'breloques' }, // amulettes qui tintent
  alu: { f: 980, p: [[1, 0.9, 0.16], [2.7, 0.4, 0.09]], b: [8000, 4000, 0.6] }, // léger, clair
  bois: { f: 240, p: [[1, 0.9, 0.09], [2.3, 0.35, 0.05]], b: [1400, 800, 1.4], onde: 'triangle' }, // épines de bois : « toc »
  os: { f: 760, p: [[1, 0.7, 0.06], [3.1, 0.3, 0.04]], b: [5000, 2500, 1.1] }, // crocs : claquement sec
  chaine: { f: 1100, p: [[1, 0.6, 0.12]], b: [6000, 3000, 0.7], extra: 'maillons' }, // maillons qui cliquettent
  verre: { f: 2600, p: [[1, 0.8, 0.55], [2.7, 0.4, 0.35], [5.4, 0.2, 0.2]], b: [10000, 7000, 0.5] }, // prisme : « gling » de verre
  or: { f: 1760, p: [[1, 1, 0.6], [2.4, 0.4, 0.35], [1.5, 0.5, 0.45]], b: [7000, 4000, 0.4] }, // pièces d'or qui sonnent
  cuivre: { f: 610, p: [[1, 0.8, 0.3], [2.2, 0.35, 0.18]], b: [5000, 2000, 0.6], extra: 'gresil' }, // bobine : + grésillement
  canif: { f: 1650, p: [[1, 0.7, 0.1], [2.3, 0.4, 0.07]], b: [5200, 3000, 1], extra: 'maillons' }, // ressort de canif : clac net, puis petit cliquetis
  eventail: { f: 420, p: [[1, 0.35, 0.05], [2.4, 0.15, 0.03]], b: [2600, 5200, 1.3], extra: 'maillons' }, // papier et brins de bois : froissement sec, presque pas de note
  faux: { f: 880, p: [[1, 0.8, 0.9], [2.76, 0.45, 0.6], [5.4, 0.15, 0.4]], b: [5000, 9500, 0.6] }, // longue lame : « shing » plus grave et plus long que la couronne à lames
  masselottes: { f: 340, p: [[1, 0.9, 0.2], [2.4, 0.4, 0.11]], b: [3600, 1400, 0.7], extra: 'maillons' }, // poids de laiton sur ressorts : choc mat, puis petit cliquetis
  soie: { f: 200, p: [[1, 0.5, 0.08]], b: [900, 400, 1.2], onde: 'triangle' }, // fils : choc étouffé
  ceramique: { f: 1300, p: [[1, 0.8, 0.22], [2.9, 0.4, 0.12]], b: [7000, 3500, 0.9] }, // tirelire : « tink » de céramique
  cafard: { f: 170, p: [[1, 0.4, 0.05]], b: [1500, 500, 1.5], onde: 'triangle' }, // carapace d'insecte : « crac » mou
};
export const MATIERE_COURONNE = {
  'couronne-standard': 'acier', 'couronne-large': 'acier', 'couronne-dents': 'acier', 'couronne-bouclier': 'blinde', 'couronne-broyeuse': 'fonte',
  'couronne-galet': 'pierre', 'couronne-roulement': 'roulement', 'couronne-lames': 'lame', 'couronne-inertie': 'laiton', 'couronne-amulettes': 'breloques',
  'couronne-rempart': 'blinde', 'couronne-cerceau': 'alu', 'couronne-epines': 'bois', 'couronne-crocs': 'os', 'couronne-chaine': 'chaine',
  'couronne-prisme': 'verre', 'couronne-or': 'or', 'couronne-bobinee': 'cuivre', 'couronne-ailettes': 'alu', 'couronne-tisseuse': 'soie', 'couronne-tirelire': 'ceramique',
  'couronne-masselottes': 'masselottes',
  'couronne-canif': 'canif', 'couronne-eventail': 'eventail', 'couronne-faucheuse': 'faux', // 27/12 : couronnes à lames
};
function frappe(mat, force, t, o, vol = 1) {
  const m = MATIERES[mat] || MATIERES.acier, v = Math.min(0.5, 0.1 + force * 0.33) * vol, f = m.f * (0.94 + Math.random() * 0.12) * (1 - force * 0.18);
  for (const [k, a, d] of m.p) ton(f * k, t, d + force * 0.15, v * a, m.onde || 'sine', o);
  souffle(t, 0.05 + force * 0.03, v * m.b[2] * 0.8, m.b[0], m.b[1], o, 0.8);
  if (m.extra === 'billes') for (let i = 0; i < 5; i++) ton(4200 + Math.random() * 1800, t + 0.02 + i * 0.022, 0.03, v * 0.25, 'sine', o);
  if (m.extra === 'breloques') for (let i = 0; i < 4; i++) ton(1500 + Math.random() * 1600, t + i * 0.045, 0.3, v * 0.35, 'sine', o);
  if (m.extra === 'maillons') for (let i = 0; i < 6; i++) souffle(t + i * 0.03, 0.025, v * 0.6, 5000 + Math.random() * 3000, 3000, o, 5);
  if (m.extra === 'gresil') for (let i = 0; i < 6; i++) ton(2000 + Math.random() * 3000, t + 0.03 + i * 0.018, 0.015, v * 0.3, 'square', o);
}
// Choc entre deux toupies : chaque couronne sonne avec SA matière ; contre un cafard : la couronne + la carapace
sfx.choc = (force = 0.5, pan = 0, couronneA, couronneB) => {
  if (!ctx || !pret('metal', 0.04)) return;
  try {
    const t = ctx.currentTime, o = sortie(pan);
    // L'entraînement additionne la couronne et le mannequin, avec une force pouvant atteindre 1.
    const niveau = couronneB === 'cafard' && !globalThis.__MIX_BUREAUX_AVANT ? 0.26 : 1;
    frappe(MATIERE_COURONNE[couronneA] || 'acier', force, t, o, couronneB ? 0.7 * niveau : 1);
    if (couronneB) frappe(couronneB === 'cafard' ? 'cafard' : MATIERE_COURONNE[couronneB] || 'acier', force, t + 0.004, o, 0.7 * niveau);
  } catch { /* silence */ }
};

// ---------------------------------------------------------------- Gobelins (24/12, Louis : « rajouter des bruits pour les gobelins »)
// Une voix par espèce, fabriquée ici (aucun fichier, aucune licence) : cordes vocales (impulsion adoucie, tremblée, un peu rauque) → trois filtres
// de voyelles qui glissent (« ou » → « i » = ouille). Chaque réplique est calculée UNE fois dans un tampon, puis rejouée en variant de ±6 %.
// Anciens bruits de cafards : globalThis.__BRUITS_CAFARDS = true (et toujours quand les cafards sont dessinés : ?gobelins=0).
// f : hauteur (Hz), k : taille de la gorge (petit gobelin = voyelles plus aiguës), d : longueur, r : voix rauque, s : souffle
const ESPECES_VOIX = {
  cafard: { f: 290, k: 1.25, d: 1, r: 0.3, s: 0.12 }, gros: { f: 118, k: 0.86, d: 1.3, r: 0.45, s: 0.1 }, blinde: { f: 196, k: 1.02, d: 1.05, r: 0.3, s: 0.1, casque: true },
  coureur: { f: 465, k: 1.5, d: 0.68, r: 0.12, s: 0.16 }, araignee: { f: 236, k: 1.16, d: 1, r: 0.65, s: 0.26 },
};
const VOYELLES = { a: [750, 1250, 2550], ou: [320, 800, 2300], i: [290, 2200, 3000], e: [420, 1950, 2600], o: [480, 900, 2400], eu: [400, 1450, 2350] };
// Une réplique = des syllabes [durée, voyelle de départ, voyelle d'arrivée, hauteur au début, au milieu, à la fin, silence après, rauque en plus]
const hihi = (n, v, d, trou, h0, h1) => Array.from({ length: n }, (_, i) => { const h = h0 + (h1 - h0) * i / (n - 1); return [d, v, v, h * 1.08, h, h * 0.88, trou]; });
const REPLIQUES = {
  touche: [[[0.2, 'ou', 'i', 1, 1.35, 1]], [[0.17, 'a', 'i', 1.3, 1.2, 0.85]], [[0.12, 'eu', 'ou', 0.95, 0.8, 0.62, 0, 0.3]]], // ouille, aïe, hmpf
  ecrase: [[[0.34, 'ou', 'a', 1.1, 1.75, 0.55]], [[0.17, 'i', 'e', 1.75, 1.6, 1.15, 0.015], [0.14, 'o', 'ou', 0.95, 0.72, 0.5]], [[0.32, 'a', 'eu', 1.45, 1.15, 0.5, 0, 0.3]]], // ouaaah, hiii-ouf, aaargl
  ricane: [hihi(4, 'e', 0.07, 0.05, 1.25, 0.95), hihi(5, 'i', 0.055, 0.045, 1.5, 1.15), [[0.12, 'a', 'eu', 1.1, 1, 0.8, 0.06, 0.3], [0.14, 'a', 'eu', 1, 0.9, 0.7, 0, 0.3]]], // hé hé hé, hi hi hi, gnark gnark
  arrive: [[[0.09, 'i', 'ou', 1.1, 1.3, 1.3], [0.18, 'ou', 'ou', 1.65, 1.55, 1.15]], [[0.11, 'o', 'o', 1.1, 1.5, 1.25]]], // youhou, hop
};
const TAUX_VOIX = 22050;
function calculerVoix(e, rep, graine) { // → Float32Array, crête à 1
  let g = graine * 7919 + 13; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647 * 2 - 1;
  const sr = TAUX_VOIX, trou = x => Math.round((x[6] || 0) * e.d * sr), long = x => Math.round(x[0] * e.d * sr);
  const n = rep.reduce((a, x) => a + long(x) + trou(x), 0) + Math.round(0.03 * sr), brut = new Float32Array(n), out = new Float32Array(n);
  const etat = [0, 1, 2].map(() => ({ x1: 0, x2: 0, y1: 0, y2: 0, b: 0, a1: 0, a2: 0 })), poids = [1, 0.75, 0.4], Q = [5, 8, 9];
  let deb = 0, phase = 0, sub = 0, lisse = 0, derive = 0;
  for (const syl of rep) {
    const [, va, vb, h0, h1, h2, , r2 = 0] = syl, N = long(syl), rauque = Math.min(0.85, e.r + r2);
    for (let i = 0; i < N; i++) {
      const u = i / N, h = u < 0.4 ? h0 + (h1 - h0) * u / 0.4 : h1 + (h2 - h1) * (u - 0.4) / 0.6;
      derive = derive * 0.995 + alea() * 0.004; // la voix tremble un peu : jamais une note de machine
      const f = e.f * h * (1 + derive);
      phase += f / sr; if (phase >= 1) phase -= 1; sub += f / 2 / sr; if (sub >= 1) sub -= 1;
      const glotte = phase < 0.6 ? Math.sin(Math.PI * phase / 0.6) ** 2 * (phase < 0.42 ? 1 : 1 - (phase - 0.42) / 0.18) : 0;
      const env = Math.min(1, i / (0.025 * sr)) * Math.min(1, (N - i) / (0.045 * sr)), sous = 1 - rauque * (0.5 + 0.5 * Math.sin(2 * Math.PI * sub));
      const src = (glotte * sous + alea() * e.s * (0.35 + (u < 0.15 ? 0.6 : 0))) * env;
      brut[deb + i] = src - lisse; lisse = src; // rayonnement des lèvres
      if (i % 32 === 0) etat.forEach((q, j) => {
        const w = 2 * Math.PI * Math.min(9500, e.k * (VOYELLES[va][j] + (VOYELLES[vb][j] - VOYELLES[va][j]) * Math.min(1, u * 1.3))) / sr, al = Math.sin(w) / (2 * Q[j]);
        q.b = al / (1 + al); q.a1 = -2 * Math.cos(w) / (1 + al); q.a2 = (1 - al) / (1 + al);
      });
      filtrer(deb + i);
    }
    const fin = deb + N + trou(syl); for (let i = deb + N; i < fin; i++) filtrer(i);
    deb = fin;
  }
  for (let i = deb; i < n; i++) filtrer(i);
  function filtrer(i) {
    const x = brut[i]; let y = 0;
    etat.forEach((q, j) => { const v = q.b * (x - q.x2) - q.a1 * q.y1 - q.a2 * q.y2; q.x2 = q.x1; q.x1 = x; q.y2 = q.y1; q.y1 = v; y += v * poids[j]; });
    out[i] = y;
  }
  if (e.casque) { const D = Math.round(0.0021 * sr); for (let i = D; i < n; i++) out[i] += out[i - D] * 0.5; } // le blindé parle dans son casque
  let c = 1e-6; for (const x of out) c = Math.max(c, Math.abs(x));
  for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] / c * 1.6) / Math.tanh(1.6);
  return out;
}
// Petits objets : partiels [fréquence, force, durée, départ] + claquements de bruit [départ, durée, force, douceur 0-1]
function calculerObjet(duree, partiels, claques = [], graine = 1) {
  let g = graine * 104729 + 7; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const sr = 44100, n = Math.round(duree * sr), out = new Float32Array(n);
  for (const [f, a, d, t0 = 0] of partiels) for (let i = Math.round(t0 * sr), k = 0; i < n; i++, k++) { const t = k / sr; out[i] += a * Math.min(1, t / 0.006) * Math.exp(-5 * t / d) * Math.sin(2 * Math.PI * f * t); }
  for (const [t0, d, a, doux] of claques) { let l = 0; for (let i = Math.round(t0 * sr), k = 0; i < n && k < d * sr; i++, k++) { l = l * doux + (alea() * 2 - 1) * (1 - doux); out[i] += a * l * Math.min(1, k / (0.004 * sr)) * Math.exp(-5 * k / (d * sr)); } }
  let c = 1e-6; for (const x of out) c = Math.max(c, Math.abs(x));
  const fin = Math.round(0.01 * sr); for (let i = 0; i < n; i++) out[i] = out[i] / c * Math.min(1, (n - i) / fin);
  return out;
}
const pieceOr = (t0, f, a = 1) => [[f, a, 0.16, t0], [f * 1.52, a * 0.6, 0.11, t0], [f * 2.31, a * 0.3, 0.06, t0]]; // une pièce qui rebondit
const OBJETS_GOB = {
  pieces: [[0.03, 0.1, 0.15], [0.02, 0.08, 0.17, 0.22], [0.04, 0.13]].map((ts, v) => () => calculerObjet(0.42, ts.flatMap((t0, i) => pieceOr(t0, [3150, 3720, 3400, 4100][(i + v) % 4], 1 - i * 0.2)))),
  or: [0, 1].map(v => () => calculerObjet(0.95, [...[1568, 1976, 2349, 3136].flatMap((f, i) => [[f, 0.8, 0.6, i * 0.055], [f * 2.76, 0.18, 0.2, i * 0.055]]), ...[0.27, 0.34, 0.39, 0.47].flatMap((t0, i) => pieceOr(t0, [3400, 3900, 3150, 4200][(i + v) % 4], 0.45 - i * 0.07))])), // doré : petite gamme de clochettes d'or + pluie de pièces
  orPetit: [() => calculerObjet(0.4, [[1976, 0.8, 0.35], [2637, 0.6, 0.3, 0.05], [1976 * 2.76, 0.15, 0.12]])],
  armure: [540, 610].map((f, v) => () => calculerObjet(0.34, [[f, 0.7, 0.28], [f * 1.83, 0.6, 0.22], [f * 2.94, 0.45, 0.15], [f * 4.4, 0.25, 0.09]], [[0, 0.02, 0.8, 0.2]], v + 3)), // tôle de l'armure
  piege: [0, 1].map(v => () => calculerObjet(0.3, [[1180 + v * 90, 0.35, 0.12, 0.05], [2630, 0.25, 0.08, 0.05], [310, 0.7, 0.07, 0.052], [90 * 8, 0.12, 0.05]], [[0, 0.015, 0.35, 0.3], [0.05, 0.035, 1.6, 0.35]], v + 5)), // clic du ressort, puis les mâchoires claquent
  pouf: [0, 1].map(v => () => calculerObjet(0.16, [[118 + v * 14, 0.8, 0.12]], [[0, 0.09, 2.4, 0.93]], v + 9)), // corps mou qui touche la table
};
const cacheGob = new Map(), dernierChoix = {};
function tamponGob(cle, sr, calcul) {
  if (!cacheGob.has(cle)) { const d = calcul(), b = ctx.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); cacheGob.set(cle, b); }
  return cacheGob.get(cle);
}
function auHasard(cle, n) { let i = Math.floor(Math.random() * n); if (n > 1 && i === dernierChoix[cle]) i = (i + 1) % n; dernierChoix[cle] = i; return i; } // jamais deux fois de suite la même
const voixGob = (type, action, i) => tamponGob(`${type}-${action}-${i}`, TAUX_VOIX, () => calculerVoix(ESPECES_VOIX[type], REPLIQUES[action][i], i + 1 + type.length));
const objetGob = (nom, i) => tamponGob(nom + i, 44100, OBJETS_GOB[nom][i]);
// Calculées petit à petit après l'activation du son (une par pause), pour ne jamais ralentir une image pendant la manche
function prechaufferGobelins() {
  const l = []; if (!gobelinsSonores()) return;
  for (const nom in OBJETS_GOB) OBJETS_GOB[nom].forEach((_, i) => l.push(() => objetGob(nom, i)));
  for (const a of ['ecrase', 'touche', 'arrive', 'ricane']) for (const type in ESPECES_VOIX) REPLIQUES[a].forEach((_, i) => l.push(() => voixGob(type, a, i)));
  const suite = () => { try { l.shift()?.(); } catch { return; } if (l.length) setTimeout(suite, 25); };
  setTimeout(suite, 800);
}
// Limite : 5 cris et 5 petits bruits à la fois ; plus il y en a, plus chacun est discret. Au-delà, le bruit est sauté (les dorés passent toujours).
// 24/12 soir (Louis : « faut pas non plus qu'il soit trop fort… un peu un bruit de fond ») : tous les gobelins passent par UN groupe, sous la musique.
// NIVEAU_GOB = le réglage unique : à recaler si la musique change (mesurerFond() donne l'écart). Cible : 6 à 10 dB sous la musique.
// Le groupe a un limiteur (30 gobelins ne sonnent pas plus fort qu'un seul) et un filtre qui retire les aigus. Le doré a sa propre entrée, un peu au-dessus.
const NIVEAU_GOB = 0.04, DORE_GOB = 4;
let groupeGob = null;
function entreeGob(dore) {
  if (!groupeGob) {
    const niveau = ctx.createGain(), limite = ctx.createDynamicsCompressor(), doux = ctx.createBiquadFilter(), or = ctx.createGain(), douxOr = ctx.createBiquadFilter();
    limite.threshold.value = -24; limite.knee.value = 6; limite.ratio.value = 12; limite.attack.value = 0.008; limite.release.value = 0.25;
    doux.type = douxOr.type = 'lowpass'; doux.frequency.value = 2400; douxOr.frequency.value = 4200; doux.Q.value = douxOr.Q.value = 0.5;
    doux.connect(limite); limite.connect(niveau); douxOr.connect(or); or.gain.value = DORE_GOB; or.connect(niveau); niveau.connect(gain);
    niveau.gain.value = 0; groupeGob = { niveau, doux, douxOr };
  }
  // Musique baissée (sous 60 %, le réglage par défaut) ou coupée : les gobelins baissent aussi (jusqu'à moitié), pour ne pas paraître forts dans le silence
  groupeGob.niveau.gain.setValueAtTime(NIVEAU_GOB * (0.5 + 0.5 * Math.min(1, musiqueActive ? volMusique / 0.6 : 0)), ctx.currentTime);
  return dore ? groupeGob.douxOr : groupeGob.doux;
}
const enCours = { voix: [], objet: [] }, MAX_GOB = { voix: 5, objet: 5 };
function jouerGob(genre, b, vol, pan, vitesse, delai = 0, toujours = false) {
  const t = ctx.currentTime, l = enCours[genre] = enCours[genre].filter(f => f > t);
  if (l.length >= MAX_GOB[genre] && !toujours) return;
  jouerTampon(b, t + delai, vol / Math.sqrt(1 + l.length), entreeGob(toujours), vitesse * (0.94 + Math.random() * 0.12), Math.max(-1, Math.min(1, pan)));
  l.push(t + delai + b.duration / vitesse);
}
const direGob = (type, action, vol, pan, vitesse = 1, delai = 0, toujours = false) => jouerGob('voix', voixGob(type, action, auHasard(type + action, REPLIQUES[action].length)), vol, pan, vitesse, delai, toujours);
const objGob = (nom, vol, pan, vitesse = 1, delai = 0, toujours = false) => jouerGob('objet', objetGob(nom, auHasard(nom, OBJETS_GOB[nom].length)), vol, pan, vitesse, delai, toujours);
const gobelinsSonores = () => { if (globalThis.__BRUITS_CAFARDS || globalThis.__CAFARDS_DESSIN) return false; try { return localStorage.getItem('tc2-cafards-dessin') !== '1'; } catch { return true; } };
let comboGob = 1; // les pièces montent avec le combo, comme l'ancien bruit
// action : touche, ecrase, arrive, atterrit, ricane, piege ; type : clé de l'espèce (data/cafards.js)
sfx.gobelin = (action, type = 'cafard', dore = false, pan = 0) => {
  if (!ctx || !gobelinsSonores() || !ESPECES_VOIX[type]) return;
  try {
    const gros = type === 'gros';
    switch (action) {
      case 'touche': if (!pret('gobTouche', 0.09)) return; direGob(type, 'touche', 0.2, pan); if (type === 'blinde') objGob('armure', 0.13, pan); if (dore) objGob('orPetit', 0.12, pan); break;
      case 'ecrase':
        if (!pret('gobEcrase', 0.045) && !dore) return;
        direGob(type, 'ecrase', dore ? 0.2 : 0.3, pan, 1, 0, dore);
        if (dore) objGob('or', 0.24, pan, 1, 0, true); else objGob('pieces', 0.15, pan, comboGob, 0.06);
        objGob('pouf', gros ? 0.3 : 0.18, pan, gros ? 0.7 : 1); if (type === 'blinde') objGob('armure', 0.17, pan, 0.9); if (type === 'araignee') objGob('piege', 0.13, pan, 1, 0.09);
        break;
      case 'arrive': if (pret('gobArrive', 0.5)) direGob(type, 'arrive', 0.13, pan); break;
      case 'atterrit': if (!pret('gobAtterrit', 0.07)) return; objGob('pouf', gros ? 0.2 : 0.11, pan, gros ? 0.7 : 1.15); if (type === 'blinde') objGob('armure', 0.05, pan, 1.1); break;
      case 'ricane': if (pret('gobRicane', 8)) direGob(type, 'ricane', 0.07, pan); break;
      case 'piege': if (pret('gobPiege', 1.4)) objGob('piege', 0.16, pan); break;
    }
  } catch { /* silence */ }
};
// Suivi des gobelins, appelé à chaque image par la boucle du jeu : UN seul appel suffit à entendre l'espèce, le côté, l'atterrissage, le piège posé
// et les ricanements. Tant qu'il n'est pas branché, sonGobelin() ci-dessous traduit les anciens appels (espèce devinée).
const vusGob = new WeakMap(); let suiviGob = -9, prochainRire = 0;
sfx.gobelins = (liste, rayon = 0.35, enJeu = true) => // enJeu = false (boutique, bilan) : ni ricanement ni piège
  {
  if (!ctx || !gobelinsSonores()) return;
  try {
    const t = ctx.currentTime, reprise = t - suiviGob > 1; suiviGob = t;
    if (reprise) prochainRire = t + 6 + Math.random() * 8;
    const rieurs = [];
    for (const c of liste) {
      const v = vusGob.get(c), pan = 0.8 * c.x / rayon, dire = a => sfx.gobelin(a, c.type, c.dore, pan);
      if (v) {
        if (c.mort) { if (!v.mort) dire('ecrase'); }
        else if (c.flash > v.flash + 0.3) dire('touche');
        else if (v.chute > 0 && c.chute <= 0) dire('atterrit');
        else if (enJeu && c.toileT > v.toileT + 1) dire('piege');
        v.mort = c.mort; v.flash = c.flash; v.chute = c.chute; v.toileT = c.toileT;
      } else vusGob.set(c, { mort: c.mort, flash: c.flash, chute: c.chute, toileT: c.toileT });
      if (!c.mort && c.chute <= 0 && !c.t?.fixe) rieurs.push(dire);
    }
    if (!enJeu) prochainRire = Math.max(prochainRire, t + 6); else if (t > prochainRire && rieurs.length) { prochainRire = t + 14 + Math.random() * 14; rieurs[Math.floor(Math.random() * rieurs.length)]('ricane'); } // rare et irrégulier
  } catch { /* silence */ }
};
// Les appels existants de match.js : écrasé ('ecrase', 'gros', ou 'piece' à 0,7 = doré), touché ('toc' 0,35 / 1,3), arrivée d'une vague ('chute' 0,4).
// La chute de la TOUPIE ('chute' 0,6), l'achat en boutique ('piece' sans réglage) et les clics gardent leur son. Renvoie true si le gobelin s'en charge.
function sonGobelin(nom, volume, hauteur, pan) {
  const action = nom === 'ecrase' || nom === 'gros' || (nom === 'piece' && volume === 0.7) ? 'ecrase' : nom === 'toc' && volume === 0.35 && hauteur === 1.3 ? 'touche' : nom === 'chute' && volume === 0.4 ? 'arrive' : null;
  if (!action || !ctx || !gobelinsSonores()) return false;
  if (action === 'ecrase') comboGob = hauteur;
  if (action === 'arrive') { sfx.gobelin('arrive'); return true; }
  if (ctx.currentTime - suiviGob > 1) sfx.gobelin(action, nom === 'gros' ? 'gros' : 'cafard', nom === 'piece', pan); // sinon le suivi le dit, avec la bonne espèce
  return true;
}

// 17/12 (Louis : « si je clique sur les crayons, ça les fait bouger ») : bruit des objets du décor quand on clique dessus.
// matiere : une des MATIERES ci-dessus, ou papier (froissement), plante (bruissement), caoutchouc (« boing » mou), plastique (règle qui vibre).
Object.assign(MATIERES, { caoutchouc: { f: 160, p: [[1, 0.6, 0.12]], b: [700, 300, 0.8], onde: 'triangle' }, plastique: { f: 820, p: [[1, 0.7, 0.1], [2.1, 0.3, 0.06]], b: [4000, 2000, 0.7] } });
sfx.decor = (matiere = 'bois', force = 0.5, pan = 0, delai = 0) => {
  if (!ctx) return;
  try {
    const t = ctx.currentTime + delai, v = 0.05 + force * 0.05;
    // (17/12) vrai bruitage enregistré selon la matière ; la plante garde son bruissement synthétisé
    const E = { bois: 'bois', acier: 'metalLeger', fonte: 'metalLeger', laiton: 'metalLeger', alu: 'metalLeger', cuivre: 'metalLeger', plastique: 'plastique', ceramique: 'verreLeger', verre: 'verreLeger', papier: 'papier', caoutchouc: 'mou' }[matiere];
    if (ambNappe?.detail) {
      const o = sortie(pan, ambNappe.g);
      const variation = 0.94 + Math.random() * 0.12;
      const hauteur = matiere === 'fonte' ? 0.74 : matiere === 'alu' ? 1.13 : 1;
      const joue = E && ech(E, { volume: (0.14 + force * 0.13) * variation, hauteur, delai, vers: o });
      if (matiere === 'plante' || matiere === 'papier') {
        const plante = matiere === 'plante', f = plante ? 2900 : 2100;
        souffle(t, 0.26, v * variation * (joue ? 0.55 : 1.6), f, f * 1.5, o, 0.8, 0.035);
        souffle(t + 0.11, 0.31, v * variation * 0.85, f * 1.6, f * 0.75, o, 1, 0.026);
      } else {
        // Le second contact est celui de l'objet qui retombe sur le plateau ou l'établi.
        frappe(matiere, force * 0.6, t, o, joue ? 0.14 : 0.45);
        souffle(t + 0.07 + Math.random() * 0.06, 0.09, v * variation * 0.82,
          ambId === 'bois' ? 920 : 1550, 420, o, 1.1, 0.007);
      }
      return;
    }
    if (E && ech(E, { volume: 0.35 + force * 0.5, hauteur: matiere === 'fonte' ? 0.8 : 1, pan, delai })) return;
    const o = sortie(pan);
    if (matiere === 'papier') { souffle(t, 0.18, v * 2.2, 2500, 6000, o, 0.9); souffle(t + 0.12, 0.14, v * 1.4, 5000, 2500, o, 0.9); return; }
    if (matiere === 'plante') { for (let i = 0; i < 7; i++) souffle(t + i * 0.035 + Math.random() * 0.02, 0.05, v * 1.3, 3000 + Math.random() * 3000, 1800, o, 1.5); return; }
    if (matiere === 'caoutchouc') { ton(190, t, 0.16, v * 1.6, 'triangle', o, 120); souffle(t, 0.04, v, 900, 500, o, 1); return; }
    if (matiere === 'plastique') { ton(140, t, 0.45, v * 1.2, 'triangle', o, 90); frappe('plastique', force, t, o, 0.6); return; }
    frappe(matiere, force * 0.6, t, o, 0.55);
  } catch { /* silence */ }
};

// ---------------------------------------------------------------- 2) Lancer : la signature de l'ÂME (ce qu'on voit sur la toupie s'entend)
sfx.ame = (forme) => {
  if (!ctx || !forme || !pret('ame', 0.3)) return;
  try {
    const t = ctx.currentTime + 0.12, o = sortie(), v = 0.06;
    switch (forme) {
      case 'tesla': for (let i = 0; i < 9; i++) ton(1500 + Math.random() * 4000, t + i * 0.025, 0.02, v, 'square', o); souffle(t, 0.3, v * 1.5, 6000, 3000, o, 2); break; // grésillement
      case 'flamme': case 'phenix': souffle(t, 0.5, v * 2.4, 700, 2500, o, 0.6); for (let i = 0; i < 6; i++) souffle(t + 0.05 + Math.random() * 0.4, 0.02, v * 1.6, 3000, 2000, o, 4); break; // « fwoosh » + crépitement
      case 'ruche': { const g = ctx.createGain(); g.connect(o); ton(220, t, 0.6, v * 0.8, 'sawtooth', g, 235); ton(330, t + 0.05, 0.5, v * 0.4, 'sawtooth', g, 345); break; } // bourdonnement
      case 'dragon': ton(110, t, 0.6, v * 1.4, 'sawtooth', o, 70); souffle(t, 0.5, v * 1.6, 600, 200, o, 0.8); break; // grondement
      case 'cyclone': souffle(t, 0.7, v * 2, 300, 2500, o, 1.5); break; // vent qui monte
      case 'sangsue': ton(300, t, 0.18, v, 'sine', o, 120); souffle(t, 0.15, v, 900, 400, o, 3); break; // succion
      case 'coeur': ton(70, t, 0.12, v * 2.5, 'sine', o, 50); ton(70, t + 0.22, 0.12, v * 2, 'sine', o, 50); break; // battement
      case 'trefle': case 'pepite': case 'fer': case 'bourse': [2093, 2637, 3136].forEach((f, i) => ton(f, t + i * 0.06, 0.35, v * 0.6, 'sine', o)); break; // chance : scintillement
      case 'araignee': case 'filiere': souffle(t, 0.25, v * 1.4, 2000, 6000, o, 6); break; // fil de soie qui file
      case 'aimant': ton(98, t, 0.5, v * 1.2, 'triangle', o); ton(196, t, 0.4, v * 0.5, 'sine', o); break; // ronflement magnétique
      case 'oeil': ton(660, t, 0.6, v * 0.5, 'sine', o, 440); ton(990, t + 0.1, 0.5, v * 0.3, 'sine', o, 660); break; // regard inquiétant
      case 'ressort': ton(300, t, 0.35, v, 'triangle', o, 900); break; // « boing »
      case 'gland': case 'pot': souffle(t, 0.05, v * 1.5, 1200, 900, o, 3); ton(520, t, 0.1, v * 0.6, 'triangle', o); break; // petit « pop »
      case 'boussole': for (let i = 0; i < 4; i++) ton(2400, t + i * 0.08, 0.02, v * 0.6, 'square', o); break; // tic de l'aiguille
      case 'carapace': case 'enclume': frappe(forme === 'enclume' ? 'fonte' : 'blinde', 0.4, t, o, 0.6); break;
      case 'parapluie': souffle(t, 0.14, v * 3, 500, 1800, o, 1); ton(170, t + 0.1, 0.08, v * 1.4, 'triangle', o, 120); break; // la toile claque en s'ouvrant : « flop »
      case 'libellule': for (let i = 0; i < 7; i++) souffle(t + i * 0.045, 0.03, v * 5, 2600, 3400, o, 2); break; // battement d'ailes sec et léger
      case 'patte': ton(180, t, 0.3, v, 'sawtooth', o, 120); break; // grognement de loup
      default: break;
    }
  } catch { /* silence */ }
};

// ---------------------------------------------------------------- 3) Rotation : le « chant » de la toupie dépend de sa POINTE
// onde de base, coupure du filtre, couche de bruit [fréquence, Q, volume], sifflement aigu (volume)
const TIMBRES = {
  standard: { onde: 'sawtooth', coupe: 500 }, clou: { onde: 'sawtooth', coupe: 650, sifflet: 0.008 },
  bille: { onde: 'sine', coupe: 900, bruit: [1800, 0.8, 0.02] }, // roulement doux
  diamant: { onde: 'triangle', coupe: 1200, sifflet: 0.02 }, // sifflement cristallin
  foreuse: { onde: 'sawtooth', coupe: 420, bruit: [900, 1.5, 0.05] }, // grattement de foret
  ventouse: { onde: 'triangle', coupe: 280 }, // ronron feutré
  piece: { onde: 'square', coupe: 700, sifflet: 0.012 }, // tranche de pièce qui chante
};
// 17/12 : timbres v2 plus doux (plus de dent de scie ni de carré en continu) ; anciens : __RONRON_V1
const TIMBRES_V2 = { standard: { onde: 'sine', coupe: 300 }, clou: { onde: 'sine', coupe: 350, sifflet: 0.004 }, bille: { onde: 'sine', coupe: 400, bruit: [1800, 0.8, 0.012] },
  diamant: { onde: 'sine', coupe: 500, sifflet: 0.008 }, foreuse: { onde: 'triangle', coupe: 260, bruit: [900, 1.5, 0.025] }, ventouse: { onde: 'sine', coupe: 220 }, piece: { onde: 'triangle', coupe: 380, sifflet: 0.005 },
  helice: { onde: 'sine', coupe: 280, bruit: [650, 0.9, 0.02] }, retournable: { onde: 'sine', coupe: 330, bruit: [420, 1.2, 0.01] } }; // 26/12 : l'hélice souffle ; la boule de bois roule sourdement
let timbre = null, bruitN = null, bruitF = null, bruitG = null, sifO = null, sifG = null;
export function chantPointe(forme) {
  if (!ctx || !osc || timbre === forme) return;
  timbre = forme; const TT = globalThis.__RONRON_V1 ? TIMBRES : TIMBRES_V2, T = TT[forme] || TT.standard;
  try {
    osc.type = T.onde; filtre.frequency.setTargetAtTime(T.coupe, ctx.currentTime, 0.1);
    if (!bruitN) {
      bruitN = ctx.createBufferSource(); bruitN.buffer = bruit(); bruitN.loop = true; bruitF = ctx.createBiquadFilter(); bruitF.type = 'bandpass';
      bruitG = ctx.createGain(); bruitG.gain.value = 0; bruitN.connect(bruitF); bruitF.connect(bruitG); bruitG.connect(gain); bruitN.start();
      sifO = ctx.createOscillator(); sifO.type = 'sine'; sifG = ctx.createGain(); sifG.gain.value = 0; sifO.connect(sifG); sifG.connect(gain); sifO.start();
    }
    if (T.bruit) { bruitF.frequency.value = T.bruit[0]; bruitF.Q.value = T.bruit[1]; }
    chantPointe.T = T;
  } catch { /* silence */ }
}
const ronronBase = ronron;
export function ronronPointe(ratio) { // (remplace ronron dans la boucle du jeu) : la base + les couches de la pointe
  ronronBase(ratio);
  if (!ctx || !bruitG) return;
  const T = chantPointe.T || TIMBRES_V2.standard, t = ctx.currentTime, r = Number.isFinite(ratio) ? Math.max(0, ratio) : 0;
  bruitG.gain.setTargetAtTime(T.bruit && r > 0 ? T.bruit[2] * (0.4 + r) : 0, t, 0.08);
  sifO.frequency.setTargetAtTime(1800 + 2200 * r, t, 0.05); sifG.gain.setTargetAtTime(T.sifflet && r > 0 ? T.sifflet * r : 0, t, 0.08);
}

// ---------------------------------------------------------------- 4) Fond sonore de chaque BUREAU (très bas, sous la musique)
// bois : horloge + oiseaux à la fenêtre ; cuisine : frigo + goutte du robinet ; établi : néon + outils au loin ;
// espace : ronron du vaisseau + bips ; fond marin : bulles ; gâteau : boîte à musique ; volcan : grondement + crépitements
let ambNappe = null, ambId = null, ambTimer = null, ambProchain = 0;
const NAPPES = { bois: [400, 0.006], cuisine: [120, 0.012], atelier: [200, 0.01], espace: [90, 0.02], marin: [250, 0.025], gateau: [600, 0.004], volcan: [60, 0.05] };
const ambianceOrganique = id => !globalThis.__MIX_BUREAUX_AVANT &&
  (id === 'atelier' || (id === 'bois' && !globalThis.__TICTAC));

function detailBureau(id, t) {
  const bois = id === 'bois';
  const { detail: o, f } = ambNappe;
  f.frequency.setTargetAtTime((bois ? 650 : 420) * (0.8 + Math.random() * 0.4), t, 0.65);
  if (bois) {
    // Fenêtre à droite : feuilles soulevées par l'air, et parfois un oiseau au loin.
    if (Math.random() < 0.32) {
      const base = 2150 + Math.random() * 450;
      ton(base, t, 0.11, 0.015, 'sine', o, base * 1.18);
      ton(base * 1.12, t + 0.15, 0.14, 0.011, 'sine', o, base * 0.86);
    } else {
      souffle(t, 0.76, 0.063, 960, 610, o, 0.75, 0.2);
      souffle(t + 0.19, 0.36, 0.038, 1850, 1150, o, 1.1, 0.08);
    }
  } else {
    // À gauche de l'établi : un outil posé, ou un frottement plus doux sur le bois.
    const vol = 0.94 + Math.random() * 0.12;
    if (Math.random() < 0.45) {
      frappe('acier', 0.18, t, o, 0.16 * vol);
      souffle(t + 0.075, 0.12, 0.049 * vol, 990, 420, o, 1.1, 0.009);
    } else {
      souffle(t, 0.53, 0.068 * vol, 1190, 480, o, 0.85, 0.12);
      souffle(t + 0.2, 0.23, 0.032 * vol, 1680, 630, o, 1.2, 0.035);
    }
  }
  return 4 + Math.random() * 5;
}

function evenementBureau(id, t) {
  if (ambNappe.detail) return detailBureau(id, t);
  const o = ambNappe.g;
  switch (id) {
    // 17/12 (Louis : « des bruits de pas qui restent à la fin des parties ») : le tic-tac d'horloge (toutes les secondes) ressemblait à des pas de cafard ;
    // il est retiré (__TICTAC = true pour le remettre) : il ne reste que les oiseaux, rares, et la nappe de la pièce.
    case 'bois': if (globalThis.__TICTAC) souffle(t, 0.02, 0.05, 3500, 3000, o, 8); if (Math.random() < (globalThis.__TICTAC ? 0.06 : 0.25)) [2900, 3400, 3100].forEach((f, i) => ton(f, t + 0.3 + i * 0.09, 0.07, 0.012, 'sine', o, f * 1.15)); return globalThis.__TICTAC ? 1 : 4 + Math.random() * 5; // oiseau (avant : tic-tac + oiseau)
    case 'cuisine': if (Math.random() < 0.3) ton(1300, t, 0.12, 0.03, 'sine', o, 500); return 2.5 + Math.random() * 3; // goutte
    case 'atelier': if (Math.random() < 0.4) { ton(240 + Math.random() * 200, t, 0.5, 0.012, 'sine', o); ton(620, t, 0.3, 0.006, 'sine', o); } else for (let i = 0; i < 3; i++) souffle(t + i * 0.06, 0.02, 0.02, 4000, 3000, o, 6); return 4 + Math.random() * 6; // clé au loin / cliquet
    case 'espace': for (let i = 0; i < 1 + Math.floor(Math.random() * 3); i++) ton(1000 + Math.floor(Math.random() * 4) * 300, t + i * 0.12, 0.07, 0.012, 'square', o); return 2 + Math.random() * 4; // bips
    case 'marin': for (let i = 0; i < 2 + Math.floor(Math.random() * 4); i++) ton(300 + Math.random() * 300, t + i * 0.07, 0.08, 0.018, 'sine', o, 900 + Math.random() * 600); return 1.2 + Math.random() * 2.5; // bulles
    case 'gateau': [72, 76, 79, 84, 79][Math.floor(Math.random() * 5)] && ton(hz([84, 88, 91, 96][Math.floor(Math.random() * 4)]), t, 0.8, 0.012, 'sine', o); return 1.5 + Math.random() * 2; // boîte à musique
    case 'volcan': for (let i = 0; i < 4; i++) souffle(t + Math.random() * 0.4, 0.02, 0.04, 2500, 1500, o, 3); if (Math.random() < 0.2) ton(55, t, 1.2, 0.05, 'sine', o, 40); return 1 + Math.random() * 2; // crépitements + grondement
  }
  return 3;
}

function arreterAmbiance(t, duree, constante) {
  if (!ambNappe) return;
  const { s, g } = ambNappe;
  ambNappe = null;
  g.gain.setTargetAtTime(0, t, constante);
  s.stop(t + duree);
  s.onended = () => g.disconnect();
}

export function ambianceBureau(id) {
  if (!ctx) return;
  const naturel = ambianceOrganique(id);
  if (id === ambId && (!ambNappe || naturel === !!ambNappe.detail)) return;
  ambId = id;
  try {
    const t = ctx.currentTime;
    arreterAmbiance(t, 2, 0.4);
    const N = NAPPES[id];
    if (!N) { clearInterval(ambTimer); ambTimer = null; return; }
    const bois = id === 'bois';
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    const nappe = ctx.createGain(), g = ctx.createGain();
    s.buffer = bruit(); s.loop = true;
    f.type = 'lowpass'; f.frequency.value = naturel ? (bois ? 650 : 420) : N[0];
    nappe.gain.value = 0;
    nappe.gain.setTargetAtTime(naturel ? (bois ? 0.038 : 0.043) : N[1], t, 1);
    g.gain.value = 0.7;
    s.connect(f);
    if (naturel) {
      const coupeGrave = ctx.createBiquadFilter();
      coupeGrave.type = 'highpass'; coupeGrave.frequency.value = bois ? 210 : 160;
      f.connect(coupeGrave); coupeGrave.connect(nappe);
      ambProchain = t + 2.5 + Math.random() * 2.5;
    } else f.connect(nappe);
    nappe.connect(g); g.connect(gain);
    s.start(t, naturel ? Math.random() * 0.8 : 0);
    ambNappe = { s, f, g, detail: naturel ? sortie(bois ? 0.55 : -0.54, g) : null };
    if (!ambTimer) ambTimer = setInterval(() => {
      if (!ambNappe || ctx.state !== 'running' || ctx.currentTime < ambProchain) return;
      try { ambProchain = ctx.currentTime + evenementBureau(ambId, ctx.currentTime + 0.05); }
      catch { ambProchain = ctx.currentTime + 3; }
    }, 200);
  } catch { /* silence */ }
}

// 17/12 (Louis : « quand on revient dans le menu, je ne veux plus le bruit des cafards ni la musique de la partie ; quand on sort d'une
// partie, on en sort définitivement ») : coupure NETTE en quittant une partie. Avant : la musique ne changeait qu'à la fin de la mesure
// (~2 s de musique de partie au menu) et le fond sonore du bureau s'éteignait en ~2 s. Maintenant : fondu de 0,25 s de la musique (les notes
// déjà programmées se taisent), thème du menu tout de suite, fond du bureau coupé, puis la musique du menu revient en douceur.
export function sortieDePartie() {
  if (!ctx) return;
  const t = ctx.currentTime;
  if (pistesActives()) themeMusique('menu');
  else {
    if (hybride()) { themeVoulu = 'menu'; basculerMusique2(false); } // 17/12 soir : retour au lo-fi du menu
    themeVoulu = 'menu'; theme = THEMES.menu; nom4 = 'menu'; motif4 = null; musPas = 0; musProchain = Math.max(musProchain, t + 0.6);
    if (musGain) { const g = musGain.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.06); if (musiqueActive) g.setTargetAtTime(0.5 * volMusique, t + 0.6, 0.5); }
  }
  arreterAmbiance(t, 0.4, 0.05);
  clearInterval(ambTimer); ambTimer = null;
  ambId = null;
}

// 17/12 : mesure du niveau de sortie (outil de réglage du mix, voir .claude/skills/son/SKILL.md) : crête et RMS en dB sur ~1 s
let analyseur = null;
export async function mesurerNiveau(duree = 1) {
  if (!ctx) return null;
  if (!analyseur) { analyseur = ctx.createAnalyser(); analyseur.fftSize = 2048; bus.connect(analyseur); }
  const d = new Float32Array(analyseur.fftSize); let crete = 0, somme = 0, n = 0; const fin = performance.now() + duree * 1000;
  while (performance.now() < fin) { analyseur.getFloatTimeDomainData(d); for (const x of d) { crete = Math.max(crete, Math.abs(x)); somme += x * x; n++; } await new Promise(r => setTimeout(r, 40)); }
  const dB = x => Math.round(20 * Math.log10(Math.max(1e-6, x)) * 10) / 10;
  return { creteDb: dB(crete), rmsDb: dB(Math.sqrt(somme / n)) };
}

// 24/12 : volume PERÇU (pondération K, comme les LUFS) de la musique et du groupe des gobelins, mesurés séparément pendant que tout joue.
// { musique, gobelins, gobelinsMax } en dB ; gobelinsMax = les 0,4 s les plus fortes. Sert à recaler NIVEAU_GOB.
let sondes = null;
export async function mesurerFond(duree = 4) {
  if (!ctx || !musGain) return null;
  entreeGob(false);
  if (!sondes || sondes.mus !== musGain) {
    const sonde = n => { const p = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), a = ctx.createAnalyser(); p.type = 'highshelf'; p.frequency.value = 1500; p.gain.value = 4; h.type = 'highpass'; h.frequency.value = 38; h.Q.value = 0.5; a.fftSize = 2048; n.connect(p); p.connect(h); h.connect(a); return a; };
    sondes = { mus: musGain, m: sonde(musGain), g: sonde(groupeGob.niveau) };
  }
  const d = new Float32Array(2048), pm = [], pg = [], fin = performance.now() + duree * 1000, moy = l => l.reduce((a, x) => a + x, 0) / Math.max(1, l.length);
  const lire = a => { a.getFloatTimeDomainData(d); return moy(Array.from(d, x => x * x)); };
  while (performance.now() < fin) { pm.push(lire(sondes.m)); pg.push(lire(sondes.g)); await new Promise(r => setTimeout(r, 40)); }
  let max = 0; for (let i = 0; i + 10 <= pg.length; i++) max = Math.max(max, moy(pg.slice(i, i + 10)));
  const dB = (x, k) => Math.round(100 * Math.log10(Math.max(1e-12, x * k * k))) / 10;
  return { musique: dB(moy(pm), 1), gobelins: dB(moy(pg), 0.55 * volEffets), gobelinsMax: dB(max, 0.55 * volEffets) };
}

// 17/12 soir (Louis : « quand je ferme la fenêtre sur téléphone, ou que je ne suis pas sur la fenêtre sur PC, le son se coupe ») :
// fenêtre cachée (onglet changé, appli en arrière-plan, écran éteint) ou qui perd le focus → tout le son s'arrête ; il revient au retour.
// Ancien comportement (le son continuait) : globalThis.__SON_HORS_FENETRE = true
let coupeHorsFenetre = false, lofiAvantCoupure = false, messageManque = false, reprise = false;
// 31/12 : le son arrêté, son horloge l'est aussi : chaque bruit demandé pendant l'absence partait au retour, tous à la fois. Ils sont oubliés
// (un message d'ami reçu entre-temps sonne une fois au retour).
function muet() { return (coupeHorsFenetre || (reprise && ctx.state !== 'running')) && !globalThis.__SANS_FOND_31_12; } // reprise : le son met un instant à repartir
for (const k of Object.keys(sfx)) { const f = sfx[k]; sfx[k] = (...a) => { if (!muet()) return f(...a); if (k === 'messageRecu') messageManque = true; }; }
function sonFenetre() {
  if (globalThis.__SON_HORS_FENETRE || !ctx) return;
  const absent = document.visibilityState === 'hidden' || !document.hasFocus();
  if (absent && !coupeHorsFenetre) {
    coupeHorsFenetre = true; lofiAvantCoupure = !!(lofi && !lofi.paused);
    if (lofi) lofi.pause();
    if (lecteurMusique) actualiserPiste();
    ctx.suspend().catch(() => {});
  } else if (!absent && coupeHorsFenetre) {
    coupeHorsFenetre = false;
    reprise = true;
    ctx.resume().catch(() => {}).then(() => { reprise = false; if (messageManque && !coupeHorsFenetre) { messageManque = false; sfx.messageRecu(); } });
    if (modePistes && lecteurMusique?.voulue) actualiserPiste();
    if (!modePistes && lofi && lofiAvantCoupure && musiqueActive && !(modePartie && hybride())) lofi.play().catch(() => {});
  }
}
if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', sonFenetre);
  window.addEventListener('blur', sonFenetre);
  window.addEventListener('focus', sonFenetre);
  window.addEventListener('pagehide', sonFenetre);
  window.addEventListener('pageshow', sonFenetre);
}
