'use strict';
// Couac Street en une minute : la vidéo d'ouverture, avec ses propres phrases (dossier ouverture/).
/* ===== A. Une pièce tombe dans la mare : tout surgit */
{
  gsap.set(Object.values(shop),{scaleY:0,scaleX:.6,autoAlpha:0});gsap.set(monde,{x:960-960*1.5,y:540-700*1.5,scale:1.5});
  D.forEach(d=>{gsap.set(d.saut,{y:260,autoAlpha:0});gsap.set(d.rond,{autoAlpha:0})});
  const p=mk(COINBIG(150),decor);gsap.set(p,{x:960,y:-200});
  tl.fromTo(p,{y:600,scale:1.4},{y:500,duration:.45,ease:'power2.out'},0).to(p,{y:700,scale:.8,duration:.42,ease:'power2.in'},.45).fromTo(p,{rotationY:-20},{rotationY:720,duration:.87,ease:'none'},0).set(p,{autoAlpha:0},.87);
  son(.82,'plouf',1);
  for(let i=0;i<3;i++){const r=mk('<div class="a" style="left:660px;top:610px;width:600px;height:180px;border:9px solid #fff;border-radius:50%"></div>',decor);tl.fromTo(r,{scale:.05,autoAlpha:.95},{scale:1.5,autoAlpha:0,duration:1.3,ease:'power2.out',immediateRender:false},.86+i*.17);tl.set(r,{autoAlpha:0},0)}
  for(let i=0;i<14;i++){const g=mk('<div class="a" style="width:22px;height:22px;margin:-11px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#9cd0ea 60%,#4a93bd)"></div>',decor);cache(g);const a=(i-6.5)/6.5;arc(g,.87,.55+rnd(i,3)*.25,[960,700],[960+a*330,720+rnd(i,1)*40],120+rnd(i,2)*200,{s:[1.4,.5]});tl.set(g,{autoAlpha:0},.87+.8)}
  camera(1.0,1.6,960,540,1,'power3.out');
  Object.keys(shop).forEach((k,i)=>{const t=B0+NOIRE*(1+i);tl.fromTo(shop[k],{scaleY:0,scaleX:.6,autoAlpha:0},{scaleY:1,scaleX:1,autoAlpha:1,duration:.75,ease:'elastic.out(1,.55)'},t);son(t,'toc',.8)});
  const VX=['cire','rafale','bivouac','volt'];
  VX.forEach((k,i)=>{const d=duck[k],t=B0+NOIRE*(4+i*1);tl.to(d.saut,{autoAlpha:1,duration:.05},t);tl.fromTo(d.saut,{y:170,scale:.6},{y:-70,scale:1,duration:.26,ease:'power2.out'},t).to(d.saut,{y:0,duration:.22,ease:'bounce.out'},t+.26);tl.fromTo(d.rond,{scale:.3,autoAlpha:.9},{scale:1.35,autoAlpha:0,duration:.9,immediateRender:false},t+.05);son(t,'couac-'+k,.55)});
  mamieEntre(V.v1.t-.35);ciel(0,V.v3.t+1,'printemps',26);
  // La couronne hésite entre les quatre canards
  const c0=mot('v1','riche|rich')-1.3;const R=VX.map(k=>[duck[k].x,duck[k].y-250]);
  tl.set(couronne,{autoAlpha:1},c0);tl.fromTo(couronne,{x:R[0][0],y:-160},{y:R[0][1]-40,duration:.5,ease:'back.out(1.2)'},c0);
  let t=c0+.55;[1,3,2].forEach((i,n)=>{arc(couronne,t,.42,n?[R[[1,3,2][n-1]][0],R[[1,3,2][n-1]][1]-40]:[R[0][0],R[0][1]-40],[R[i][0],R[i][1]-40],90);son(t+.42,'tic',.9);saute(duck[VX[i]],t+.42,50);t+=.52});
  tl.to(couronne,{y:-260,duration:.45,ease:'power2.in'},Math.max(t+.1,fin('v1')+.1)).set(couronne,{autoAlpha:0});
}
/* ===== B. 300 Couacs chacun */
{
  const t0=V.v2.t+.1;son(t0+.55,'paie',.9);
  D.forEach((d,i)=>{
    const b=mk(`<div class="bul" style="left:${d.x}px;top:${d.y-350}px;transform-origin:50% 120%"><span></span>${COIN}</div>`,decor);gsap.set(b,{xPercent:-50});
    const s=t0+.35+i*.12;pop(b,s,.45);compteur($1('span',b),[[s+.35,s+1.1,0,300]]);out(b,V.v3.t+.15+i*.05);
    for(let j=0;j<7;j++){const p=mk(COINBIG(64),decor);cache(p);const a=s-.1+j*.09;arc(p,a,.6,[190,900],[d.x+(rnd(j,i)-.5)*70,d.y-190],240+rnd(i,j)*120,{tour:400});tl.set(p,{autoAlpha:0},a+.6)}
    saute(d,s+.62,55);saute(d,s+1.05,40);
  });
}
/* ===== C. On achète une part, sur le vrai écran du téléphone */
const S0={moulin:100,boulangerie:100,glacier:100};
{
  const t0=V.v3.t+.05;tl.to(flouter,{opacity:.7,duration:.5},t0);camera(t0,.9,1010,440,1.25);
  const tel=mk('<div id="tel"><div class="vitre"><div id="telhote"></div></div></div>');
  const sh=$1('#telhote',tel).attachShadow({mode:'open'});
  const rangee=(a,cls,achete)=>`<div class="rangee planche ${cls}" data-r="${a}">${shopArt(a)}<div class="quoi"><h3>${T.shop[a]}</h3><small>${T.risk[a]}</small></div><div class="ardoisine"><span>${T.price}</span><b>${amount(100)}</b></div><div class="oeufine ${a==='glacier'?'sans':''}">${a==='glacier'?`<b class="up">+20</b><small>${T.growEach}</small>`:`${thing('oeuf')}<b>10</b><small>${T.eggEach}</small>`}</div><div class="mien">${achete?`<b>${T.buying(1)}</b><button>${T.undoOne}</button>`:T.own(0)}</div><div class="agir"><button data-a="more"><b>${T.buy}</b><span>${change(-100)}</span></button></div></div>`;
  sh.innerHTML=`<link rel="stylesheet" href="base.css"><link rel="stylesheet" href="../outils/video/temps/tel.css"><style>*{animation:none!important;transition:none!important}:host{font:800 18px/1.25 var(--texte);color:var(--ink)}main{min-height:0!important;width:390px;padding-top:40px!important}h1{margin:6px 0 2px}.dbl{display:grid}.dbl>*{grid-area:1/1}</style><main>
   <header class="moi planche" style="--p:var(--cire)"><div class="portrait">${pawn('cire','content')}</div><div><b>${T.pawn.cire}</b><em>${LG('Été, les achats','Summer, time to buy')}</em></div></header>
   <h1>${LG('À toi de choisir','Your turn to choose')}</h1>
   <div class="dbl"><div id="b0">${rangee('boulangerie','')}</div><div id="b1">${rangee('boulangerie','bouge',1)}</div></div>${rangee('moulin','')}${rangee('glacier','')}
   </main>`;
  const reste=mk(`<div class="bul nu" style="left:1350px;top:932px;font-size:60px;padding:16px 34px 20px"><small style="font-size:32px;color:var(--soft)">${LG('Il te reste','You have')}</small><span></span>${COIN}</div>`);gsap.set(reste,{xPercent:-50});
  tl.fromTo(tel,{y:1150,rotation:9},{y:0,rotation:-3,duration:.75,ease:'back.out(1.1)'},t0);son(t0+.1,'passe',.8);
  pop(reste,t0+.55,.4);
  const clic=Math.max(t0+1.0,mot('v3','achetez|buy')+.12);compteur($1('span',reste),[[clic+.05,clic+.4,300,200]]);
  gsap.set($1('#b1',sh),{opacity:0});tl.set($1('#b1',sh),{opacity:1},clic+.06).set($1('#b0',sh),{opacity:0},clic+.06);
  const doigt=mk('<div id="doigt"></div>');cache(doigt);
  tl.fromTo(doigt,{x:1500,y:1150,scale:1.3,autoAlpha:0},{x:1290,y:552,scale:1,autoAlpha:1,duration:.5,ease:'power3.out'},clic-.5).to(doigt,{scale:.72,duration:.08},clic-.04).to(doigt,{scale:1.5,autoAlpha:0,duration:.35},clic+.06);
  tl.to(tel,{keyframes:[{scale:.97,duration:.07},{scale:1,duration:.2}]},clic);son(clic,'achat',1);
  for(let j=0;j<10;j++){const p=mk(COINBIG(70));cache(p);arc(p,clic+.05+j*.045,.55,[1290,560],[620+rnd(j,1)*120,470+rnd(j,2)*60],220+rnd(j,3)*130,{tour:-500});tl.set(p,{autoAlpha:0},clic+.6+j*.045)}
  const s1=mot('v3','part#1|share#1')-.4; // « Une part, »
  tl.to(tel,{x:1000,rotation:14,duration:.5,ease:'power2.in'},s1-.1);out(reste,s1-.15,.25);
  /* Le puzzle : la boulangerie se découpe */
  const W=1000,H=640,NX=4,NY=2,cw=W/NX,ch=H/NY;const sg=(i,j,k)=>((i*7+j*13+k*5)%3===0?-1:1);
  const bord=(x1,y1,x2,y2,s)=>{const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),u=[dx/L,dy/L],n=[u[1]*s,-u[0]*s],P=(a,b)=>`${(x1+dx*.5+u[0]*a+n[0]*b).toFixed(1)} ${(y1+dy*.5+u[1]*a+n[1]*b).toFixed(1)}`;return `L${P(-26,0)}C${P(-14,4)} ${P(-24,20)} ${P(-36,36)}C${P(-46,66)} ${P(46,66)} ${P(36,36)}C${P(24,20)} ${P(14,4)} ${P(26,0)}L${x2} ${y2}`};
  const puz=mk('<div id="puz"></div>');const PP=[];
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=i*cw,y=j*ch,X=x+cw,Y=y+ch;
    const dh=(a,b)=>sg(a,b,1),dv=(a,b)=>sg(a,b,2);
    const d=`M${x} ${y}`+(j?bord(x,y,X,y,dv(i,j-1)):`L${X} ${y}`)+(i<NX-1?bord(X,y,X,Y,dh(i,j)):`L${X} ${Y}`)+(j<NY-1?bord(X,Y,x,Y,-dv(i,j)):`L${x} ${Y}`)+(i?bord(x,Y,x,y,-dh(i-1,j)):`L${x} ${y}`)+'Z';
    const e=mk(`<div class="pp" style="transform-origin:${x+cw/2}px ${y+ch/2}px"><div class="om"><div class="pp" style="clip-path:path('${d}')"><div class="fond"><img src="art/lieux/boulangerie.webp"></div></div></div></div>`,puz);PP.push([e,i,j])}
  tl.set(puz,{autoAlpha:0},0).set(puz,{autoAlpha:1},s1);
  tl.fromTo(puz,{scale:.25,x:-240,y:-120,rotation:-8},{scale:.92,x:0,y:-30,rotation:0,duration:.6,ease:'back.out(1.3)'},s1);son(s1+.05,'tour',.8);
  const cut=mot('v3','petit|small')-.1;PP.forEach(([e,i,j],n)=>{tl.to(e,{x:(i-1.5)*46,y:(j-.5)*56,rotation:(rnd(n,2)-.5)*9,duration:.45,ease:'back.out(2.2)'},cut)});son(cut,'de',.9);son(cut+.05,'tuile',.5);
  const H0=PP.find(([,i,j])=>i===1&&j===1)[0];puz.appendChild(H0);
  const pick=mot('v3','commerce|shop')-.25;
  PP.forEach(([e,i,j],n)=>{if(e!==H0)tl.to(e,{x:(i-1.5)*520,y:(j-.5)*900+200,rotation:(rnd(n,3)-.5)*70,autoAlpha:0,duration:.6,ease:'power2.in'},pick)});
  tl.to(H0,{x:125,y:-160,scale:1.45,rotation:-5,duration:.55,ease:'back.out(1.6)'},pick);son(pick,'valide',.9);
  const mt=mk('<div class="titre" style="left:960px;top:820px;font-size:170px">'+LG('une part','one share')+'</div>');gsap.set(mt,{xPercent:-50});pop(mt,pick+.12,.5);
  const f=fin('v3')+.45;out(mt,f,.25);tl.to(H0,{scaleX:0,duration:.18,ease:'power2.in'},f);tl.set(puz,{autoAlpha:0},f+.18);
  window.tournePart=f+.18;
}
/* ===== D et E. Bonne nouvelle, mauvaise nouvelle */
{
  const t=window.tournePart,n1=V.v4.t,n2=V.v5.t,sort=fin('v5')+.75;
  const nuage=mk('<div class="voile" style="background:radial-gradient(circle at 45% 45%,#f6b45c,#d9712a 55%,#8a3814)"></div>');gsap.set(nuage,{opacity:0});scenes.insertBefore(nuage,narr);
  tl.to(nuage,{opacity:.86,duration:.6},t-.1);saison(t-.1,'automne');son(t-.1,'s-automne',.55);
  const feuilles=mk('<canvas class="a" width="1920" height="1080"></canvas>'),fc=feuilles.getContext('2d');const LF=[{a:t,b:sort+.5,genre:'automne',n:30}];TICK.push(x=>{feuilles.style.display=x<sort+.6?'':'none';if(x>t-1&&x<sort+1)dessine(fc,x,LF)});scenes.insertBefore(feuilles,narr);
  const p=mk(PART());gsap.set(p,{x:960,y:430,scaleX:0,scaleY:2.2});
  tl.set(p,{autoAlpha:0},0).set(p,{autoAlpha:1},t).to(p,{scaleX:2.2,duration:.25,ease:'back.out(1.5)'},t).to(p,{x:360,y:440,scaleX:1.35,scaleY:1.35,duration:.6,ease:'power3.inOut'},t+.3);
  const ard=mk(`<div class="ardoise gde" style="left:640px;top:200px"><h3>${T.shop.boulangerie}</h3><small>${T.sharePrice}</small><p><span class="valeur"></span>${COIN}</p><svg class="c" viewBox="0 0 520 150"><g stroke="#ffffff1f" stroke-width="3" stroke-dasharray="5 10"><path d="M0 30H520M0 75H520M0 120H520"/></g><polyline points="10,75 170,75" fill="none" stroke="#f4ecd8" stroke-width="10" stroke-linecap="round"/><path class="h" pathLength="1" d="M170 75L330 25" fill="none" stroke="#8fd694" stroke-width="13" stroke-linecap="round" stroke-dasharray="1 2"/><path class="k" pathLength="1" d="M330 25L490 125" fill="none" stroke="#f2937f" stroke-width="13" stroke-linecap="round" stroke-dasharray="1 2"/></svg></div>`);
  tl.set(ard,{autoAlpha:0},0).set(ard,{autoAlpha:1},t+.45).fromTo(ard,{y:-800,rotation:-7},{y:0,rotation:0,duration:.6,ease:'bounce.out'},t+.45);son(t+.62,'toc',1);
  const up=mot('v4','plus|more')-.35,dn=mot('v5','moins|less')-.4;
  compteur($1('.valeur',ard),[[up,up+.35,100,120],[dn,dn+.35,120,100]]);
  gsap.set([$1('.h',ard),$1('.k',ard)],{strokeDashoffset:1,opacity:0});
  tl.set($1('.h',ard),{opacity:1},up).to($1('.h',ard),{strokeDashoffset:0,duration:.4},up).set($1('.k',ard),{opacity:1},dn).to($1('.k',ard),{strokeDashoffset:0,duration:.4},dn);
  const jrn=(id,mal,t1)=>{const g=mk(`<div class="gaz papier" style="left:1235px;top:140px"><header>${T.gazette}</header><div class="ph ${mal?'mal':''}">${img('nouvelles/'+id)}</div><h1>${T.news[id][0]}</h1></div>`);cache(g);gsap.set(g,{scale:.8,transformOrigin:'30% 50%'});
    tl.set(g,{autoAlpha:1},t1).fromTo(g,{scale:.03,rotation:-700},{scale:.8,rotation:mal?-4:4,duration:.62,ease:'power3.out'},t1);return g};
  const g1=jrn('file-attente',0,n1-.25);son(n1-.2,'bulletin',.9);son(up-.1,'n-file-attente',.7);
  const g2=jrn('four-panne',1,n2-.25);son(n2-.2,'bulletin',.9);son(dn-.15,'n-four-panne',.7);
  const e1=mk(`<div class="et up" style="left:1010px;top:80px"><i>▲</i>+20${COIN}</div>`),e2=mk(`<div class="et down" style="left:1010px;top:80px"><i>▼</i>−20${COIN}</div>`);
  pop(e1,up+.05,.4,{ease:'back.out(3)'});out(e1,n2-.1,.2);pop(e2,dn+.05,.4,{ease:'back.out(3)'});
  // La part gonfle, puis dégonfle : sa valeur suit le prix
  tl.to(p,{scaleX:1.85,scaleY:1.85,rotation:-5,duration:.6,ease:'elastic.out(1,.45)'},up).to(p,{scaleX:1.2,scaleY:1.2,rotation:6,duration:.5,ease:'back.out(2)'},dn);
  tl.to(ard,{keyframes:[{y:-22,duration:.12},{y:0,duration:.25,ease:'bounce.out'}]},up).to(ard,{keyframes:[{x:-14,duration:.05},{x:14,duration:.06},{x:-9,duration:.06},{x:0,duration:.08}]},dn);
  const eti=mk(`<div class="bul" style="left:360px;top:660px;font-size:66px"><span></span>${COIN}</div>`);gsap.set(eti,{xPercent:-50});eti.style.setProperty('--x','0');pop(eti,t+1,.4);compteur($1('span',eti),[[up,up+.35,100,120],[dn,dn+.35,120,100]]);
  mh.push([n2-.1,'inquiet'],[sort,'content']);
  [p,ard,eti,e2,g1,g2].forEach((e,i)=>tl.to(e,{y:'-=1300',duration:.5,ease:'power2.in'},sort+i*.03));tl.to(nuage,{opacity:0,duration:.5},sort+.2);tl.to(flouter,{opacity:0,duration:.5},sort+.2);
  son(sort,'passe',.6);
  /* ===== F. L'hiver : les parts pondent */
  const w=sort+.15;saison(w,'hiver');son(w+.1,'s-hiver',.6);ciel(w,V.v8.t+9,'hiver',90);camera(w,.01,960,540,1);
  camera(w+.9,1.3,790,360,1.42);
  D.forEach(d=>{humeur(d,w,'content')});
  const q=mot('v6','moulin|windmill')-.1,q2=mot('v6','boulangerie|bakery')-.1,pd=mot('v6','pond|lays')-.1,dx=mot('v6','dix|ten')-.15;
  mamieSort(w+.6);mamieEntre(V.v7.t+.25);
  const LP=[['moulin',400,430,q],['moulin',600,430,q+.14],['boulangerie',850,430,q2],['boulangerie',1050,430,q2+.14]];
  LP.forEach(([a,x,y,tt],i)=>{const e=mk(PART(a,.84),decor);tl.set(e,{autoAlpha:0},0);tl.fromTo(e,{x,y:y-140,scale:0,autoAlpha:0},{y,scale:1,autoAlpha:1,duration:.5,ease:'back.out(1.8)'},tt);son(tt,'tic',.8);
    const o=mk(`<div class="oeufs2">${thing('oeuf')}</div>`,decor);tl.set(o,{autoAlpha:0},0);const h=temps(pd)+i*NOIRE*.5;
    ecrase(e,h-.12,1.5);tl.set(o,{autoAlpha:1},h).fromTo(o,{x,y:y+50,scale:.2},{y:y+215,scale:1,duration:.3,ease:'power2.in'},h).to(o,{keyframes:[{scaleX:1.2,scaleY:.8,duration:.07},{scaleX:1,scaleY:1,y:y+185,duration:.12},{y:y+215,duration:.12,ease:'power2.in'}]},h+.3);son(h,'oeuf',1);
    const plus=mk(`<div class="bul" style="left:${x}px;top:${y+128}px;font-size:46px;padding:5px 16px 7px;color:var(--up)">+10${COIN}</div>`,decor);gsap.set(plus,{xPercent:-50});pop(plus,dx+i*.12,.35,{ease:'back.out(3)'});son(dx+i*.12,'tic',.9);tl.to(o,{scale:0,duration:.15},dx+i*.12);
    const z=V.v7.t-.35+i*.05;tl.to([e,plus],{y:'-=60',autoAlpha:0,duration:.3},z)});
}
/* ===== G. La boucle : œufs, parts, œufs, parts… */
{
  const t=V.v7.t-.3,end=V.v8.t-.35;
  const bois=mk('<div class="a" style="inset:0;background:#12332d url(art/matieres/feutre.webp)"></div>');scenes.insertBefore(bois,narr);
  const ombr=mk('<div class="a" style="inset:0;box-shadow:inset 0 0 300px #061a17;background:radial-gradient(circle at 50% 50%,#ffca5438,#ffca5400 65%)"></div>',bois);
  gsap.set(bois,{clipPath:'circle(0px at 960px 620px)'});tl.to(bois,{clipPath:'circle(1300px at 960px 620px)',duration:.6,ease:'power2.inOut'},t-.05);son(t,'tour',.7);
  const z=mk('<div class="a" style="inset:0"></div>',bois);gsap.set(z,{transformOrigin:'960px 540px'});
  // Dix œufs se rangent, deviennent une part
  const a=t+.45;for(let i=0;i<10;i++){const x=960+(i%5-2)*150,y=470+(i>4?170:0);const o=mk(`<div class="oeufs2">${thing('oeuf')}</div>`,z);tl.set(o,{autoAlpha:0},0);tl.set(o,{autoAlpha:1},a+i*.05).fromTo(o,{x,y:y-600},{y,duration:.32,ease:'power2.in'},a+i*.05).to(o,{keyframes:[{scaleY:.8,scaleX:1.2,duration:.06},{scaleX:1,scaleY:1,duration:.12}]},a+i*.05+.32);if(i%2===0)son(a+i*.05+.3,'oeuf',.7);
    const j=mot('v7','achète|buy')-.05;tl.to(o,{x:960,y:560,scale:.3,duration:.3,ease:'power2.in'},j).set(o,{autoAlpha:0},j+.3)}
  const tot=mk(`<div class="bul" style="left:960px;top:230px;font-size:84px;padding:12px 34px 16px"><span></span>${COIN}</div>`,z);gsap.set(tot,{xPercent:-50});pop(tot,a+.1,.35);compteur($1('span',tot),[[a+.3,a+.85,0,100]]);out(tot,mot('v7','achète|buy')+.1,.2);
  const j=mot('v7','achète|buy')+.22,pondent=mot('v7','pondent|lay')-.15;son(j,'achat',.9);
  // Grille qui se remplit : 1, 3, 9, 21… chaque vague vient des œufs de la précédente
  const cells=[];for(let r=-4;r<=4;r++)for(let c=-7;c<=7;c++)cells.push([c,r,Math.max(Math.abs(c)*.62,Math.abs(r))+rnd(c+9,r+9)*.3]);cells.sort((u,v)=>u[2]-v[2]);
  const vagues=[j,pondent,pondent+NOIRE*1.75,pondent+NOIRE*3.25,pondent+NOIRE*4.5],combien=[1,5,15,45,135];let n=0;
  const P=[];vagues.forEach((vt,w)=>{for(;n<combien[w];n++){const[c,r]=cells[n];const src=w?P[Math.floor(rnd(n,w)*Math.min(P.length,combien[w-1]))]:null;const x=960+c*160,y=540+r*160;const e=mk(PART((c+r)&1?'moulin':'boulangerie',1),z);
      tl.set(e,{autoAlpha:0},0);const dl=vt+(w?rnd(n,7)*.22:0);
      if(src){const o=mk(`<div class="oeufs2" style="width:70px;height:82px;margin:-41px 0 0 -35px;z-index:3">${thing('oeuf')}</div>`,z);tl.set(o,{autoAlpha:0},0);arc(o,dl-.38,.38,[src[0],src[1]],[x,y],120,{s:[.5,1.1]});tl.set(o,{autoAlpha:0},dl)}
      tl.fromTo(e,{x,y,scale:0,autoAlpha:0},{scale:1,autoAlpha:1,duration:.42,ease:'back.out(2.2)'},dl);P.push([x,y])}
    if(w){son(vt-.3,'oeuf',.9);son(vt-.15,'oeuf',.7);son(vt+.02,'toc',.8);son(vt+.1,'tic',.8)}});
  gsap.set(z,{scale:2.1,transformOrigin:'960px 540px'});gsap.set(z,{scale:1.5});
  vagues.slice(1).forEach((vt,w)=>tl.to(z,{scale:[1.45,1.25,1.06,.93][w],duration:.5,ease:'power2.inOut'},vt-.2));
  tl.to(z,{rotation:-3,duration:end-pondent,ease:'none'},pondent);
  tl.to(bois,{clipPath:'circle(0px at 1640px 560px)',duration:.45,ease:'power3.in'},end-.1);
}
/* ===== H. Le renard */
const noir=mk('<div class="voile" style="background:radial-gradient(circle at 72% 48%,#04100ebb 5%,#04100e 45%)"></div>');gsap.set(noir,{opacity:0});scenes.insertBefore(noir,narr);
{
  const t=V.v8.t-.2,bou=V.v9.t-.12;
  camera(t-.3,.01,960,540,1);tl.to(noir,{opacity:.93,duration:.5},t-.15);
  D.forEach(d=>{humeur(d,t-.2,'inquiet')});mh.push([t-.1,'inquiet']);son(t+.1,'renard-rode',1);
  const yeux=mk('<div class="a" style="left:1300px;top:430px;width:260px;height:80px">'+[0,150].map((x,i)=>`<i class="a" style="left:${x}px;top:0;width:86px;height:52px;border-radius:${i?'70% 12% 60% 50%':'12% 70% 50% 60%'};background:radial-gradient(circle at 50% 55%,#2a1200 0 15%,#ffb52e 19%,#ffdf6b 60%);box-shadow:0 0 44px #ffb52ecc"></i>`).join('')+'</div>');cache(yeux);gsap.set(yeux,{transformOrigin:'50% 40%'});
  const y1=t+.75;tl.set(yeux,{autoAlpha:1,scaleY:0},y1).to(yeux,{scaleY:1,duration:.16},y1).to(yeux,{keyframes:[{scaleY:.05,duration:.07},{scaleY:1,duration:.1}]},y1+.75).to(yeux,{x:-60,duration:.8,ease:'sine.inOut'},y1+.3).set(yeux,{autoAlpha:0},bou);
  camera(t+.2,bou-t-.3,1040,520,1.12,'sine.inOut');
  // Il bondit
  const ren=mk(`<div class="a" style="left:1000px;top:250px;width:960px;height:707px;transform-origin:50% 100%">${['malin','content'].map(m=>`<img class="a" data-m="${m}" style="width:100%;filter:drop-shadow(0 20px 16px #0008)" src="${pawnSrc('renard',m)}">`).join('')}</div>`);scenes.insertBefore(ren,narr);cache(ren);gsap.set(ren.children[1],{opacity:0});
  tl.set(ren,{autoAlpha:1},bou).fromTo(ren,{scale:.2,x:500,y:300},{scale:1.12,x:-90,y:0,duration:.28,ease:'power3.out'},bou).to(ren,{scale:1,x:-60,duration:.3,ease:'back.out(2)'},bou+.28);
  tl.to(noir,{opacity:.34,duration:.12},bou);son(bou-.05,'renard-arrive',1);mamieSort(bou);
  const flash=mk('<div class="voile" style="background:#fff3cf"></div>');gsap.set(flash,{opacity:0});tl.fromTo(flash,{opacity:.85},{opacity:0,duration:.3,immediateRender:false},bou);
  camera(bou,.3,960,540,1,'power3.out');
  tl.to(monde,{keyframes:[{x:-26,y:14,duration:.05},{x:24,y:-16,duration:.05},{x:-16,y:10,duration:.05},{x:10,y:-6,duration:.06},{x:0,y:0,duration:.08}]},bou+.32);
  D.forEach((d,i)=>{humeur(d,bou,'panique');saute(d,bou+.02+i*.03,120)});
  const tr=mk('<div class="titre" style="left:120px;top:110px;font-size:210px;color:#ffb52e">'+LG('Le renard !','The fox!')+'</div>');pop(tr,bou+.12,.4,{ease:'back.out(2.6)'});
  const pr=mk(`<div class="et down" style="left:150px;top:370px;font-size:92px">${LG('Tous les prix','All prices')} <i>▼</i>−30${COIN}</div>`);pop(pr,bou+.75,.4);son(bou+.8,'tuile',.7);
  // Rester ou s'envoler ?
  const r=mot('v9','rester|stay')-.15,v=mot('v9','envoler|fly')-.2;
  out(tr,r-.25,.2);out(pr,r-.25,.2);tl.to(ren,{x:200,y:110,scale:.62,duration:.5,ease:'power3.inOut'},r-.3);
  const m1=mk('<div class="titre creme" style="left:330px;top:330px;font-size:150px">'+LG('Rester','Stay')+'</div>'),m2=mk('<div class="titre" style="left:870px;top:150px;font-size:150px">'+LG('ou s’envoler ?','or fly away?')+'</div>');
  pop(m1,r,.4);pop(m2,v-.1,.4);son(r,'toc',1);
  saute(duck.cire,r+.05,40);humeur(duck.cire,r,'inquiet');humeur(duck.rafale,r,'inquiet');
  [duck.bivouac,duck.volt].forEach((d,i)=>{const a=v+.12+i*.16;tl.to(d.soc,{autoAlpha:0,duration:.1},a);tl.to(d.saut,{y:-1150,x:i?300:-160,rotation:i?16:-12,duration:1,ease:'power2.in'},a);TICK.push(x=>{if(x>a&&x<a+1.2)d.fig.style.transform=`scaleY(${1+Math.sin(x*60)*.09})`});
    for(let k=0;k<6;k++){const f=mk(`<div class="a" style="width:44px;height:18px;border-radius:80% 10% 80% 20%;background:${i?'#4a5f9c':'#f4ecd8'};box-shadow:inset -3px -4px 0 #0002"></div>`,decor);tl.set(f,{autoAlpha:0},0);tl.set(f,{autoAlpha:1},a+.1).fromTo(f,{x:d.x+(rnd(k,i)-.5)*160,y:d.y-160},{x:`+=${(rnd(k,i+4)-.5)*260}`,y:d.y-10,rotation:300*rnd(k,2),duration:1.3+rnd(k,3)*.5,ease:'sine.inOut'},a+.1).to(f,{autoAlpha:0,duration:.2},a+1.3)}});
  son(v+.1,'envol',.9);
  // Le dé roule… et on n'en saura pas plus
  const dd=fin('v9')+.15;const de=mk('<div class="gros-de"></div>');gsap.set(de,{margin:'-115px 0 0 -115px'});cache(de);out(m1,dd-.05,.25);out(m2,dd,.25);
  arc(de,dd,.55,[-160,560],[640,640],260,{tour:420});tl.to(de,{keyframes:[{x:800,y:520,rotation:560,duration:.22,ease:'power1.out'},{x:940,y:640,rotation:690,duration:.2,ease:'power1.in'},{x:960,rotation:720,duration:.4}]},dd+.55);
  tl.to(de,{scale:2.1,y:540,duration:1.1,ease:'power2.inOut'},dd+.9);
  let last=0;TICK.push(x=>{if(x<dd||x>dd+4)return;const k=x-dd;const n=k<1.0?Math.floor(k*14):14+Math.floor((k-1)*5);const f=[3,6,2,5,1,4][(n*5+Math.floor(n/3))%6];if(f!==last||!de.innerHTML){last=f;de.innerHTML=die(f)}});
  son(dd+.1,'des',1);
  window.FINRENARD=dd+2.25;
  const iris=mk('<div class="a" style="left:960px;top:540px;width:0;height:0;border-radius:50%;box-shadow:0 0 0 2400px #0c2925"></div>');gsap.set(iris,{xPercent:-50,yPercent:-50,autoAlpha:0});
  tl.set(iris,{autoAlpha:1},FINRENARD-.6).fromTo(iris,{width:2300,height:2300},{width:0,height:0,duration:.55,ease:'power2.in'},FINRENARD-.6).to(iris,{width:2300,height:2300,duration:.6,ease:'power2.out'},FINRENARD+.12).set(iris,{autoAlpha:0},FINRENARD+.75);
  tl.set([ren,de,noir],{autoAlpha:0},FINRENARD);window.IRIS=iris;
}
/* ===== I. Le podium */
{
  const t=FINRENARD+.05,end=V.v11.t-.35;
  const f=mk('<div class="a" style="inset:0;background:#12332d url(art/matieres/feutre.webp)"><div class="a" style="inset:0;background:radial-gradient(circle at 50% 45%,#ffca5455,#0c292500 60%)"></div></div>');scenes.insertBefore(f,IRIS);
  tl.set(f,{autoAlpha:0},0).set(f,{autoAlpha:1},t);
  const ray=mk('<div class="a" style="left:960px;top:480px;width:2600px;height:2600px;margin:-1300px;border-radius:50%;background:repeating-conic-gradient(#ffca5424 0 9deg,#ffca5400 9deg 18deg)"></div>',f);TICK.push(x=>{if(x>t-1)ray.style.transform=`rotate(${x*7}deg)`});
  const cf=mk('<canvas class="a" width="1920" height="1080"></canvas>',f),cc=cf.getContext('2d');
  const po=mk('<img class="a" src="art/objets/podium.webp" style="left:510px;top:700px;width:900px">',f);
  const places=[['rafale',690,840,1.05],['cire',960,822,1.2],['bivouac',1235,850,1.05]];
  const G=places.map(([k,x,y,s,fl])=>{const d=canard(k,x,y,f,k==='bivouac');d.fixe=1;d.soc.style.display=d.rond.style.display='none';gsap.set(d.e,{scale:s});return d});
  G.forEach((d,i)=>{const a=t+.35+i*.12;tl.fromTo(d.saut,{y:-900},{y:0,duration:.4,ease:'power2.in'},a);ecrase(d.fig,a+.4,1);son(a+.38,'toc',.7)});
  const c=mk('<img class="a" src="art/objets/couronne.webp" style="width:230px;left:-115px;top:-155px;filter:drop-shadow(0 8px 6px #0007)">',f);
  const ti=mk('<div class="titre" style="left:960px;top:70px;font-size:128px">'+LG('Le plus riche gagne !','The richest duck wins!')+'</div>',f);gsap.set(ti,{xPercent:-50});pop(ti,mot('v10','riche|rich')-.2,.5);
  const c0=mot('v10','gagne|wins')-.25,vol=mot('v10','moi|me')-.32;
  tl.fromTo(c,{x:960,y:-120,rotation:-12},{y:530,rotation:0,duration:.7,ease:'bounce.out'},c0);son(c0+.25,'fanfare-gagne',.55);
  G.forEach((d,i)=>{for(let k=0;k<2;k++)saute(d,c0+.5+k*.5+i*.07,70)});
  // Mamie surgit et chipe la couronne
  const M=mk(`<div class="a" style="left:960px;top:1090px;width:0;height:0"><img class="a" style="height:780px;left:-305px;top:-780px;filter:drop-shadow(0 16px 16px #0009)" src="${pawnSrc('mamie','malin')}"></div>`,f);
  const su=mot('v10','compte|intend')-.25;tl.fromTo(M,{y:850,rotation:0},{y:60,duration:.6,ease:'back.out(1.5)'},su);son(su,'couac-mamie',.8);
  G.forEach(d=>humeur(d,su+.1,'inquiet'));
  tl.to(c,{x:905,y:415,rotation:-9,scale:1.25,duration:.4,ease:'back.out(1.8)'},vol);son(vol+.2,'valide',1);tl.to(ti,{autoAlpha:0,y:-120,duration:.3},su);
  G.forEach(d=>humeur(d,vol+.2,'panique'));ecrase(M,vol+.28,.6);
  TICK.push(x=>{if(x>t-1&&x<V.v11.t+20)dessine(cc,x,[{a:vol+.2,b:TEMPS.duree+2,genre:'confetti',n:330}])});
  /* ===== J. À vous de jouer */
  const L=V.v11.t-.3;
  const logo=mk(`<img class="a" src="art/logos/couac-street.svg" style="left:310px;top:120px;width:1300px;filter:drop-shadow(0 16px 14px #0008)">`,f);
  tl.to([M,c,po,...G.map(d=>d.e)],{y:'+=1100',duration:.45,ease:'power2.in'},L-.25);
  tl.set(logo,{autoAlpha:0},0);pop(logo,L+.15,.6);son(L+.2,'toc',1);
  const Fk=[['cire',330],['rafale',645],['mamie',960],['bivouac',1275],['volt',1590]];
  const Q=B0;Fk.forEach(([k,x],i)=>{const d=canard(k,x,1010,f,i>2);d.rond.style.display='none';gsap.set(d.e,{scale:1.12});const a=L+.35+i*.13;tl.set(d.saut,{y:500},0).fromTo(d.saut,{y:500},{y:0,duration:.5,ease:'back.out(1.6)'},a);
    const s=fin('v11')+.25+i*.17;saute(d,s,90);son(s,'couac-'+k,.6);humeur(d,L,'content')});
  const bt=mk('<div class="btn fin" style="left:960px;top:470px">'+LG('À vous de jouer !','Your turn to play!')+'</div>',f);gsap.set(bt,{xPercent:-50});tl.set(bt,{autoAlpha:0},0);pop(bt,mot('v11','joue|play')-.15,.5);
  TICK.push(x=>{if(x>L+1.6)bt.style.scale=1+Math.sin((x-L)*5)*.022});
}
