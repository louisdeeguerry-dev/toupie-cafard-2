// lire-tableau.mjs <resultat.json> [resume.json]
import fs from 'node:fs';const f=process.argv[2],R=JSON.parse(fs.readFileSync(f));const G=R.flatMap(r=>r.parties);const S={},moy=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
const ph=[[1,3],[4,7],[8,12],[13,99]];let dur=[];const parE={};
for(const g of G){dur.push(g[0].e);for(const p of g){const s=S[p.s]??={pl:[],w:ph.map(()=>[])};s.pl.push(p.place);for(const [i,e] of [[0,3],[1,6],[2,10]])(s['o'+i]??=[]).push(p.orE[e-1]??NaN);}
 for(const [e,a,b,x,rest] of g[0].rec){const k=ph.findIndex(q=>e>=q[0]&&e<=q[1]);S[a].w[k].push(x);S[b].w[k].push(1-x);const q=parE[e]??={n:0,nul:0,ras:0,r:[]};q.n++;if(x===.5)q.nul++;else{if(rest<.025)q.ras++;q.r.push(rest);}}}
const p=v=>isNaN(v)?'  -':(100*v).toFixed(0).padStart(3),A=Object.entries(S).map(([k,s])=>({k,pl:moy(s.pl),er:1.96*Math.sqrt(moy(s.pl.map(x=>(x-moy(s.pl))**2))/s.pl.length),w:s.w.map(moy),n:s.pl.length,o:[0,1,2].map(i=>moy(s['o'+i].filter(x=>!isNaN(x))))})).sort((a,b)=>a.pl-b.pl);
const mo=[0,1,2].map(i=>moy(A.map(a=>a.o[i])));dur.sort((a,b)=>a-b);
console.log('durée médiane',dur[dur.length>>1],'moy',moy(dur).toFixed(1));console.log('stat          place ±    duels é1-3 4-7 8-12 13+   argent é3/é6/é10 (100 = moyenne)');
for(const a of A)console.log(a.k.padEnd(14),a.pl.toFixed(2),a.er.toFixed(2),'  ',a.w.map(p).join(' '),'  ',a.o.map((x,i)=>(100*x/mo[i]).toFixed(0).padStart(4)).join(''));
console.log('par étape nul/ras/reste %:',[1,3,5,7,10,15].map(e=>parE[e]&&'é'+e+' '+[parE[e].nul/parE[e].n,parE[e].ras/parE[e].n,moy(parE[e].r)].map(x=>(100*x).toFixed(0)).join('/')).join('  '));
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({A,mo,dur:moy(dur)}));
