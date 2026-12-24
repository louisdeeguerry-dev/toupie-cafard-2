// 24/12 (Équilibreur) : VIE RESTANTE DU GAGNANT d'un duel en vraie physique (deux bots du même rang, achats simulés, étapes 1, 3, 5, 8).
// Usage (onglet du jeu) : window.__N = 400 ; fetch('/tests/equilibrage/phys-reste-duel.js').then(r => r.text()).then(eval) ; résultats : window.__reste
(async()=>{const im=JSON.parse(document.querySelector('script[type=importmap]')?.textContent||'{"imports":{}}').imports,u=p=>im[p]||p,I=p=>import(new URL(u(p),location.origin+'/').href);
const ph=await I('./src/physics.js'),bugs=await I('./src/bugs.js'),st=await I('./src/stats.js'),cfg=await I('./src/config.js'),B=await I('./src/bots.js'),M=await I('./src/match.js');
const D=window.__reste={fini:false,L:[]},N=window.__N||40,dt=1/60,rnd=(a,c)=>a+Math.random()*(c-a);
const mk=(rang,e)=>{const b=B.creerBot('X',rang);b.terrain='aucun';let l=0;for(let k=1;k<=e;k++){for(let i=0;i<(k>=cfg.PARTIE.etapeCourte?2:3);i++){l++;B.jouerLancerBot(b,l,k);B.finMancheBot(b,l,k);}}return b;};
const grp=(j,c)=>Array.from({length:st.calculer(st.niveauxToupie(j.equipe,j.niveaux,j.nivPieces)).toupies},()=>ph.creerToupieJeu(j.equipe,j.niveaux,c,j.nivPieces,{duel:true}));
const lance=(g,haut)=>{const x=rnd(-.8,.8)*cfg.RAIL_XMAX,z=cfg.railZ(x,haut)*.92,a=Math.atan2(-z,-x)+rnd(-.35,.35),p=rnd(.75,1);g.forEach((t,i)=>{const o=i-(g.length-1)/2;ph.lancerToupie(t,x+o*.03,z,Math.cos(a+o*.22),Math.sin(a+o*.22),p);});};
for(let n=0;n<N;n++)for(const e of [1,3,5,8]){ph.viderToupies();bugs.viderCafards();ph.choisirTerrain(null);ph.modeDuel(true);cfg.rayonArene(cfg.ARENE_R_DUEL_NEUTRE||cfg.ARENE_R_BASE);
 const rang=[0,700,1900][n%3],A=mk(rang,e),C=mk(rang,e),ga=grp(A,'joueur'),gc=grp(C,'adverse');lance(ga,false);lance(gc,true);const oui=g=>g.some(ph.enJeu);let t=0,ca=null,cc=null,ct=0;
 while(t<cfg.PARTIE.dureeMaxDuel){ph.majToupies(dt,{choc(a,b){if(a.camp!==b.camp)ct++;}});t+=dt;if(ca==null&&!oui(ga))ca=t;if(cc==null&&!oui(gc))cc=t;if((ca!=null||cc!=null)&&t-Math.min(ca??99,cc??99)>=cfg.PARTIE.fenetreEgalite)break;}
 const eg=ca!=null&&cc!=null,ra=M.resteCamp(ga),rc=M.resteCamp(gc),g=eg?null:ca==null&&cc==null?ra>=rc:ca==null;D.L.push({e,rang,eg,t:+t.toFixed(1),ct,r:eg?0:+(g?ra:rc).toFixed(3),bonModele:eg?null:(B.forceDuel(A)>B.forceDuel(C))===g});await new Promise(r=>setTimeout(r,0));}
ph.viderToupies();D.fini=true;})().catch(e=>window.__reste={err:String(e.stack||e)});
