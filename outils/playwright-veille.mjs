// Copie de Playwright sans le réglage « page toujours active » : une page réduite est vraiment cachée (essais alt-tab et choix du build).
// À importer avant communaute-banc.mjs ; process.argv[4] = playwright-core.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const copie = path.join(os.tmpdir(), 'tc2-playwright-veille');
fs.cpSync(process.argv[4] || 'D:/Projets/power clash/Sources/node_modules/playwright-core', copie, { recursive: true });
const f = path.join(copie, 'lib/coreBundle.js'), s = fs.readFileSync(f, 'utf8'), n = s.replace(/if \(this\._isMainFrame\(\)\)(\s+promises2\.push\(this\._client\.send\("Emulation\.setFocusEmulationEnabled")/, 'if (false)$1');
if (n === s) throw new Error('Playwright a changé : réglage « page toujours active » introuvable'); fs.writeFileSync(f, n);
process.argv[4] = copie; process.env.TC2_VEILLE = '1';
