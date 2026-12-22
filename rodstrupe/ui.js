/* Styring, menyer, målere og løkka som driver alt. */
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
let best=store.get('rodstrupe-best',{d:0,f:0});const opt={q:'auto',music:true,level:'vanlig',...store.get('rodstrupe-valg',{})};
try{snd.on=localStorage.getItem('rodstrupe-mute')!=='1'}catch{}snd.music=opt.music;
const saveOpt=()=>store.set('rodstrupe-valg',opt);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const inGame=()=>S.mode==='play'||S.mode==='free';

/* ---------- Styring ---------- */
const keys=new Set(),MAP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',Space:'u',ShiftLeft:'d',ShiftRight:'d',KeyC:'d'};
const stick={id:null,x:0,y:0},drag={id:null,x:0,y:0},hold={u:0,d:0};let lookT=0,device=phone?'touch':'keys',locked=false,showT=0;
const setDevice=d=>{if(device!==d){device=d;document.body.dataset.device=d;tutKey=''}};document.body.dataset.device=device;
const turnView=(dx,dy)=>{if(!S.b||S.cy==null)return;S.cy-=dx;S.cp=clamp(S.cp+dy,-.45,1.15);lookT=1.5};
addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat&&(inGame()||S.mode==='pause')){e.preventDefault();togglePause()}else if(e.code==='Escape'&&back){const f=back;f()}return}
  if(S.mode==='night'&&(e.code==='Space'||e.code==='Enter')&&!e.repeat){e.preventDefault();skipNight();return}
  if(!inGame()||e.target.closest?.('input,select'))return;if(MAP[e.code]){keys.add(MAP[e.code]);setDevice('keys');soundOn();e.preventDefault()}
  if(e.repeat)return;if(e.code==='KeyE'||e.code==='KeyF'){soundOn();sing()}if(e.code==='KeyQ')showT=4;if(e.code==='KeyH'&&S.mode==='free')toggleHud();if(e.code==='KeyM')setSound(!snd.on)});
addEventListener('keyup',e=>{keys.delete(MAP[e.code]);if(e.code==='Space'&&inGame())e.preventDefault()});
cv.addEventListener('pointerdown',e=>{if(S.mode==='night'){skipNight();return}if(!inGame())return;soundOn();
  if(e.pointerType==='touch'){setDevice('touch');try{cv.setPointerCapture(e.pointerId)}catch{}
    if(e.clientX<innerWidth*.5&&stick.id===null){Object.assign(stick,{id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0});const k=$('stick');k.hidden=false;k.style.left=e.clientX+'px';k.style.top=e.clientY+'px';$('knob').style.transform=''}
    else if(drag.id===null)Object.assign(drag,{id:e.pointerId,x:e.clientX,y:e.clientY})}
  else{if(locked){if(e.button===0)sing();return}Object.assign(drag,{id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});try{cv.setPointerCapture(e.pointerId)}catch{}}});
cv.addEventListener('pointermove',e=>{if(e.pointerId===stick.id){let x=e.clientX-stick.ox,y=e.clientY-stick.oy;const l=Math.hypot(x,y),k=l>54?54/l:1;x*=k;y*=k;stick.x=x/54;stick.y=-y/54;$('knob').style.transform=`translate(${x}px,${y}px)`}
  else if(e.pointerId===drag.id&&!locked){const k=e.pointerType==='touch'?.0075:.0055;turnView((e.clientX-drag.x)*k,(e.clientY-drag.y)*k*.7);drag.x=e.clientX;drag.y=e.clientY}});
/* et klikk uten å dra låser musa til blikket, der nettleseren tillater det */
cv.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.pointerId===drag.id&&inGame()&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<4&&cv.requestPointerLock)try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch{}});
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===cv;if(locked&&!store.get('rodstrupe-mus',0)){store.set('rodstrupe-mus',1);notice('Musa styrer blikket. Esc slipper den.',0,3.5)}if(was&&!locked&&S.mode==='play')togglePause()});
document.addEventListener('mousemove',e=>{if(locked&&inGame())turnView(clamp(e.movementX,-120,120)*.0026,clamp(e.movementY,-120,120)*.0020)});
const unlock=()=>{if(document.pointerLockElement)try{document.exitPointerLock()}catch{}};
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===stick.id){stick.id=null;stick.x=stick.y=0;$('stick').hidden=true}if(e.pointerId===drag.id)drag.id=null});
for(const[i,k]of[['up','u'],['down','d']]){const b=$(i);b.addEventListener('pointerdown',e=>{soundOn();hold[k]=1;try{b.setPointerCapture(e.pointerId)}catch{}e.preventDefault()});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>hold[k]=0)}
for(const x of[cv,$('pads')])x.addEventListener('contextmenu',e=>e.preventDefault());
const release=()=>{keys.clear();hold.u=hold.d=0;stick.id=drag.id=null;stick.x=stick.y=0;$('stick').hidden=true;IN.x=IN.y=IN.up=IN.dn=0};
const pad={was:[]};
function gamepad(dt){const g=navigator.getGamepads?[...navigator.getGamepads()].find(p=>p&&p.connected&&p.axes.length>1):null;if(!g)return[0,0,0,0];const d=v=>Math.abs(v)<.16?0:v,b=i=>g.buttons[i]?.pressed,hit=i=>b(i)&&!pad.was[i],x=d(g.axes[0]),y=-d(g.axes[1]),rx=d(g.axes[2]||0),ry=d(g.axes[3]||0);if(x||y||rx||ry||g.buttons.some(q=>q.pressed))setDevice('pad');
  if(rx||ry)turnView(rx*dt*2.9,ry*dt*1.9);if(hit(9))inGame()||S.mode==='pause'?togglePause():0;if(inGame()){if(hit(2)||hit(3))sing()}else if(S.mode==='night'){if(hit(0))skipNight()}else if(!$('panel').hidden&&hit(0))(document.activeElement&&$('panel').contains(document.activeElement)&&document.activeElement.tagName==='BUTTON'?document.activeElement:$('btns').firstElementChild)?.click();
  else if(!$('panel').hidden&&(hit(12)||hit(13))){const L=[...$('panel').querySelectorAll('button')],i=L.indexOf(document.activeElement);L[(i+(hit(13)?1:-1)+L.length)%L.length]?.focus()}
  const r=[x,y,b(0)||b(7)?1:0,b(1)||b(6)?1:0];pad.was=g.buttons.map(q=>q.pressed);return r}
function input(dt){const[gx,gy,gu,gd]=gamepad(dt);lookT-=dt;IN.look=lookT>0?1:0;if(!inGame()){IN.x=IN.y=IN.up=IN.dn=0;return}IN.x=stick.x+keys.has('r')-keys.has('l')+gx;IN.y=stick.y+keys.has('f')-keys.has('b')+gy;IN.up=keys.has('u')||hold.u||gu?1:0;IN.dn=keys.has('d')||hold.d||gd?1:0;
  /* blikket retter seg rolig opp igjen */if(lookT<0)S.cp=damp(S.cp,S.b.air?.20:.17,.8,dt)}
addEventListener('blur',()=>{release();if(S.mode==='play')togglePause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S.mode==='play')togglePause();if(snd.ac)snd.ac.suspend().catch(()=>{})}else if(snd.ac)snd.ac.resume().catch(()=>{})});
$('sing').onclick=()=>{soundOn();sing();$('sing').blur()};$('pause').onclick=()=>togglePause();$('way').onclick=()=>{showT=4;$('way').blur()};
function setSound(v){snd.on=v;try{localStorage.setItem('rodstrupe-mute',v?'0':'1')}catch{}level();$('mute').textContent=v?'Lyd på':'Lyd av';$('mute').setAttribute('aria-pressed',!v)}
$('mute').onclick=()=>{soundOn();setSound(!snd.on);$('mute').blur()};

/* ---------- Paneler ---------- */
let back=null;
/* knapper: [tekst, handling, utseende]. Første knapp får fokus */
function panel({title,sub='',body='',buttons=[],note='',cls='',esc:e=null}){back=e;$('panel').className=cls;$('title').textContent=title;$('sub').textContent=sub;$('sub').hidden=!sub;$('body').innerHTML=body;const w=$('btns');w.replaceChildren(...buttons.map(([t,f,c])=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.className=c||'';b.onclick=()=>{soundOn();f(b)};return b}));$('note').textContent=note;$('note').hidden=!note;$('panel').hidden=false;$('panel').scrollTop=0;for(const i of['pads','hud','marks','tut'])$(i).hidden=true;$('say').classList.remove('on');release();unlock();w.firstElementChild?.focus({preventScroll:true})}
function closePanel(){back=null;$('panel').hidden=true;$('free').hidden=S.mode!=='free';const f=S.mode==='free';for(const i of['pads','marks'])$(i).hidden=false;$('hud').hidden=false;$('hud').classList.toggle('free',f);document.activeElement?.blur?.();tutKey=''}
const rows=a=>'<dl class="sum">'+a.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')+'</dl>',P=t=>`<p>${esc(t)}</p>`;
const temp=v=>(v<0?'−'+-v:v)+' °C';
const bestText=()=>best.d?`Rekord: ${best.d} av 7 netter og ${best.f} matbiter`:'';
function keepBest(d){const n=d>best.d||(d===best.d&&S.eaten>best.f);if(n){best={d,f:S.eaten};store.set('rodstrupe-best',best)}return n&&d?'Ny rekord!':bestText()}
/* lagrer hver morgen */
const saveGame=()=>{if(S.mode==='morning')store.set('rodstrupe-lagret',{v:2,S})},saved=()=>{const s=store.get('rodstrupe-lagret',null);return s&&s.v===2&&s.S&&s.S.b&&DAYS[s.S.day]?s:null};
function load(s){S=s.S;S.mode='morning';view.snap=1;view.f=0;morningCard()}

function titleMenu(){S={mode:'title',day:0,t:.40,warm:60,level:opt.level};view.snap=1;$('free').hidden=true;const s=saved(),B=[];if(s)B.push([`Fortsett ${DAYS[s.S.day].date}`,()=>load(s),'go']);B.push(['Ny vinter',chooseLevel,s?'':'go'],['Fri flukt',()=>startFree()],['Slik spiller du',()=>help(titleMenu)],['Innstillinger',()=>settings(titleMenu)]);
  panel({title:'Rødstrupe i vinterhagen',body:P('De andre dro sørover. Du ble igjen i hagen, 18 gram tung, og det er lenge til våren.'),buttons:B,note:bestText(),cls:'title'})}
function chooseLevel(){const go=l=>()=>{opt.level=l;saveOpt();newGame(l);morningCard()};
  panel({title:'Hvor streng skal vinteren være?',body:'<dl class="lv"><dt>Rolig</dt><dd>Mildere netter, og du tåler mer</dd><dt>Vanlig</dt><dd>Slik spillet er tenkt</dd><dt>Streng</dt><dd>Lite mat og lange, kalde netter</dd></dl>',buttons:[['Vanlig',go('vanlig'),'go'],['Rolig',go('rolig')],['Streng',go('streng')],['Tilbake',titleMenu,'plain']],esc:titleMenu})}
const HELP=`<div class="help"><section class="desk"><h2>Tastatur og mus</h2><dl><dt><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></dt><dd>Fly, eller hopp på bakken</dd><dt><kbd>Mellomrom</kbd></dt><dd>Stig</dd><dt><kbd>Shift</kbd></dt><dd>Stup. Farten tar du med deg opp igjen</dd><dt><kbd>E</kbd></dt><dd>Syng</dd><dt><kbd>Q</kbd></dt><dd>Vis vei til mat og ly</dd><dt>Musa</dt><dd>Dra for å se deg rundt, eller klikk for å låse blikket</dd></dl></section>
 <section class="touch"><h2>Berøring</h2><dl><dt>Venstre tommel</dt><dd>Dra for å fly eller hoppe</dd><dt>Høyre side</dt><dd>Dra for å se deg rundt</dd><dt>Opp og Ned</dt><dd>Hold for å stige eller stupe</dd></dl></section>
 <section><h2>Å overleve</h2><p>Slipp alt nær en grein, så lander du på den. Sitter du stille, bruker du halvparten så mye varme som når du flyr.</p><p>Streken på varmemåleren viser hva natten koster. Før det blir mørkt, må du sette deg i fuglekassen, i grana eller i en busk.</p><p>Katten når deg bare nær bakken. Hauken mister deg i en busk, eller når du svinger brått i siste liten.</p></section></div>`;
const help=b=>panel({title:'Slik spiller du',body:HELP,buttons:[['Tilbake',b,'go']],esc:b,cls:'wide'});
function settings(b){const re=()=>settings(b),Q={auto:'Automatisk',lav:'Lav',middels:'Middels',hoy:'Høy'},seg=(n,k,o,l)=>`<fieldset><legend>${n}</legend><div class="seg">${Object.entries(o).map(([v,t])=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(l)===v}">${t}</button>`).join('')}</div></fieldset>`;
  panel({title:'Innstillinger',body:seg('Grafikk','q',Q,opt.q)+seg('Musikk','music',{true:'På',false:'Av'},opt.music)+seg('Lyder','sound',{true:'På',false:'Av'},snd.on),buttons:[['Tilbake',b,'go'],...(document.fullscreenEnabled?[[document.fullscreenElement?'Avslutt fullskjerm':'Fullskjerm',()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.then?.(()=>setTimeout(re,150)).catch(()=>{})}catch{}}]]:[])],esc:b});
  for(const q of $('body').querySelectorAll('.seg button'))q.onclick=()=>{const{k,v}=q.dataset;soundOn();if(k==='q'){opt.q=v;auto.start()}else if(k==='music')opt.music=snd.music=v==='true';else setSound(v==='true');saveOpt();for(const o of q.parentNode.children)o.setAttribute('aria-pressed',o===q)}}
function morningCard(was){const d=DAYS[S.day],r=was?rows([['Varme da du la deg',was.had],[`Natten i ${was.place.toLowerCase()}`,'−'+was.cost],['Varme ved daggry',Math.round(S.warm)]]):'';saveGame();
  panel({title:d.date,sub:`${d.name}, ${temp(d.temp)}`,body:r+P(d.text)+P(d.tip)+`<p class="goal"><b>Dagens mål</b> ${esc(d.goal[2])} <span>+10 varme</span></p>`,buttons:[['Fly ut',()=>{startDay();closePanel()},'go']],note:S.day?'Spillet er lagret':'',cls:'morning'})}
function togglePause(){if(S.mode==='play'||S.mode==='free'){S.was=S.mode;S.mode='pause';panel({title:'Pause',body:S.was==='play'?rows([['Dato',today().date],['Varme',Math.round(S.warm)],['Natten koster',nightCost()],['Dagens mål',(S.goal.ok?'Klart: ':'')+DAYS[S.day].goal[2]]]):P('Rødstrupen venter på deg.'),buttons:[['Fortsett',togglePause,'go'],['Slik spiller du',()=>help(pauseAgain)],['Innstillinger',()=>settings(pauseAgain)],['Til menyen',titleMenu,'plain']],esc:togglePause})}
  else if(S.mode==='pause'){S.mode=S.was;closePanel()}}
const pauseAgain=()=>{S.mode=S.was;togglePause()};
on('lost',(title,text)=>{const s=saved();unlock();setTimeout(()=>panel({title,body:P(text)+rows([['Netter overlevd',S.day+' av 7'],['Matbiter spist',S.eaten]]),buttons:[...(s?[['Prøv dagen på nytt',()=>load(s),'go']]:[]),['Ny vinter',chooseLevel,s?'':'go'],['Til menyen',titleMenu,'plain']],note:keepBest(S.day)}),calm?0:900)});
on('morning',was=>morningCard(was));
on('win',()=>{store.del('rodstrupe-lagret');const n=keepBest(7);setTimeout(()=>panel({title:'Våren er her',body:P(S.love?'Dere er to i hagen nå. Snart ligger det et reir av mose og gress i fuglekassen på bjørka.':'Hagen er din. Fra rogna synger du så hele nabolaget hører det.')+rows([['Netter overlevd','7 av 7'],['Matbiter spist',S.eaten],['Dagsmål nådd',S.done.length+' av 7'],['Unnslapp katt og hauk',S.dodges+' ganger'],['Sanger sunget',S.songs]]),buttons:[['Fly i vårhagen',()=>startFree(7),'go'],['Til menyen',titleMenu]],note:n,cls:'title'}),calm?200:2600);unlock();for(const i of['pads','hud','marks','tut'])$(i).hidden=true});
on('sleep',()=>{unlock();release();for(const i of['pads','marks','tut'])$(i).hidden=true;$('say').classList.remove('on')});
const skipNight=()=>{if(S.mode==='night'&&S.n>.05&&S.n<.90)S.n=.90};

/* ---------- Fri flukt ---------- */
let freeDay=0;
function startFree(d=freeDay){freeDay=d;const love=S.love;S={mode:'free',day:d,level:'rolig',warm:100,eaten:0,hits:0,songs:0,dodges:0,love:0,done:[],kinds:{},fruit:BERRY.map(()=>2),apple:TREEAPPLE.map(()=>3),bed:HEROI,told:{}};dawn();S.mode='free';S.day=d;S.rival=null;S.t=d===7?.3:.42;S.cy=S.b.yaw;S.goal={k:'',n:0,ok:1};emit('day');$('fday').value=d;$('ftime').value=S.t;closePanel()}
$('fday').innerHTML=[...DAYS,SPRING].map((d,i)=>`<option value="${i}">${d.date}: ${d.name}</option>`).join('');
$('fday').onchange=e=>{const t=S.t,b=S.b,cy=S.cy;startFree(+e.target.value);S.t=t;$('ftime').value=t;if(b.air){Object.assign(S.b,b,{home:null});S.cy=cy}};
$('ftime').oninput=e=>{if(S.mode==='free')S.t=+e.target.value};$('fexit').onclick=titleMenu;$('fhide').onclick=()=>toggleHud();
function toggleHud(){const h=document.body.classList.toggle('bare');if(h)notice(device==='touch'?'Trykk på bildet med to fingre for å få knappene tilbake.':'H henter knappene tilbake.',0,2.6)}
cv.addEventListener('touchstart',e=>{if(e.touches.length>1&&document.body.classList.contains('bare'))document.body.classList.remove('bare')},{passive:true});

/* ---------- Målere og meldinger ---------- */
let sayT=0,toast=[],tutKey='';
function notice(t,bad,sec=3.4){const s=$('say');s.textContent=t;s.className='on'+(bad?' bad':'');sayT=sec}
on('say',notice);on('pop',(p,s,c)=>toast.push({x:p.x,y:p.y+.16,z:p.z,s,c,a:1}));on('goal',t=>{$('goal').classList.add('ok');setTimeout(()=>notice('Dagens mål er nådd: '+t,0,3.4),900)});
const hudV={};const put1=(k,v,f)=>{if(hudV[k]!==v){hudV[k]=v;f(v)}};
function hud(){if($('hud').hidden)return;const f=S.mode==='free',v=Math.max(0,Math.round(S.warm)),h=S.hid,n=nightCost(S.t>.8&&h&&h.sleep?h.q:1),q=clamp(S.t,0,1);if(!f){put1('w',v,v=>{$('fill').style.transform=`scaleX(${v/100})`;$('num').textContent=v;$('warm').setAttribute('aria-valuenow',v)});put1('ok',v>n,v=>$('warm').classList.toggle('ok',v));put1('low',v<18&&S.mode==='play',v=>$('warm').classList.toggle('low',v));put1('hot',!!S.hot,v=>$('warm').classList.toggle('hot',v));put1('n',S.mode==='night'?-1:n,n=>{$('need').style.left=Math.max(0,n)+'%';$('need').hidden=n<0;$('needl').textContent=n<0?S.place:`natten koster ${n}`})}
  put1('d',today().date,t=>$('date').textContent=t);put1('q',Math.round(q*300),()=>{$('dot').setAttribute('cx',6+72*q);$('dot').setAttribute('cy',25-78*q*(1-q))});put1('nt',S.t>1.02,v=>$('sun').classList.toggle('night',v));
  put1('g',S.mode==='night'?'':f?'':(S.goal.ok?'Klart: ':'')+(today().goal?today().goal[2]:'')+(!S.goal.ok&&today().goal&&today().goal[1]>1&&S.goal.k!=='warm'?` (${Math.floor(S.goal.n)} av ${today().goal[1]})`:''),t=>{$('goal').textContent=t;$('goal').hidden=!t;$('goal').classList.toggle('ok',!!S.goal.ok)});
  put1('s',S.rest>0,v=>$('sing').disabled=v);put1('an',S.answer>0&&S.rival&&D3(S.rival,S.b)<10,v=>{$('sing').classList.toggle('now',!!v);$('sing').textContent=v?'Svar nå':'Syng'});put1('hid',S.mode==='play'&&h?(h.sleep&&S.t>.9?`${h.name}. Sitt stille for å sove`:'I skjul'):'',t=>{$('hid').textContent=t;$('hid').hidden=!t})}
/* første dag: én ting om gangen */
const K=t=>`<kbd>${t}</kbd>`,TUT=[
 {ok:()=>S.flown>2.2,keys:`Hold ${K('W')} for å fly. Sving med ${K('A')} og ${K('D')}`,touch:'Dra med venstre tommel for å fly',pad:'Fly med venstre stikke'},
 {ok:()=>S.eaten>0,keys:`Rognebærene henger i treet du satt i. Fly rett inn i en klase, og bruk ${K('Mellomrom')} for å stige`,touch:'Rognebærene henger i treet du satt i. Fly rett inn i en klase, og hold Opp for å stige',pad:'Rognebærene henger i treet du satt i. Fly rett inn i en klase. A stiger, B stuper'},
 {ok:()=>S.b.on!==null&&S.eaten>0&&!S.b.air,keys:'Slipp alle tastene i nærheten av en grein, så lander du på ringen',touch:'Slipp skjermen i nærheten av en grein, så lander du på ringen',pad:'Slipp stikka i nærheten av en grein, så lander du på ringen'},
 {t:6,all:'Sitter du stille, bruker du mindre varme. Følg med på streken på måleren, den viser hva natten koster'},
 {t:6,keys:`Trykk ${K('Q')} når du vil vite hvor det finnes mat og ly`,touch:'Trykk Vis vei når du vil vite hvor det finnes mat og ly',pad:'Trykk Vis vei når du vil vite hvor det finnes mat og ly'}];
let tutI=0,tutT=0;on('day',()=>{tutI=S.day===0&&S.mode==='play'?0:99;tutT=0;tutKey='';$('goal').classList.remove('ok')});
function tutor(dt){const t=S.mode==='play'&&TUT[tutI];if(!t){$('tut').hidden=true;return}tutT+=dt;if(tutT>.8&&(t.ok?t.ok():tutT>t.t)){tutI++;tutT=0;return}const k=tutI+device;if(k!==tutKey){tutKey=k;$('tut').innerHTML=t.all||t[device];$('tut').hidden=false}$('tut').hidden=sayT>0||(tutT<.5&&tutI>0)}

/* ---------- Merker på skjermen ---------- */
const mk=[...Array(11)].map(()=>{const e=document.createElement('div');$('marks').append(e);return e}),pv=new V3();
function marks(dt){showT-=dt;if($('marks').hidden)return;const L=[],b=S.b,play=S.mode==='play',far=(p,n,c,m=2.2)=>{if(Math.hypot(p.x-b.x,p.y-b.y,p.z-b.z)>m)L.push([p.x,p.y,p.z,n,c||'',1])},k=S.hawk,c=S.cat,all=showT>0||S.mode==='free'&&showT>0,first=play&&S.day===0&&tutI<3;
  if(play||S.mode==='free'){const near=a=>a.reduce((m,p)=>!m||D3(p,b)<D3(m,b)?p:m,null),bushes=HIDE.filter(h=>h.id.startsWith('busk'));
    if(k.st==='warn'||k.st==='dive'){L.push([k.x,k.y+.4,k.z,'Hauk','bad',1]);if(!S.hid){const h=near(HIDE.filter(h=>h.id!=='kasse'&&h.id!=='tak'));L.push([h.x,h.y+.7,h.z,'Gjem deg','home',1])}}
    else if(play&&S.t>.84||all){for(const h of HIDE)if(h.id==='kasse'||h.id==='gran')far({x:h.x,y:h.y+(h.id==='gran'?1.6:.55),z:h.z},h.name,'home');const h=near(bushes);if(h)far({x:h.x,y:h.y+.8,z:h.z},'Busk','home')}
    if(all||first&&tutI===1){const f=BERRY.filter((_,i)=>S.fruit[i]);if(f.length){if(all)far({x:ROW.x,y:ROW.g+4.2,z:ROW.z},'Rognebær');else{const p=near(f);L.push([p.x,p.y+.14,p.z,'Rognebær','',1])}}}
    if(all){if(S.seeds.some(q=>q))far({x:FEED.x,y:FEED.y+.8,z:FEED.z},'Frø');if(S.sheaf>0)far({x:NEK.x,y:NEK.y+.6,z:NEK.z},'Julenek');if(today().worm[0])far({x:COMP.x,y:COMP.y+.8,z:COMP.z},'Kompost');if(today().worm[1])far({x:BED.x,y:BED.g+.7,z:BED.z},'Bed');if(S.apple.some(q=>q))far({x:APPLE.x,y:APPLE.g+2.6,z:APPLE.z},'Epler');if(S.day>1&&S.bugs.length){const q=CREV[S.bugs[0].i];far({x:q.x,y:q.y+.3,z:q.z},'Edderkopp')}}
    else for(const w of S.worms||[])if(D3(w,b)<7&&D3(w,b)>.8)L.push([w.x,w.y+.16,w.z,'Mark','',1]);
    if(c.st!=='away'&&Math.hypot(c.x-b.x,c.z-b.z)<9&&b.y-ground(b.x,b.z)<2.2)L.push([c.x,ground(c.x,c.z)+c.y+.62,c.z,c.st==='crouch'?'Den hopper!':c.st==='stalk'?'Katten sniker':'Katt','bad',1]);
    const r=S.rival;if(play&&r&&r.st==='sit'&&!S.love&&D3(r,b)<13){const m=Math.max(0,Math.ceil(r.mot-.05));L.push([r.x,r.y+.36,r.z,r.sing>0||r.due>0?(r.mate?'Den synger':'Rivalen synger'):S.answer>0?'Svar nå!':(r.mate?'Den nye ':'Rival ')+'●'.repeat(m)+'○'.repeat(3-Math.min(3,m)),S.answer>0?'home':'',1])}}
  for(const p of toast){p.a-=dt*.85;L.push([p.x,p.y+(1-p.a)*.30,p.z,p.s,'pop '+p.c,p.a])}toast=toast.filter(p=>p.a>0);
  const W=innerWidth,H=innerHeight,top=W<640?.50:.70;mk.forEach((e,i)=>{const m=L[i];if(!m){if(e.style.opacity!=='0')e.style.opacity=0;return}pv.set(m[0],m[1],m[2]).project(camr);let x=pv.x,y=pv.y;if(pv.z>1){x=-x*9||9;y=-.2}const ed=Math.abs(x)>.84||y>top||y<-.55;x=clamp(x,-1+120/W,1-120/W);y=clamp(y,-.42,top);if(ed&&m[4].startsWith('pop')){e.style.opacity=0;return}
    if(e.textContent!==m[3])e.textContent=m[3];const cl=m[4]+(ed?' edge':'');if(e.className!==cl)e.className=cl;e.style.opacity=Math.min(1,m[5]*1.6);e.style.transform=`translate(${(x*.5+.5)*W}px,${(.5-y*.5)*H+(ed?i*30:0)}px) translate(-50%,-50%)`})}

/* ---------- Kvalitet som tilpasser seg maskinen ---------- */
const auto={n:0,avg:16,name:'',good:0,bad:0,cap:9,start(){const q=opt.q==='auto'?(phone?'lav':'middels'):opt.q;this.name=q;this.n=this.good=this.bad=0;this.cap=9;this.avg=16;setTier(q)},
  tick(raw){if(opt.q!=='auto'||raw>.4||SK.busy&&SK.first)return;if(++this.n<50)return;this.avg=mix(this.avg,raw*1000,.05);const O=['lav','middels','hoy'],i=O.indexOf(this.name);
    if(this.avg>25){if(++this.bad>45){this.bad=0;this.n=10;this.avg=16;this.cap=Math.min(this.cap,i);if(i>0){this.cap=i-1;this.name=O[i-1];setTier(this.name)}else if(scale>.55){scale*=.85;size()}}this.good=0}
    else{this.bad=0;if(this.avg<17.6&&!phone&&i<2&&i+1<=this.cap&&++this.good>300){this.good=0;this.n=0;this.name=O[i+1];setTier(this.name)}}}};
addEventListener('resize',size);

/* ---------- Løkka ---------- */
let last=0,T=0,nf=0;
function tickAll(dt,raw=dt){input(dt);const pause=S.mode==='pause',sd=pause?0:dt*(S.slow>0&&!calm&&S.mode==='play'?.34:1);T+=sd;if(!pause){const n=Math.max(1,Math.ceil(sd/.017));for(let i=0;i<n;i++)step(sd/n)}
  if((sayT-=dt)<=0)$('say').classList.remove('on');nf++;if(!pause||nf%5===0)show(sd,T);marks(sd);hud();tutor(sd);soundTick(dt,T);if(nf%6===0&&nf>12)lazyStep()}
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000||.016;last=now;tickAll(Math.min(.05,Math.max(.001,raw)),raw);auto.tick(raw)}

/* ---------- Oppstart ---------- */
function boot(d){const s=d&&d.S;setSound(snd.on);auto.start();if(s&&s.v2&&s.b&&DAYS[s.day]&&(s.mode==='play'||s.mode==='pause')){S=s;S.mode='play';view.snap=1;togglePause()}else if(s&&s.v2&&s.mode==='morning'){S=s;morningCard()}else titleMenu();
  document.body.classList.add('ready');requestAnimationFrame(frame)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S:{...S,v2:1}}));if(hot?.ready)hot.ready(boot);else boot(hot?.data);
