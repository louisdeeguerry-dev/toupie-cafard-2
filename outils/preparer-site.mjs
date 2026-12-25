// Prépare le dossier à envoyer chez l'hébergeur (Cloudflare Pages) : seulement les fichiers du jeu, sans docs, journal ni outils.
// Usage : node outils/preparer-site.mjs https://toupieroyale.fr/   → dossier site-public/ (ignoré par git)
// L'adresse sert aux balises d'aperçu (og:url, og:image), qui doivent être complètes.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('..', import.meta.url)), sortie = join(racine, 'site-public');
const adresse = (process.argv[2] || '').replace(/\/*$/, '/');
if (!/^https:\/\/[a-z0-9.-]+\/$/.test(adresse)) { console.error('Donne l\'adresse du site, par exemple : node outils/preparer-site.mjs https://toupieroyale.fr/'); process.exit(1); }

if (existsSync(sortie)) rmSync(sortie, { recursive: true }); // dossier fabriqué par ce script, jamais écrit à la main
mkdirSync(sortie);
for (const f of ['index.html', 'manifest.webmanifest', 'diag.html', 'reglement-concours.html', 'LICENCES-TIERS.md', 'assets', 'sons', 'src', 'vendor']) cpSync(join(racine, f), join(sortie, f), { recursive: true });

const ANCIENNE = 'https://louisdeeguerry-dev.github.io/toupie-cafard-2/';
const index = join(sortie, 'index.html'), html = readFileSync(index, 'utf8');
if (!html.includes('og:url" content="' + ANCIENNE)) { console.error('Balises og: introuvables dans index.html : adresse non remplacée.'); process.exit(1); }
writeFileSync(index, html.replaceAll(ANCIENNE, adresse));
// Sans 404.html, Cloudflare Pages renvoie index.html à la place d'un fichier manquant : une erreur deviendrait invisible
writeFileSync(join(sortie, '404.html'), '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Toupie Royale</title><body style="background:#15110e;color:#f6ead8;font:18px system-ui;text-align:center;padding:20vh 20px"><p>Cette page n\'existe pas.</p><p><a href="/" style="color:#ff8a1f">Jouer à Toupie Royale</a></p></body></html>\n');

// Limites de l'offre gratuite de Cloudflare Pages : 20 000 fichiers, 25 Mio par fichier
let nb = 0, total = 0, plusGros = [0, ''];
const parcourir = d => { for (const f of readdirSync(d)) { const p = join(d, f), s = statSync(p); if (s.isDirectory()) parcourir(p); else { nb++; total += s.size; if (s.size > plusGros[0]) plusGros = [s.size, f]; } } };
parcourir(sortie);
if (nb > 20000 || plusGros[0] > 25 * 1024 * 1024) { console.error('Trop gros pour Cloudflare Pages :', nb, 'fichiers,', plusGros); process.exit(1); }
console.log(`site-public/ prêt pour ${adresse} : ${nb} fichiers, ${(total / 1e6).toFixed(1)} Mo, le plus gros ${plusGros[1]} (${(plusGros[0] / 1e6).toFixed(1)} Mo)`);
