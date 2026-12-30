// lire-argent-attaque.mjs <resultat.json>
import fs from 'node:fs';const G=JSON.parse(fs.readFileSync(process.argv[2])).flatMap(r=>r.parties),m=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,S={},ph=[[1,3],[4,6],[7,10],[11,15],[16,99]];
for(const g of G){for(const p of g){const s=S[p.s]??={pl:[],w:ph.map(()=>[]),va:[],or:{},pv:{}};s.pl.push(p.place);for(const e of [3,6,10,15]){(s.or[e]??=[]).push(p.orE[e-1]??NaN);(s.pv[e]??=[]).push(Math.max(0,p.viesE[e-1]??0));}}
 for(const [e,a,b,x] of g[0].rec){const k=ph.findIndex(q=>e>=q[0]&&e<=q[1]);S[a].w[k].push(x);S[b].w[k].push(1-x);}}
const f=x=>isNaN(x)?'  -':x.toFixed(0).padStart(4);console.log('parties',G.length,'durée',m(G.map(g=>g[0].e)).toFixed(1));console.log('plan             place 1er%  duels 1-3/4-6/7-10/11-15/16+   argent é3/6/10/15    PV é3/6/10/15');
for(const [k,s] of Object.entries(S).sort((a,b)=>m(a[1].pl)-m(b[1].pl)))console.log(k.padEnd(16),m(s.pl).toFixed(2),f(100*m(s.pl.map(x=>+(x===1)))),'  ',s.w.map(x=>f(100*m(x))).join(''),'   ',Object.values(s.or).map(x=>f(m(x.filter(y=>!isNaN(y))))).join(' '),'   ',Object.values(s.pv).map(x=>f(m(x))).join(' '));
