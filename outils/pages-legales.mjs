// Pages légales remplies pour le site publié (26/12/2026). Les informations de Louis restent HORS du dépôt (dépôt public).
// Lancement : node outils/pages-legales.mjs <dossier du site préparé> [fichier d'informations]
// Fichier par défaut : D:\Projets\toupie-royale-prive\mentions-legales.txt, lignes « Nom et prénom = … », « Adresse = … »,
// « SIRET = … », « Téléphone = … ». Copie les 3 pages légales dans le dossier, remplace les trous (nom suivi de « EI » ;
// directeur de la publication = même nom), retire le noindex et protège les caractères HTML.
// Échoue (code 1) SANS JAMAIS AFFICHER LES VALEURS : ligne manquante ou vide, SIRET qui n'a pas 14 chiffres ou dont la clé est
// fausse, trou inconnu, ou « [À COMPLÉTER » restant. Les pages du dépôt ne changent pas (elles gardent leurs trous et leur noindex).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
export const PAGES = ['mentions-legales.html', 'conditions-de-vente.html', 'confidentialite.html'];
const CHAMPS = { nom: 'Nom et prénom', adresse: 'Adresse', siret: 'SIRET', telephone: 'Téléphone' };
const echec = msg => { console.error('✗ ' + msg); process.exit(1); };

// Clé de Luhn (SIRET) ; exception connue : La Poste (SIREN 356000000), somme des chiffres divisible par 5.
export function siretValide(s) {
  if (!/^\d{14}$/.test(s)) return false;
  if (s.startsWith('356000000')) return [...s].reduce((t, c) => t + +c, 0) % 5 === 0;
  let t = 0;
  for (let i = 0; i < 14; i++) { let d = +s[13 - i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } t += d; }
  return t % 10 === 0;
}
const html = v => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function lireInfos(texte) {
  const lignes = {};
  for (const l of texte.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const i = l.indexOf('='); if (i < 0) continue;
    lignes[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim();
  }
  const infos = {};
  for (const [k, nom] of Object.entries(CHAMPS)) {
    const v = lignes[nom.toLowerCase()];
    if (v === undefined) throw new Error(`ligne « ${nom} = » absente du fichier d'informations`);
    if (!v || /À COMPLÉTER/i.test(v)) throw new Error(`ligne « ${nom} » vide`);
    infos[k] = v;
  }
  const siret = infos.siret.replace(/[\s.]/g, '');
  if (!/^\d{14}$/.test(siret)) throw new Error('le SIRET doit avoir 14 chiffres');
  if (!siretValide(siret)) throw new Error('le SIRET a une clé fausse (contrôle de Luhn)');
  infos.siret = `${siret.slice(0, 3)} ${siret.slice(3, 6)} ${siret.slice(6, 9)} ${siret.slice(9)}`;
  return infos;
}

// Trou → valeur. Un trou inconnu fait échouer (jamais de page publiée à moitié remplie).
function valeurDuTrou(trou, infos) {
  if (/^nom et prénom de l'entrepreneur/i.test(trou)) return `${infos.nom} EI`;
  if (/^nom du directeur de la publication/i.test(trou)) return infos.nom;
  if (/^adresse$/i.test(trou)) return infos.adresse;
  if (/^numéro SIRET$/i.test(trou)) return infos.siret;
  if (/^numéro de téléphone du vendeur$/i.test(trou)) return infos.telephone;
  return null;
}

export function remplir(texte, infos, page = '') {
  let inconnu = null;
  let r = texte.replace(/<span class="a-completer">\[À COMPLÉTER : ([^\]]*)\]<\/span>/g, (tout, trou) => {
    const v = valeurDuTrou(trou.trim(), infos);
    if (v == null) { inconnu ||= trou.trim(); return tout; }
    return html(v);
  });
  if (inconnu) throw new Error(`${page} : trou inconnu « ${inconnu} »`);
  r = r.replace(/[ \t]*<meta\s+name="robots"\s+content="[^"]*noindex[^"]*">\r?\n?/i, '');
  if (/\[À COMPLÉTER/.test(r)) throw new Error(`${page} : il reste un « [À COMPLÉTER »`);
  return r;
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const [dossier, fichier = 'D:/Projets/toupie-royale-prive/mentions-legales.txt'] = process.argv.slice(2);
  if (!dossier) echec('usage : node outils/pages-legales.mjs <dossier du site préparé> [fichier d\'informations]');
  let infos;
  try { infos = lireInfos(readFileSync(fichier, 'utf8')); } catch (e) { echec(e.code === 'ENOENT' ? 'fichier d\'informations introuvable' : e.message); }
  const sorties = [];
  for (const p of PAGES) {
    try { sorties.push([p, remplir(readFileSync(join(racine, p), 'utf8'), infos, p)]); } catch (e) { echec(e.message); }
  }
  mkdirSync(dossier, { recursive: true });
  for (const [p, t] of sorties) writeFileSync(join(dossier, p), t);
  console.log(`✓ ${PAGES.length} pages légales remplies dans ${dossier} (valeurs non affichées).`);
}
