// Dessine toutes les icônes du jeu (remplacent les emojis) : assets/icones/<code>.svg, retouchables dans Inkscape.
// src/icones.js remplace à l'écran chaque emoji par son dessin. Usage : node outils/icones/dessiner-icones.mjs
import fs from 'node:fs';
import { svg } from './outils-dessin.mjs';
const parties = [];
for (let i = 1; i <= 4; i++) if (fs.existsSync(`outils/icones/icones-${i}.mjs`)) parties.push((await import(`./icones-${i}.mjs`)).default);
const tout = Object.assign({}, ...parties);
const code = ch => [...ch].map(x => x.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
fs.mkdirSync('assets/icones', { recursive: true });
for (const [ch, corps] of Object.entries(tout)) fs.writeFileSync(`assets/icones/${code(ch)}.svg`, svg(corps));
fs.writeFileSync('src/data/icones.js', '// Généré par outils/icones/dessiner-icones.mjs : emojis qui ont leur dessin (assets/icones/<code>.svg)\nexport const ICONES = ' + JSON.stringify(Object.fromEntries(Object.keys(tout).map(ch => [ch, code(ch)]))) + ';\n');
console.log(Object.keys(tout).length, 'icônes dessinées');
