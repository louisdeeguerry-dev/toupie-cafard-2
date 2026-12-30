// taches-tableau.mjs <sortie.json> <nombre de parties> <graine> : 28 stats, 8 joueurs forts par partie, chacun met la moitié de son argent dans SA stat
import fs from 'node:fs';const R=new URL('../../../',import.meta.url).href;
const J=await import(R+'tests/equilibrage/joueurs-forts.mjs'),P=await import(R+'src/data/pieces.js');
const [,,out,n,g]=process.argv;let a=+g||1;const al=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
const L=J.ACHETABLES,eq={...P.DEPART},niv=J.niveaux(eq),table=J.tableParfait();console.log(L.length,L.join(' '));
let sac=[];const T=[];for(let i=0;i<+n;i++){const p=[];while(p.length<8){if(!sac.length){sac=[...L];for(let k=sac.length;k>1;){const r=Math.floor(al()*k--);[sac[k],sac[r]]=[sac[r],sac[k]];}}const j=sac.findIndex(x=>!p.includes(x));p.push(sac.splice(j,1)[0]);}
 T.push({nom:'t'+i,k:'p',n:1,niveau:'fort',stats:L,pieces:{},table,plans:p.map(s=>({nom:s,eq,niv,phases:[{jusqua:99,w:J.moitie(s)}]}))});}
fs.writeFileSync(out,JSON.stringify(T));
