// 29/12 (Équilibreur) : cale POIDS_DUEL (src/bots.js) sur le réglage du 29/12, vérifié sur un tiers des paires jamais vues. Tirages fixes.
//   node tests/equilibrage/caler-duel-bots-29-12.mjs mesurer <dossier de travail> <playwright-core>   (9 000 duels en vraie physique, environ 5 min) ; « caler » au lieu de « mesurer » : relit les duels
import fs from 'node:fs';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const W=new URL('../../',import.meta.url).href,RAC=fileURLToPath(W),V=process.argv[3].replace(/\\/g,'/')+'/',G={__REGLAGE_29_12:true,__DUEL_BOTS_AVANT_29_12:true};Object.assign(globalThis,G);
const J=await import(W+'tests/equilibrage/joueurs-forts.mjs'),{statsToupie}=await import(W+'src/stats.js'),B=await import(W+'src/bots.js');
let g=20291229;const R=()=>{g=(g*1664525+1013904223)>>>0;return g/2**32},un=l=>l[Math.floor(R()*l.length)];
if(process.argv[2]==='mesurer'){
 for(const k of J.SLOT_CLES)J.parSlot[k]=J.parSlot[k].filter(p=>p.id!=='engrenage-double');
 const tab=J.tableParfait(),S=J.ACHETABLES,PQ=Object.fromEntries(S.map(s=>[s,J.piecesPour(J.moitie(s))])),{DEPART}=await import(W+'src/data/pieces.js');
 const T=b=>{const s=un(S),t=un(S),p=.25+.4*R(),q=.1+.25*R(),w={};for(const k of J.EQ6)w[k]=(1-p-q)/6;w[s]=(w[s]||0)+p;w[t]=(w[t]||0)+q;
  const x=R(),eq=x<.6?PQ[s]:x<.75?PQ[t]:x<.85?{...DEPART}:Object.fromEntries(J.SLOT_CLES.map(k=>[k,un(J.parSlot[k]).id]));
  const niv=J.niveaux(eq),pts=J.points(w,b);return{eq,niv,pts,parfait:tab[Math.min(100,Math.max(0,Math.round(100*statsToupie(eq,pts,niv).parfait)))],s}};
 const D=[];for(let i=0;i<1500;i++){const b=un([80,150,300,500]),A=T(b),C=T(b*(.8+.4*R()));for(let k=0;k<3;k++)D.push([4,String(i),A,C])}
 fs.writeFileSync(V+'bo-t.json',JSON.stringify([{nom:'bots',k:'r',n:Math.ceil(D.length/20),par:20,duels:D,a:{},niveau:'fort'}]));
 const r=spawnSync(process.execPath,[RAC+'tests/equilibrage/pouce.mjs',process.argv[4],V+'bo-t.json',V+'bo-d.json','50','4'],{cwd:RAC,env:{...process.env,GRAINE:'17',GLOBALES:JSON.stringify(G)},encoding:'utf8',maxBuffer:1e8});if(r.status){console.log((r.stderr||'').slice(-900));process.exit(1)}
}
const D=JSON.parse(fs.readFileSync(V+'bo-t.json'))[0].duels.filter((d,i)=>i%3===0),P=JSON.parse(fs.readFileSync(V+'bo-d.json'))[0].parties.flat(),res=D.map(()=>[0,0]);
for(const x of P){res[+x[1]][0]++;res[+x[1]][1]+=x[2]}
const gr=c=>{const s=statsToupie(c.eq,c.pts,c.niv);return{v:B.grandeursDuel(s),o:B.LAMES_DUEL*(s.deploie||0)+B.AMPLI_DUEL*B.partAmpli(s,true)}};
const X=D.map((d,i)=>{const a=gr(d[2]),b=gr(d[3]);return{i,g:a.v.map((x,k)=>x-b.v[k]),o:a.o-b.o,n:res[i][0],w:res[i][1]}}).filter(x=>x.n&&x.g.every(Number.isFinite));
const Phi=x=>{const t=1/(1+.2316419*Math.abs(x)),p=.3989423*Math.exp(-x*x/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p};
const pr=(w,x)=>Math.min(.999,Math.max(.001,Phi((x.o+x.g.reduce((t,v,k)=>t+v*w[k],0))/(B.SIGMA_DUEL*Math.SQRT2))));
const W0=[...B.POIDS_DUEL],ech=W0.map(x=>Math.max(.1,Math.abs(x))),LL=(w,l)=>-l.reduce((t,x)=>{const p=pr(w,x);return t+x.w*Math.log(p)+(x.n-x.w)*Math.log(1-p)},0);
const juste=(w,l)=>{let a=0,n=0;for(const x of l){const f=pr(w,x)>.5;a+=f?x.w:x.n-x.w;n+=x.n}return 100*a/n},plafond=l=>100*l.reduce((t,x)=>t+Math.max(x.w,x.n-x.w),0)/l.reduce((t,x)=>t+x.n,0);
const ecart=(w,l)=>{const c=[[],[],[],[],[]];for(const x of l)c[Math.min(4,Math.floor(5*pr(w,x)))].push([pr(w,x),x.w/x.n]);return c.map(q=>q.length?`${(100*q.reduce((t,y)=>t+y[0],0)/q.length).toFixed(0)}→${(100*q.reduce((t,y)=>t+y[1],0)/q.length).toFixed(0)} (${q.length})`:'-').join('  ')};
const app=X.filter(x=>x.i%3),ver=X.filter(x=>!(x.i%3));
const regler=l=>{const w=[...W0],c_=()=>LL(w,l)+.5*w.reduce((t,x,k)=>t+((x-W0[k])/ech[k])**2,0);let c=c_();for(let q=.3;q>.004;q*=.6)for(let it=0;it<8;it++)for(let k=0;k<w.length;k++)for(const s of[1,-1]){const o=w[k];w[k]=Math.max(0,o+s*q*ech[k]);const d=c_();if(d<c)c=d;else w[k]=o}return w};
const w=regler(app);console.log(P.length,'duels,',X.length,'paires');for(const[n,l]of[['calage',app],['vérification',ver]])for(const[m,y]of[['ancien',W0],['nouveau',w]])console.log(n,m,'bon favori',juste(y,l).toFixed(1),'% (plafond apparent',plafond(l).toFixed(1)+')','−LL/duel',(LL(y,l)/l.reduce((t,x)=>t+x.n,0)).toFixed(3),'| prévu→vrai',ecart(y,l));
console.log(B.NOMS_DUEL.map((n,k)=>`${n} ${W0[k]}→${w[k].toFixed(3)}`).join(', '));console.log(JSON.stringify(w.map(x=>+x.toFixed(3))));

const st={};X.forEach(x=>{const d=D[x.i];for(const[c,s]of[[d[2],1],[d[3],-1]]){const o=(st[c.s]||=[0,0,0]);const f=x.w/x.n,p=pr(W0,x);o[0]++;o[1]+=s>0?f:1-f;o[2]+=s>0?p:1-p}});
for(const[k,o]of Object.entries(st).sort((a,b)=>b[1][1]/b[1][0]-a[1][1]/a[1][0]))console.log(k.padEnd(14),'vrai',(100*o[1]/o[0]).toFixed(0),'ancien modèle',(100*o[2]/o[0]).toFixed(0),'n='+o[0]);
const moy=k=>{const a=X.map(x=>x.g[k]*W0[k]),y=X.map(x=>x.w/x.n-.5);const sa=Math.sqrt(a.reduce((t,v)=>t+v*v,0)/a.length),sy=Math.sqrt(y.reduce((t,v)=>t+v*v,0)/y.length);return[sa.toFixed(2),(a.reduce((t,v,i)=>t+v*y[i],0)/a.length/sa/sy).toFixed(2)]};B.NOMS_DUEL.forEach((n,k)=>console.log(n,'écart-type du terme, corrélation avec la victoire',moy(k).join('  ')));
