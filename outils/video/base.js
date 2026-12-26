'use strict';
// Le socle commun à toutes les vidéos. Tout est fonction du temps : aller(t) dessine l'image à la seconde t.
const $1=(s,r=document)=>r.querySelector(s);
const monde=$1('#monde'),decor=$1('#decor'),scenes=$1('#scenes');
const mk=(html,p=scenes)=>{const d=document.createElement('div');d.innerHTML=html.trim();const e=d.firstElementChild;p.appendChild(e);return e};
const V=TEMPS.voix,E=TEMPS.env; // V.v1={t,d,mots}
// Deux langues : LG('texte français','English text'), et mot('1','mot français|english word').
const choix=(s)=>{const a=s.split('|');return LANG==='en'?a[1]??a[0]:a[0]};
const LG=(fr,en)=>LANG==='en'?en:fr;
// L'instant où Mamie dit ce mot. « mot#1 » prend la deuxième fois qu'elle le dit.
const mot=(v,cle,n0=0)=>{const [m,n=n0]=choix(cle).split('#');const l=V[v].mots.filter(x=>x[2].toLowerCase().includes(m));if(!l[n])console.error('mot introuvable',v,m);return V[v].t+(l[n]?l[n][0]:V[v].d*.6)};
const fin=(v)=>V[v].t+V[v].d;
const tl=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
const SONS=[];const son=(t,f,v=1)=>SONS.push([+t.toFixed(3),f,v]);
const TICK=[];
const pop=(e,t,d=.55,o={})=>tl.fromTo(e,{scale:0,autoAlpha:0},{scale:1,autoAlpha:1,duration:d,ease:'back.out(1.9)',...o},t);
const out=(e,t,d=.3)=>tl.to(e,{scale:0,autoAlpha:0,duration:d,ease:'back.in(1.6)'},t);
const cache=(e)=>gsap.set(e,{autoAlpha:0});
const arc=(e,t,d,a,b,h,o={})=>{ // vol en cloche
  tl.set(e,{autoAlpha:1},t);
  tl.fromTo(e,{x:a[0]},{x:b[0],duration:d,ease:'none'},t);
  const top=Math.min(a[1],b[1])-h,k=Math.sqrt(a[1]-top)/(Math.sqrt(a[1]-top)+Math.sqrt(b[1]-top));
  tl.fromTo(e,{y:a[1]},{y:top,duration:d*k,ease:'power2.out'},t).to(e,{y:b[1],duration:d*(1-k),ease:'power2.in'},t+d*k);
  if(o.tour)tl.fromTo(e,{rotation:0},{rotation:o.tour,duration:d,ease:'none'},t);
  if(o.s)tl.fromTo(e,{scale:o.s[0]},{scale:o.s[1],duration:d,ease:'none'},t);
};
const compteur=(e,L,f=(n)=>money(n))=>TICK.push((t)=>{let v=L[0][2];for(const[a,b,x,y]of L)if(t>=a){const k=Math.min(1,(t-a)/(b-a));v=x+(y-x)*k}const s=f(Math.round(v/10)*10);if(e._s!==s){e.innerHTML=s;e._s=s}});
const ecrase=(e,t,f=1)=>tl.to(e,{keyframes:[{scaleX:1+.12*f,scaleY:1-.16*f,duration:.09},{scaleX:1-.06*f,scaleY:1+.1*f,duration:.13},{scaleX:1,scaleY:1,duration:.16}]},t);
const B0=TEMPS.musique,NOIRE=60/118;const temps=(t)=>B0+Math.round((t-B0)/NOIRE)*NOIRE;

/* ---------- Le plateau du jeu */
const mare={};for(const s of['printemps','ete','automne','hiver'])mare[s]=mk(`<img class="mare" src="art/mare/${s}.webp">`,decor);
gsap.set([mare.ete,mare.automne,mare.hiver],{opacity:0});
const SH={moulin:[392,28,226,269],boulangerie:[752,58,400,247],glacier:[1262,30,258,294]};
const shop={},ailes=[];
for(const k in SH){const[x,y,w]=SH[k];shop[k]=mk(`<div class="shop" style="left:${x}px;top:${y}px;width:${w}px"><div class="corps2">${shopArt(k)}<div class="neige">${img(`lieux/${k}-hiver`)}</div>${k==='moulin'?'<span class="art" style="position:absolute;inset:0"><img src="art/lieux/ailes.webp" class="ailes"></span>':''}</div></div>`,decor);
  $1('.neige img',shop[k]).style.width='100%';gsap.set($1('.neige',shop[k]),{opacity:0});gsap.set($1('.corps2',shop[k]),{transformOrigin:'50% 100%'})}
$1('.moulin .ailes',shop.moulin).remove();
const DK={cire:[330,800],rafale:[740,860],bivouac:[1170,860],volt:[1545,735]};
const MOODS=['malin','content','inquiet','panique'];const duck={};
const canard=(k,x,y,p,flip)=>{const e=mk(`<div class="duck ${k} ${flip?'gauche':''}" style="left:${x}px;top:${y}px"><div class="rond"></div><div class="saut"><div class="flot"><img class="soc" src="art/objets/socle-${k}.webp"><div class="fig">${MOODS.map(m=>`<img data-m="${m}" src="${pawnSrc(k,m)}">`).join('')}</div></div></div></div>`,p);
  const o={e,k,x,y,saut:$1('.saut',e),flot:$1('.flot',e),fig:$1('.fig',e),rond:$1('.rond',e),soc:$1('.soc',e),h:[[-1,'content']]};
  TICK.push((t)=>{let m='content';for(const[a,b]of o.h)if(t>=a)m=b;for(const i of o.fig.children)i.style.opacity=i.dataset.m===m?1:0;
    const ph=x*.01;o.flot.style.transform=o.fixe?'':`translateY(${Math.sin(t*1.3+ph)*6}px) rotate(${Math.sin(t*1.1+ph)*1.1}deg)`});return o};
for(const k in DK)duck[k]=canard(k,...DK[k],decor,DK[k][0]>1100);
const D=Object.values(duck);
const humeur=(d,t,m)=>{d.h.push([t,m]);d.h.sort((a,b)=>a[0]-b[0])};
const saute=(d,t,h=60)=>{tl.to(d.saut,{keyframes:[{y:-h,duration:.2,ease:'power2.out'},{y:0,duration:.18,ease:'power2.in'}]},t);tl.to(d.fig,{keyframes:[{scaleX:.94,scaleY:1.08,duration:.18},{scaleX:1.1,scaleY:.88,duration:.2},{scaleX:1,scaleY:1,duration:.2}]},t)};
const couronne=mk('<img class="a" src="art/objets/couronne.webp" style="width:190px;left:-95px;top:-128px;filter:drop-shadow(0 8px 6px #0007)">',decor);cache(couronne);
TICK.push((t)=>{for(const a of document.querySelectorAll('.ailes'))a.style.transform=`rotate(${t*38}deg)`});

/* Pétales, feuilles, neige, confettis */
const ctx=$1('#pluie').getContext('2d');const rnd=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
const CIEL=[];const ciel=(a,b,genre,n)=>CIEL.push({a,b,genre,n});
const dessine=(c,t,L)=>{c.clearRect(0,0,1920,1080);for(const s of L){if(t<s.a||t>s.b)continue;const q=Math.min(1,(t-s.a)/.6,(s.b-t)/.6);
  for(let i=0;i<s.n;i++){const v=(s.genre==='confetti'?300:s.genre==='hiver'?130:120)*(.7+.7*rnd(i,1));const naiss=s.genre==='confetti';
    let y=naiss?-60-rnd(i,2)*2600+(t-s.a)*v*1.5:((rnd(i,2)*1200+t*v)%1200)-60;if(y<-50||y>1130)continue;
    const x=rnd(i,3)*2000-40+Math.sin(t*(.8+rnd(i,4))+i)*46,r=t*(1+2*rnd(i,5))+i;const z=.7+.8*rnd(i,6);
    c.save();c.globalAlpha=q;c.translate(x,y);c.rotate(r);c.scale(z,z*(s.genre==='hiver'?1:.55+.45*Math.abs(Math.cos(r*1.4))));
    if(s.genre==='hiver'){c.fillStyle='#fff';c.beginPath();c.arc(0,0,7,0,7);c.fill()}
    else if(s.genre==='confetti'){c.fillStyle=['#d8432f','#2f80c4','#f0b429','#6f7d35','#fff3cf'][i%5];c.fillRect(-10,-15,20,30)}
    else{c.fillStyle=s.genre==='printemps'?['#f6b8c4','#f1a3b4'][i%2]:['#d9672b','#eda43a','#c2451f'][i%3];c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(0,-15,17,0);c.quadraticCurveTo(0,15,-17,0);c.fill()}
    c.restore()}}};
TICK.push((t)=>dessine(ctx,t,CIEL));
const camera=(t,d,x,y,s,ease='power3.inOut')=>tl.to(monde,{x:960-x*s,y:540-y*s,scale:s,duration:d,ease},t);
gsap.set(monde,{transformOrigin:'0 0',x:0,y:0,scale:1});
const saison=(t,s)=>{for(const k in mare)tl.to(mare[k],{opacity:k===s?1:0,duration:.7,ease:'none'},t);for(const k in shop)tl.to($1('.neige',shop[k]),{opacity:s==='hiver'?1:0,duration:.7,ease:'none'},t)};

/* Mamie, en bas à gauche : elle remue quand elle parle */
const flouter=mk('<div class="voile"></div>');gsap.set(flouter,{opacity:0});
const narr=mk(`<div id="narr"><div class="b" style="position:absolute;inset:0;transform-origin:40% 100%">${['malin','content','panique','inquiet'].map(m=>`<img data-m="${m}" src="${pawnSrc('mamie',m)}">`).join('')}</div></div>`);
const mh=[[-1,'content']];TICK.push((t)=>{const e=E[Math.round(t*60)]||0;let m;for(const[a,b]of mh)if(t>=a)m=b;const b=$1('.b',narr);for(const i of b.children)i.style.opacity=i.dataset.m===m?1:0;
  b.style.transform=`rotate(${Math.sin(t*2.1)*1.2+e*2.4}deg) scale(${1+e*.015},${1+e*.055})`});
const mamieEntre=(t)=>tl.fromTo(narr,{y:420},{y:0,duration:.6,ease:'back.out(1.4)'},t),mamieSort=(t)=>tl.to(narr,{y:420,duration:.35,ease:'power2.in'},t);
gsap.set(narr,{y:420});
const COINBIG=(s=80)=>`<div class="piece" style="font-size:${s}px"><couac-or></couac-or></div>`;

/* Une part : un morceau de puzzle en bois avec son commerce */
const FORME='M20 20H85C99 20 78 2 100 -6 122 2 101 20 115 20H180V85C180 99 198 78 206 100 198 122 180 101 180 115V180H115C101 180 122 162 100 154 78 162 99 180 85 180H20V115C20 101 38 122 46 100 38 78 20 99 20 85Z';
const PART=(a='boulangerie',s=1)=>`<div class="part2"><div class="z" style="position:absolute;inset:0;transform:scale(${s})"><svg viewBox="-30 -30 260 260"><path d="${FORME}" transform="translate(0 13)" fill="#8a4f20"/><path d="${FORME}" transform="translate(0 7)" fill="var(--scie)"/><path d="${FORME}" fill="${({moulin:'#c4d78f',glacier:'#f6bccb',panier:'#a9d3e6'})[a]||'#ffd98a'}"/></svg><div class="i">${shopArt(a)}</div></div></div>`;

