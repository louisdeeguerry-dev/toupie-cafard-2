// 17/12 : liste tous les INTERRUPTEURS (globalThis.__XXX) du jeu dans docs/INTERRUPTEURS.md. Rien n'est supprimé du code (règle du
// projet) : les anciennes règles restent derrière ces interrupteurs. À relancer après en avoir ajouté un : node outils/interrupteurs.mjs
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const racine = fileURLToPath(new URL('..', import.meta.url)), trouves = new Map();
const parcourir = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) parcourir(p); else if (p.endsWith('.js')) lire(p); } };
function lire(p) {
  readFileSync(p, 'utf8').replace(/\r\n/g, '\n').split('\n').forEach((l, i) => {
    for (const m of l.matchAll(/globalThis\.(__[A-Za-z0-9_]+)/g)) {
      const e = trouves.get(m[1]) || { lieux: [], exemple: '' }; e.lieux.push(`${relative(racine, p).split(sep).join('/')}:${i + 1}`);
      const c = (l.match(/\/\/\s*(.*)$/) || [])[1]; if (c && !e.exemple) e.exemple = c.slice(0, 160).replace(/\|/g, '/');
      trouves.set(m[1], e);
    }
  });
}
parcourir(join(racine, 'src'));
const lignes = [...trouves].sort((a, b) => a[0].localeCompare(b[0])).map(([n, e]) => `| \`${n}\` | ${[...new Set(e.lieux)].slice(0, 4).join(', ')}${e.lieux.length > 4 ? ` (+${e.lieux.length - 4})` : ''} | ${e.exemple} |`);
writeFileSync(join(racine, 'docs', 'INTERRUPTEURS.md'), `# Interrupteurs du jeu (fabriqué par \`node outils/interrupteurs.mjs\`)

Règle du projet : on ne supprime jamais l'ancien code, on le garde derrière un interrupteur. Pour essayer une ancienne règle,
poser \`globalThis.__NOM = true\` AVANT que les modules du jeu soient chargés (dans un test Node : avant les imports).
Les plus importants : \`__ANCIEN_17_12\` (tout l'équilibrage d'avant le 17/12), \`__VIE_ETAPES\` (ancienne vie des cafards),
\`__MASSE_20\` (poids de base 20 g), \`__DECOR_TERRAINS_V1\` (ancien décor des terrains).

| Interrupteur | Où | Commentaire sur la ligne |
|---|---|---|
${lignes.join('\n')}
`);
console.log(trouves.size + ' interrupteurs');
