// Prépare le dossier à envoyer chez l'hébergeur (Cloudflare Pages) : seulement les fichiers du jeu, sans docs, journal ni outils.
// Usage : node outils/preparer-site.mjs https://toupieroyale.fr/   → dossier site-public/ (ignoré par git)
// L'adresse sert aux balises d'aperçu (og:url, og:image), qui doivent être complètes.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('..', import.meta.url)), sortie = join(racine, 'site-public');
const adresse = (process.argv[2] || '').replace(/\/*$/, '/');
if (!/^https:\/\/[a-z0-9.-]+\/$/.test(adresse)) { console.error('Donne l\'adresse du site, par exemple : node outils/preparer-site.mjs https://toupieroyale.fr/'); process.exit(1); }

// 28/12 : règlement du concours (page sans information privée, copiée telle quelle). Absente ou avec un texte encore marqué
// class="a-remplir" : on s'arrête avant tout, et un ancien site-public/ est effacé (rien d'incomplet ne peut partir en ligne).
const REGLEMENT = 'reglement-concours.html', cheminReglement = join(racine, REGLEMENT);
const defaut = !existsSync(cheminReglement) ? 'page manquante' : /\bclass\s*=\s*(["'])(?:(?!\1).)*\ba-remplir\b/is.test(readFileSync(cheminReglement, 'utf8')) ? 'il reste un texte à remplir (class="a-remplir")' : '';
if (defaut) { rmSync(sortie, { recursive: true, force: true }); console.error(`ARRÊT : ${REGLEMENT} : ${defaut}.`); process.exit(1); }

if (existsSync(sortie)) rmSync(sortie, { recursive: true }); // dossier fabriqué par ce script, jamais écrit à la main
mkdirSync(sortie);
for (const f of ['index.html', 'manifest.webmanifest', 'sw-notifications.js', 'diag.html', 'LICENCES-TIERS.md', REGLEMENT, 'assets', 'sons', 'src', 'vendor']) cpSync(join(racine, f), join(sortie, f), { recursive: true });

const ANCIENNE = 'https://louisdeeguerry-dev.github.io/toupie-cafard-2/';
const index = join(sortie, 'index.html'), html = readFileSync(index, 'utf8');
if (!html.includes('og:url" content="' + ANCIENNE)) { console.error('Balises og: introuvables dans index.html : adresse non remplacée.'); process.exit(1); }
writeFileSync(index, html.replaceAll(ANCIENNE, adresse));
// Sans 404.html, Cloudflare Pages renvoie index.html à la place d'un fichier manquant : une erreur deviendrait invisible
writeFileSync(join(sortie, '404.html'), '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Toupie Royale</title><body style="background:#15110e;color:#f6ead8;font:18px system-ui;text-align:center;padding:20vh 20px"><p>Cette page n\'existe pas.</p><p><a href="/" style="color:#ff8a1f">Jouer à Toupie Royale</a></p></body></html>\n');

// 26/12 : pages légales remplies depuis le fichier privé de Louis (hors dépôt, jamais affiché), puis contrôle avant vente.
// Un échec arrête tout et efface le dossier : rien d'incomplet ne peut partir en ligne.
for (const outil of ['pages-legales', 'achats-pret']) {
  try { execFileSync(process.execPath, [join(racine, 'outils', outil + '.mjs'), sortie], { cwd: racine, stdio: 'inherit' }); }
  catch { rmSync(sortie, { recursive: true, force: true }); console.error(`ARRÊT : outils/${outil}.mjs a échoué, site-public/ effacé.`); process.exit(1); }
}

// Limites de l'offre gratuite de Cloudflare Pages : 20 000 fichiers, 25 Mio par fichier
let nb = 0, total = 0, plusGros = [0, ''];
const parcourir = d => { for (const f of readdirSync(d)) { const p = join(d, f), s = statSync(p); if (s.isDirectory()) parcourir(p); else { nb++; total += s.size; if (s.size > plusGros[0]) plusGros = [s.size, f]; } } };
parcourir(sortie);
if (nb > 20000 || plusGros[0] > 25 * 1024 * 1024) { console.error('Trop gros pour Cloudflare Pages :', nb, 'fichiers,', plusGros); process.exit(1); }
console.log(`site-public/ prêt pour ${adresse} : ${nb} fichiers, ${(total / 1e6).toFixed(1)} Mo, le plus gros ${plusGros[1]} (${(plusGros[0] / 1e6).toFixed(1)} Mo)`);
