// Publie la version validée du jeu sur Cloudflare Pages, en une commande : node outils/publier.mjs
// (--essai : fait tous les contrôles et prépare site-public/, sans rien envoyer ; --remise-a-zero : voir plus bas)
// S'arrête au premier problème : travail non enregistré, test raté, ou changement qui effacerait la progression des joueurs.
// À lancer seulement sur une version VALIDÉE (règle de Louis, 24/12/2026).
import { execFileSync, execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJET = 'toupieroyale', ADRESSE = 'https://toupieroyale.fr/', TECHNIQUE = 'https://toupieroyale.pages.dev/';
const racine = fileURLToPath(new URL('..', import.meta.url)), essai = process.argv.includes('--essai');
const stop = m => { console.error('ARRÊT : ' + m); process.exit(1); };
const node = (...a) => execFileSync(process.execPath, a, { cwd: racine, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const git = c => execSync('git ' + c, { cwd: racine, encoding: 'utf8' }).trim();

// 1. Empreintes à jour et tout enregistré : ce qui part en ligne correspond à un commit
node('outils/versionner.mjs');
// Contenu seulement : sous Windows, « git status » signale aussi un simple changement de fins de ligne
const restes = [git('diff HEAD --name-only'), git('ls-files --others --exclude-standard')].filter(Boolean).join('\n');
if (restes) stop('des changements ne sont pas enregistrés dans git (ou les empreintes ont changé) :\n' + restes);

// 2. Tests rapides (ports à part : une autre session peut lancer les mêmes tests au même moment)
const PORTS = { 'comptes-tutoriel': '8181', 'voir-mdp': '8182', 'mot-dev': '8183', succes: '8184', 'succes-barre': '8185', 'recherche-anglais': '8186', 'aide-stats': '8187' };
// 29/12 : deux à la fois ; un essai coupé par un délai (PC chargé) est rejoué, 3 fois au plus. Un vrai ÉCHEC arrête tout de suite la publication.
const { spawn } = await import('node:child_process');
const lancerEssai = t => new Promise(fini => { const p = spawn(process.execPath, [`tests/${t}.mjs`, ...(PORTS[t] ? ['', PORTS[t]] : [])], { cwd: racine }); let s = ''; p.stdout.on('data', d => { s += d; }); p.stderr.on('data', d => { s += d; }); p.on('error', e => fini({ code: 1, s: String(e) })); p.on('close', code => fini({ code, s })); });
const file = ['regles-combat', 'recherche-atelier', 'lecture-duel', 'sauvegarde-ancienne', 'comptes-tutoriel', 'voir-mdp', 'mot-dev', 'tuto-anglais', 'succes-barre', 'recherche-anglais', 'aide-stats', 'succes'];
await Promise.all([0, 1].map(async () => { for (let t; (t = file.shift());) for (let n = 1; ; n++) {
  const { code, s } = await lancerEssai(t); if (code === 0) { console.log(`essai ${t} : bon${n > 1 ? ` (tentative ${n})` : ''}`); break; }
  const delai = /Timeout|Target (page|crashed)|has been closed/.test(s) && !/^ *(ÉCHEC|ECHEC|KO|✗)/m.test(s);
  if (!delai || n >= 3) stop(`test ${t} raté\n${s}`);
  console.log(`essai ${t} : délai dépassé, rejoué`);
} }));

// 3. Progression des joueurs : la clé de sauvegarde et l'« époque » (remise à zéro générale) doivent être celles du site en ligne
const reperes = s => [/const KEY = '([^']+)'/, /EPOQUE = '([^']+)'/].map(r => s.match(r)?.[1]);
const ici = reperes(readFileSync(join(racine, 'src/save.js'), 'utf8'));
const r = await fetch(TECHNIQUE + 'src/save.js', { cache: 'no-store' }); if (!r.ok) stop('site en ligne illisible (' + r.status + ')');
const enLigne = reperes(await r.text());
if (ici.concat(enLigne).some(x => !x)) stop('repères de sauvegarde introuvables dans src/save.js');
if (String(ici) !== String(enLigne) && !process.argv.includes('--remise-a-zero')) stop(`cette version effacerait la progression des joueurs (en ligne ${enLigne}, ici ${ici}). Demander à Louis, puis --remise-a-zero.`);

// 4. Dossier du site, puis envoi
console.log(node('outils/preparer-site.mjs', ADRESSE).trim());
if (essai) { console.log('Essai : contrôles bons, rien envoyé.'); process.exit(0); }
execSync(`npx --yes wrangler pages deploy site-public --project-name ${PROJET} --branch main --commit-hash ${git('rev-parse HEAD')} --commit-message "Toupie Royale"`, { cwd: racine, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' } });

// 5. Contrôle : chaque fichier en ligne est identique à celui préparé
const site = join(racine, 'site-public'), liste = [], h = b => createHash('sha1').update(b).digest('hex');
const parcourir = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) parcourir(p); else if (!p.endsWith('.html')) liste.push(p); } };
parcourir(site);
const pareil = async (url, p) => { for (let n = 0; n < 6; n++) { try { const x = await fetch(url, { cache: 'no-store' }); if (x.ok && h(Buffer.from(await x.arrayBuffer())) === h(readFileSync(p))) return true; } catch { /* on réessaie */ } await new Promise(f => setTimeout(f, 3000)); } return false; };
const rates = []; if (!await pareil(TECHNIQUE, join(site, 'index.html'))) rates.push('index.html');
if (!await pareil(TECHNIQUE + 'reglement-concours', join(site, 'reglement-concours.html'))) rates.push('reglement-concours.html'); // 28/12 : règlement du concours (adresse sans .html : Cloudflare y renvoie)
let i = 0; await Promise.all(Array.from({ length: 12 }, async () => { while (i < liste.length) { const p = liste[i++], u = relative(site, p).split(sep).map(encodeURIComponent).join('/'); if (!await pareil(TECHNIQUE + u, p)) rates.push(u); } }));
if (rates.length) stop('fichiers différents en ligne : ' + rates.slice(0, 10).join(', '));
const version = readFileSync(join(site, 'index.html'), 'utf8').match(/main\.js\?v=([0-9a-f]+)/)?.[1];
console.log(`En ligne et vérifié : version ${version}, ${liste.length + 2} fichiers identiques.`);
