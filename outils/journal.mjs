// 17/12 (Louis : « je fais des prompts sur mon téléphone que je n'arrive pas à retrouver ici, et l'inverse ; centralise tout ») :
// fabrique journal.html, la page du JOURNAL DES PROMPTS, lisible sur PC et sur téléphone, à partir de PROMPTS.md (le fichier unique
// où chaque session, PC ou Cloud/téléphone, écrit ses prompts). Plus récent en haut, recherche, filtre par mois et par appareil.
// En ligne : https://louisdeeguerry-dev.github.io/toupie-cafard-2/journal.html (publié avec gh-pages).
// Lancé automatiquement par outils/versionner.mjs (donc à chaque publication) ; à la main : node outils/journal.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('..', import.meta.url));
const md = readFileSync(join(racine, 'PROMPTS.md'), 'utf8').replace(/\r\n/g, '\n');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const enLigne = s => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
function rendre(corps) { // markdown minimal : listes, citations, paragraphes
  const out = []; let liste = false;
  for (const l of corps.split('\n')) {
    const m = l.match(/^\s*[-*] (.*)/), q = l.match(/^> ?(.*)/);
    if (m) { if (!liste) { out.push('<ul>'); liste = true; } out.push(`<li>${enLigne(m[1])}</li>`); continue; }
    if (liste) { out.push('</ul>'); liste = false; }
    if (q) out.push(`<blockquote>${enLigne(q[1])}</blockquote>`);
    else if (l.trim()) out.push(`<p>${enLigne(l)}</p>`);
  }
  if (liste) out.push('</ul>');
  return out.join('');
}
// Appareil : précisé dans le titre ou le corps — « (téléphone) », « Cloud », « (PC) » ; sinon inconnu
const appareil = t => /t[ée]l[ée]phone|cloud|mobile/i.test(t) ? 'tel' : /\(PC\)|PC de Louis|sur le PC/i.test(t) ? 'pc' : '';

const blocs = md.split(/\n(?=## )/).filter(b => b.startsWith('## '));
const entrees = blocs.map((b, i) => {
  const [titreL, ...reste] = b.split('\n');
  const titre = titreL.replace(/^## /, '').trim(), date = (titre.match(/^(\d{4}-\d\d-\d\d)/) || [])[1] || '';
  const corps = reste.join('\n').replace(/\n---\s*$/, '').trim();
  return { i, date, titre: titre.replace(/^\d{4}-\d\d-\d\d\s*[—-]\s*/, ''), corps, app: appareil(titre + '\n' + corps.slice(0, 400)) };
}).sort((a, b) => b.date.localeCompare(a.date) || b.i - a.i); // plus récent en haut (même jour : dernier écrit en haut)

const mois = [...new Set(entrees.map(e => e.date.slice(0, 7)).filter(Boolean))];
const NOMS_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const nomMois = m => `${NOMS_MOIS[+m.slice(5) - 1]} ${m.slice(0, 4)}`;
const jour = d => d ? `${+d.slice(8)}/${+d.slice(5, 7)}` : '';

const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Journal des prompts — Toupie Cafard 2</title>
<style>
:root{--fond:#f6f3ee;--carte:#fff;--texte:#2b2723;--doux:#7a7168;--accent:#c0392b;--bord:#e4ddd3}
@media (prefers-color-scheme:dark){:root{--fond:#1c1a18;--carte:#262320;--texte:#ece6de;--doux:#a39a90;--bord:#3a3531}}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--fond);color:var(--texte)}
header{position:sticky;top:0;background:var(--fond);padding:12px 16px 8px;border-bottom:1px solid var(--bord);z-index:2}
h1{font-size:1.15rem;margin:0 0 8px}h1 small{color:var(--doux);font-weight:400}
input{width:100%;padding:10px 12px;font-size:16px;border:1px solid var(--bord);border-radius:10px;background:var(--carte);color:var(--texte)}
.filtres{display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px;scrollbar-width:none}
.filtres button{flex:none;border:1px solid var(--bord);background:var(--carte);color:var(--texte);border-radius:999px;padding:5px 12px;font-size:14px;cursor:pointer}
.filtres button.on{background:var(--accent);border-color:var(--accent);color:#fff}
main{max-width:860px;margin:0 auto;padding:12px 12px 60px}
details{background:var(--carte);border:1px solid var(--bord);border-radius:12px;margin:8px 0;padding:0 14px}
summary{cursor:pointer;padding:12px 0;list-style:none;display:flex;gap:10px;align-items:baseline}
summary::-webkit-details-marker{display:none}
.date{flex:none;color:var(--doux);font-variant-numeric:tabular-nums;min-width:3.2em}
.titre{font-weight:600}.tag{flex:none;font-size:12px;color:var(--doux);margin-left:auto}
.corps{padding:0 0 12px;border-top:1px solid var(--bord)}.corps p{margin:8px 0}
code{background:rgba(127,127,127,.15);padding:1px 4px;border-radius:4px;font-size:.9em;word-break:break-word}
blockquote{margin:8px 0;padding:4px 10px;border-left:3px solid var(--accent);color:var(--doux)}
.vide{color:var(--doux);text-align:center;padding:40px}.compte{color:var(--doux);font-size:14px;margin:4px 4px 0}
</style></head><body>
<header><h1>📝 Journal des prompts <small>· Toupie Cafard 2 · ${entrees.length} demandes</small></h1>
<input id="q" type="search" placeholder="Chercher (ex. cafards, diamètre, Blender…)" autocomplete="off">
<div class="filtres" id="f"><button data-m="" class="on">Tout</button><button data-a="tel">📱 Téléphone</button><button data-a="pc">💻 PC</button>${mois.map(m => `<button data-m="${m}">${nomMois(m)}</button>`).join('')}</div></header>
<main><div class="compte" id="n"></div>
${entrees.map(e => `<details data-m="${e.date.slice(0, 7)}" data-a="${e.app}"><summary><span class="date">${jour(e.date)}</span><span class="titre">${enLigne(e.titre)}</span>${e.app ? `<span class="tag">${e.app === 'tel' ? '📱' : '💻'}</span>` : ''}</summary><div class="corps">${rendre(e.corps)}</div></details>`).join('\n')}
<p class="vide" id="vide" hidden>Aucune demande ne correspond.</p></main>
<script>
const q=document.getElementById('q'),cartes=[...document.querySelectorAll('details')],n=document.getElementById('n');let mois='',app='';
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');const textes=cartes.map(c=>norm(c.textContent));
function filtrer(){const mots=norm(q.value).split(/\\s+/).filter(Boolean);let k=0;cartes.forEach((c,i)=>{const ok=(!mois||c.dataset.m===mois)&&(!app||c.dataset.a===app)&&mots.every(m=>textes[i].includes(m));c.hidden=!ok;if(ok)k++;if(mots.length&&ok&&k<=3)c.open=true;});n.textContent=k+' demande'+(k>1?'s':'');document.getElementById('vide').hidden=k>0;}
document.getElementById('f').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#f button').forEach(x=>x.classList.remove('on'));b.classList.add('on');mois=b.dataset.m||'';app=b.dataset.a||'';filtrer();});
q.addEventListener('input',filtrer);filtrer();
</script></body></html>
`;
writeFileSync(join(racine, 'journal.html'), html);
console.log(`journal.html : ${entrees.length} demandes`);
