if(CLE!=='bienvenue')SCENES[CLE]();
window.SONS=SONS;
window.pretFilm=Promise.all([document.fonts.load('40px "Londrina Solid"'),document.fonts.load('900 40px "Overlock"'),...[...document.querySelectorAll('img'),...($1('#telhote')?$1('#telhote').shadowRoot.querySelectorAll('img'):[])].map(i=>i.decode().catch(()=>console.error('image',i.src)))]).then(()=>new Promise(r=>setTimeout(r,300)));
// Fermeture : tout se referme en rond, comme au cinéma
if(CLE!=='bienvenue'){const D0=TEMPS.duree-.55;const i=mk('<div class="a" style="left:960px;top:540px;width:0;height:0;border-radius:50%;box-shadow:0 0 0 2400px #0c2925"></div>');gsap.set(i,{xPercent:-50,yPercent:-50,autoAlpha:0});tl.set(i,{autoAlpha:1},D0).fromTo(i,{width:2300,height:2300},{width:0,height:0,duration:.5,ease:'power2.in',immediateRender:false},D0);son(D0+.05,'tour',.6)}
let ici=0;tl.progress(1,true).progress(0,true);
window.aller=(t)=>{if(t<ici)ici=0;tl.time(t);ici=t;for(const f of TICK)f(t)};
