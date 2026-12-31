// Résumé des fichiers écrits par mesure-duel-ligne.mjs. Usage : node outils/analyse-duel-ligne.mjs fichier.json…
import { readFile } from 'node:fs/promises';
const trie = l => [...l].sort((a, b) => a - b), q = (l, p) => { const s = trie(l); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const moy = l => l.reduce((a, b) => a + b, 0) / (l.length || 1), r = (x, n = 0) => Number.isFinite(x) ? +x.toFixed(n) : '–';
const cumul = {};
const C = (cle) => cumul[cle] ||= { dt: [], debut: [], suite: [], pres: [], ecart: [], lat: [], envois: 0, recus: 0, desordre: 0, retard: [], delai: [], imgInv: 0, manque: 0, fige: 0, sauts: 0, gels: 0, mouv: 0, duels: 0, taille: [], lent: [], reco: 0, relais: new Set(), grands: [] };
for (const f of process.argv.slice(2)) {
  const { mode, fA, fB, parties } = JSON.parse(await readFile(f, 'utf8'));
  for (const partie of parties) {
    for (const manche of new Set(partie.flatMap(p => p.images.map(i => i.m)))) {
      const cotes = partie.map(p => ({ p, img: p.images.filter(i => i.m === manche) })).filter(c => c.img.some(i => i.ph));
      if (cotes.length < 2) continue;
      const H = cotes.find(c => c.img.at(-1).h === 1), I = cotes.find(c => c.img.at(-1).h === 0);
      if (!H || !I) continue;
      for (const [role, c, autre] of [['hôte', H, I], ['invité', I, H]]) {
        const X = C(`${mode} | ${role} ${c.p.format}`), jeu = c.img.filter(i => i.ph && !i.fin), de = jeu[0]?.e, a = jeu.at(-1)?.e;
        if (!de) continue;
        X.duels++; X.reco += c.p.reco; if (c.p.relais) X.relais.add(new URL(c.p.relais).hostname);
        for (const i of jeu) { X.dt.push(i.dt); (i.e - de < 2000 ? X.debut : X.suite).push(i.dt); }
        X.pres.push(...c.img.filter(i => !i.ph).map(i => i.dt));
        // sauts et gels : pas d'une image comparé à la vitesse médiane des 12 images voisines
        const pistes = {};
        jeu.forEach((im, k) => { if (!k) return; for (const [id, x, z, tombe] of im.t) { const v = jeu[k - 1].t.find(y => y[0] === id); if (v && !tombe) (pistes[id] ||= []).push({ d: Math.hypot(x - v[1], z - v[2]), dt: jeu[k - 1].dt }); } }); // (31/12 : le relevé passe avant le jeu dans chaque image : la position lue est celle de l'image d'avant)
        for (const l of Object.values(pistes)) l.forEach((s, k) => {
          const voisins = l.slice(Math.max(0, k - 6), k + 7).filter(y => y !== s).map(y => y.d / y.dt); if (voisins.length < 6) return;
          const v = q(voisins, 0.5), attendu = v * s.dt; X.mouv++;
          if (s.d > 0.01 && s.d > 2.5 * attendu) { X.sauts++; X.grands.push(s.d * 100); }
          if (v * 1000 > 0.05 && s.d < 0.1 * attendu) X.gels++;
        });
        if (role === 'invité') {
          const dans = e => e >= de && e <= a;
          const envois = autre.p.envois.filter(m => dans(m[0])), parH = new Map(autre.p.envois.map(m => [m[1], m]));
          const recus = c.p.recus.filter(m => parH.has(m[1]) && dans(parH.get(m[1])[0]));
          X.envois += envois.length; X.recus += new Set(recus.map(m => m[1])).size; X.taille.push(...envois.map(m => m[3]).filter(Boolean));
          let max = -Infinity; for (const m of recus) { if (m[1] < max) X.desordre++; else max = m[1]; X.lat.push(m[0] - parH.get(m[1])[0]); }
          for (let k = 1; k < recus.length; k++) X.ecart.push(recus[k][0] - recus[k - 1][0]);
          for (let k = 1; k < envois.length; k++) X.lent.push(envois[k][0] - envois[k - 1][0]);
          const decal = q(autre.p.envois.map(m => m[0] - m[1]), 0.5);
          for (const i of jeu) if (i.cur != null) { X.imgInv++; X.retard.push(i.e - (i.cur + decal)); X.delai.push(i.delai); if (i.cur > i.dern + 1) X.manque++; if (i.cur >= i.dern + 119) X.fige++; }
        }
      }
    }
  }
}
for (const [cle, X] of Object.entries(cumul)) {
  const pire = trie(X.dt).slice(Math.floor(X.dt.length * 0.99));
  console.log(`\n## ${cle} : ${X.duels} duels, ${X.dt.length} images${X.relais.size ? ' (relais ' + [...X.relais] + ', reconnexions ' + X.reco + ')' : ''}`);
  console.log(`i/s moyenne ${r(1000 / moy(X.dt), 1)} ; 1 % pires ${r(1000 / moy(pire), 1)} i/s ; images > 50 ms ${X.dt.filter(d => d > 50).length} (${r(100 * X.dt.filter(d => d > 50).length / X.dt.length, 2)} %) ; max ${r(q(X.dt, 1))} ms`);
  console.log(`2 premières s : ${r(1000 / moy(X.debut), 1)} i/s, >50 ms ${r(100 * X.debut.filter(d => d > 50).length / X.debut.length, 1)} % ; suite : ${r(1000 / moy(X.suite), 1)} i/s, >50 ms ${r(100 * X.suite.filter(d => d > 50).length / X.suite.length, 1)} % ; présentation : ${r(1000 / moy(X.pres), 1)} i/s`);
  console.log(`sauts ${r(1000 * X.sauts / X.mouv, 1)} ‰ des pas (médiane ${r(q(X.grands, 0.5), 1)} cm, max ${r(q(X.grands, 1), 1)} cm) ; gels ${r(1000 * X.gels / X.mouv, 1)} ‰`);
  if (X.envois) {
    console.log(`envois : écart médian ${r(q(X.lent, 0.5))} ms (${r(1000 / moy(X.lent), 1)}/s), ${r(moy(X.taille))} o ; reçus ${r(1000 / moy(X.ecart), 1)}/s ; écart médian ${r(q(X.ecart, 0.5))}, 95 % ${r(q(X.ecart, 0.95))}, max ${r(q(X.ecart, 1))} ms ; perdus ${X.envois - X.recus}/${X.envois} ; désordre ${X.desordre}`);
    console.log(`trajet réseau médian ${r(q(X.lat, 0.5))}, 95 % ${r(q(X.lat, 0.95))}, max ${r(q(X.lat, 1))} ms ; retard affiché médian ${r(q(X.retard, 0.5))}, 95 % ${r(q(X.retard, 0.95))} ms (tampon ${r(q(X.delai, 0.5))} ms) ; manque de positions ${r(100 * X.manque / X.imgInv, 1)} % des images, toupie arrêtée ${r(100 * X.fige / X.imgInv, 1)} %`);
  }
}
