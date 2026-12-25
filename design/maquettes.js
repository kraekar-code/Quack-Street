const catalogue = {"n":[["bon-vent","Bon vent"],["grosse-commande","Grosse commande"],["pas-de-vent","Pas de vent"],["meule-cassee","Meule cassée"],["file-attente","File d’attente"],["baguette-or","Baguette d’or"],["four-panne","Four en panne"],["pain-brule","Pain brûlé"],["canicule","Canicule"],["parfum-vedette","Parfum vedette"],["ete-pluvieux","Été pluvieux"],["tout-fondu","Tout a fondu"],["grand-soleil","Grand soleil"],["renard","Le renard !"],["coin-coin","Coin-coin inutile"]],"ids":["bivouac","rafale","cire","volt","mamie","renard"],"names":["Bivouac","Rafale","Ciré","Volt","Mamie Colvert","Renard"],"moods":["content","inquiet","malin","panique"],"places":["Moulin","Boulangerie","Glacier","Grand Panier"]}
// Jeux de données de démonstration. Aucune connexion au moteur de jeu.
const demo = {prix:[80,120,160,120], titres:[2,1,0,3], soldes:[1840,1720,1490,1330,980], an:3, variations:[10,20,-10,-20,20,30,-20,-30,40,30,-30,-40,20,-30,0]}
const {n,ids,names,moods,places} = catalogue
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const money=x=>new Intl.NumberFormat('fr-FR').format(x)
const img=(path,alt='')=>'<img draggable="false" src="'+path+'" alt="'+alt+'">'
const pawn=(i,m=2)=>img('personnages/'+ids[i]+'-'+moods[m]+'.svg',names[i])
const place=i=>img('lieux/'+['moulin','boulangerie','glacier','panier'][i]+'.svg',places[i])
const card=i=>img('nouvelles/'+n[i][0]+'.svg',n[i][1])
const logo=word=>img('logos/'+word+'-street.svg',word==='quack'?'Quack Street':'Couac Street')
const season=['printemps','ete','automne','hiver']
const seasonName=['Printemps','Été','Automne','Hiver']
const mark=v=>'<b class="change '+(v<0?'down':v===0?'stable':'')+'">'+(v<0?'▼ −'+money(-v):v===0?'= Stable':'▲ +'+money(v))+'</b>'
const bar=(i,label,info)=>'<div class="bar"><span>'+seasonName[i]+'</span><strong>'+label+'</strong><span>'+info+'</span></div>'
const sign=s=>'<div class="sign dark">'+s+'</div>'
const year='Année '+demo.an
const phrases=['Les ailes tournent rond.','Tout le village veut de la farine.','Les ailes font la sieste.','Il faut tout réparer.','On fait la queue jusqu’au pont.','Premier prix du concours !','Pas de pain ce matin.','Tout le quartier a senti.','Tout le monde veut une glace.','Vase-vanille fait un carton.','Personne au comptoir.','Le congélateur a lâché.','Les trois commerces montent.','Les trois commerces plongent.','Beaucoup de bruit, aucun effet.']
let story=0
$('#story').innerHTML=n.map(a=>'<option>'+a[1]+'</option>').join('')
$('#story').onchange=e=>{story=e.target.selectedIndex;show(2)}
function revealScene(){
 const business=Math.floor(story/4), delta=demo.variations[story], price=demo.prix[business]
 const numbers=business<3?'<strong class="old">'+price+' → '+(price+delta)+'</strong> ':''
 const label=business<3?places[business]:story===14?'La mare':'Tous les commerces'
 return bar(2,'Les nouvelles',year)+'<div class="event panel">'+card(story)+'<div><b>'+label+'</b><h1>'+n[story][1]+'</h1><p>'+phrases[story]+'</p>'+numbers+mark(delta)+'</div></div>'+sign(story===13?'Préparez-vous à voter sur vos téléphones.':'Les œufs seront distribués après les nouvelles.')
}
const tv=[
['Accueil',0,()=>'<div class="brand">'+logo('couac')+'</div><div class="welcome panel"><h1>Qui battra Mamie Colvert ?</h1><p>Rejoignez la partie sur votre téléphone.</p></div><div class="pawns">'+[0,1,2,3,4].map(i=>pawn(i,i===4?2:0)).join('')+'</div>'+sign('En attente des joueurs…')],
['Marché',1,()=>bar(1,'Le marché est ouvert',year)+'<div class="market">'+places.map((a,i)=>'<div>'+place(i)+'<div class="tile"><h2>'+a+'</h2><div class="price">'+money(demo.prix[i])+'</div><div class="caption">'+['Calme · Œufs','Variable · Œufs','Risqué · Sans œuf','Les trois réunis'][i]+'</div></div></div>').join('')+'</div>'+sign('Discutez, puis achetez ou vendez sur vos téléphones.')],
['Révélation',2,revealScene],
['Renard',2,()=>bar(2,'Vote secret',year)+'<div class="event panel">'+pawn(5,2)+'<div><h1>Le renard !</h1><p><b class="change down">▼ Les prix chutent</b></p><p>Chaque envol les fait encore baisser.</p></div></div>'+sign('Rester ou s’envoler ? Votez en secret sur vos téléphones.')],
['Classement',3,()=>bar(3,'Classement final','Fin de partie')+'<div class="rank panel"><h1>Grand Couac !</h1>'+pawn(0,0)+'Bivouac gagne et bat Mamie Colvert.</div><div class="scores panel">'+[0,4,1,3,2].map((k,j)=>'<div class="score"><b>'+(j+1)+'</b>'+pawn(k,j===0?0:2)+'<span>'+names[k]+'</span><strong>'+money(demo.soldes[j])+'</strong></div>').join('')+'</div>']
]
let page='tv',scene=0
function show(k){
 scene=(k+tv.length)%tv.length
 $('#story').hidden=scene!==2
 const [,s,content]=tv[scene]
 $('#stage').innerHTML='<div class="screen" style="background-image:url(mare/'+season[s]+'.png)">'+content()+'</div>'
 all('#scenes button').forEach((el,i)=>el.setAttribute('aria-pressed',i===scene))
}
$('#scenes').innerHTML=tv.map(a=>'<button>'+a[0]+'</button>').join('')
all('#scenes button').forEach((el,i)=>el.onclick=()=>show(i))
document.addEventListener('keydown',e=>{
 if(e.target!==$('#story')&&page==='tv'&&['ArrowRight','ArrowLeft'].includes(e.key))show(scene+(e.key==='ArrowRight'?1:-1))
})
$('#zoom').onclick=async()=>{
 const el=$('#frame')
 try{if(el.requestFullscreen)return await el.requestFullscreen()
 if(el.webkitRequestFullscreen)return el.webkitRequestFullscreen()}catch{}
 el.classList.add('large')
 el.onclick=()=>el.classList.remove('large')
}
window.addEventListener('keydown',e=>{if(e.key==='Escape')$('#frame').classList.remove('large')})
show(0)
all('.user').forEach(u=>u.innerHTML=pawn(0)+'Bivouac<small>Écran privé</small>')
function reveal(on){
 $('#front').innerHTML=on?card(story)+'<b>'+(story<12?places[Math.floor(story/4)]:'La mare')+'</b><h2>'+n[story][1]+'</h2><p>'+phrases[story]+'</p>':''
 $('#front').hidden=!on
 $('#back').hidden=on
}
const hold=$('#hold')
hold.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;hold.setPointerCapture(e.pointerId);reveal(true)}
hold.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)reveal(true)}}
hold.oncontextmenu=e=>e.preventDefault()
for(const event of ['pointerup','pointercancel','lostpointercapture','keyup','blur'])hold.addEventListener(event,()=>reveal(false))
for(const event of ['blur','pagehide'])window.addEventListener(event,()=>reveal(false))
document.addEventListener('visibilitychange',()=>reveal(false))
let sell=false,qty=[0,0,0,0]
function recalc(){
 const total=qty.reduce((a,x,i)=>a+x*demo.prix[i],0)
 $('#cash').textContent=total?(sell?'La banque te donne ':'Tu donnes à la banque ')+money(total):'Aucun billet à échanger'
 $('#ok').disabled=!total
 all('.line').forEach((el,i)=>{
 el.querySelector('output').textContent=qty[i]
 el.querySelector('button').disabled=!qty[i]
 el.querySelector('button:last-child').disabled=sell&&qty[i]>=demo.titres[i]
 })
 $('#tradeMsg').textContent='Simulation avec tes billets.'
}
$('#list').innerHTML=places.map((a,i)=>'<div class="line">'+place(i)+'<div>'+a+'<small>'+demo.prix[i]+' / part</small></div><div class="counter"><button aria-label="Retirer une part · '+a+'">−</button><output></output><button aria-label="Ajouter une part · '+a+'">+</button></div></div>').join('')
all('.toggle button').forEach((el,i)=>el.onclick=()=>{
 sell=!!i;qty.fill(0)
 all('.toggle button').forEach(b=>b.setAttribute('aria-pressed',el===b));recalc()
})
all('.counter button').forEach((el,i)=>el.onclick=()=>{qty[Math.floor(i/2)]+=i%2?1:-1;recalc()})
$('#ok').onclick=()=>{qty.fill(0);recalc();$('#tradeMsg').textContent='Ordre simulé. Aucun billet échangé.'}
qty[0]=1;recalc()
const options=all('#choices button')
options.forEach((el,i)=>el.onclick=()=>{
 options.forEach(b=>b.setAttribute('aria-pressed',el===b));$('#voteOk').disabled=false
})
$('#voteOk').onclick=()=>{
 const sealed=$('#vote').classList.toggle('sealed')
 options.forEach(b=>b.setAttribute('aria-pressed',false))
 $('#voteOk').textContent=sealed?'Revoir la maquette':'Valider mon vote'
 $('#voteOk').disabled=!sealed
 $('#voteMsg').textContent=sealed?'Vote simulé et caché.':'Ton choix reste secret.'
}
function grid(title,entries,cls=''){
 return '<h2>'+title+'</h2><div class="grid '+cls+'">'+entries.map(([src,name])=>'<div>'+src+name+'</div>').join('')+'</div>'
}
function atlas(){
 const labels=['Joie','Inquiétude','Malice','Panique']
 $('#atlas').innerHTML=grid('Les enseignes',[[logo('couac'),'Français'],[logo('quack'),'English']],'duo')+
 '<h2>Les pions en bois peint</h2>'+img('personnages/distribution.png','Les six personnages').replace('<img','<img class="full"')+
 names.map((name,i)=>grid(name,labels.map((label,j)=>[pawn(i,j),label]))).join('')+
 grid('Les placements',places.map((a,i)=>[place(i),a]))+grid('Les nouvelles',n.map((a,i)=>[card(i),a[1]]))+
 grid('La mare',season.map((a,i)=>[img('mare/'+a+'.png'),seasonName[i]]),'duo')
}
all('[data-page]').forEach(el=>el.onclick=()=>{
 page=el.dataset.page;reveal(false)
 if(page==='atlas'&&!$('#atlas').innerHTML)atlas()
 all('main>section').forEach(s=>s.hidden=s.id!==page)
 all('[data-page]').forEach(b=>b.setAttribute('aria-pressed',b===el))
})
