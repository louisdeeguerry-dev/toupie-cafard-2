// Fluidité des duels en ligne, banc déterministe (31/12) : vrais trajets, mêmes images et mêmes incidents de réseau pour chaque version, donc insensible à la charge du PC.
// Usage : node outils/banc-duel-fluide.mjs <trajets.json de banc-duel-trajets.mjs> [ancien lecture-duel.js]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), neuf = await import(pathToFileURL(path.join(R, 'src/lecture-duel.js')));
const vieux = process.argv[3] ? await import(pathToFileURL(path.resolve(process.argv[3]))) : neuf, duels = JSON.parse(fs.readFileSync(process.argv[2]));
const filtre = process.argv[4] && new RegExp(process.argv[4]), alea = g => () => (g = g * 16807 % 2147483647) / 2147483647, q = (l, p) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
const PROFILS = { 'PC 60 i/s': r => 16.7, 'tél. 40 i/s': r => r() < 0.08 ? 50 + 40 * r() : 18 + 12 * r(), 'tél. 13 i/s': r => 55 + 45 * r() };
// horloge de l'hôte → temps de jeu (arrêt sur image de 60 ms à chaque choc) ; « entier » : le jeu avance de tout le temps écoulé (sinon 50 ms au plus par image)
function jouer(trajet, images, entier) {
  let i = 0, j = 0, gel = 0; const suite = [{ h: 0, i: 0, j: 0 }];
  for (let a = 1; a < images.length; a++) {
    const ecoule = images[a] - images[a - 1]; let reste = Math.min(entier ? 250 : 50, ecoule); const debut = images[a] - ecoule, total = reste;
    while (reste > 0.001) { const d = Math.min(8, reste); reste -= d; if (gel > 0) gel -= d; else { j += d; const ni = Math.floor(j / 8); while (i < ni) if (trajet[++i]?.at(-1)) gel = 60; } suite.push({ h: debut + ecoule * (1 - reste / total), i, j, image: reste <= 0.001 }); if (i >= trajet.length - 1) return suite; }
  }
  return suite;
}
const etatDe = (t, s, tr) => { const p = tr[Math.min(s.i, tr.length - 1)]; return [['joueur', 0], ['adverse', 0]].map((c, k) => { const o = 5 * k; return [...c, +p[o].toFixed(4), +p[o + 1].toFixed(4), +p[o + 4].toFixed(3), 0, 0, 0, +p[o + 2].toFixed(3), +p[o + 3].toFixed(3), 0, 0]; }); };
function messages(suite, tr, v) { // états envoyés
  const out = []; let dernier = -1e9; const hist = [];
  for (const s of suite) {
    if (v.inter && (!hist.length || s.h - hist.at(-1).h >= 31)) hist.push(s);
    if (!s.image || s.h - dernier < v.cadence) continue; dernier = s.h;
    const m = { h: Math.round(s.h), j: +(s.j / 1000).toFixed(3), fin: null, t: etatDe(0, s, tr) };
    if (v.inter) m.p = hist.filter(x => x.h < s.h - 1 && x.h > s.h - 170).map(x => [Math.round(s.h - x.h), Math.round(s.j - x.j), ...etatDe(0, x, tr).flatMap(l => [Math.round(l[2] * 1e4), Math.round(l[3] * 1e4), Math.round(l[8] * 1e3), Math.round(l[9] * 1e3)])]);
    out.push(m);
  }
  return out;
}
// réseau : trajet variable, pertes au hasard, pic de 600 ms toutes les 5 s (tout attend puis arrive d'un coup) ; emqx jette ce qui dépasse 10 messages/s
function livrer(ms, graine, net, v) {
  const liens = v.deux ? [{ base: 95, plafond: 120 }, { base: 38 }] : [{ base: v.lien ?? 95, plafond: 98 }], arr = [];
  liens.forEach((l, k) => { const r = alea(graine + 1000 * k); let d = -1e9, fin = 0; const pic = net.commun || !k ? 2600 : 4900;
    for (const m of ms) { const a = r(), b = r(), c = r(); if (l.plafond && m.h - d < l.plafond - 4) continue; d = m.h; if (a < net.pertes) continue;
      let t = m.h + l.base + 12 * b + (c < 0.05 ? 90 * b : 0); if (net.pic) { const x = (m.h - pic) % 5000; if (m.h > pic && x < net.pic) t = Math.max(t, m.h - x + net.pic + l.base); } fin = Math.max(fin, t); arr.push({ t: fin, m }); } });
  return arr.sort((a, b) => a.t - b.t);
}
function regarder(suite, tr, arr, mod, v, graine) {
  const L = mod.creerLectureDuel(v.cadence === 50 ? 50 : 100, false, null, 0, ...(mod === neuf ? [!!v.fluide] : [])), r = alea(graine + 7), sortie = {}, out = []; let k = 0, y = 0;
  for (let t = 0; t < suite.at(-1).h; t += 15 + 4 * r()) {
    while (arr[k]?.t <= t) mod.recevoirInstantane(L, structuredClone(arr[k].m), arr[k++].t);
    const l = mod.lireInstantanes(L, t); if (!l) continue; while (suite[y + 1]?.h <= l.cible) y++;
    const vrai = tr[Math.min(suite[y].i, tr.length - 1)];
    out.push({ t, cible: l.cible, retard: t - l.cible, extra: l.extra, p: l.s1.m.t.map((v1, i) => { const v0 = l.s0.m.t[i] || v1; mod.echantillonToupie(v0, v1, l, sortie); return [sortie.x, sortie.z]; }), vrai: [[vrai[0], vrai[1]], [vrai[5], vrai[6]]], v: Math.max(Math.hypot(vrai[2], vrai[3]), Math.hypot(vrai[7], vrai[8])), vs: [Math.hypot(vrai[2], vrai[3]), Math.hypot(vrai[7], vrai[8])] });
  }
  return out;
}
const noter = (X, vue) => { for (let a = 8; a < vue.length; a++) { const s = vue[a], b = vue[a - 1], dt = s.t - b.t; X.retard.push(s.retard); X.n++; if (s.extra > 0) X.sans++;
  for (const c of [0, 1]) { const pas = Math.hypot(s.p[c][0] - b.p[c][0], s.p[c][1] - b.p[c][1]), vit = Math.max(...vue.slice(Math.max(0, a - 6), a + 7).map(x => x.vs[c])); X.pas++; X.ecart.push(Math.hypot(s.p[c][0] - s.vrai[c][0], s.p[c][1] - s.vrai[c][1]) * 100);
    const trop = pas - 1.6 * vit * dt / 1000; if (trop > 0.008) { X.sauts++; X.grand = Math.max(X.grand, trop * 100); } if (Math.min(...vue.slice(Math.max(0, a - 4), a + 5).map(x => x.vs[c])) > 0.08 && pas < 0.08 * s.vs[c] * dt / 1000 && Math.hypot(s.vrai[c][0] - b.vrai[c][0], s.vrai[c][1] - b.vrai[c][1]) > 0.3 * s.vs[c] * dt / 1000 + (s.extra ? -1 : 0)) X.arrets++; } } };
const V = { 'actuel': { mod: vieux, cadence: 100 }, '+ temps réel': { mod: vieux, cadence: 100, entier: true }, '+ 2 relais': { mod: vieux, cadence: 50, entier: true, deux: true }, 'tout': { mod: neuf, cadence: 50, entier: true, deux: true, inter: true, fluide: true },
  'tout, 1 relais': { mod: neuf, cadence: 50, entier: true, inter: true, fluide: true }, 'ancien hôte': { mod: neuf, cadence: 100, fluide: true } };
const NETS = { 'sans incident': { pertes: 0 }, '5 % de pertes': { pertes: 0.05 }, '7 % + pic 600 ms partout': { pertes: 0.07, pic: 600, commun: true } };
for (const [np, prof] of Object.entries(PROFILS)) for (const [nn, net] of Object.entries(NETS)) { console.log(`\n## hôte ${np} ; ${nn}`);
  for (const [nv, v] of Object.entries(V)) { if (filtre && !filtre.test(nv)) continue; const X = { retard: [], ecart: [], n: 0, sans: 0, pas: 0, sauts: 0, arrets: 0, grand: 0 }; let duree = 0, jeu = 0, oct = 0, nm = 0;
    duels.forEach((tr, d) => { const r = alea(99 + d), images = [0]; while (images.at(-1) < tr.length * 8 * 2.5) images.push(images.at(-1) + prof(r)); const suite = jouer(tr, images, v.entier), ms = messages(suite, tr, v); duree += suite.at(-1).h; jeu += tr.length * 8; nm += ms.length; oct += JSON.stringify(ms).length;
      noter(X, regarder(suite, tr, livrer(ms, 31 + d, net, v), v.mod, v, d)); });
    console.log(`${nv.padEnd(15)} sauts ${(1000 * X.sauts / X.pas).toFixed(2).padStart(6)} ‰ (max ${X.grand.toFixed(1)} cm) ; arrêts ${(1000 * X.arrets / X.pas).toFixed(1).padStart(5)} ‰ ; sans positions ${(100 * X.sans / X.n).toFixed(1).padStart(4)} % ; retard ${q(X.retard, .5).toFixed(0)} / ${q(X.retard, .95).toFixed(0)} ms ; écart au vrai 95 % ${q(X.ecart, .95).toFixed(2)}, max ${q(X.ecart, 1).toFixed(1)} cm ; vitesse du jeu ${(100 * jeu / duree).toFixed(0)} % ; ${(1000 * nm / duree).toFixed(1)}/s, ${(oct / nm).toFixed(0)} o`); } }
