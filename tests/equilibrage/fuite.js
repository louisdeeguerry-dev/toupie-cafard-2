// Gobelin à mi-portée du tourbillon, dos à la toupie (marche pile à l'opposé), au milieu d'un vrai lancer. Touché, ou sorti de la portée ?
(async()=>{const im=JSON.parse(document.querySelector('script[type=importmap]')?.textContent||'{"imports":{}}').imports,I=p=>import(new URL(im[p]||p,location.origin+'/').href);
const ph=await I('./src/physics.js'),bugs=await I('./src/bugs.js'),st=await I('./src/stats.js'),cfg=await I('./src/config.js'),P=await I('./src/data/pieces.js');
const D=window.__at={r:{}},dt=1/60,rnd=(a,c)=>a+Math.random()*(c-a),eq={...P.DEPART},niv=Object.fromEntries(Object.values(eq).map(p=>[p,1]));
const ceder=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0);});
function essai([,type,pts,tc,mode]){ph.viderToupies();bugs.viderCafards();ph.choisirTerrain(null);ph.modeDuel(false);cfg.rayonArene(cfg.ARENE_R_BASE);ph.CHOC.tornadeCafard=tc;
 const t=ph.creerToupieJeu(eq,pts,'joueur',niv,{});t.s.multCafards=1;const x=rnd(-.8,.8)*cfg.RAIL_XMAX,z=cfg.railZ(x,false)*.92,a=Math.atan2(-z,-x)+rnd(-.35,.35);ph.lancerToupie(t,x,z,Math.cos(a),Math.sin(a),rnd(.75,1));
 const cible=mode==='debut'?rnd(.75,.95):rnd(.35,.55);let T=0;while(ph.enJeu(t)&&(t.rotation/t.rotationMax>cible||Math.hypot(t.x,t.z)>cfg.ARENE_R_BASE*.6)&&T<60){ph.majToupies(dt,{});T+=dt;}
 if(!ph.enJeu(t))return null;const por=t.s.tornadeRayon-.046,r=t.s.rayon,b=Math.random()*6.2832,d0=r+por*.5+.0;
 const c=bugs.ajouterCafard({vieBase:1e6,type,x:t.x+Math.sin(b)*d0,z:t.z+Math.cos(b)*d0});c.dir=b;const v=Math.hypot(t.vx,t.vz);let u=0;
 while(u<6&&ph.enJeu(t)){bugs.majCafards(dt,T,[t]);ph.majToupies(dt,{});T+=dt;u+=dt;const d=Math.hypot(c.x-t.x,c.z-t.z);if(c.coup>0||c.vie<c.vieMax)return[1,u,v,0];if(d-r>por)return[0,0,v,1];}
 return[0,0,v,0];}
for(let n=0;n<1e9&&!window.__stop;n++){for(const q of window.__taches){const r=essai(q);if(r){const o=D.r[JSON.stringify(q)]||=[0,0,0,0,0,0,0,0,0];o[0]++;for(let i=0;i<4;i++)o[i+1]+=r[i];}}await ceder();}
})().catch(e=>{window.__at={err:String(e.stack||e)}});
