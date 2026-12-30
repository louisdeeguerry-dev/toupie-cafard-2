// duels.mjs <sortie> <args...> : à argent égal, chaque stat seule contre les autres (GLOBALES lu pour les prix)
import fs from 'node:fs';Object.assign(globalThis,JSON.parse(process.env.GLOBALES||'{}'));const b=new URL('../../../src/',import.meta.url).href;
const P=await import(b+'data/pieces.js'),B=await import(b+'data/boutique.js');const ids=['lames','poids','elan','puissance','inertie','endurance'],T=[];
for(const arg of process.argv.slice(3).map(Number)){const pts={};for(const id of ids){let l=0,c=0;for(;;){const p=B.paquet(B.AMELIO[id],l*3).prix;if(c+p>arg){l+=(arg-c)/p;break;}c+=p;l++;}pts[id]=+(3*l).toFixed(2);}
 for(let i=0;i<ids.length;i++)for(let k=i+1;k<ids.length;k++){const J=x=>({pts:{[x]:pts[x]},eq:{...P.DEPART},niveau:'fort',pouce:'decide'});T.push({nom:arg+' '+ids[i]+'-'+ids[k],k:'d',a:J(ids[i]),b:J(ids[k])});}
 const J=x=>({pts:x?{[x]:pts[x]}:{},eq:{...P.DEPART},niveau:'fort',pouce:'decide'});T.push({nom:arg+' lames-rien',k:'d',a:J('lames'),b:J('')});}
fs.writeFileSync(process.argv[2],JSON.stringify(T));
