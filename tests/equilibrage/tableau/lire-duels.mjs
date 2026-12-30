// lire-duels.mjs <resultats…>
import fs from 'node:fs';const r=process.argv.slice(2).flatMap(f=>JSON.parse(fs.readFileSync(f))),m={},moy=v=>v.reduce((s,x)=>s+x)/v.length;
for(const x of r){const [a,p]=x.nom.split(' '),[i,k]=p.split('-');m[a]??={};if(k==='rien'){(m[a]['lames contre base']??=[]).push(x.moy);continue;}(m[a][i]??=[]).push(x.moy);(m[a][k]??=[]).push(1-x.moy);}
for(const a in m)console.log(a+' 💰 ',Object.entries(m[a]).map(([k,v])=>k+' '+Math.round(100*moy(v))).join(' | '),' durée',moy(r.filter(x=>x.nom.startsWith(a+' ')).map(x=>x.duree)).toFixed(1),'nuls',(100*moy(r.filter(x=>x.nom.startsWith(a+' ')).map(x=>x.mes?.nuls??NaN))).toFixed(0));
