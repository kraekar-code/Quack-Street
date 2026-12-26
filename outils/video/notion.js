'use strict';
// Le petit vocabulaire commun aux vidéos de notions.
Object.values(duck).forEach(d=>gsap.set(d.rond,{autoAlpha:0}));
const debut=(s)=>{for(const k in mare)gsap.set(mare[k],{opacity:k===s?1:0});if(s==='hiver')for(const k in shop)gsap.set($1('.neige',shop[k]),{opacity:1});ciel(-1,TEMPS.duree+3,s,s==='hiver'?80:s==='ete'?0:24)};
const T1=V['1'].t,T2=V['2'].t,T3=V['3']?V['3'].t:0,TV=V.vrai?V.vrai.t:0,F1=fin('1'),F2=fin('2'),F3=V['3']?fin('3'):0;
const obj=(html,x,y,p=decor)=>{const e=mk('<div class="o">'+html+'</div>',p);gsap.set(e,{xPercent:-50,yPercent:-50,x,y,autoAlpha:0});return e};
// Les jetons ont déjà leurs marges : on les remet à zéro pour les centrer comme le reste.
const part=(a,x,y,s=1,p=decor)=>{const w=mk('<div style="width:200px;height:200px"></div>',p);const k=mk(PART(a),w);k.style.margin='0';k.style.left=k.style.top='0';w.classList.add('o');gsap.set(w,{xPercent:-50,yPercent:-50,x,y,autoAlpha:0});w.t=s;return w};
const entre=(e,t,s=e.t||1,q='tic')=>{tl.fromTo(e,{scale:0,autoAlpha:0},{scale:s,autoAlpha:1,duration:.45,ease:'back.out(1.9)'},t);if(q)son(t,q,.8);return e};
const tombe=(e,t,s=e.t||1,q='toc')=>{const y=gsap.getProperty(e,'y');tl.set(e,{autoAlpha:1,scale:s},t).fromTo(e,{y:y-900},{y,duration:.4,ease:'power2.in',immediateRender:false},t).to(e,{keyframes:[{y:y-30,duration:.1},{y,duration:.12}]},t+.4);if(q)son(t+.38,q,.9);return e};
const sort=(e,t)=>[].concat(e).forEach((x,i)=>tl.to(x,{scale:0,autoAlpha:0,duration:.28,ease:'back.in(1.5)'},t+i*.03));
const va=(e,t,v,d=.5,ease='power3.inOut')=>tl.to(e,{...v,duration:d,ease},t);
// Vol en cloche depuis la position courante connue
const vole=(e,t,d,a,b,h=140)=>arc(e,t,d,a,b,h);
const pieces=(t,a,b,n=7,g=.05,s=64)=>{for(let j=0;j<n;j++){const p=mk(COINBIG(s),decor);cache(p);arc(p,t+j*g,.55,[a[0]+(rnd(j,5)-.5)*40,a[1]],[b[0]+(rnd(j,1)-.5)*60,b[1]],170+rnd(j,2)*120,{tour:400});tl.set(p,{autoAlpha:0},t+j*g+.55)}};
const texte=(h,x,y,s=130,creme)=>obj(`<div class="titre ${creme?'creme':''}" style="font-size:${s}px">${h}</div>`,x,y,scenes);
const pill=(h,x,y,cls='',s=62)=>obj(`<div class="bul" style="font-size:${s}px;${cls==='up'?'color:var(--up)':cls==='down'?'color:var(--down)':''}">${h}</div>`,x,y);
const somme=(x,y,L,s=62)=>{const e=pill(`<span></span>${COIN}`,x,y,'',s);compteur($1('span',e),L);return e};
const croix=(x,y)=>obj('<div class="croix"></div>',x,y);
const saisonSon=(t)=>son(t,'passe',.7);
const secoue=(e,t)=>tl.to(e,{keyframes:[{x:'-=14',duration:.05},{x:'+=28',duration:.06},{x:'-=22',duration:.06},{x:'+=8',duration:.06}]},t);
const surTete=(k,dy=0)=>[duck[k].x,duck[k].y-300+dy];
// Le titre tombe, puis s'en va quand Mamie commence
const tape=(e,t,k)=>ecrase(e.classList.contains('o')?e.firstElementChild:e,t,k);
const ouvre=(txt,s,fuite=T1-.05)=>{debut(s);const p=obj(`<div class="planche pancarte">${txt}</div>`,960,430,scenes);tombe(p,.12);tl.to(p,{y:-300,duration:.35,ease:'power2.in'},fuite);mamieEntre(.55);D.forEach((d,i)=>saute(d,.55+i*.07,45))};
let FERME=[];
// Le tableau de la vraie vie : le dessin d'abord, le mot juste quand Mamie le prononce.
const vrai=(terme,cle,dessin,avant=LG('Dans la vraie vie','In real life'))=>{sort(FERME,TV-.3);tl.to(flouter,{opacity:.62,duration:.4},TV-.25);
  const p=obj(`<div class="vraie"><div class="dessin">${dessin}</div><small>${avant}</small><b>${terme}</b></div>`,960,480,scenes);tombe(p,TV-.1);mh.push([TV,'malin']);
  const d=$1('.dessin',p),b=$1('b',p),t=mot('vrai',cle)-.1;tl.fromTo(d,{scale:0},{scale:1,duration:.5,ease:'back.out(2)'},TV+.35);
  TICK.push(x=>{d.style.rotate=Math.sin((x-TV)*2.6)*3+'deg'});
  gsap.set(b,{autoAlpha:0});tl.set(b,{autoAlpha:1},t).fromTo(b,{scale:1.6},{scale:1,duration:.3,ease:'power3.in',immediateRender:false},t);son(t+.25,'valide',.8);tl.to($1('.vraie',p),{keyframes:[{y:12,duration:.06},{y:0,duration:.2}]},t+.3)};
