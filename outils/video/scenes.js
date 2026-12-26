'use strict';
const L=(cls='')=>`<span class="lettre g ${cls}"></span>`.replace('></span>','><i>?</i></span>');
const JRN=(id,w=520)=>`<div class="papier" style="width:${w}px;padding:20px 24px 26px"><header style="font-size:36px;padding-bottom:12px">${T.gazette}</header><div style="margin:16px 0 14px;height:250px;border:4px solid #24211c;background:radial-gradient(circle at 50% 38%,#bfe0ea,#7db3cd 60%,#5b94b4);display:grid;place-items:center"><img src="art/nouvelles/${id}.webp" style="height:240px"></div><h1 style="font-size:56px;text-align:center;white-space:nowrap">${T.news[id][0]}</h1></div>`;
const CARTE=(art,nom)=>`<div class="cq">${art}<b>${nom}</b></div>`;
const RANG=(k,n,tot)=>`<div class="rg" style="--p:var(--${k})"><i>${n}</i>${pawn(k,'content')}<b>${T.pawn[k].replace(/ (Colvert|Mallard)/,'')}</b><span>${amount(tot)}</span></div>`;
const FACT=(t,n)=>`<div class="fact"><h3>${T.billsT}</h3><p>${t}</p><b>−${n}${COIN}</b></div>`;
const facher=(k,t,m)=>humeur(duck[k],t,m);

const SCENES={
secret(){
  ouvre(LG('Les nouvelles secrètes','Secret news'),'automne');
  // Le journal se referme et devient deux lettres cachetées
  const g=obj(JRN('grosse-commande'),960,350),l1=obj(L(),960,350),l2=obj(L(),960,350);
  entre(g,T1+.05,1,'bulletin');const p=mot('1','maintenant|now')-.1;tl.to(g,{scaleX:0,duration:.2,ease:'power2.in'},p).set(g,{autoAlpha:0},p+.2);
  tl.set(l1,{autoAlpha:1},p+.2).fromTo(l1,{scaleX:0,scaleY:1.5},{scaleX:1.5,scaleY:1.5,duration:.3,ease:'back.out(1.6)',immediateRender:false},p+.2);son(p+.2,'tour',.8);
  const d=mot('1','deux|both')-.05;tl.set(l2,{autoAlpha:1,scale:1.5},d);va(l1,d,{x:720,rotation:-6,scale:1.3},.4,'back.out(1.6)');va(l2,d,{x:1200,rotation:6,scale:1.3},.4,'back.out(1.6)');son(d,'tic',1);
  const s=mot('1','secrètes|secret');[l1,l2].forEach((e,i)=>tape(e,s+i*.08,.6));
  // Deux joueurs, puis les deux autres
  const v=mot('2','deux|two'),q=mot('2','tour|turns')-.1;const A=surTete('cire'),B=surTete('rafale'),C=surTete('bivouac'),E2=surTete('volt',30);
  va(l1,v,{x:A[0],y:A[1],scale:.62,rotation:-5},.55);va(l2,v+.12,{x:C[0],y:C[1],scale:.62,rotation:5},.55);son(v+.5,'pret',.8);
  ['cire','bivouac'].forEach((k,i)=>{saute(duck[k],v+.55+i*.1,60);facher(k,v+.5,'malin')});
  va(l1,q,{x:B[0],y:B[1]},.45);va(l2,q+.1,{x:E2[0],y:E2[1]},.45);son(q+.4,'pret',.8);
  ['rafale','volt'].forEach((k,i)=>{saute(duck[k],q+.45+i*.1,60);facher(k,q+.45,'malin')});['cire','bivouac'].forEach(k=>facher(k,q,'content'));
  const h=mot('2','télé|tv')-.1,noirTv=obj(`<div class="planche" style="width:760px;height:300px;display:flex;align-items:center;justify-content:space-evenly">${pawn('rafale','malin')}<span class="lettre g" style="scale:.75"><i>?</i></span>${pawn('volt','malin')}</div>`,960,330);
  noirTv.querySelectorAll('.pion').forEach(i=>i.style.height='190px');entre(noirTv,h,1,'toc');tape(noirTv,mot('2','quoi|what'),.4);sort(noirTv,F2+.15);
  // Garder le secret, ou bluffer
  const b=T3-.3;sort([l1],b);[duck.cire,duck.bivouac].forEach(x=>tl.to(x.e,{autoAlpha:0,duration:.3},b));camera(b,.8,1130,560,1.25);
  va(l2,b,{x:1500,y:330,scale:.9,rotation:0},.6);const o=mot('3','racontez|say')-.25;sort(l2,o-.15);
  const vrai1=obj(`<div class="pense2" style="border:8px dashed var(--scie)"><img src="art/nouvelles/four-panne.webp">${LG('En vrai','Really')} <span class="down">▼ −20</span></div>`,1610,330);entre(vrai1,o,.92,'tuile');
  const dit=obj(`<div class="pense2 parle"><img src="art/nouvelles/baguette-or.webp">${LG('« Achète du pain ! »','“Buy some bread!”')}</div>`,1160,370);entre(dit,mot('3','importe|whatever')-.05,1,'couac-volt');
  const pg=mot('3','piéger|trick');facher('rafale',pg-.6,'content');saute(duck.rafale,pg,50);
  const bg=part('boulangerie',740,560,.8);entre(bg,pg+.15);facher('volt',o,'malin');son(mot('3','rien|nothing'),'couac-mamie',.5);
  FERME=[vrai1,dit,bg];camera(TV-.35,.6,960,540,1);
  vrai(LG('un délit d’initié','insider trading'),'délit|insider',L());son(TV+.05,'erreur',.7);
},
glacier(){
  ouvre(LG('Trois caractères','Three characters'),'ete');
  const W=(am,col)=>{const y=[0,.6,-.5,.8,-.7,1,-.9,.5].map((v,i)=>`${10+i*46},${85-v*am}`).join(' ');return `<svg viewBox="0 0 344 170"><g stroke="#ffffff1f" stroke-width="3" stroke-dasharray="4 9"><path d="M0 40H344M0 85H344M0 130H344"/></g><polyline class="tr" pathLength="1" points="${y}" fill="none" stroke="${col}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="1 2" stroke-dashoffset="1"/></svg>`};
  const X={moulin:505,boulangerie:952,glacier:1391};
  const G=[['moulin','moulin|windmill',12,'#8fd694'],['boulangerie','boulangerie|bakery',34,'#ffca54'],['glacier','glacier|ice',78,'#f2937f']].map(([k,w,a,c],i)=>{const g=obj(`<div class="graf">${T.shop[k]}${W(a,c)}<small>${T.risk[k]}</small></div>`,X[k],455);const t=mot('1',w)-.1;tombe(g,t);tl.to($1('.tr',g),{strokeDashoffset:0,duration:[1,1.1,2.6][i],ease:'none'},t+.45);tape($1('.corps2',shop[k]),t,.8);return g});
  secoue(G[2],mot('1','gagner|win'));secoue(G[2],mot('1','perdre|lose'));
  // L'été décide
  sort(G,T2-.25);camera(T2-.1,.9,1250,372,1.45);D.forEach(d=>facher(d.k,T2,'content'));
  const so=obj('<img src="art/objets/soleil.webp" style="height:300px">',990,280),pl=obj('<img src="art/objets/pluie.webp" style="height:270px">',1020,260);
  const ch=mot('2','chaud|hot')-.25,pt=mot('2','pleut|rains')-.25;entre(so,ch,1,'n-canicule');TICK.push(t=>{so.firstElementChild.style.rotate=t*14+'deg'});
  const px=obj(`<div class="bul" style="font-size:80px;background:var(--nuit);color:var(--creme)"><span></span>${COIN}</div>`,1391,440);entre(px,T2+.6,1,'');
  const u=mot('2','gagne|gains'),dn=mot('2','perd|loses');compteur($1('span',px),[[u,u+.4,100,150],[dn,dn+.4,150,100]]);
  const e1=obj(`<div class="et up" style="font-size:80px">▲ +50${COIN}</div>`,1391,590),e2=obj(`<div class="et down" style="font-size:80px">▼ −50${COIN}</div>`,1391,590);
  entre(e1,u+.05,1,'valide');sort(e1,pt);entre(e2,dn+.05,1,'tuile');const cg=$1('.corps2',shop.glacier);tl.to(cg,{keyframes:[{y:-40,scaleY:1.1,duration:.18},{y:0,scaleY:1,duration:.25,ease:'bounce.out'}]},u);
  sort(so,pt-.1);entre(pl,pt,1,'n-ete-pluvieux');tl.to(flouter,{opacity:.35,duration:.4},pt).to(flouter,{opacity:0,duration:.4},T3-.2);tl.to(cg,{keyframes:[{scaleY:.9,rotation:-2,duration:.2},{scaleY:1,rotation:0,duration:.3}]},dn);
  const pc=mk('<canvas class="a" width="1920" height="1080"></canvas>'),c=pc.getContext('2d');scenes.insertBefore(pc,narr);TICK.push(t=>{c.clearRect(0,0,1920,1080);if(t<pt||t>T3)return;c.strokeStyle='#d6ecfa99';c.lineWidth=4;c.beginPath();for(let i=0;i<110;i++){const x=rnd(i,1)*2000,y=(rnd(i,2)*1100+t*1500*(.8+rnd(i,3)*.4))%1100;c.moveTo(x,y);c.lineTo(x-9,y+38)}c.stroke()});
  // La météo annonce les chances
  const m=T3-.2;sort([pl,e2,px],m-.05);camera(m,.7,960,540,1);
  const tu=Array.from({length:6},(_,i)=>{const e=obj(`<div class="tuile ${i<4?'':'g'}">${thing(i<4?'soleil':'pluie')}</div>`,560+i*160,400);entre(e,mot('3','météo|forecast')+i*.09,1,i%2?'':'tic');return e});
  const op=texte(LG('4 chances sur 6 qu’il fasse chaud','4 chances in 6 of a hot summer'),960,540,64,1);entre(op,mot('3','chances|odds')-.1,1,'');
  const ac=mot('3','achetez|buy')-.05,ve=mot('3','vendez|sell')-.05,rs=mot('3','rien|nothing')-.1;sort(op,ac-.1);
  const pg=part('glacier',1391,300,1);tl.set(pg,{autoAlpha:1,scale:.5},ac);arc(pg,ac,.6,[1391,250],[duck.cire.x+40,duck.cire.y-330],160);pieces(ac,[duck.cire.x,640],[1391,240],5);son(ac,'achat',.9);
  arc(pg,ve,.6,[duck.cire.x+40,duck.cire.y-330],[1391,250],160);tl.to(pg,{scale:0,duration:.15},ve+.58);pieces(ve+.2,[1391,240],[duck.cire.x,640],7);son(ve+.1,'vente',.9);
  const cu=obj('<div style="width:176px;height:176px;border-radius:34px;border:14px solid #ffca54;box-shadow:0 0 30px #ffca54"></div>',560,400);tl.set(cu,{autoAlpha:1},rs);const ch2=[0,1,2,3,4,5,0,1,2,3,4,5];ch2.forEach((k,i)=>tl.set(cu,{x:560+k*160},rs+i*.075+i*i*.004));for(let i=0;i<12;i+=2)son(rs+i*.075+i*i*.004,'tic',.7);
  const st=rs+1.5;D.forEach((d,i)=>{saute(d,st+i*.05,60);facher(d.k,st,'panique')});tape(tu[5],st,1);son(st,'erreur',.7);
  FERME=[...tu,cu];vrai(LG('un prix volatil','a volatile price'),'volatil|volatil',`<svg viewBox="0 0 560 220"><polyline points="10,110 80,30 140,170 210,15 280,205 350,20 420,190 480,50 550,120" fill="none" stroke="#f2937f" stroke-width="18" stroke-linejoin="round" stroke-linecap="round"/></svg>`);D.forEach((d,i)=>{saute(d,mot('vrai','nous|volatil')+i*.08,110);facher(d.k,TV,'content')});son(mot('vrai','nous|volatil')+.1,'couac-volt',.5);
},
panier(){
  ouvre(LG('Le Grand Panier','The Big Basket'),'printemps',T1+1.3);
  const a=mot('1','grand|big')-.25;const pn=obj('<img src="art/lieux/panier.webp" style="width:520px">',960,430);tombe(pn,a,1,'gong');
  const c=mot('1','petit|small')-.1;[['moulin',505],['boulangerie',952],['glacier',1391]].forEach(([k,x],i)=>{const p=part(k,x,200,.9),t=c+i*.32;tl.set(p,{autoAlpha:1},t);tl.fromTo(p,{scale:.2},{scale:.9,duration:.2,immediateRender:false},t);arc(p,t,.62,[x,210],[960,400],180);tl.to(p,{scale:.15,duration:.16},t+.5).set(p,{autoAlpha:0},t+.64);tape($1('.corps2',shop[k]),t,.8);tape(pn,t+.62,.8);son(t,'tic',.9);son(t+.6,'oeuf',1)});
  const jp=part('panier',960,430,1.6);const j=F1-.1;tl.to(pn,{scaleX:0,duration:.18,ease:'power2.in'},j).set(pn,{autoAlpha:0},j+.18).set(jp,{autoAlpha:1},j+.18).fromTo(jp,{scaleX:0,scaleY:1.6},{scaleX:1.6,scaleY:1.6,duration:.28,ease:'back.out(1.7)',immediateRender:false},j+.18);son(j+.15,'valide',.9);
  // Un commerce chute de 60, le panier de 20 seulement
  const s=T2-.15;va(jp,s,{x:1480,y:365,scale:1.25},.5);const P=['glacier','moulin','boulangerie'].map((k,i)=>{const p=part(k,470+i*230,385,1.05);entre(p,s+.1+i*.1);return p});
  const eg=texte('=',1215,385,170,1);entre(eg,s+.4,1,'');
  const ch=mot('2','chute|fall')-.1,am=mot('2','amortissent|soften')-.35;va(P[0],ch,{y:640,rotation:-14},.4,'bounce.out');const m=obj(`<div class="et down" style="font-size:66px">▼ −60${COIN}</div>`,470,235);entre(m,ch+.05,1,'tuile');
  [1,2].forEach(i=>{tape(P[i],am+i*.1,1);saute(D[i],am+i*.1,40)});va(jp,am,{y:400},.5,'elastic.out(1,.5)');const m2=obj(`<div class="et down" style="font-size:66px">▼ −20${COIN}</div>`,1480,215);entre(m2,am+.1,1,'tic');
  const r=mot('2','moins|less')-.1;tape(jp,r,.8);const ri=pill(LG('moins risqué','less risky'),1480,700,'up',72);entre(ri,r,1,'valide');
  FERME=[...P,eg,m,m2,ri,jp];vrai(LG('un fonds indiciel','an index fund'),'fond|index','<img src="art/lieux/panier.webp">');
},
mamie(){
  ouvre(LG('Moi aussi, je joue !','I’m playing too!'),'printemps',T1+1.7);const M=[250,800];
  const s=mot('1','salaire|salary')-.2;D.forEach((d,i)=>{const t=surTete(d.k,d.k==='volt'?20:0);const e=somme(t[0],t[1],[[s+.3+i*.08,s+.7+i*.08,0,100]]);entre(e,s+i*.08,1,'');pieces(s+i*.06,[960,-60],[d.x,d.y-150],5);sort(e,T2-.25);saute(d,s+.6+i*.08,50)});
  const em=somme(160,715,[[s+.6,s+1,0,100]]);scenes.appendChild(em);entre(em,s+.35,1,'');sort(em,T2-.25);for(let j=0;j<5;j++){const p=mk(COINBIG(64));cache(p);arc(p,s+.3+j*.05,.55,[960,-60],[190,860],80);tl.set(p,{autoAlpha:0},s+.86+j*.05)}son(s+.2,'paie',.9);
  // Chaque année, un panier de plus
  const n=mot('2','panier|basket')-.2;tl.to(flouter,{opacity:.45,duration:.4},T2-.1);const pile=[];const an=obj(`<div class="cal"><h3>${LG('Année','Year')}</h3><b>1</b></div>`,620,430,scenes);entre(an,T2,1,'toc');
  const esp=(mot('2','jamais|never')-n-.1)/6;for(let i=0;i<6;i++){const p=part('panier',960+(i%3)*190,360+(i>2?190:0),1.1,scenes);tombe(p,n+i*esp,1.1,'oeuf');pile.push(p)}
  TICK.push(t=>{const k=Math.max(1,Math.min(6,1+Math.floor((t-n)/esp)));const b=$1('b',an);if(b.textContent!==String(k))b.textContent=k});
  const jv=mot('2','jamais|never')-.15,ve=obj(`<div class="btn doux" style="font-size:80px;padding:24px 70px 30px">${T.sell}</div>`,1150,760,scenes),cx=obj('<div class="croix"></div>',1150,760,scenes);entre(ve,jv-.2,1,'');entre(cx,jv+.25,1.1,'erreur');
  sort([an,ve,cx,...pile],T3-.3);
  // Le classement
  const r=[['rafale',910],['bivouac',870],['cire',820],['volt',760]].map(([k,v],i)=>{const e=obj(RANG(k,i+1,v),960,250+i*128,scenes);entre(e,T3-.05+i*.08,1,i?'':'passe');return e});
  const me=obj(RANG('mamie','3',850),960,900,scenes);const en=mot('3','classement|ranking')-.7;tl.set(me,{autoAlpha:1},en).fromTo(me,{x:2500,y:506},{x:960,y:506,duration:.5,ease:'back.out(1.2)',immediateRender:false},en);[r[2],r[3]].forEach((e,i)=>{va(e,en+.1,{y:506+128*(i+1)},.4);const no=$1('i',e);TICK.push(t=>no.textContent=t>en+.3?i+4:i+3)});son(en,'passe',.9);son(en+.45,'gong',.6);
  const ba=mot('3','battre|beat')-.2;tape(me,ba,.7);r.forEach((e,i)=>tl.to(e,{keyframes:[{x:'-=18',duration:.07},{x:'+=36',duration:.08},{x:'-=18',duration:.08}]},ba+i*.05));son(ba+.1,'couac-mamie',.7);mh.push([mot('3','essayez|try'),'malin']);
  const def=obj(`<div class="planche pancarte" style="font-size:84px;padding:14px 54px 24px">${LG('Battez-moi !','Beat me!')}</div>`,960,105,scenes);entre(def,ba,1,'valide');
},
renard(){
  debut('automne');ciel(-1,1,'automne',1);
  const ren=mk(`<div class="a" style="left:1000px;top:250px;width:960px;transform-origin:50% 100%"><img style="width:100%;filter:drop-shadow(0 20px 16px #0008)" src="${pawnSrc('renard','malin')}"></div>`);scenes.insertBefore(ren,narr);const b0=.5;
  tl.set(ren,{autoAlpha:0},0).set(ren,{autoAlpha:1},b0).fromTo(ren,{scale:.2,x:500,y:300},{scale:1.1,x:-120,y:0,duration:.28,ease:'power3.out',immediateRender:false},b0).to(ren,{scale:1,x:-80,duration:.3,ease:'back.out(2)'},b0+.28);gsap.set(ren,{autoAlpha:0});son(b0-.05,'renard-arrive',.9);
  const tr=texte(LG('Le renard !','The fox!'),610,190,200);entre(tr,b0+.15,1,'');D.forEach((d,i)=>{facher(d.k,b0,'panique');saute(d,b0+i*.03,120)});mamieEntre(T1-.4);mh.push([0,'inquiet']);tl.to(monde,{keyframes:[{x:-22,y:12,duration:.05},{x:20,y:-14,duration:.05},{x:-12,y:8,duration:.05},{x:0,y:0,duration:.08}]},b0+.3);
  const c=mot('1','tous|every#1')-.25;sort(tr,c-.1);tl.to(ren,{x:240,y:80,scale:.55,duration:.5,ease:'power3.inOut'},c-.2);
  const X={moulin:505,boulangerie:952,glacier:1391},pr={};const pd=mot('1','perdre|lost')-.1;
  Object.keys(X).forEach((k,i)=>{const e=obj(`<div class="ardoise" style="position:relative;margin:0;width:330px;padding:12px 6px 16px"><h3 style="font-size:42px">${T.shop[k]}</h3><p><span class="valeur" style="font-size:96px"></span>${COIN}</p></div>`,X[k],430);entre(e,c+i*.1,1,'tic');compteur($1('.valeur',e),[[pd+.1,pd+.6,[120,140,160][i],[90,110,130][i]]]);const m=obj(`<div class="et down" style="font-size:60px">▼ −30${COIN}</div>`,X[k]+10,585);entre(m,pd+i*.08,1,i?'':'tuile');secoue(e,pd+i*.08);sort([m,e],T2-.35+i*.04)});
  // Rester ou s'envoler
  const re=mot('2','rester|stay')-.15,ev=mot('2','envoler|fly')-.25;[['cire',0],['rafale',0],['bivouac',1],['volt',1]].forEach(([k,f],i)=>{const d=duck[k];const P=[0,1].map(j=>{const p=part(['boulangerie','moulin'][j],d.x-60+j*125,d.y-350+(k==='volt'?25:0),.55);entre(p,T2-.1+i*.06+j*.05,.55,j?'':'tic');return p});
    if(!f){facher(k,re,'malin');P.forEach((p,j)=>tape(p,re+.5+j*.1,1));sort(P,T3-.3)}
    else{const v=mot('2','tout|everything')-.1+(i-2)*.12;P.forEach((p,j)=>tl.to(p,{scale:0,autoAlpha:0,duration:.2},v+j*.08));pieces(v+.1,[d.x,d.y-360],[d.x,d.y-160],6,.05,58);const m=pill(`−10${COIN} ${LG('par part','per share')}`,d.x-(k==='volt'?60:0),d.y-360,'down',50);entre(m,mot('2','dix|10')-.1+(i-2)*.08,1,'');sort(m,F2+.05);
      const a=F2-.35+(i-2)*.15;tl.to(d.soc,{autoAlpha:0,duration:.1},a);tl.to(d.saut,{y:-1150,rotation:i===3?16:-12,duration:1,ease:'power2.in'},a);TICK.push(x=>{if(x>a&&x<a+1.2)d.fig.style.transform=`scaleY(${1+Math.sin(x*60)*.09})`})}});
  const t1=texte(LG('Rester','Stay'),505,290,120,1),t2=texte(LG('ou s’envoler ?','or fly away?'),1330,290,120,1);entre(t1,re,1,'toc');entre(t2,ev,1,'');sort([t1,t2],mot('2','tout|everything')-.25);son(mot('2','tout|everything'),'vente',.8);son(F2-.35,'envol',.9);
  // Le dé : quatre faces sur six
  const F=[1,2,3,4,5,6].map((n,i)=>{const e=obj(`<div style="font-size:150px;line-height:0;padding:18px;border-radius:38px;background:${n<5?'#4f9a72':'#cf4a35'}">${die(n)}</div>`,520+i*196,340);entre(e,mot('3','dé|die')-.1+i*.07,1,i%2?'':'de');return e});son(mot('3','dé|die')-.1,'des',.9);
  const dx=mot('3','deux|two')-.1;const g=pill(LG('Le renard s’en va','The fox leaves'),814,510,'up',60),h=pill(LG('Il mord encore','It bites again'),1402,510,'down',52);entre(g,dx,1,'valide');entre(h,dx+.5,1,'tuile');F.slice(0,4).forEach((e,i)=>tape(e,dx+.1+i*.07,1));
  const va1=mot('3','va|leaves')-.15;tl.to(ren,{keyframes:[{y:20,rotation:4,duration:.2},{x:1300,y:60,rotation:0,duration:.6,ease:'power2.in'}]},va1);son(va1,'renard-part',.8);[duck.cire,duck.rafale].forEach((d,i)=>{facher(d.k,va1+.2,'content');saute(d,va1+.4+i*.1,90)});
  const rm=mot('3','remontent|back')-.2;const u=obj(`<div class="et up" style="font-size:92px">${LG('Les prix','Prices')} ▲ +40${COIN}</div>`,1310,660);entre(u,rm,1,'valide');
  FERME=[...F,g,h,u];vrai(LG('un krach','a market crash'),'crack|crash',`<svg viewBox="0 0 560 220"><path d="M10 60L110 30L190 70L280 25L350 95L400 80L520 200M520 200l-10 -52M520 200l-54 -6" fill="none" stroke="#f2937f" stroke-width="18" stroke-linejoin="round" stroke-linecap="round"/></svg>`);
},
patron(){
  ouvre(LG('Devenir le patron','Become the boss'),'ete');camera(T1-.2,.9,960,480,1.12);
  const bo=[952,330],A=[640,440],B=[1270,440];duck.bivouac.e.style.display=duck.volt.e.style.display='none';
  tl.to(duck.cire.e,{left:640,top:850,duration:.6,ease:'power2.inOut'},T1-.2).to(duck.rafale.e,{left:1270,top:850,duration:.6,ease:'power2.inOut'},T1-.2);
  const cour=mk('<img class="a" src="art/objets/couronne.webp" style="width:170px;left:-85px;top:-112px;filter:drop-shadow(0 8px 6px #0007)">',decor);cache(cour);
  const pc=(who,i,t)=>{const o=who==='c'?A:B;const p=part('boulangerie',o[0]+(i-1)*150,o[1]-20,.68);tl.set(p,{autoAlpha:1,scale:.68},t);arc(p,t,.5,[952,240],[o[0]+(i-1)*150,o[1]-20],90);son(t+.45,'oeuf',.9);return p};
  const r1=pc('r',0,T1+.35),r2=pc('r',1,T1+.75),c1=pc('c',0,T1+1.15);
  const ps=mot('1','patron|boss')-.2,dx=mot('1','deux|two')-.1;tl.set(cour,{autoAlpha:1},ps).fromTo(cour,{x:1245,y:-120},{y:612,duration:.6,ease:'bounce.out',immediateRender:false},ps);son(ps+.3,'fanfare-gagne',.5);facher('rafale',ps+.3,'malin');saute(duck.rafale,ps+.65,40);
  const ti=pill(LG('le patron','the boss'),1245,305,'',72);entre(ti,ps+.35,1,'');sort(ti,dx-.2);const mi=pill(LG('2 parts au moins','at least 2 shares'),1245,305,'',52);entre(mi,dx,1,'tic');[r1,r2].forEach((e,i)=>tape(e,dx+.1+i*.1,1));sort(mi,T2-.3);
  // L'œuf d'or de l'hiver
  saison(T2-.2,'hiver');saisonSon(T2-.2);ciel(T2-.2,T3-.2,'hiver',80);const oe=obj(`<img class="objet dor" src="art/objets/oeuf.webp" style="height:240px">`,952,300);const og=mot('2','ramasse|collects')-.1;
  entre(oe,mot('2','patron|boss')-.1,1,'');son(mot('2','patron|boss')-.1,'fanfare-couac',.3);arc(oe,og+.15,.6,[952,300],[1270,640],120);sort(oe,mot('2','trente|30'));const tq=pill(`+30${COIN}`,1245,290,'up',92);entre(tq,mot('2','trente|30')-.05,1,'paie');sort(tq,T3-.25);saute(duck.rafale,mot('2','trente|30'),80);
  // Le trône change de tête
  saison(T3-.2,'printemps');const q=T3+.25;const c2=pc('c',1,q),c3=pc('c',2,q+.45);const pr=mot('3','prend|take')-.1;facher('rafale',pr,'panique');facher('cire',pr,'malin');arc(cour,pr,.6,[1245,612],[640,598],200);son(pr+.5,'valide',1);saute(duck.cire,pr+.65,60);
  const eg=mot('3','égalité|tie')-.15;const r3=pc('r',2,eg-.1);const e3=texte('3 = 3',955,440,100,1);entre(e3,eg+.35,1,'toc');const re=mot('3','reste|stays')-.15;tape(cour,re,1);facher('rafale',re,'inquiet');son(re,'couac-cire',.5);
  FERME=[r1,r2,r3,c1,c2,c3,e3];camera(TV-.3,.5,960,540,1);tl.to(cour,{autoAlpha:0,duration:.2},TV-.3);vrai(LG('l’actionnaire principal','the main shareholder'),'décision|decision','<img src="art/objets/couronne.webp">');
},
becs(){
  ouvre(LG('Les coups de bec','Pecks'),'printemps',Math.min(T1+1.4,mot('1','carte|card')-.5));
  const K=['vol','longuevue','rachat'],card=(k)=>`<div class="cq">${becArt(k)}<b>${T.becs[k][0]}</b></div>`;
  const ds=obj('<div class="cq dos"></div>',960,360),c0=mot('1','carte|card')-.15;tl.set(ds,{autoAlpha:1},c0).fromTo(ds,{y:-300,rotation:-40},{y:360,rotation:0,duration:.45,ease:'back.out(1.2)',immediateRender:false},c0);son(c0,'passe',.9);
  const f1=obj(card('vol'),960,360);tl.to(ds,{scaleX:0,duration:.15,ease:'power2.in'},c0+.6).set(ds,{autoAlpha:0},c0+.75).set(f1,{autoAlpha:1},c0+.75).fromTo(f1,{scaleX:0},{scaleX:1,duration:.22,ease:'back.out(1.6)',immediateRender:false},c0+.75);son(c0+.7,'tour',.8);
  const j=mot('1','jouez|play')-.1,ga=mot('1','gardez|keep')-.1,dc=mot('1','deux|two')-.1;tl.to(f1,{keyframes:[{y:300,rotation:-4,duration:.15},{y:360,rotation:0,duration:.2}]},j);va(f1,ga,{x:790,scale:.92,rotation:-4},.35);const f2=obj(card('cadeau'),1130,360);entre(f2,dc,.92,'tic');gsap.set(f2,{rotation:4});sort([f1,f2],T2-.3);
  // Trois exemples, puis tout se joue d'un coup
  const ch=mot('2','argent|money')-.55,li=mot('2','lire|read')-.15,ra=mot('2','racheter|buy')-.15,se=mot('2','secret',1)-.45,co=mot('2','coup|once')-.35;
  const X=[560,960,1360],C=K.map((k,i)=>{const e=obj(card(k),X[i],350);entre(e,[ch,li,ra][i],.95,'tic');return e});
  const Ds=X.map((x,i)=>{const e=obj('<div class="cq dos"></div>',x,350);tl.to(C[i],{scaleX:0,duration:.14,ease:'power2.in'},se+i*.08).set(e,{autoAlpha:1,scale:.95},se+i*.08+.14).fromTo(e,{scaleX:0},{scaleX:.95,duration:.18,immediateRender:false},se+i*.08+.14);tl.to(e,{scaleX:0,duration:.1,ease:'power2.in'},co).set(e,{autoAlpha:0},co+.1).to(C[i],{scaleX:1.05,scaleY:1.05,duration:.25,ease:'back.out(3)'},co+.1);return e});son(se,'tour',.8);son(co+.05,'gong',.8);son(co+.1,'croque',1);
  D.forEach((d,i)=>{facher(d.k,se,'malin');saute(d,co+.1+i*.03,110);facher(d.k,co+.05,['content','panique','malin','inquiet'][i])});pieces(co+.15,[duck.rafale.x,duck.rafale.y-200],[duck.cire.x,duck.cire.y-200],8);sort(C,T3-.3);
  // Les deux protections
  const vi=mot('3','visé|targeted')-.35,un=mot('3','fois|once')-.2,de=mot('3','dernier|last')-.3;D.forEach(d=>facher(d.k,T3-.1,'content'));const ci=obj('<svg width="400" height="400" viewBox="0 0 400 400" fill="none"><g stroke="#fff9e6" stroke-width="30"><circle cx="200" cy="200" r="140"/><path d="M200 10V110M200 290V390M10 200H110M290 200H390"/></g><g stroke="#d8432f" stroke-width="16"><circle cx="200" cy="200" r="140"/><path d="M200 17V103M200 297V383M17 200H103M297 200H383"/></g></svg>',960,300);tl.set(ci,{autoAlpha:1},T3).to(ci,{x:duck.rafale.x,y:duck.rafale.y-130,duration:vi-T3+.2,ease:'back.out(1.2)'},T3);facher('rafale',vi,'inquiet');son(vi+.1,'tic',1);
  const ub=pill(LG('1 fois par an','once a year'),duck.rafale.x,duck.rafale.y-350,'',58);entre(ub,un,1,'toc');
  const no=mot('3','jamais|never')-.1;va(ci,no,{x:duck.bivouac.x,y:duck.bivouac.y-130},.45);const pa=obj(`<div style="width:330px">${UMBRELLA}</div>`,duck.bivouac.x+10,duck.bivouac.y-330);pa.querySelector('svg').style.cssText='width:330px;height:330px';entre(pa,de-.1,1,'valide');tl.to(ci,{x:'+=420',y:'-=560',rotation:200,scale:.3,autoAlpha:0,duration:.5,ease:'power2.in'},de+.15);facher('bivouac',no,'panique');facher('bivouac',de+.2,'malin');const der=pill(LG('le dernier','in last place'),duck.bivouac.x,duck.bivouac.y+75,'',48);entre(der,de,1,'');
  FERME=[ub,pa,der];vrai(LG('interdit !','forbidden!'),'interdit|forbidden',becArt('rumeur'),LG('Une fausse rumeur pour bouger un prix','A false rumour to move a price'));son(TV+.05,'erreur',.8);
},
metiers(){
  ouvre(LG('Apprendre un métier','Learn a trade'),'ete',Math.min(T1+1.5,mot('1','métier|trade')-.65));
  const TR=['journaliste','meteo','negociant','fermier'],CC=k=>`<div class="cq">${tradeArt(k)}<b style="font-size:38px">${T.trade[k][0]}</b></div>`,X=[420,780,1140,1500];
  const m=mot('1','métier|trade')-.3;const C=TR.map((k,i)=>{const e=obj(CC(k),X[i],320);tombe(e,m+i*.12,.95,i%2?'':'toc');return e});
  const ce=mot('1','100')-.15,pc=pill(`100${COIN}`,960,585,'',92);entre(pc,ce,1,'achat');const un=mot('1','apprend|learn');sort(pc,un-.15);
  const u=mot('1','apprend|learn')+.05;[0,2,3].forEach(i=>tl.to(C[i],{autoAlpha:.28,scale:.8,duration:.3},u));tl.to(C[1],{scale:1.12,duration:.4,ease:'back.out(2)'},u);son(u,'valide',.9);
  // Le salaire grandit chaque année
  const s=T2-.3;[0,2,3].forEach(i=>tl.to(C[i],{autoAlpha:0,duration:.25},s));va(C[1],s,{x:400,y:330,scale:1},.5);
  const sa=mot('2','salaire|salary')-.1;const cols=[0,1,2,3,4].map(i=>{const h=150+(i?46:0);const b=obj(`<div style="width:150px;height:${h}px;position:relative;border-radius:18px 18px 0 0;overflow:hidden;background:var(--choisi);box-shadow:0 10px 16px #0006">${i?'<div style="height:46px;background:#4f9a72;color:#fff;font:900 36px/42px var(--texte);text-align:center">+20</div>':''}<div style="font:900 52px/140px var(--texte);text-align:center">100</div></div>`,820+i*190,0);gsap.set(b,{yPercent:-100,y:560,transformOrigin:'50% 100%'});tl.set(b,{autoAlpha:1},sa+i*.28).fromTo(b,{scaleY:0,scaleX:1},{scaleY:1,duration:.35,ease:'back.out(1.7)',immediateRender:false},sa+i*.28);son(sa+i*.28,i?'tic':'toc',.9);return b});
  const lg=pill(LG('chaque année','every year'),1200,625,'',50);entre(lg,mot('2','chaque|every')-.1,1,'');const po=mot('2','pouvoir|power')-.55;tape(C[1],po,1);const pw=pill(LG('un petit pouvoir','a little power'),400,590,'up',50);entre(pw,po,1,'valide');sort([...cols,lg,pw],T3-.3);
  // Premier arrivé, premier servi
  TR.forEach((k,i)=>{va(C[i],T3-.15,{x:X[i],y:310,scale:.95,autoAlpha:1},.4)});const ou=mot('3','fois|once')-.4;[['cire',0],['volt',3],['bivouac',2]].forEach(([k,i],n)=>{const t=ou+n*.22,g=obj(`<div style="border-radius:50%;width:150px;height:150px;background:#fff9e6;border:12px solid var(--${k});display:grid;place-items:center">${pawn(k,'content')}</div>`,X[i]+110,480);$1('img',g).style.height='104px';entre(g,t,1,'tic');saute(duck[k],t,50);FERME.push(g)});
  const pa=mot('3','premier|first')-.1;const g=obj(`<div style="border-radius:50%;width:150px;height:150px;background:#fff9e6;border:12px solid var(--rafale);display:grid;place-items:center">${pawn('rafale','malin')}</div>`,X[1]+110,480);$1('img',g).style.height='104px';tl.set(g,{autoAlpha:1},pa);arc(g,pa,.45,[740,700],[X[1]+110,480],120);son(pa+.4,'valide',1);saute(duck.rafale,pa+.1,90);facher('rafale',pa,'malin');FERME.push(g,...C);
  vrai(LG('un bon investissement','a good investment'),'investi|invest',['journaliste','meteo','negociant','fermier'].map(tradeArt).join(''));
},
durs(){
  ouvre(LG('Les coups durs','Hard knocks'),'automne');
  const f1=obj(FACT(T.bill.toit,80),700,360),f2=obj(FACT(T.bill.barque,90),1220,360);entre(f1,T1,.9,'plouf');gsap.set(f1,{rotation:-5});entre(f2,mot('1','barque|boat')-.1,.9,'plouf');gsap.set(f2,{rotation:5});
  const fa=mot('1','facture|bill')-.1,to=mot('1','tomber|land')-.1;sort(f2,fa-.1);va(f1,fa,{x:duck.rafale.x+30,y:230,scale:.95,rotation:0},.4);D.forEach(d=>facher(d.k,fa,'inquiet'));va(f1,to,{y:480},.3,'power2.in');son(to+.25,'tuile',1);facher('rafale',to+.2,'panique');tl.to(duck.rafale.fig,{keyframes:[{scaleY:.7,scaleX:1.15,duration:.1},{scaleY:1,scaleX:1,duration:.35,ease:'elastic.out(1,.4)'}]},to+.28);
  // Il faut vendre dans l'urgence
  const q=T2-.25;va(f1,q,{x:440,y:360,scale:.9},.5);const ar=somme(900,300,[[0,1,30,30]],92);entre(ar,T2,1,'');const lab=pill(LG('son argent','their money'),900,180,'',46);entre(lab,T2+.1,1,'');secoue(ar,mot('2','assez|enough')+.2);son(mot('2','assez|enough')+.2,'erreur',.8);
  const ve=mot('2','vendre|sell')-.25;sort([ar,lab],ve-.25);const p=part('moulin',900,350,1.4);entre(p,ve-.05,1.4,'toc');const u=mot('2','urgence|rush')-.2;tl.to(p,{scaleX:0,duration:.16,ease:'power2.in'},u).set(p,{autoAlpha:0},u+.16);
  const g=obj(`<div class="et" style="font-size:86px"><s style="opacity:.5">100</s> 70${COIN}</div>`,1010,350);entre(g,u+.15,1,'vente');const ch=mot('2','cher|expensive')-.25,fr=pill(`−30${COIN} ${LG('de frais','in fees')}`,1010,500,'down',64);entre(fr,ch,1,'tuile');sort([g,fr,f1],T3-.3);
  // Deux chacun tous les dix ans, Mamie aussi
  D.forEach((d,i)=>{const [x,y]=surTete(d.k,d.k==='volt'?20:-10);[0,1].forEach(j=>{const b=obj(`<div style="width:110px">${BILL}</div>`,x-50+j*100,y);b.querySelector('svg').style.cssText='width:120px;height:120px';entre(b,mot('3','deux|two')-.1+i*.06+j*.1,1,i||j?'':'tic');FERME.push(b);sort(b,mot('3','gardez|keep')-.3)});facher(d.k,T3,'inquiet')});
  const dx=pill(LG('tous les 10 ans','every 10 years'),960,330,'',72);entre(dx,mot('3','dix|ten')-.15,1,'toc');sort(dx,mot('3','gardez|keep')-.3);
  const mo=mot('3','moi|me')-.1;[0,1].forEach(j=>{const b=obj(`<div style="width:110px">${BILL}</div>`,150+j*110,630,scenes);b.querySelector('svg').style.cssText='width:120px;height:120px';entre(b,mo+j*.1,1,j?'':'erreur');sort(b,mot('3','gardez|keep')-.3)});mh.push([mo,'panique'],[mot('3','gardez|keep')-.1,'malin']);
  const ga=mot('3','gardez|keep')-.1,bas=obj('<img src="art/objets/sac.webp" style="height:380px">',960,390);tombe(bas,ga,1,'toc');for(let j=0;j<9;j++){const c=mk(COINBIG(74),decor);cache(c);arc(c,ga+.45+j*.1,.5,[500+rnd(j,1)*900,-80],[960,270],10);tl.set(c,{autoAlpha:0},ga+.95+j*.1);tape(bas,ga+.95+j*.1,.25);if(j%2===0)son(ga+.95+j*.1,'oeuf',.7)}
  D.forEach(d=>facher(d.k,ga+.5,'content'));FERME=[bas];vrai(LG('l’épargne de précaution','an emergency fund'),'précaution|emergency','<img src="art/objets/sac.webp">');
},
emprunt(){
  ouvre(LG('L’emprunt','The loan'),'ete');duck.rafale.e.style.display=duck.volt.e.style.display=duck.bivouac.e.style.display='none';
  tl.to(duck.cire.e,{left:620,top:860,duration:.6,ease:'power2.inOut'},T1-.3);const cx=620;
  const em=mot('1','emprunter|borrow')-.1,de=mot('1','200')-.15;const a=obj(`<div class="et up" style="font-size:110px">+200${COIN}</div>`,620,430);entre(a,de,1,'paie');pieces(em,[1500,-60],[620,640],12,.06,72);saute(duck.cire,de+.2,90);
  const pl=mot('1','acheter|buy')-.1;sort(a,pl);const P=[0,1].map(i=>{const p=part(['boulangerie','moulin'][i],1120+i*270,430,1.25);tl.set(p,{autoAlpha:1,scale:1.25},pl+.1+i*.25);arc(p,pl+.1+i*.25,.5,[950,200],[1120+i*270,430],80);son(pl+.5+i*.25,'achat',.8);return p});
  // Trois ans plus tard
  const c=obj(`<div class="cal"><h3>${LG('Année','Year')}</h3><b>1</b></div>`,620,400);entre(c,T2-.1,1,'toc');const t0=T2+.15,t1=mot('2','rendez|pay')-.1;TICK.push(t=>{const k=1+Math.max(0,Math.min(3,Math.floor((t-t0)/((t1-t0)/3))));const b=$1('b',c);if(b._k!==k){b._k=k;b.textContent=k}});for(let i=1;i<=3;i++){son(t0+(t1-t0)/3*i,'tic',1);tape(c,t0+(t1-t0)/3*i,.6)}
  sort(P,T2-.2);const f=obj(`<div class="fact"><h3>${LG('Emprunt','Loan')}</h3><p>${LG('reçu : 200','received: 200')}</p><b>−260${COIN}</b></div>`,1200,400);tombe(f,mot('2','deux|260')-.4,1,'tuile');facher('cire',mot('2','deux|260'),'inquiet');
  const v=mot('2','faut|must')-.25;const p2=part('boulangerie',930,600,1);entre(p2,v,.95,'');tl.to(p2,{scale:0,rotation:25,duration:.25},v+.55);pieces(v+.55,[930,600],[1200,500],6);son(v+.5,'vente',.9);sort([c,f],T3-.3);
  // Le levier : tout va plus loin, dans les deux sens
  const bar=obj('<div style="width:1000px;height:44px;border-radius:22px 12px 20px 14px;background:#cc8542;box-shadow:var(--chant),0 18px 16px #0005"></div>',1080,480),pv=obj('<div style="width:0;height:0;border:95px solid transparent;border-top:0;border-bottom:170px solid #8f5f2d"></div>',1080,580);entre(pv,T3-.15,1,'');entre(bar,T3-.1,1,'toc');
  const pg=part('boulangerie',700,370,1),sc=obj('<img src="art/objets/sac.webp" style="height:200px">',1460,360);entre(pg,T3+.05,1);entre(sc,T3+.15,1);
  const up=mot('3','gagnez|earn')-.3,dn=mot('3','perdez|lose')-.3;const pen=(t,g,y1,y2)=>{va(bar,t,{rotation:g},.45,'back.out(1.8)');va(pg,t,{y:y1,rotation:g},.45,'back.out(1.8)');va(sc,t,{y:y2,rotation:g},.45,'back.out(1.8)')};
  pen(up,14,272,452);pen(dn,-14,460,264);const g1=pill(`▲ ${LG('gagner plus','earn more')}`,700,140,'up',66),g2=pill(`▼ ${LG('perdre plus','lose more')}`,1080,720,'down',66);entre(g1,up+.1,1,'valide');facher('cire',up,'content');sort(g1,dn-.1);entre(g2,dn+.1,1,'tuile');facher('cire',dn,'panique');
  FERME=[pg,sc,bar,pv,g2];vrai(LG('l’effet de levier','leverage'),'levier|leverage',`<svg viewBox="0 0 560 220"><path d="M280 120L340 210H220Z" fill="#8f5f2d"/><path d="M40 165L520 75" stroke="#e0a45f" stroke-width="26" stroke-linecap="round"/><circle cx="70" cy="100" r="44" fill="#ffca54" stroke="#a8691b" stroke-width="10"/><rect x="462" y="14" width="44" height="44" rx="8" fill="#8fd694"/></svg>`);
},
};
