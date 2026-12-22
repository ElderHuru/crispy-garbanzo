/* Spillet: styring, regler, dyr, kamera og etterbehandling av bildet. */
const $=i=>document.getElementById(i),cv=$('c');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// len = dagslys i sekunder, night = varme natten koster, worm = sekunder mellom hver mark
const DAYS=[
 {date:'21. desember',len:62,night:25,berries:16,worm:8,snow:1,fall:.12,tip:'Rogna er full av bær. Fly tett inntil dem for å spise.'},
 {date:'5. januar',len:62,night:30,berries:14,worm:9,snow:1,fall:.5,rival:1,tip:'En annen rødstrupe vil ha fuglebrettet. Fly nær og syng.'},
 {date:'20. januar',len:64,night:35,berries:12,worm:10,snow:1,fall:.15,rival:1,hawk:1,tip:'Spurvehauken jakter i dag. Fly inn i en busk når den varsles.'},
 {date:'4. februar',len:66,night:42,berries:10,worm:11,snow:1,fall:1,rival:1,hawk:1,tip:'Årets kaldeste natt venter. Spis alt du finner.'},
 {date:'18. februar',len:68,night:38,berries:9,worm:7,snow:.72,fall:.2,rival:1,hawk:1,tip:'Snøen siger sammen. Det er mer mark i bedet.'},
 {date:'4. mars',len:70,night:34,berries:7,worm:5,snow:.5,fall:0,rival:1,hawk:1,tip:'Bærene tar slutt. Hold deg til mark og frø.'},
 {date:'20. mars',len:72,night:28,berries:5,worm:4,snow:.3,fall:0,mate:1,hawk:1,tip:'Vårjevndøgn. En rødstrupe sitter på gjerdet. Syng for den.'}];
const SPRING={date:'April',snow:0,fall:0};

/* sitteplasser */
const PERCH=[];
for(const m of rowT.mids)if(m.y>1.3)PERCH.push([ROW.x+m.x,ROW.y+m.y,ROW.z+m.z]);
for(const m of birT.mids)if(m.y>1.3)PERCH.push([BIR.x+m.x,BIR.y+m.y,BIR.z+m.z]);
for(let x=-3.6;x<4;x+=1.2)PERCH.push([HOUSE.x+x,HOUSE.ridge+.42,HOUSE.z]);
for(let x=FENCE.x0+.54;x<FENCE.x1;x+=1.08)PERCH.push([x,ground(x,FENCE.z)+1.1,FENCE.z]);
for(const s of[-1,1])PERCH.push([FEED.x+s*.35,FEED.y+.05,FEED.z+.3]);
PERCH.push([BED.x+1.98,ground(BED.x+1.9,BED.z-.5)+1.47,BED.z-.33],[NEST.x+.05,NEST.y+.42,NEST.z+.05]);
const SEED=[0,1,2,3,4].map(i=>[FEED.x-.5+i*.25,FEED.y+.06,FEED.z-.05+(i%2)*.2]);
const HIDE=[...BUSH.map(b=>({x:b.x,y:b.y+.7,z:b.z,r:1.45})),{x:SPR.x,y:ground(SPR.x,SPR.z)+3,z:SPR.z,r:3.1,nest:1,name:'Grana'},{x:NEST.x,y:NEST.y,z:NEST.z,r:1.15,nest:1,name:'Fuglekassen'}];
const RP=[FEED.x+.45,FEED.y+.05,FEED.z+.25],MP=[2.3,0,FENCE.z];MP[0]=FENCE.x0+.54+1.08*10;MP[1]=ground(MP[0],FENCE.z)+1.1;
const HERO=[ROW.x+rowT.hero.x,ROW.y+rowT.hero.y,ROW.z+rowT.hero.z];PERCH.push(HERO);
const D3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);

let S={mode:'title',day:0,t:.46,warm:55},best={d:0,f:0},muted=false;
try{best=JSON.parse(localStorage.getItem('rodstrupe-best'))||best;muted=localStorage.getItem('rodstrupe-mute')==='1'}catch{}
const D=()=>S.mode==='win'?SPRING:DAYS[S.day];
function newGame(){S={day:0,warm:55,eaten:0,hits:0,songs:0,love:0};newDay()}
function newDay(){const d=DAYS[S.day],st=PERCH.findIndex(p=>p[2]===FENCE.z&&p[0]>.5),p=PERCH[st];
  Object.assign(S,{mode:'play',t:0,clock:0,nest:0,song:0,rest:0,hurt:0,shake:0,near:0,
    b:{x:p[0],y:p[1],z:p[2],vx:0,vy:0,vz:0,yaw:Math.PI,on:1,perch:st,hop:0,free:0},cy:Math.PI,cp:.24,
    berries:BERRY.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,d.berries),seeds:[1,1,1,0,1],seedT:3,worms:[],wormT:2,
    cat:{x:22,y:0,z:-14,yaw:0,st:'away',time:S.day?6:16,walk:0,vx:0,vy:0,vz:0,gx:0,gz:0},
    hawk:{st:'away',time:12,x:0,y:40,z:0,vx:0,vy:0,vz:0},
    rival:d.mate?{x:MP[0],y:MP[1],z:MP[2],yaw:Math.PI,st:'sit',time:0,eat:9}:d.rival?{x:25,y:12,z:-20,yaw:0,st:'away',time:7,eat:3}:null});
  snapCam=true;closePanel();say(d.tip,0,6)}

/* ---------- Lyd ---------- */
let ac;
function audio(){if(!ac)try{ac=new(window.AudioContext||webkitAudioContext)()}catch{}if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})}
function tone(f0,f1,at,len,vol=.08,type='sine'){if(!ac||muted)return;const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+len*.2);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+len+.02)}
function songSound(vol=1){let t=0;for(let i=0;i<5;i++){const f=rnd(2600,4800);if(Math.random()<.5){tone(f,f*rnd(.6,1.3),t,.16,.07*vol);t+=.19}else for(let k=0;k<5;k++){tone(f,f*1.18,t,.045,.05*vol);t+=.055}}}
const SFX={eat(){tone(900,1500,0,.07,.07);tone(1400,2100,.07,.07,.06)},hit(){tone(420,90,0,.35,.14,'sawtooth')},hawk(){for(let i=0;i<6;i++)tone(2300,1600,i*.12,.1,.06,'square')},cat(){tone(300,560,0,.45,.05,'sawtooth')},night(){[523,392,330].forEach((f,i)=>tone(f,f,i*.3,.6,.07))},win(){[523,659,784,1047].forEach((f,i)=>tone(f,f,i*.16,.5,.07))},flap(){tone(130,60,0,.07,.035,'triangle')}};

/* ---------- Styring ---------- */
const keys=new Set(),MAP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',Space:'u',ShiftLeft:'d',ShiftRight:'d',KeyC:'d'};
const stick={id:null,x:0,y:0},look={id:null,x:0,y:0,t:0},hold={u:false,d:false};
addEventListener('keydown',e=>{if(e.code==='KeyP'||e.code==='Escape'){if(!e.repeat)togglePause();return}if(S.mode!=='play')return;
  if(MAP[e.code]){keys.add(MAP[e.code]);audio();e.preventDefault()}if((e.code==='KeyE'||e.code==='KeyF')&&!e.repeat){audio();sing()}});
addEventListener('keyup',e=>{keys.delete(MAP[e.code]);if(e.code==='Space'&&S.mode==='play')e.preventDefault()});
cv.addEventListener('pointerdown',e=>{if(S.mode!=='play')return;audio();try{cv.setPointerCapture(e.pointerId)}catch{}
  if(e.pointerType==='touch'&&e.clientX<innerWidth*.5&&stick.id===null){Object.assign(stick,{id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0});const k=$('stick');k.hidden=false;k.style.left=e.clientX+'px';k.style.top=e.clientY+'px';$('knob').style.transform=''}
  else Object.assign(look,{id:e.pointerId,x:e.clientX,y:e.clientY})});
cv.addEventListener('pointermove',e=>{if(e.pointerId===stick.id){let x=e.clientX-stick.ox,y=e.clientY-stick.oy;const l=Math.hypot(x,y),k=l>52?52/l:1;x*=k;y*=k;stick.x=x/52;stick.y=-y/52;$('knob').style.transform=`translate(${x}px,${y}px)`}
  else if(e.pointerId===look.id){S.cy-=(e.clientX-look.x)*.006;S.cp=clamp(S.cp+(e.clientY-look.y)*.004,-.35,1.1);look.x=e.clientX;look.y=e.clientY;look.t=1.6}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(e.pointerId===stick.id){stick.id=null;stick.x=stick.y=0;$('stick').hidden=true}if(e.pointerId===look.id)look.id=null});
for(const[i,k]of[['up','u'],['down','d']]){const b=$(i);b.addEventListener('pointerdown',e=>{audio();hold[k]=true;try{b.setPointerCapture(e.pointerId)}catch{}e.preventDefault()});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>hold[k]=false)}
for(const x of[cv,$('pads')])x.addEventListener('contextmenu',e=>e.preventDefault());
const release=()=>{keys.clear();hold.u=hold.d=false;stick.id=look.id=null;stick.x=stick.y=0;$('stick').hidden=true};
addEventListener('blur',()=>{release();if(S.mode==='play')togglePause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.mode==='play')togglePause()});
$('sing').onclick=()=>{audio();sing();$('sing').blur()};$('pause').onclick=()=>togglePause();
$('mute').onclick=()=>{muted=!muted;muteLabel();audio();$('mute').blur();try{localStorage.setItem('rodstrupe-mute',muted?'1':'0')}catch{}};
function muteLabel(){$('mute').textContent=muted?'Lyd av':'Lyd på';$('mute').setAttribute('aria-pressed',muted)}

/* ---------- Paneler ---------- */
let next=newGame,sayT=0;
function panel(title,html,btn,fn,note){$('title').textContent=title;$('body').innerHTML=html;$('go').textContent=btn;next=fn;$('best').textContent=note||'';$('panel').hidden=false;for(const i of['pads','hud','marks'])$(i).hidden=true;$('say').classList.remove('on');release();$('go').focus({preventScroll:true})}
function closePanel(){$('panel').hidden=true;for(const i of['pads','hud','marks'])$(i).hidden=false;$('go').blur()}
$('go').onclick=()=>{audio();next()};
function say(t,bad,sec=2.8){$('say').textContent=t;$('say').className='on'+(bad?' bad':'');sayT=sec}
function togglePause(){if(S.mode==='play'){S.mode='pause';panel('Pause','<p>Rødstrupen sitter stille og venter på deg.</p>','Fortsett',togglePause)}else if(S.mode==='pause'){S.mode='play';closePanel()}}
const rows=a=>'<dl class="sum">'+a.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')+'</dl>';
const bestText=()=>best.d?`Rekord: ${best.d} av 7 netter, ${best.f} matbiter`:'';
function keepBest(d){const nyt=d>best.d||(d===best.d&&S.eaten>best.f);if(nyt){best={d,f:S.eaten};try{localStorage.setItem('rodstrupe-best',JSON.stringify(best))}catch{}}return nyt?'Ny rekord!':bestText()}
function lose(title,text){S.mode='lost';SFX.hit();panel(title,`<p>${text}</p>`+rows([['Netter overlevd',S.day+' av 7'],['Matbiter spist',S.eaten]]),'Prøv igjen',newGame,keepBest(S.day))}
function sleep(){const had=Math.round(S.warm),cost=D().night,left=had-cost;SFX.night();
  if(left<=0){S.warm=0;lose('Natten ble for lang',`Du la deg med ${had} varme, men natten kostet ${cost}. Streken på varmemåleren viser hvor mye du trenger.`);return}
  S.warm=left;
  if(S.day===6){S.mode='win';S.t=.62;SFX.win();songSound();panel('Våren er her',`<p>${S.love?'Dere er to i hagen nå, og under grana ligger det snart et reir av mose.':'Hagen er din. Fra rogna synger du så hele nabolaget hører det.'}</p>`+rows([['Netter overlevd','7 av 7'],['Matbiter spist',S.eaten],['Sanger sunget',S.songs],['Ganger truffet',S.hits]]),'Spill en vinter til',newGame,keepBest(7));return}
  S.mode='night';panel('Du klarte natten',rows([['Varme da du la deg',had],['Natten kostet','−'+cost],['Varme ved daggry',left]])+`<p>Neste natt koster ${DAYS[S.day+1].night}.</p>`,'Våkn '+DAYS[S.day+1].date,()=>{S.day++;newDay()})}

/* ---------- Regler ---------- */
const hiding=()=>HIDE.find(h=>D3(S.b,h)<h.r);
let toast=[];const pop=(p,s,bad)=>toast.push({x:p.x,y:p.y+.35,z:p.z,s,bad,a:1});
function sing(){if(S.mode!=='play'||S.rest>0)return;S.song=1.4;S.rest=2.5;S.songs++;S.warm-=1.5;songSound();const r=S.rival;if(!r)return;const d=D3(r,S.b);
  if(D().mate){if(!S.love&&d<7){S.love=1;pop(r,'♥');setTimeout(()=>songSound(.6),900);say('Den svarer! Dere deler hagen nå.')}else if(!S.love)say('Fly nærmere rødstrupen på gjerdet og syng.')}
  else if(r.st==='come'||r.st==='sit'){if(d<8){r.st='flee';r.time=5;say('Rivalen drar. Reviret er ditt.')}else say('For langt unna. Syng nærmere rivalen.')}}
function eat(v,p){S.warm=Math.min(100,S.warm+v);S.eaten++;pop(p,'+'+v);SFX.eat();S.peck=.3}
function hurt(n,why){if(S.hurt>0)return;S.hurt=2.2;S.hits++;S.warm-=n;S.shake=calm?0:.45;S.b.vy=5;S.b.on=0;S.b.perch=null;S.b.free=.8;SFX.hit();pop(S.b,'−'+n,1);puff(S.b,26,'f');say(why,1)}
function floorAt(x,z,y){const lx=x-HOUSE.x,lz=z-HOUSE.z,R=roofY(lz)+.42;if(Math.abs(lx)<HOUSE.w+.5&&Math.abs(lz)<HOUSE.d+.6&&y>R-.7)return R;
  if(Math.abs(x-FEED.x)<.75&&Math.abs(z-FEED.z)<.55&&y>FEED.y-.15&&y<FEED.y+.9)return FEED.y+.045;return ground(x,z)}
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;

function update(dt){const d=D(),b=S.b;S.clock+=dt;S.t+=dt/d.len;for(const k of['song','rest','hurt','shake','peck'])S[k]=Math.max(0,(S[k]||0)-dt);look.t-=dt;
  let mx=stick.x+keys.has('r')-keys.has('l'),my=stick.y+keys.has('f')-keys.has('b');const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const go=l>.12,up=keys.has('u')||hold.u,dn=keys.has('d')||hold.d;
  S.cy-=mx*dt*(look.id!==null?0:1.75);if(look.t<0)S.cp=mix(S.cp,b.on?.22:.4,Math.min(1,dt*1.2));
  const fx=Math.sin(S.cy),fz=Math.cos(S.cy),wx=fx*my-fz*mx,wz=fz*my+fx*mx;b.free=Math.max(0,(b.free||0)-dt);
  if(b.on){
    if(up||(go&&b.perch!==null)){b.on=0;b.perch=null;b.vy=3.6;b.free=.5;SFX.flap();if(b.y-ground(b.x,b.z)<.3)puff(b,10)}
    else if(dn&&b.perch!==null){b.on=0;b.perch=null;b.free=.6}
    else{b.vx=wx*2.3;b.vz=wz*2.3;b.vy=0;if(go){b.hop+=dt*9;b.yaw=turn(b.yaw,Math.atan2(wx,wz),Math.min(1,dt*10))}else b.hop=0}
  }else{const sp=8.8,k=Math.min(1,dt*(go?3.4:2.6));b.vx+=(wx*sp-b.vx)*k;b.vz+=(wz*sp-b.vz)*k;b.vy+=((up?4.6:dn?-5.6:go?-.55:-2.4)-b.vy)*Math.min(1,dt*4.2);
    if(Math.hypot(b.vx,b.vz)>.8)b.yaw=turn(b.yaw,Math.atan2(b.vx,b.vz),Math.min(1,dt*8));
    /* sug mot nærmeste sitteplass når du slipper opp */
    if(!go&&!up&&!b.free){let n=-1,bd=2.1;PERCH.forEach((p,i)=>{const q=Math.hypot(b.x-p[0],b.y-p[1],b.z-p[2]);if(q<bd&&p[1]<b.y+.7){bd=q;n=i}});
      if(n>=0){const p=PERCH[n];if(bd<.22){b.x=p[0];b.y=p[1];b.z=p[2];b.vx=b.vy=b.vz=0;b.on=1;b.perch=n}else{const v=Math.min(5,bd*5+1.2);b.vx=(p[0]-b.x)/bd*v;b.vy=(p[1]-b.y)/bd*v;b.vz=(p[2]-b.z)/bd*v}}}}
  if(b.perch===null){const py=b.y;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y=Math.min(13,b.y+b.vy*dt);const r=Math.hypot(b.x,b.z);if(r>33){b.x*=33/r;b.z*=33/r}
    /* huset og stammer er faste */
    const lx=b.x-HOUSE.x,lz=b.z-HOUSE.z,hw=HOUSE.w+.35,hd=HOUSE.d+.35;if(Math.abs(lx)<hw&&Math.abs(lz)<hd&&b.y<roofY(lz)-.25){const ox=hw-Math.abs(lx),oz=hd-Math.abs(lz);if(ox<oz)b.x+=Math.sign(lx)*ox;else b.z+=Math.sign(lz)*oz}
    for(const[t,h,R]of[[ROW,2.2,.42],[BIR,7,.42]]){const x=b.x-t.x,z=b.z-t.z,q=Math.hypot(x,z);if(q<R&&b.y<t.y+h){b.x=t.x+x/q*R;b.z=t.z+z/q*R}}
    const f=floorAt(b.x,b.z,py);if(b.on){if(f<b.y-.35)b.on=0;else b.y=f}else if(b.y<=f){b.y=f;if(!up&&(b.vy<=0)){if(!go||dn||f>ground(b.x,b.z)+.3){b.on=1;b.vy=0;if(f<ground(b.x,b.z)+.1)puff(b,12)}else b.y=f+.02}}}
  const h=hiding(),dark=S.t>1;
  S.warm-=dt*((b.on?.34:up?.72:.56)+(d.fall>.8?.08:0)+(dark&&!(h&&h.nest)?2+(S.t-1)*9:0));
  if(S.t>.86&&!S.near){S.near=1;say('Sola går ned. Fly til fuglekassen eller grana!',1,5)}
  S.berries=S.berries.filter(i=>{if(BERRY[i].distanceTo(b)<1.05){eat(5,BERRY[i]);puff(BERRY[i],5);return false}return true});
  S.seedT-=dt;if(S.seedT<0){S.seedT=3.6;const i=S.seeds.indexOf(0);if(i>=0)S.seeds[i]=1}
  S.eatT=Math.max(0,(S.eatT||0)-dt);if(!S.eatT&&Math.hypot(b.x-FEED.x,b.y-FEED.y-.2,b.z-FEED.z)<1.15){const i=S.seeds.indexOf(1);if(i>=0){S.seeds[i]=0;S.eatT=.4;eat(4,{x:SEED[i][0],y:SEED[i][1],z:SEED[i][2]})}}
  S.wormT-=dt;if(S.wormT<0){S.wormT=d.worm*rnd(.7,1.2);const q=Math.random()<.75?[BED.x+rnd(-1.9,1.4),BED.z+rnd(-.7,.7)]:[rnd(-4,12),rnd(-4,14)];S.worms.push({x:q[0],z:q[1],y:ground(q[0],q[1]),a:0})}
  S.worms=S.worms.filter(w=>{w.a+=dt;if(w.a>.4&&D3(b,w)<.85){eat(12,w);return false}return w.a<13});
  cat(dt,h);hawk(dt,h);rival(dt);
  if(S.warm<=0){S.warm=0;lose('Kulden tok deg','Du gikk tom for varme. Flyging bruker mest, så sitt og hvil mellom måltidene.');return}
  S.nest=dark&&h&&h.nest?S.nest+dt:0;if(S.nest>.7)sleep()}

function cat(dt,h){const c=S.cat,b=S.b,dx=b.x-c.x,dz=b.z-c.z,ds=Math.hypot(dx,dz),low=b.y-ground(b.x,b.z)<1.5&&!h;c.time-=dt;
  if(c.st==='away'){if(c.time<0){const a=Math.random()*TAU;c.x=Math.cos(a)*24;c.z=Math.sin(a)*24;c.st='walk';c.gx=BED.x;c.gz=BED.z;SFX.cat();if(!S.day)say('Katten er ute. Hold deg unna bakken når den er nær.',1,4)}return}
  if(c.st==='walk'){const see=low&&ds<9;if(see){c.gx=b.x;c.gz=b.z}else if(Math.hypot(c.gx-c.x,c.gz-c.z)<1){const o=[[BED.x,BED.z],[FEED.x,FEED.z+2],[ROW.x,ROW.z+2],[-6,2],[10,12],[-9,11]][Math.random()*6|0];c.gx=o[0]+rnd(-2,2);c.gz=o[1]+rnd(-2,2)}
    const a=Math.atan2(c.gx-c.x,c.gz-c.z),v=see?2.7:1.6;c.yaw=turn(c.yaw,a,Math.min(1,dt*4));c.x+=Math.sin(c.yaw)*v*dt;c.z+=Math.cos(c.yaw)*v*dt;c.walk+=dt*v*3.6;if(see&&ds<3.9){c.st='crouch';c.time=.95}}
  else if(c.st==='crouch'){c.yaw=turn(c.yaw,Math.atan2(dx,dz),Math.min(1,dt*8));if(c.time<0){c.st='leap';const q=Math.min(ds,4.6)/.62;c.vx=Math.sin(c.yaw)*q;c.vz=Math.cos(c.yaw)*q;c.vy=4.4;c.time=2}}
  else if(c.st==='leap'){c.x+=c.vx*dt;c.z+=c.vz*dt;c.vy-=13*dt;c.y+=c.vy*dt;if(!h&&Math.hypot(b.x-c.x-Math.sin(c.yaw)*.5,b.y-c.y-ground(c.x,c.z)-.5,b.z-c.z-Math.cos(c.yaw)*.5)<1)hurt(20,'Katten fikk tak i noen fjær!');if(c.y<=0){c.y=0;c.st='sit';c.time=4;puff({x:c.x,y:ground(c.x,c.z),z:c.z},16)}}
  else if(c.time<0)c.st='walk';
  /* gå rundt huset */
  const lx=c.x-HOUSE.x,lz=c.z-HOUSE.z,w=HOUSE.w+1,q=HOUSE.d+1;if(Math.abs(lx)<w&&Math.abs(lz)<q){if(w-Math.abs(lx)<q-Math.abs(lz))c.x=HOUSE.x+Math.sign(lx)*w;else c.z=HOUSE.z+Math.sign(lz)*q}}

function hawk(dt,h){const k=S.hawk,b=S.b;if(!D().hawk||S.t>.97&&k.st==='away')return;k.time-=dt;
  if(k.st==='away'){if(k.time<0){k.st='warn';k.time=3.2;k.a=Math.random()*TAU;SFX.hawk();say('Spurvehauk! Fly inn i en busk, grana eller kassen.',1,3.2)}}
  else if(k.st==='warn'){k.a+=dt*.55;const r=17;k.x=b.x+Math.cos(k.a)*r;k.z=b.z+Math.sin(k.a)*r;k.y=b.y+13;k.vx=-Math.sin(k.a);k.vz=Math.cos(k.a);k.vy=0;if(k.time<0){k.st='dive';k.time=4;SFX.hawk()}}
  else{const dx=b.x-k.x,dy=b.y+.2-k.y,dz=b.z-k.z,l=Math.hypot(dx,dy,dz)||1;
    if(h||k.miss||k.time<1.7){k.miss=1;k.vy+=dt*11;}else{const v=14.5,q=Math.min(1,dt*(k.vx*k.vx+k.vz*k.vz<4?20:2.6));k.vx+=(dx/l*v-k.vx)*q;k.vy+=(dy/l*v-k.vy)*q;k.vz+=(dz/l*v-k.vz)*q;if(l<1){hurt(26,'Hauken traff deg!');k.miss=1}}
    k.x+=k.vx*dt;k.y=Math.max(ground(k.x,k.z)+.6,k.y+k.vy*dt);k.z+=k.vz*dt;if(k.time<0){k.st='away';k.miss=0;k.time=rnd(13,19);k.vx=k.vy=k.vz=0}}}

function rival(dt){const r=S.rival;if(!r)return;r.time-=dt;const to=(p,v)=>{const a=p[0]-r.x,c=p[1]-r.y,e=p[2]-r.z,l=Math.hypot(a,c,e);if(l<.1)return true;const s=Math.min(l,v*dt);r.x+=a/l*s;r.y+=c/l*s;r.z+=e/l*s;r.yaw=turn(r.yaw,Math.atan2(a,e),Math.min(1,dt*7));return false};
  if(r.st==='away'){if(r.time<0){r.st='come';say('En rival er på vei til fuglebrettet.')}}
  else if(r.st==='come'){if(to(RP,6)){r.st='sit';r.eat=2.6}}
  else if(r.st==='flee'){to([30,13,-22],8);if(r.time<0){r.st='away';r.time=16}}
  else if(D().mate)r.yaw=turn(r.yaw,Math.atan2(S.b.x-r.x,S.b.z-r.z),dt*2);
  else{r.eat-=dt;if(r.eat<0){r.eat=2.4;const i=S.seeds.lastIndexOf(1);if(i>=0)S.seeds[i]=0}}}

/* ---------- Tegneoppsett ---------- */
let R3;try{R3=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'})}catch(e){$('body').innerHTML='<p>Nettleseren din får ikke startet 3D-grafikk (WebGL). Prøv en annen nettleser, eller slå på maskinvareakselerasjon.</p>';$('go').hidden=true;throw e}
R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.outputColorSpace=THREE.LinearSRGBColorSpace;
const camr=new THREE.PerspectiveCamera(50,1,.06,700),sun=new THREE.DirectionalLight('#fff',3),hemi=new THREE.HemisphereLight('#a9c6ee','#e8d6c4',1.2),fill=new THREE.DirectionalLight('#bcd2f5',.35);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target,hemi,fill,fill.target);
const phone=matchMedia('(pointer:coarse)').matches;let scale=Math.min(devicePixelRatio||1,phone?1.5:1.75);
const RT=(o={})=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,...o}),main=RT({samples:4}),b1=RT(),b2=RT(),c1=RT(),c2=RT(),pt=RT();
const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fsS=new THREE.Scene(),fsC=new THREE.Camera();fsq.frustumCulled=false;fsS.add(fsq);
const pass=(u,f)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
const pBright=pass({t:{value:null},px:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(t,v+px*vec2(i<2?-1.:1.,i%2==0?-1.:1.)).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.2,l),1.);}');
const pBlur=pass({t:{value:null},d:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.196;c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.297;c+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0945;c+=(texture2D(t,v+d*5.18).rgb+texture2D(t,v-d*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}');
/* Kuwahara-filter: legger bildet i små penselstrøk, mest på avstand. Fuglen beholder detaljene. */
const pPaint=pass({t:{value:null},px:{value:new THREE.Vector2()},soft:{value:0}},`uniform sampler2D t;uniform vec2 px;uniform float soft;
 void main(){vec4 o=texture2D(t,v);float a=o.a,k=smoothstep(.035,.16,a);if(k<.02){gl_FragColor=o;return;}
 float an=sin(v.x*23.+v.y*9.)*.9+cos(v.y*31.-v.x*13.)*.9,ca=cos(an),sa=sin(an);mat2 ro=mat2(ca,sa,-sa,ca);float st=mix(.45,1.0,k)+soft*smoothstep(.04,.35,a);vec3 best=o.rgb;float mv=1e9;
 for(int q=0;q<4;q++){vec2 d=vec2(q==0||q==3?-1.:1.,q<2?-1.:1.);vec3 m=vec3(0.),s=vec3(0.);float n=0.;
  for(int i=0;i<=R;i++)for(int j=0;j<=R;j++){vec4 c=texture2D(t,v+ro*(vec2(float(i),float(j))*d*st)*px);float w=step(a*.55,c.a)*exp(-float(i*i+j*j)*.10);vec3 x=min(c.rgb,vec3(4.));m+=x*w;s+=x*x*w;n+=w;}
  m/=max(n,1.);s=abs(s/max(n,1.)-m*m);float e=s.r+s.g+s.b;if(n>1.&&e<mv){mv=e;best=m;}}
 gl_FragColor=vec4(mix(o.rgb,best,k*.85*step(max(o.r,max(o.g,o.b)),4.)),a);}`.replace(/<=R/g,phone?'<=2':'<=3'));
const pOut=pass({t:{value:null},a:{value:null},b:{value:null},hurt:{value:0},cold:{value:0},asp:{value:1},ex:{value:1}},`uniform sampler2D t,a,b;uniform float hurt,cold,asp,ex;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec3 c=texture2D(t,v).rgb+texture2D(a,v).rgb*.22+texture2D(b,v).rgb*.34;vec2 q=(v-.5)*vec2(min(asp,1.3),1.);float r=dot(q,q);c*=ex*(1.-r*.26);c=aces(c*.86);
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c=mix(c,c*vec3(.95,.99,1.08),1.-l);c=pow(c,vec3(1./2.2));
 float e=smoothstep(.12,.55,r);c=mix(c,vec3(.75,.88,1.),e*cold*.6);c=mix(c,vec3(.6,.05,.02),e*hurt*.6);gl_FragColor=vec4(c,1.);}`);
function run(m,to){fsq.material=m;R3.setRenderTarget(to);R3.render(fsS,fsC)}
function size(){const w=innerWidth,h=innerHeight;R3.setPixelRatio(scale);R3.setSize(w,h,false);const W=Math.max(4,w*scale|0),H=Math.max(4,h*scale|0);main.setSize(W,H);pt.setSize(W,H);for(const[r,k]of[[b1,4],[b2,4],[c1,12],[c2,12]])r.setSize(Math.max(2,W/k|0),Math.max(2,H/k|0));camr.aspect=w/h;pOut.uniforms.asp.value=w/h;camr.fov=w<h?66:50;camr.updateProjectionMatrix()}
addEventListener('resize',size);

/* ---------- Lys gjennom dagen ---------- */
const KEY=[[0,'#4a86c4','#ffdcb8','#ffc792',2.9,'#9dbae6',1.35],[.3,'#2f7ccb','#d6e8f0','#fff0d2',3.9,'#a4c4ee',1.4],[.62,'#2f79c6','#dcebef','#ffecc6',3.9,'#a4c4ee',1.4],[.82,'#4079b8','#ffdcae','#ffc27c',3.5,'#9bb5e4',1.25],[.95,'#38609f','#ffb084','#ff9a5c',2.4,'#8a9fda',1.05],[1.08,'#22407a','#c593a4','#f09a86',.7,'#7488c6',.95],[1.3,'#0b1a3c','#2c4a82','#b4caff',.8,'#5672b8',.8]];
const kc=KEY.map(k=>[k[0],C(k[1]),C(k[2]),C(k[3]),k[4],C(k[5]),k[6]]);let light=.8;
function lighting(t){let i=0;while(i<kc.length-2&&t>kc[i+1][0])i++;const a=kc[i],b=kc[i+1],k=clamp((t-a[0])/(b[0]-a[0]),0,1);
  SU.top.value.lerpColors(a[1],b[1],k);SU.hor.value.lerpColors(a[2],b[2],k);U.uFog.value.copy(SU.hor.value).multiplyScalar(.92).lerp(SU.top.value,.24);U.uGlow.value.lerpColors(a[3],b[3],k);sun.color.copy(U.uGlow.value);sun.intensity=mix(a[4],b[4],k);hemi.color.lerpColors(a[5],b[5],k);hemi.groundColor.copy(SU.hor.value).lerp(C('#dbe2ee'),.6);hemi.intensity=mix(a[6],b[6],k);
  const nt=smooth(1.02,1.25,t),az=mix(1.15,-1.15,clamp(t,0,1)),el=t>1.14?.6:.1+Math.sin(clamp(t,0,1)*Math.PI)*.34-Math.max(0,t-.9)*1.1;SU.night.value=nt;SU.disc.value=t>1.14?0:1;
  U.uSun.value.set(Math.sin(az),el,Math.cos(az)).normalize();const w=smooth(.78,1.02,t);winM.emissiveIntensity=.35+w*2.6;glow[0].intensity=w*14;glow[1].intensity=2+w*9+Math.sin(U.uTime.value*9)*.5;hemi.groundColor.multiplyScalar(mix(1,.45,nt))}

/* ---------- Partikler ---------- */
const NF=phone?900:1700,flP=new Float32Array(NF*3);for(let i=0;i<NF*3;i++)flP[i]=Math.random();
const flG=new THREE.BufferGeometry();flG.setAttribute('position',new THREE.BufferAttribute(flP,3));
const flM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},cam:{value:new V3()},sz:{value:1},amt:{value:0},col:{value:C('#fff')}},vertexShader:'uniform float t,sz,amt;uniform vec3 cam;varying float o;void main(){vec3 p=position*24.;p.y-=t*(.7+position.x*.7);p.x+=sin(t*.7+position.z*40.)*.5+t*.35;p=mod(p-cam,24.)-12.+cam;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;o=step(position.y*.999,amt)*smoothstep(12.,7.,d)*smoothstep(.3,1.2,d);gl_PointSize=clamp(sz*(.6+position.z)/max(d,.1),1.,26.);gl_Position=projectionMatrix*m;}',fragmentShader:'varying float o;uniform vec3 col;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col,o*smoothstep(.5,.12,d)*.9);if(gl_FragColor.a<.01)discard;}'});
const keepA=m=>Object.assign(m,{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});keepA(flM);keepA(roofSnow.ice.material);
const flakes=new THREE.Points(flG,flM);flakes.frustumCulled=false;scene.add(flakes);
const NP=160,pu=[...Array(NP)].map(()=>({a:0})),puI=new THREE.InstancedMesh(ball(.05,6,4),new THREE.MeshStandardMaterial({color:'#fff',roughness:1}),NP);puI.frustumCulled=false;scene.add(puI);let pn=0;
for(let i=0;i<NP;i++)puI.setColorAt(i,C('#fff'));
function puff(p,n,kind){if(!kind&&D().snow<.4&&n>5)n=4;for(let i=0;i<n;i++){const a=Math.random()*TAU,v=rnd(.4,1.8),q=pu[pn];Object.assign(q,{x:p.x,y:p.y+.06,z:p.z,vx:Math.cos(a)*v,vy:rnd(.6,2.3),vz:Math.sin(a)*v,a:1,s:rnd(.4,1.1),g:kind?1.4:5});puI.setColorAt(pn,C(kind?(i%2?'#e2551a':'#7a6446'):'#f4f7fc'));pn=(pn+1)%NP}puI.instanceColor.needsUpdate=true}
/* pipe-røyk */
const smokeT=TX.dot,smoke=[...Array(12)].map((_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeT,color:'#e6dcd8',transparent:true,opacity:.2,depthWrite:false}));s.k=i/12;keepA(s.material);scene.add(s);return s});
/* skygge-flekk rett under fuglen, viser hvor høyt den er */
const blob=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:TX.dot,color:'#14294a',transparent:true,opacity:.4,depthWrite:false}));keepA(blob.material);scene.add(blob);

/* ---------- Dyr i scenen ---------- */
const robin=bird(ROBIN),other=bird({...ROBIN,k:.96}),hk=bird(HAWK),kat=makeCat();
const seedM=inst(ball(.03,8,6),mat({color:'#2b2521',roughness:.4}),SEED.flatMap(()=>[0,1,2,3].map(()=>new THREE.Matrix4())),scene,false);
const wormG=()=>{const g=new THREE.Group();const m=mat({color:'#c96f66',roughness:.35});g.seg=[...Array(8)].map((_,i)=>{const q=mesh(ball(.036-.0018*i,10,8),m,g);return q});scene.add(g);return g},wormM=[wormG(),wormG(),wormG(),wormG(),wormG()];
const A={open:0,ph:0,pitch:0,hy:0,hyT:0,look:0,roll:0};
function poseBird(o,b,T,{moving=0,vy=0,air=0,sing=0,peck=0},st,dt){st.open=mix(st.open,air,Math.min(1,dt*9));const flapping=air&&(vy>-.4||st.beat>0);st.amp=mix(st.amp||0,flapping?1:.12,Math.min(1,dt*6));st.ph+=dt*(flapping?(vy>1?30:23):5);
  st.look-=dt;if(st.look<0){st.look=rnd(.5,2.2);st.hyT=air?0:rnd(-.75,.75);st.hpT=air?0:rnd(-.12,.18)}st.hy=mix(st.hy,st.hyT||0,Math.min(1,dt*14));st.hp=mix(st.hp||0,st.hpT||0,Math.min(1,dt*12));
  st.pitch=mix(st.pitch,air?clamp(.68-vy*.07,.3,1.05):peck>0?.75*Math.sin(peck/.3*Math.PI):-.02-sing*.12,Math.min(1,dt*(peck?22:8)));
  o.pose({open:st.open,flap:Math.sin(st.ph)*.85*st.amp+.1,pitch:st.pitch,hy:st.hy,hp:air?-st.pitch*.72:st.hp-sing*.4+Math.sin(T*40)*.04*sing,fan:air?mix(.35,.9,vy<-1?1:0):.05,sing:sing*(.5+.5*Math.sin(T*46)),tail:air?0:Math.max(0,Math.sin(T*1.7+3))**12*.5,dy:0})}
const R2S={open:0,ph:0,pitch:0,hy:0,look:0},HS={open:1,ph:0,pitch:.9,hy:0,look:9};

let snapCam=true;const camP=new V3(),camT=new V3(),tv=new V3();
function camera(dt,T){const b=S.b,w=innerWidth,h=innerHeight,wide=w>720&&w>h;
  if(S.mode==='play'||S.mode==='pause'){const ds=b.on?2.25:3.1;S.cd=mix(S.cd||ds,ds,Math.min(1,dt*2.2));const f=Math.cos(S.cp);tv.set(b.x-Math.sin(S.cy)*f*S.cd,b.y+.42+Math.sin(S.cp)*S.cd,b.z-Math.cos(S.cy)*f*S.cd);
    const lx=tv.x-HOUSE.x,lz=tv.z-HOUSE.z;if(Math.abs(lx)<HOUSE.w+.5&&Math.abs(lz)<HOUSE.d+.5&&tv.y<roofY(lz)+.7){const Y=roofY(lz)+.8;if(b.y>HOUSE.eave-1)tv.y=Y;else{const ox=HOUSE.w+.5-Math.abs(lx),oz=HOUSE.d+.5-Math.abs(lz);if(ox<oz)tv.x+=Math.sign(lx)*ox;else tv.z+=Math.sign(lz)*oz}}
    tv.y=Math.max(tv.y,ground(tv.x,tv.z)+.28);camP.lerp(tv,snapCam?1:1-Math.exp(-dt*7));tv.set(b.x+Math.sin(S.cy)*.8,b.y+.34,b.z+Math.cos(S.cy)*.8);camT.lerp(tv,snapCam?1:1-Math.exp(-dt*12));snapCam=false}
  else{/* nærbilde på rogna */const a=1.13+Math.sin(T*.13)*.16*(calm?0:1),r=wide?1.78:2.2;tv.set(HERO[0]+Math.sin(a)*r,HERO[1]+.30,HERO[2]+Math.cos(a)*r);camP.copy(tv);const off=wide?-.46:0;camT.set(HERO[0]+Math.cos(a)*off,HERO[1]+(wide?.27:-.38),HERO[2]-Math.sin(a)*off);snapCam=true}
  camr.position.copy(camP);if(S.shake)camr.position.add(tv.set(Math.sin(T*71),Math.sin(T*83),0).multiplyScalar(S.shake*.12));camr.lookAt(camT)}

/* ---------- Merker på skjermen ---------- */
const mk=[...Array(9)].map(()=>{const e=document.createElement('div');$('marks').append(e);return e}),pv=new V3();
function marks(){if($('marks').hidden)return;const L=[],b=S.b,far=(p,n,c)=>{const d=Math.hypot(p.x-b.x,p.z-b.z);if(d>4)L.push([p.x,p.y,p.z,n,c||'',1])};
  if(S.t>.84){for(const h of HIDE)if(h.nest)far({x:h.x,y:h.y+(h.r>2?2:1),z:h.z},h.name,'home')}
  else if(S.hawk.st==='away'){if(S.berries.length)far({x:ROW.x,y:ROW.y+5.4,z:ROW.z},'Rognebær');if(S.seeds.some(q=>q))far({x:FEED.x,y:FEED.y+1.7,z:FEED.z},'Frø');if(S.worms.length)far({x:S.worms[0].x,y:S.worms[0].y+1.2,z:S.worms[0].z},'Mark')}
  else{const h=[...HIDE].sort((p,q)=>D3(p,b)-D3(q,b))[0];if(D3(h,b)>h.r)L.push([h.x,h.y+1.3,h.z,'Gjem deg her','home',1]);L.push([S.hawk.x,S.hawk.y+.8,S.hawk.z,'Hauk','bad',1])}
  const c=S.cat;if(c.st!=='away'&&Math.hypot(c.x-b.x,c.z-b.z)<11&&b.y-ground(b.x,b.z)<3)L.push([c.x,ground(c.x,c.z)+1.35,c.z,c.st==='crouch'?'Den hopper!':'Katt','bad',1]);
  if(S.rival&&S.rival.st==='sit'&&!S.love)L.push([S.rival.x,S.rival.y+.8,S.rival.z,D().mate?'Syng for den':'Rival','',1]);
  for(const p of toast)L.push([p.x,p.y+(1-p.a)*.7,p.z,p.s,p.bad?'pop bad':'pop',p.a]);
  const W=innerWidth,H=innerHeight;mk.forEach((e,i)=>{const m=L[i];if(!m){e.style.opacity=0;return}pv.set(m[0],m[1],m[2]).project(camr);let x=pv.x,y=pv.y;if(pv.z>1){x=-x*9||9;y=-.2}const ed=Math.abs(x)>.86||Math.abs(y)>.72;x=clamp(x,-1+130/W,1-130/W);y=clamp(y,-.45,W<640?.52:.72);if(ed&&m[4].startsWith('pop')){e.style.opacity=0;return}
    if(e.textContent!==m[3])e.textContent=m[3];e.className=m[4];e.style.opacity=Math.min(1,m[5]*1.6);e.style.transform=`translate(${(x*.5+.5)*W}px,${(.5-y*.5)*H+(ed?i*32:0)}px) translate(-50%,-50%)`})}
function hud(){if($('hud').hidden)return;const v=Math.max(0,Math.round(S.warm)),n=D().night||0,q=clamp(S.t,0,1);$('fill').style.width=v+'%';$('fill').className=v>n?'ok':'';$('need').style.left=n+'%';$('num').textContent=v;$('date').textContent=D().date;$('dot').setAttribute('cx',6+72*q);$('dot').setAttribute('cy',25-78*q*(1-q));$('sing').disabled=S.rest>0;$('hid').hidden=!hiding()}

/* ---------- Bilde ---------- */
let last=0,slow=0,nf=0,snowV=1;const m4=new THREE.Matrix4();
function render(dt,T){const d=D(),play=S.mode==='play'||S.mode==='pause',win=S.mode==='win',t=S.mode==='night'?1.3:S.mode==='lost'?Math.min(S.t,1.2):S.t;
  U.uTime.value=calm?0:T;light=snapCam?t:mix(light,t,Math.min(1,dt*3));lighting(light);
  U.uSnow.value=d.snow;U.uGreen.value=win?1:clamp((.72-d.snow)*.5,0,.3);roofSnow.visible=d.snow>.4;roofSnow.scale.y=1;roofSnow.ice.visible=d.snow>.25;drifts.visible=d.snow>.4;lantern.visible=d.snow>.4;for(const l of leaves)l.visible=win;flowers.visible=win;grassM.color.set(win?'#6f9a3a':'#c4a468');
  const B=play?S.b:{x:HERO[0],y:HERO[1],z:HERO[2],yaw:1.13-.62,on:1,vy:0,vx:0,vz:0,hop:0};
  robin.root.visible=S.mode!=='night'&&!(S.hurt>0&&play&&Math.sin(T*30)>.5);const hopY=B.on?Math.abs(Math.sin(B.hop||0))*.14:0;robin.root.position.set(B.x,B.y+hopY,B.z);
  const yr=Math.atan2(Math.sin(B.yaw-(A.y0??B.yaw)),Math.cos(B.yaw-(A.y0??B.yaw)))/Math.max(dt,.008);A.y0=B.yaw;A.roll=mix(A.roll,B.on?0:clamp(-yr*.2,-.7,.7),Math.min(1,dt*6));robin.root.rotation.set(0,B.yaw,A.roll);
  poseBird(robin,B,T,{vy:B.vy,air:B.on?0:1,sing:(play&&S.song>0)||(win&&Math.sin(T*.8)>.1)?1:0,peck:S.peck||0},A,dt);
  robin.root.scale.setScalar(1);
  const r=S.rival;let ov=!!(r&&r.st!=='away'&&play);if(ov){other.root.position.set(r.x,r.y,r.z);other.root.rotation.y=r.yaw;poseBird(other,r,T,{vy:r.st==='sit'?0:1,air:r.st==='sit'?0:1,sing:S.love&&Math.sin(T*.9)>.3?1:0},R2S,dt)}
  else if(win&&S.love){const p=[ROW.x+rowT.mate.x,ROW.y+rowT.mate.y,ROW.z+rowT.mate.z];ov=true;other.root.position.set(...p);other.root.rotation.y=.9;poseBird(other,r,T,{},R2S,dt)}other.root.visible=ov;
  const k=S.hawk;hk.root.visible=!!(k&&k.st!=='away'&&play);if(hk.root.visible){hk.root.position.set(k.x,k.y-.5,k.z);hk.root.rotation.set(0,Math.atan2(k.vx,k.vz),0);poseBird(hk,k,T,{vy:k.st==='warn'?-.6:k.vy*.12,air:1},HS,dt)}
  const c=S.cat;kat.root.visible=!!(c&&c.st!=='away'&&play);if(kat.root.visible){kat.root.position.set(c.x,ground(c.x,c.z)+c.y,c.z);kat.root.rotation.y=c.yaw;c.cr=mix(c.cr||0,c.st==='crouch'?1:0,Math.min(1,dt*9));kat.pose({crouch:c.cr,walk:c.walk,leap:c.st==='leap',sit:c.st==='sit',pitch:c.st==='leap'?-c.vy*.07:0},T)}
  const on=S.berries||BERRY.map((_,i)=>i);berryMesh.forEach((m,i)=>{m.visible=!win&&on.includes(i);m.rotation.z=calm?0:Math.sin(T*1.6+i)*.07});
  (S.seeds||[1,1,1,1,1]).forEach((s,i)=>{for(let j=0;j<4;j++){m4.makeScale(s?1:0,s?.55:0,s?1.5:0);m4.setPosition(SEED[i][0]+Math.sin(j*2.1)*.05,SEED[i][1],SEED[i][2]+Math.cos(j*2.1)*.05);seedM.setMatrixAt(i*4+j,m4)}});seedM.instanceMatrix.needsUpdate=true;
  wormM.forEach((g,i)=>{const w=play&&(S.worms||[])[i];g.visible=!!w;if(w){const u=clamp(w.a*2,0,1)*clamp((13-w.a)*2,0,1);g.position.set(w.x,w.y,w.z);g.seg.forEach((q,j)=>{const h=j*.042*u;q.position.set(Math.sin(T*3+j*.5+i)*.02*j,h+.01,Math.cos(T*2.3+j*.6)*.016*j)})}});
  for(let i=0;i<NP;i++){const p=pu[i];if(p.a>0){p.a-=dt*1.25;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;m4.makeScale(p.s*Math.max(0,p.a),p.s*Math.max(0,p.a),p.s*Math.max(0,p.a));m4.setPosition(p.x,p.y,p.z)}else m4.makeScale(0,0,0);puI.setMatrixAt(i,m4)}puI.instanceMatrix.needsUpdate=true;
  for(const s of smoke){const q=(s.k+T*.05)%1;s.position.set(HOUSE.x-1.8+q*q*2.6+Math.sin(q*7+s.k*9)*.2,HOUSE.ridge+1.2+q*4.4,HOUSE.z-.5+q*.6);s.scale.setScalar(.5+q*2.3);s.material.opacity=.24*Math.sin(q*Math.PI)*(win?.3:1);s.material.color.copy(U.uFog.value).lerp(C('#fff'),.35)}
  camera(dt,T);
  const g=play?ground(B.x,B.z):0;blob.visible=play;if(play){const F=floorAt(B.x,B.z,B.y);blob.position.set(B.x,F+.06,B.z);blob.scale.setScalar(.42+Math.min(.5,(B.y-F)*.06));blob.material.opacity=.42*clamp(1.15-(B.y-F)*.1,.25,1)}
  sky.position.copy(camr.position);const foc=play?tv.set(B.x+Math.sin(S.cy)*7,0,B.z+Math.cos(S.cy)*7):tv.set(HERO[0],HERO[1]-1.5,HERO[2]),ex=play?21:7,ld=U.uSun.value.clone();ld.y=Math.max(ld.y,.13);ld.normalize();if(sun.shadow.camera.right!==ex){const q=sun.shadow.camera;q.left=q.bottom=-ex;q.right=q.top=ex;q.near=1;q.far=150;q.updateProjectionMatrix()}
  const st=ex*2/2048*8;foc.set(Math.round(foc.x/st)*st,foc.y,Math.round(foc.z/st)*st);sun.target.position.copy(foc);sun.position.copy(foc).addScaledVector(ld,75);fill.position.copy(camr.position);fill.target.position.copy(camT);
  flM.uniforms.t.value=calm?0:T;flM.uniforms.cam.value.copy(camr.position);flM.uniforms.amt.value=win?0:d.fall;flM.uniforms.sz.value=innerHeight*scale*.052;flM.uniforms.col.value.copy(U.uGlow.value).lerp(C('#fff'),.55).multiplyScalar(mix(1.1,.35,smooth(.95,1.2,light)));
  R3.setRenderTarget(main);R3.clear();R3.render(scene,camr);
  pBright.uniforms.t.value=main.texture;pBright.uniforms.px.value.set(1/main.width,1/main.height);run(pBright,b1);const bl=(a,b)=>{pBlur.uniforms.t.value=a.texture;pBlur.uniforms.d.value.set(1/a.width,0);run(pBlur,b);pBlur.uniforms.t.value=b.texture;pBlur.uniforms.d.value.set(0,1/a.height);run(pBlur,a)};bl(b1,b2);
  pBlur.uniforms.t.value=b1.texture;pBlur.uniforms.d.value.set(1/b1.width,0);run(pBlur,c1);bl(c1,c2);bl(c1,c2);
  const o=pOut.uniforms;pPaint.uniforms.t.value=main.texture;pPaint.uniforms.px.value.set(scale/main.width*Math.max(1,innerHeight/700),scale/main.height*Math.max(1,innerHeight/700)).multiplyScalar(1);pPaint.uniforms.soft.value=play?0:1.1;run(pPaint,pt);o.t.value=pt.texture;o.a.value=b1.texture;o.b.value=c1.texture;o.hurt.value=play?clamp(S.hurt-1.4,0,1):0;o.cold.value=play?smooth(24,4,S.warm):0;run(pOut,null)}
function frame(now){const raw=(now-last)/1000||0,dt=Math.min(.05,raw);last=now;
  if(S.mode==='play'){update(dt);if(sayT>0&&(sayT-=dt)<=0)$('say').classList.remove('on');for(const p of toast)p.a-=dt*.85;toast=toast.filter(p=>p.a>0)}
  if(S.mode!=='pause'||nf%6===0)render(S.mode==='pause'?0:dt,now/1000);marks();hud();
  /* senk oppløsningen hvis maskinen sliter */
  if(++nf>40&&raw<.5){slow=mix(slow,raw,.04);if(slow>.027&&scale>.7){scale=Math.max(.7,scale*.82);slow=.012;nf=0;size()}}
  requestAnimationFrame(frame)}
function boot(d){const s=d&&d.S;if(s&&(s.mode==='play'||s.mode==='pause')&&s.b&&'z'in s.b){S=s;S.mode='play';closePanel();togglePause()}else if(s&&s.mode==='night'){S=s;S.day++;newDay();togglePause()}else $('best').textContent=bestText();requestAnimationFrame(frame)}
size();muteLabel();
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));if(hot?.ready)hot.ready(boot);else boot(hot?.data);
