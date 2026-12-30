// taches-argent-attaque.mjs <sortie.json> <parties> : 8 façons de dépenser dans la même partie (argent, argent puis attaque, attaque, défense…)
import fs from 'node:fs';const R=new URL('../../../',import.meta.url).href;
const J=await import(R+'tests/equilibrage/joueurs-forts.mjs'),P=await import(R+'src/data/pieces.js');const eq={...P.DEPART},niv=J.niveaux(eq),table=J.tableParfait(),e=(...l)=>Object.fromEntries(l.map(x=>[x,1]));
const att=e('lames','poids','elan','puissance'),arg=e('prime','chance','combo','tirelire'),A={attaque:[[99,att]],defense:[[99,e('inertie','endurance','equilibre','poids')]],argent:[[99,arg]],'argent3-attaque':[[3,arg],[99,att]],'argent6-attaque':[[6,arg],[99,att]],equilibre:[[99,e(...J.EQ6)]],pouvoirs:[[99,e('arc','laser','feu','toile')]],mixte:[[99,{...att,...arg}]]};
const plans=Object.entries(A).map(([nom,p])=>({nom,eq,niv,phases:p.map(([jusqua,w])=>({jusqua,w}))}));
fs.writeFileSync(process.argv[2],JSON.stringify(Array.from({length:1},(_,i)=>({nom:'a'+i,k:'p',n:+process.argv[3],niveau:'fort',stats:J.ACHETABLES,pieces:{},table,plans}))));
