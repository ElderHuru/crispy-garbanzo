/* Spillreglene: dagene, flukten, maten og fiendene. Filen tegner ingenting. Den melder fra med emit(), så lyd og bilde kan svare. */

/* ---------- Dagene ---------- */
/* len = dagslys i sekunder, night = varmen natten koster i grana. wx beskriver været for bildet, resten er for reglene */
const DAYS=[
 {date:'21. desember',name:'Vintersolverv',temp:-6,len:92,night:24,cat:.46,worm:[17,0],stock:12,sheaf:12,goal:['berry',4,'Spis fire biter rognebær'],
  text:'Årets korteste dag. De fleste rødstruper har dratt sørover, men du ble igjen i hagen.',tip:'Spis så mye du kan før sola går ned. Så finner du et lunt sted å sove.',
  wx:{depth:.75,over:.04,sun:.24,cover:.40,tall:1,seed:.2,mist:.16,jul:1,fall:0,wind:.14,aurora:.25}},
 {date:'5. januar',name:'Stille snøfall',temp:-4,len:88,night:27,cat:.6,rival:.16,worm:[18,0],stock:12,sheaf:12,goal:['rival',1,'Syng bort rivalen'],
  text:'Det har snødd i hele natt. En annen rødstrupe har oppdaget fuglebrettet ditt.',tip:'Rødstruper deler ikke mat om vinteren. Sett deg i nærheten, vent til rivalen er ferdig, og syng tilbake.',
  wx:{depth:.92,over:.72,sun:.26,cover:.78,tall:.8,seed:.5,mist:.26,jul:1,fall:.42,wind:.16}},
 {date:'20. januar',name:'Sprengkulde',temp:-19,len:88,night:34,cat:.55,hawk:[.30,.72],rival:.45,worm:[20,0],stock:14,goal:['dodge',1,'Kom deg unna spurvehauken'],
  text:'Snøen knirker, og pusten fryser. Når meisene letter på én gang, er spurvehauken i nærheten.',tip:'Hauken er raskere enn deg, men du svinger krappere. I en busk eller i grana mister den deg av syne.',
  wx:{depth:1,over:0,sun:.29,cover:.24,tall:.7,seed:.62,mist:.34,fall:.05,wind:.05,aurora:1}},
 {date:'4. februar',name:'Snøstorm',temp:-9,len:84,night:36,worm:[13,0],stock:6,wind:3.1,goal:['warm',6,'Varm deg på skorsteinen'],
  text:'Vinden river i fjærene, og fuglebrettet er nesten føket igjen. Katt og hauk holder seg inne.',tip:'Hold deg lavt og i le av huset. På skorsteinen stiger varm luft opp fra ovnen.',
  wx:{depth:1.15,over:1,sun:.33,cover:.9,tall:.8,seed:.1,mist:.62,fall:1,wind:1}},
 {date:'18. februar',name:'Mildvær',temp:3,len:92,night:26,cat:.34,rival:.2,worm:[7,16],stock:10,goal:['worm',3,'Finn tre meitemarker'],
  text:'Det drypper fra taket, og tåka ligger over jordet. Komposten damper.',tip:'Varmen lokker meitemarken opp i komposten. Land på haugen og hopp bort til den.',
  wx:{depth:.72,over:.58,sun:.38,cover:.66,tall:.7,seed:.8,mist:.55,wet:.8,fall:0,wind:.22}},
 {date:'4. mars',name:'Sol på skaren',temp:-3,len:94,night:31,cat:.25,hawk:[.22,.55,.80],rival:.4,worm:[9,14],stock:9,goal:['kinds',3,'Smak på tre slags mat'],
  text:'Sola varmer igjen, og snøen siger sammen. Bærene er snart slutt.',tip:'Se etter edderkopper i vedstabelen og under takene. Både katten og hauken er ute i dag.',
  wx:{depth:.46,over:0,sun:.47,cover:.46,tall:1.1,seed:.35,mist:.12,wet:.25,fall:0,wind:.2}},
 {date:'20. mars',name:'Vårjevndøgn',temp:4,len:98,night:25,cat:.4,hawk:[.34,.70],mate:1,worm:[9,7],stock:8,goal:['love',1,'Syng sammen med den nye'],
  text:'Dag og natt er like lange. På grindstolpen sitter en rødstrupe du ikke kjenner.',tip:'Den er ikke en rival. Sett deg i nærheten og svar når den synger.',
  wx:{depth:.22,over:.08,sun:.56,cover:.50,tall:1.2,seed:.9,mist:.16,wet:.45,green:.12,fall:0,wind:.24}}];
const SPRING={date:'April',name:'Våren er her',temp:11,len:120,night:0,worm:[8,5],stock:8,wx:{depth:0,over:0,sun:.74,cover:.52,tall:1.3,seed:.42,mist:.06,green:1,spring:1,fall:0,wind:.26}};
const LEVEL={rolig:{harm:.55,night:.74,drain:.78,food:1.2},vanlig:{harm:1,night:1,drain:1,food:1},streng:{harm:1.3,night:1.14,drain:1.14,food:.92}};

/* ---------- Steder ---------- */
/* skjulesteder: buskene, grana, fuglekassen og under trappetaket. q = hvor mye av nattens kostnad stedet gir */
for(const b of BUSH)PERCH.push({x:b.x+.12,y:b.g+.40,z:b.z+.05,cover:1},{x:b.x-.38,y:b.g+.34,z:b.z-.22,cover:1});
const PORCH={x:HOUSE.x+1.05,z:HOUSE.z+HOUSE.d+.75};
const HIDE=[{id:'kasse',name:'Fuglekassen',x:NEST.x,y:NEST.y,z:NEST.z,sleep:1,q:.80,r:.30},{id:'gran',name:'Grana',x:SPR.x,y:SPR.y,z:SPR.z,sleep:1,q:1,r:2.1},
 ...BUSH.map((b,i)=>({id:'busk'+i,name:'Busken',x:b.x,y:b.g+.5,z:b.z,sleep:1,q:1.22,r:1})),{id:'tak',name:'Trappetaket',x:PORCH.x,y:1.4,z:PORCH.z,q:0,r:1}];
function hideAt(p){const y=p.y+.08;for(const h of HIDE){const dx=p.x-h.x,dz=p.z-h.z,d=Math.hypot(dx,dz);
   if(h.id==='kasse'){if(d<.34&&Math.abs(y-h.y-.1)<.34)return h}else if(h.id==='gran'){const u=(y-SPR.g)/SPR.h;if(u>.05&&u<.75&&d<(1-u)*.235*SPR.h)return h}
   else if(h.id==='tak'){if(Math.abs(dx)<.86&&Math.abs(dz)<.85&&y<2.4)return h}else if(d<1.06&&y<h.y+.42)return h}return null}
/* sprekker der edderkopper overvintrer */
const CREV=(()=>{const s=(x,y,z)=>{const p=put(local(SHED),x,y,z);return{x:p.x,y:p.y,z:p.z}},hx=HOUSE.x+HOUSE.w;return[s(-1.15,1.72,.98),s(-.2,.95,1.0),{x:hx+.80,y:.72,z:HOUSE.z-1.7},{x:hx+.78,y:.98,z:HOUSE.z+1.1},{x:PORCH.x-.78,y:2.18,z:PORCH.z+.45},{x:HOUSE.x-2.2,y:.40,z:HOUSE.z+HOUSE.d+.62},{x:COMP.x-.70,y:COMP.g+.55,z:COMP.z+.72}]})();
const heap=(x,z)=>{const d=Math.hypot(x-COMP.x,z-COMP.z)/.62;return d<1?COMP.y-.10+.245*Math.sqrt(1-d*d):0};
const TREEAPPLE=appT.sit.filter((_,i)=>i%5===2).slice(0,9).map(s=>({x:s.x+.02,y:s.y-.09,z:s.z}));
const perchY=p=>p.y+(p.cap&&depth>.18?p.cap*clamp(depth*1.15,0,1):0);
const perchOK=p=>!(p.nek&&!NEK.mesh.visible)&&!(p.snow&&depth<p.snow)&&!(p.man&&depth<.32);
/* flaten under et punkt: tak, fuglebrett, komposthaug eller bakke */
const shedL=(x,z)=>{const c=Math.cos(SHED.ry),s=Math.sin(SHED.ry),dx=x-SHED.x,dz=z-SHED.z;return[dx*c-dz*s,dx*s+dz*c]};
const shedY=lz=>SHED.g+2.47+lz*.155+(depth>.3?.17*Math.min(1,depth):0);
function floorAt(x,z,y){const lx=x-HOUSE.x,lz=z-HOUSE.z;if(Math.abs(lx)<HOUSE.w+.42&&Math.abs(lz)<HOUSE.d+.5){const r=roofY(lz)+.08+roofT;if(y>r-.35)return r}
  if(Math.abs(x-PORCH.x)<1.2&&z>HOUSE.z+HOUSE.d&&z<PORCH.z+.85){const r=3.12-Math.abs(x-PORCH.x)*.575;if(y>r-.25)return r}
  const[sx,sz]=shedL(x,z);if(Math.abs(sx)<2.05&&Math.abs(sz)<1.55&&y>shedY(sz)-.35)return shedY(sz);
  if(Math.abs(x-FEED.x)<.36&&Math.abs(z-FEED.z)<.27&&y>FEED.y-.08&&y<FEED.y+.3)return FEED.y+.02;
  const g=ground(x,z),h=heap(x,z);return h>g&&y>h-.25?h:g}

/* ---------- Tilstand ---------- */
const IN={x:0,y:0,up:0,dn:0,look:0}; // fylles av ui.js
let S={mode:'title',day:0,t:.40,warm:60,level:'vanlig'};
const today=()=>S.mode==='win'||S.day>6?SPRING:DAYS[S.day],lv=()=>LEVEL[S.level]||LEVEL.vanlig;
const nightCost=(q=1)=>Math.round((today().night||0)*lv().night*q);
const perchAt=i=>{const p=PERCH[i];return{x:p.x,y:perchY(p),z:p.z}};
const HEROI=PERCH.findIndex(p=>p.mark==='hero'),MATEI=PERCH.findIndex(p=>p.mark==='mate'),GATEI=PERCH.findIndex(p=>Math.abs(p.x+10.4)<.01&&Math.abs(p.z-17)<.01);
const bird0=i=>{const p=perchAt(i);return{...p,vx:0,vy:0,vz:0,yaw:HANG-.62,air:0,on:i,hop:0,peck:0,sing:0,free:0,home:null,land:0,sp:0}};
function newGame(level='vanlig'){S={mode:'morning',day:0,level,warm:58,eaten:0,hits:0,songs:0,dodges:0,love:0,done:[],kinds:{},fruit:BERRY.map(()=>2),apple:TREEAPPLE.map(()=>3),bed:HEROI,told:{}};dawn()}
/* morgenen: hagen gjøres klar, men dagen starter først når spilleren vil */
function dawn(){const d=today(),j=d.wx.jul;Object.assign(S,{mode:'morning',t:0,clock:0,nest:0,rest:0,hurt:0,slow:0,answer:0,eatT:0,b:bird0(S.bed),cy:null,cp:.20,
   seeds:[1,1,1,1,1,1],stock:d.stock,seedT:2,sheaf:j?d.sheaf:0,worms:[],wormT:[rnd(2,5),rnd(3,7)],bugs:CREV.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,S.day>4?4:3).map(i=>({i,a:rnd(0,9)})),
   goal:{k:d.goal?.[0],n:0,ok:0},today:{},flown:0,idle:0,gust:0,
   cat:{x:PORCH.x,z:PORCH.z+1.3,y:0,yaw:0,st:'away',time:0,ph:0,sp:0,vx:0,vy:0,vz:0,gx:0,gz:0,cr:0,aim:null},hawk:{st:'away',n:0,x:0,y:30,z:0,vx:0,vy:0,vz:0,time:0},
   rival:d.mate?{...bird0(GATEI),yaw:0,st:'sit',mot:3,ph:2.5,sing:0,mate:1}:d.rival?{x:26,y:9,z:-24,yaw:0,st:'away',air:0,mot:3,ph:0,sing:0,time:0}:null,flock:flock(d)});emit('dawn')}
function startDay(){S.mode='play';if(S.cy===null||S.cy===undefined)S.cy=S.b.yaw;emit('day')}
const say=(t,bad=0,sec=3.4)=>emit('say',t,bad,sec);
const once=(k,t,bad,sec)=>{if(S.told[k])return;S.told[k]=1;say(t,bad,sec)};
function goal(k,n=1){const g=S.goal,d=today().goal;if(!g||g.ok||g.k!==k)return;g.n=Math.min(d[1],g.n+n);if(g.n>=d[1]){g.ok=1;S.done.push(S.day);S.warm=Math.min(100,S.warm+10);emit('goal',d[2]);emit('pop',S.b,'+10','')}}

/* ---------- Mat ---------- */
const FOOD={berry:5,seed:4,grain:3,apple:3,worm:12,bug:8},KIND={berry:'rognebær',seed:'frø',grain:'korn',apple:'eple',worm:'meitemark',bug:'edderkopp'};
function eat(k,p){const v=Math.round(FOOD[k]*lv().food);S.warm=Math.min(100,S.warm+v);S.eaten++;S.kinds[k]=(S.kinds[k]||0)+1;if(!S.today[k])goal('kinds');S.today[k]=(S.today[k]||0)+1;S.eatT=k==='berry'?.34:.52;S.b.peck=.001;S.peckAt={x:p.x,y:p.y,z:p.z};goal(k);emit('eat',k,p);emit('pop',p,'+'+v,'')}
function food(dt){const b=S.b,d=today(),q={x:b.x,y:b.y+.10,z:b.z};S.eatT=Math.max(0,S.eatT-dt);
  /* fuglebrettet fylles så lenge det er mer i posen */
  S.seedT-=dt;if(S.seedT<0){S.seedT=2.6;const i=S.seeds.indexOf(0);if(i>=0&&S.stock>0){S.seeds[i]=1;S.stock--}}
  for(const[k,at]of[[0,COMP],[1,BED]])if(d.worm[k]&&(S.wormT[k]-=dt)<0){S.wormT[k]=d.worm[k]*rnd(.75,1.25);if(S.worms.length<5){const a=rnd(0,TAU),r=k?0:rnd(.05,.42),x=k?BED.x+rnd(-1.9,1.2):COMP.x+Math.cos(a)*r,z=k?BED.z+rnd(-.65,.65):COMP.z+Math.sin(a)*r;S.worms.push({x,z,y:k?ground(x,z):heap(x,z),a:0,life:k?13:16})}}
  for(const w of S.worms)w.a+=dt;S.worms=S.worms.filter(w=>w.a<w.life);
  if(S.eatT||b.sing>0||S.mode!=='play')return;
  const wi=S.worms.findIndex(w=>w.a>.5&&Math.hypot(w.x-b.x,w.z-b.z)<(b.air?.34:.30)&&Math.abs(w.y-b.y)<.3);if(wi>=0){const w=S.worms.splice(wi,1)[0];eat('worm',w);return}
  let n=-1,m=b.air?.42:.34;S.fruit.forEach((f,i)=>{if(f){const e=D3(BERRY[i],q);if(e<m){m=e;n=i}}});if(n>=0){S.fruit[n]--;emit('fruit',n);eat('berry',BERRY[n]);return}
  n=S.bugs.findIndex(g=>D3(CREV[g.i],q)<.46);if(n>=0){const g=S.bugs.splice(n,1)[0];eat('bug',CREV[g.i]);return}
  n=S.apple.findIndex((f,i)=>f&&D3(TREEAPPLE[i],q)<(b.air?.34:.42));if(n>=0){S.apple[n]--;emit('fruit',-1);eat('apple',TREEAPPLE[n]);return}
  if(Math.abs(b.x-FEED.x)<.62&&Math.abs(b.z-FEED.z)<.55&&b.y>FEED.y-.2&&b.y<FEED.y+.42&&!b.home){const i=S.seeds.indexOf(1);if(i>=0){S.seeds[i]=0;eat('seed',FEED.seed[i]);return}}
  if(S.sheaf>0&&Math.hypot(b.x-NEK.x,b.z-NEK.z)<.34&&Math.abs(b.y-NEK.y-.2)<.4&&!b.home){S.sheaf--;eat('grain',{x:NEK.x,y:NEK.y+.32,z:NEK.z})}}

/* ---------- Flukt, landing og hopping ---------- */
const taken=i=>S.rival&&S.rival.st!=='away'&&S.rival.on===i&&!S.rival.air;
/* sitteplassen fuglen er på vei mot, vises som et merke */
function aimPerch(fx,fz){const b=S.b;let best=-1,bs=1e9;for(let i=0;i<PERCH.length;i++){const p=PERCH[i],dx=p.x-b.x,dz=p.z-b.z;if(Math.abs(dx)>6||Math.abs(dz)>6||!perchOK(p))continue;const y=perchY(p),dy=y-b.y,h=Math.hypot(dx,dz),d=Math.hypot(h,dy);if(d>5.6||dy>1.0||taken(i))continue;
    const dot=h>.3?(dx*fx+dz*fz)/h:1;if(d>1.1&&dot<.35)continue;const s=d*(1.7-dot)+Math.max(0,dy)*1.6-(p.nest||p.cover?(S.t>.88||S.hawk.st!=='away'?1.6:-.6):0)-(p.food?.5:0);if(s<bs){bs=s;best=i}}return best}
function goHome(i){const b=S.b,p=perchAt(i),d=D3(b,p);b.home={i,k:0,T:clamp(d/(3.6+b.sp*.22),.24,1.15),x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz}}
function sitOn(i){const b=S.b,p=PERCH[i],q=perchAt(i);Object.assign(b,q,{vx:0,vy:0,vz:0,air:0,on:i,home:null,land:0,sp:0});if(p.ax!=null){const a=p.ax+Math.PI/2,c=p.ax-Math.PI/2;b.to=Math.abs(angle(a-b.yaw))<Math.abs(angle(c-b.yaw))?a:c}else b.to=b.yaw;S.idle=0;emit('land',b,p)}
function takeOff(vy,dx=0,dz=0){const b=S.b,g=b.on===null&&b.y-ground(b.x,b.z)<.1;Object.assign(b,{air:1,on:null,vy,vx:dx,vz:dz,free:.38,home:null,hop:0,to:null});emit('takeoff',b,g)}
function wind(b){const d=today();if(!d.wind)return[0,0,0];const h=b.y-ground(b.x,b.z);let k=clamp(.16+h*.24,.16,1);/* le bak huset, i skogkanten og i busker */const lx=b.x-HOUSE.x,lz=b.z-HOUSE.z;if(lx>0&&lx<11&&Math.abs(lz)<4.4&&b.y<5)k*=.25;for(const s of BUSH)if(Math.hypot(b.x-s.x,b.z-s.z)<1.8)k*=.3;const w=d.wind*k*(.62+.55*Math.sin(S.clock*.9)*Math.sin(S.clock*.37+1)+.25*Math.sin(S.clock*2.3));return[w,w*.34,k]}
function move(dt){const b=S.b;let mx=IN.x,my=IN.y;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}const go=l>.14&&S.mode!=='night',up=!!IN.up,dn=!!IN.dn;
  if(!IN.look)S.cy-=mx*dt*(b.air?1.65:1.9);const fx=Math.sin(S.cy),fz=Math.cos(S.cy),wx=fx*my-fz*mx,wz=fz*my+fx*mx;b.free=Math.max(0,b.free-dt);if(b.peck)b.peck=b.peck+dt/.40>=1?0:b.peck+dt/.40;b.sing=Math.max(0,b.sing-dt);S.idle=go||up||dn?0:S.idle+dt;
  if(!b.air){b.sp=0;
    if(up||(go&&b.on!==null&&!b.peck)){takeOff(up?3.3:2.3,wx*3.2,wz*3.2);return}
    if(dn&&b.on!==null){takeOff(-.4,fx*1.4,fz*1.4);b.free=.5;return}
    if(b.on!==null){if(b.to!=null)b.yaw=turn(b.yaw,b.to,1-Math.exp(-dt*9));const p=perchAt(b.on);b.y=p.y;return}
    /* hopp på bakken */
    if(go||b.hop>0){if(!b.hop&&go){b.hop=.001;b.hx=wx/l;b.hz=wz/l;b.hl=mix(.16,.36,Math.min(1,l))}if(b.hop){if(go&&b.hop<.34){b.hx=wx;b.hz=wz}const n=b.hop+dt/.27,a=Math.hypot(b.hx,b.hz)||1;b.yaw=turn(b.yaw,Math.atan2(b.hx,b.hz),1-Math.exp(-dt*16));if(n>.34){const v=b.hl/(.27*.66)*dt/a;b.x+=b.hx*v;b.z+=b.hz*v}if(n>=1){b.hop=go?.001:0;b.hx=wx;b.hz=wz;b.hl=.36;emit('hop',b)}else b.hop=n}}
    bump(b,.08);const f=floorAt(b.x,b.z,b.y+.12);if(f<b.y-.22){takeOff(.6,b.hx||0,b.hz||0);return}b.y=f;return}
  S.flown+=dt;
  if(b.home){const h=b.home,p=perchAt(h.i);if(up||(go&&(wx*(p.x-b.x)+wz*(p.z-b.z))<-.2*Math.hypot(p.x-b.x,p.z-b.z)&&h.k<.7)||taken(h.i)){b.home=null;b.land=0;b.free=.45}
    else{h.k+=dt/h.T;const u=Math.min(1,h.k),u2=u*u,u3=u2*u,a=2*u3-3*u2+1,c=u3-2*u2+u,e=-2*u3+3*u2,f=u3-u2,T=h.T,dx=p.x-h.x,dz=p.z-h.z,L=Math.hypot(dx,dz)||1,q=1.1,px=b.x,py=b.y,pz=b.z;
      b.x=a*h.x+c*T*h.vx+e*p.x+f*T*dx/L*q;b.y=a*h.y+c*T*h.vy+e*p.y+f*T*.9;b.z=a*h.z+c*T*h.vz+e*p.z+f*T*dz/L*q;if(dt>0){b.vx=(b.x-px)/dt;b.vy=(b.y-py)/dt;b.vz=(b.z-pz)/dt}b.sp=Math.hypot(b.vx,b.vz);if(L>.15)b.yaw=turn(b.yaw,Math.atan2(p.x-b.x,p.z-b.z),1-Math.exp(-dt*8));b.land=smooth(.30,.85,u);if(h.k>=1)sitOn(h.i);return}}
  /* fri flukt */
  const dive=dn,carry=Math.max(0,b.sp-6.4),want=go?(dive?10.2:up?5.4:6.4+carry*.55):0,k=1-Math.exp(-dt*(go?(b.sp>7?2.3:3.1):1.7));b.vx+=(wx/(l||1)*want*Math.min(1,l*1.1)-b.vx)*k;b.vz+=(wz/(l||1)*want*Math.min(1,l*1.1)-b.vz)*k;b.sp=Math.hypot(b.vx,b.vz);
  const f0=floorAt(b.x,b.z,b.y),h=b.y-f0;let vy=up?3.9+carry*.5:dive?-6.6:go?-.22+carry*.55:-1.75;if(go&&!dive&&!up&&h<.55)vy=Math.max(vy,(.55-h)*5);if(b.y>13)vy=Math.min(vy,(14.5-b.y)*2);b.vy+=(vy-b.vy)*(1-Math.exp(-dt*(vy>b.vy?5.2:4)));
  if(b.sp>.7)b.yaw=turn(b.yaw,Math.atan2(b.vx,b.vz),1-Math.exp(-dt*8));
  const[W,Z]=wind(b);b.x+=(b.vx+W)*dt;b.z+=(b.vz+Z)*dt;b.y+=b.vy*dt;S.gust=W;
  /* hagen har en myk grense: skogkanten snur deg */
  const r=Math.hypot(b.x,b.z),R=S.mode==='free'?46:37;if(r>R-4){const q=(r-R+4)*1.4;b.vx-=b.x/r*q*dt*6;b.vz-=b.z/r*q*dt*6;if(r>R){b.x*=R/r;b.z*=R/r}if(S.mode==='play')once('kant','Ute i skogen finnes det lite mat. Hold deg i hagen.')}
  bump(b,.15);
  /* landing: på en grein når du slipper opp eller treffer den, ellers på bakken */
  const a=S.aim=b.free?-1:aimPerch(b.sp>.6?b.vx/b.sp:fx,b.sp>.6?b.vz/b.sp:fz);
  if(a>=0&&!up){const p=perchAt(a),d=D3(b,p),dir=b.sp>.4?((p.x-b.x)*b.vx+(p.z-b.z)*b.vz)/(b.sp*(Math.hypot(p.x-b.x,p.z-b.z)||1)):1;if((!go&&d<3.6)||(dive&&d<2.6&&dir>.75)||(go&&d<.75&&dir>.8)){goHome(a);return}}
  const f=floorAt(b.x,b.z,b.y+.1);if(b.y<=f+.015){b.y=f;if(!up&&(!go||dive||b.vy<-1)){const v=b.sp;Object.assign(b,{air:0,on:null,vx:0,vy:0,vz:0,land:0,hop:0,sp:0});S.idle=0;emit('ground',b,v)}else b.vy=Math.max(0,b.vy)}
  b.land=!go&&!up&&b.vy<0?smooth(1.1,.15,b.y-f):0}
/* vegger, stammer og snømann er faste */
function bump(b,m){const lx=b.x-HOUSE.x,lz=b.z-HOUSE.z,hw=HOUSE.w+m,hd=HOUSE.d+m;if(Math.abs(lx)<hw&&Math.abs(lz)<hd&&b.y<roofY(lz)-.05){const ox=hw-Math.abs(lx),oz=hd-Math.abs(lz);if(ox<oz)b.x+=Math.sign(lx)*ox;else b.z+=Math.sign(lz)*oz}
  const[sx,sz]=shedL(b.x,b.z),w=1.88+m,q=1.28+m;if(Math.abs(sx)<w&&Math.abs(sz)<q&&b.y<shedY(sz)-.2){const ox=w-Math.abs(sx),oz=q-Math.abs(sz),c=Math.cos(SHED.ry),s=Math.sin(SHED.ry),X=ox<oz?Math.sign(sx)*ox:0,Z=ox<oz?0:Math.sign(sz)*oz;b.x+=X*c+Z*s;b.z+=-X*s+Z*c}
  for(const[t,h,R]of[[ROW,1.9,.19],[BIR,8,.22],[APPLE,1.4,.18],[SPR,7,.20],[MAN,depth>.32?1.4:0,.40]]){const x=b.x-t.x,z=b.z-t.z,d=Math.hypot(x,z)||.001;if(d<R+m&&b.y<t.g+h){b.x=t.x+x/d*(R+m);b.z=t.z+z/d*(R+m)}}}

/* ---------- Sang ---------- */
function sing(){if(S.mode!=='play'&&S.mode!=='free'||S.rest>0||S.b.home)return;const b=S.b,r=S.rival;S.rest=2.1;b.sing=1.5;S.songs=(S.songs||0)+1;if(S.mode==='play')S.warm=Math.max(1,S.warm-1);emit('sing',b);
  if(!r||r.st!=='sit'||S.mode!=='play')return;const d=D3(r,b),good=S.answer>0;S.answer=0;
  if(d>10){say(r.mate?'Fly nærmere, så den hører deg.':'For langt unna. Rivalen hører deg ikke.');return}
  r.ph=Math.max(r.ph,1.7);if(!good){r.mot-=r.mate?0:.34;emit('duel',r,0);once('svar'+(r.mate||''),r.mate?'Vent til den er ferdig, og svar med en gang.':'Du synger i munnen på den. Vent til strofen er ferdig, og svar med en gang.')}
  else{const high=!r.mate&&b.y>r.y+.25;r.mot-=high?1.5:1;emit('duel',r,1);if(high)once('hoy','Den som sitter høyest, vinner fortere.')}
  if(r.mot<=.05){if(r.mate){S.love=1;goal('love');emit('love',r);say('Den svarer deg. Nå er dere to i hagen.',0,5)}else{r.st='flee';r.time=30;r.air=0;trip(r,{x:29,y:9,z:-27},8);goal('rival');emit('flee',r);S.warm=Math.min(100,S.warm+4);say('Rivalen gir seg. Fuglebrettet er ditt.')}}}

/* ---------- Andre fugler flyr i bue fra gren til gren ---------- */
function trip(o,p,v=5.6){const d=D3(o,p);o.f=[o.x,o.y,o.z];o.g=[p.x,p.y,p.z];o.k=0;o.T=Math.max(.4,d/v);let h=.25+d*.07;/* over huset, ikke gjennom */for(let i=1;i<8;i++){const u=i/8,x=mix(o.x,p.x,u)-HOUSE.x,z=mix(o.z,p.z,u)-HOUSE.z;if(Math.abs(x)<HOUSE.w+1&&Math.abs(z)<HOUSE.d+1)h=Math.max(h,(roofY(z)+1.6-mix(o.y,p.y,u))/Math.sin(u*Math.PI))}o.h=h;o.air=1;o.on=null}
function along(o,dt){if(!o.air)return true;const x=o.x,y=o.y,z=o.z;o.k=Math.min(1,o.k+dt/o.T);const u=o.k,e=u<.2?u*u*2.778:u>.8?1-(1-u)*(1-u)*2.778:.1111+(u-.2)*1.2963;o.x=mix(o.f[0],o.g[0],e);o.y=mix(o.f[1],o.g[1],e)+Math.sin(e*Math.PI)*o.h;o.z=mix(o.f[2],o.g[2],e);
  if(dt>0){o.vy=(o.y-y)/dt;o.sp=Math.hypot(o.x-x,o.z-z)/dt}if(o.sp>.5)o.yaw=turn(o.yaw,Math.atan2(o.x-x,o.z-z),1-Math.exp(-dt*9));o.land=smooth(.84,.98,u);if(u>=1){o.air=0;o.land=0;o.sp=0;o.vy=0;return true}return false}
const perchTrip=(o,i,v)=>{trip(o,perchAt(i),v);o.dst=i},settle=o=>{if(o.dst!=null){o.on=o.dst;const p=PERCH[o.dst];if(p.ax!=null){const a=p.ax+Math.PI/2;o.yaw=Math.abs(angle(a-o.yaw))<1.57?a:a-Math.PI}o.dst=null}};
const FEEDI=PERCH.map((p,i)=>p.food&&!p.nek?i:-1).filter(i=>i>=0);
function rival(dt){const r=S.rival;if(!r)return;const b=S.b;r.sing=Math.max(0,r.sing-dt);if(!along(r,dt))return;settle(r);
  if(r.st==='away'){if(!r.mate&&(r.time?(r.time-=dt)<=0:S.t>today().rival)&&S.t<.9){r.st='come';r.time=0;r.mot=3;perchTrip(r,FEEDI[1],7);say('En fremmed rødstrupe tar fuglebrettet.',1);emit('rival')}return}
  if(r.st==='flee'){r.st='away';return}if(r.st==='come'){r.st='sit';r.ph=1.4;r.eat=2.4}
  if(r.mate&&S.love){/* følger etter deg */r.wait=(r.wait||0)-dt;if(D3(r,b)>5&&!b.air&&r.wait<0){let n=-1,m=9;PERCH.forEach((p,i)=>{if(perchOK(p)&&i!==b.on){const e=Math.hypot(p.x-b.x,perchY(p)-b.y,p.z-b.z);if(e>.3&&e<m){m=e;n=i}}});if(n>=0){perchTrip(r,n,6.5);r.wait=2}}if(r.wait<-7){r.wait=rnd(-1,1);r.sing=1.5;emit('other',r,1)}return}
  if(D3(r,b)<9)r.yaw=turn(r.yaw,Math.atan2(b.x-r.x,b.z-r.z),1-Math.exp(-dt*3));
  r.ph-=dt;if(r.ph<0){r.ph=r.mate?5.2:4.6;r.sing=1.5;S.answer=0;r.due=1.5;emit('other',r,D3(r,b)<14?1:.4)}
  if(r.due&&(r.due-=dt)<=0){r.due=0;S.answer=1.5}S.answer=Math.max(0,S.answer-dt);
  if(r.mate)return;r.eat-=dt;if(r.eat<0){r.eat=3;const i=S.seeds.lastIndexOf(1);if(i>=0){S.seeds[i]=0;r.peck=.001}}if(r.peck)r.peck=r.peck+dt/.4>1?0:r.peck+dt/.4;
  r.snap=Math.max(0,(r.snap||0)-dt);if(!r.snap&&D3(r,b)<.75){r.snap=2.4;hurt(6,'Rivalen hakker etter deg. Syng den bort!',1);emit('snap',r)}}

/* meiser og dompaper: hvis de letter samtidig, er hauken på vei */
const FLOCKP=PERCH.map((p,i)=>i).filter(i=>{const p=PERCH[i];return i!==HEROI&&i!==MATEI&&(p.food||p.bush||(p.branch&&(D3(p,{x:ROW.x,y:p.y,z:ROW.z})<3||Math.abs(p.x-APPLE.x)<2.5)&&p.y<6))});
function flock(d){if(d.wind)return[];const n=d===SPRING?['tit','tit','bull']:['tit','bull','tit','bullf','tit'];return n.map((k,i)=>({k,...bird0(FLOCKP[(i*37+11)%FLOCKP.length]),yaw:rnd(0,TAU),wait:rnd(1,8),sing:0}))}
function company(dt){for(const o of S.flock||[]){if(o.gone>0){o.gone-=dt;if(o.gone<=0&&S.hawk.st==='away')perchTrip(o,pick(FLOCKP),6);else if(o.gone<=0)o.gone=2}
   const was=o.air;if(!along(o,dt))continue;if(was)settle(o);if(o.gone>0)continue;if(o.peck)o.peck=o.peck+dt/.4>1?0:o.peck+dt/.4;else if(o.on!=null&&PERCH[o.on].food&&Math.random()<dt*.8)o.peck=.001;
   o.wait-=dt;const b=S.b,c=S.cat;if(o.wait<0||(b&&D3(o,b)<.45)||(c.st!=='away'&&Math.hypot(c.x-o.x,c.z-o.z)<2&&o.y<1.6)){o.wait=rnd(4,13);for(let t=0;t<6;t++){const i=pick(FLOCKP);if(perchOK(PERCH[i])&&(!b||D3(PERCH[i],b)>.8)&&!S.flock.some(q=>q!==o&&(q.on===i||q.dst===i))){perchTrip(o,i,6);break}}}}}
function scatter(){let n=0;for(const o of S.flock){if(o.gone>0)continue;const a=rnd(0,TAU);o.dst=null;trip(o,{x:Math.cos(a)*38,y:rnd(6,11),z:Math.sin(a)*38},9);o.gone=rnd(14,20);n++}emit('scatter',n)}

/* ---------- Fiender ---------- */
function hurt(n,why,soft){if(S.hurt>0||S.mode!=='play')return;const b=S.b;n=Math.round(n*lv().harm);S.hurt=soft?1.2:2.4;S.warm-=n;emit('hurt',b,n,soft);emit('pop',b,'−'+n,'bad');if(!soft){S.hits++;const a=b.yaw+Math.PI;takeOff(4.2,Math.sin(a)*2,Math.cos(a)*2);b.free=.8}S.why=why;S.whyT=S.clock;say(why,1)}
function nearMiss(k){S.slow=.5;S.dodges++;goal('dodge');emit('near',k)}
const CATGO=[[BED.x-3,BED.z-1.6],[FEED.x+.8,FEED.z+1.2],[ROW.x-1.2,ROW.z+1.4],[-5,1.2],[APPLE.x-1,APPLE.z+1.4],[COMP.x-1.4,COMP.z+1],[-9.4,9],[6,.5]];
function cat(dt,hid){const c=S.cat,b=S.b,d=today(),dx=b.x-c.x,dz=b.z-c.z,ds=Math.hypot(dx,dz),alt=b.y-ground(b.x,b.z),low=alt<1.25&&!hid,prey=low&&!(b.air&&alt>.7);c.time-=dt;c.aim=null;
  if(c.st==='away'){if(d.cat&&S.t>d.cat&&S.t<.93&&!c.gone){Object.assign(c,{x:PORCH.x,z:PORCH.z+1.4,yaw:0,st:'walk',time:0,gx:-10.4,gz:-3});emit('cat');once('katt','Katten er ute. Den når deg bare når du er nær bakken.',1,4.5)}return}
  const go=(v,x,z,q=3)=>{const a=Math.atan2(x-c.x,z-c.z);c.yaw=turn(c.yaw,a,1-Math.exp(-dt*q));c.sp=damp(c.sp,v,5,dt);c.x+=Math.sin(c.yaw)*c.sp*dt;c.z+=Math.cos(c.yaw)*c.sp*dt;c.ph+=c.sp*dt/.62};
  c.cr=damp(c.cr,c.st==='stalk'?.62:c.st==='crouch'?1:0,6,dt);if(ds<9&&c.st!=='sit')c.aim=[angle(Math.atan2(dx,dz)-c.yaw),Math.atan2(b.y-ground(c.x,c.z)-.35,ds)];
  if(c.st==='walk'){if(S.t>.97){c.gx=PORCH.x;c.gz=PORCH.z+1;if(Math.hypot(c.gx-c.x,c.gz-c.z)<.5){c.st='away';c.gone=1;return}}else if(prey&&ds<7&&c.time<0){c.st='stalk';c.time=9;emit('stalk')}else if(Math.hypot(c.gx-c.x,c.gz-c.z)<.6){if(Math.random()<.45){c.st='sit';c.time=rnd(2.5,5);c.sp=0;return}const o=pick(CATGO);c.gx=o[0]+rnd(-.8,.8);c.gz=o[1]+rnd(-.8,.8)}go(1.05,c.gx,c.gz)}
  else if(c.st==='stalk'){if(!prey||ds>8.5||c.time<0){c.st='walk';c.time=1.5}else if(ds<1.95){c.st='crouch';c.time=.95;c.sp=0;emit('crouch',c)}else go(ds>4?1.5:.72,b.x,b.z,5)}
  else if(c.st==='crouch'){c.yaw=turn(c.yaw,Math.atan2(dx,dz),1-Math.exp(-dt*9));if(ds>3.2){c.st='walk';c.time=1.2}else if(c.time<0){const T=.46,q=Math.min(ds+.15,2.3)/T;Object.assign(c,{st:'leap',time:1.2,hit:0,close:9,vx:Math.sin(c.yaw)*q,vz:Math.cos(c.yaw)*q,vy:clamp((alt-.15)/T+T*4.9,1.9,5.1)});emit('leap',c)}}
  else if(c.st==='leap'){c.x+=c.vx*dt;c.z+=c.vz*dt;c.vy-=9.8*dt;c.y+=c.vy*dt;const e=Math.hypot(b.x-c.x-Math.sin(c.yaw)*.36,b.y+.08-ground(c.x,c.z)-c.y-.36,b.z-c.z-Math.cos(c.yaw)*.36);c.close=Math.min(c.close,e);if(!hid&&!c.hit&&e<.42){c.hit=1;hurt(20,'Katten fikk tak i noen fjær!')}
    if(c.y<=0&&c.vy<0){c.y=0;c.sp=0;c.st='sit';c.time=3.6;emit('thud',c);if(!c.hit&&c.close<1.5)nearMiss('cat')}}
  else{c.sp=0;if(c.time<0){c.st='walk';c.time=1.5}}
  /* rundt vegger, skjul og stammer */
  if(c.st!=='leap'){const q={x:c.x,y:0,z:c.z};bump(q,.32);c.x=q.x;c.z=q.z;const r=Math.hypot(c.x,c.z);if(r>30){c.x*=30/r;c.z*=30/r}}}

function hawk(dt,hid){const k=S.hawk,b=S.b,H=today().hawk;if(!H)return;k.time-=dt;
  if(k.st==='away'){if(k.n<H.length&&S.t>H[k.n]&&S.t<.95){k.n++;k.st='omen';k.time=2.6;scatter();once('omen','Meisene letter! Noe er på vei.',1,2.6)}return}
  if(k.st==='omen'){if(k.time<0){k.st='warn';k.time=3.4;k.a=rnd(0,TAU);k.gone=0;emit('hawk');say('Spurvehauk! Søk dekning i en busk eller i grana.',1,3.4)}else return}
  const px=k.x,py=k.y,pz=k.z;
  if(k.st==='warn'){k.a+=dt*.62;const r=mix(15,11,clamp(1-k.time/3.4,0,1));k.x=b.x+Math.cos(k.a)*r;k.z=b.z+Math.sin(k.a)*r;k.y=Math.max(b.y,2)+8.5;k.vx=-Math.sin(k.a)*r*.62;k.vz=Math.cos(k.a)*r*.62;k.vy=0;if(k.time<0){if(hid){k.time=1.6;k.wait=(k.wait||0)+1;if(k.wait>1){k.wait=0;k.st='leave';k.time=5;goal('dodge');S.dodges++;say('Hauken gir opp og drar.')}}else{k.st='dive';k.time=4.2;k.close=99;k.miss=0;k.hit=0;emit('dive')}}}
  else if(k.st==='dive'){const dx=b.x-k.x,dy=b.y+.1-k.y,dz=b.z-k.z,l=Math.hypot(dx,dy,dz)||1;
    if(!k.miss){if(hid&&l<6)k.miss=1;else{const v=12.6,s=Math.hypot(k.vx,k.vy,k.vz)||1,q=1-Math.exp(-dt*(s<8?5:l<5?1.75:3));k.vx+=(dx/l*v-k.vx)*q;k.vy+=(dy/l*v-k.vy)*q;k.vz+=(dz/l*v-k.vz)*q;k.close=Math.min(k.close,l);if(l<.55){k.hit=1;k.miss=1;hurt(24,'Hauken traff deg!')}else if(k.close<4&&l>k.close+1.1)k.miss=1}if(k.miss&&!k.hit){if(k.close<2.4||hid)nearMiss('hawk')}}
    if(k.miss){k.vy=damp(k.vy,5.5,2.2,dt);const s=Math.hypot(k.vx,k.vz)||1;k.vx=damp(k.vx,k.vx/s*10,1.5,dt);k.vz=damp(k.vz,k.vz/s*10,1.5,dt);if(k.y>ground(k.x,k.z)+9||k.time<0){k.st='leave';k.time=4}}
    else if(k.time<0)k.miss=1;
    k.x+=k.vx*dt;k.y=Math.max(floorAt(k.x,k.z,k.y+.5)+.35,k.y+k.vy*dt);k.z+=k.vz*dt}
  else{const r=Math.hypot(k.x,k.z)||1;k.vx=damp(k.vx,k.x/r*9,1.2,dt);k.vz=damp(k.vz,k.z/r*9,1.2,dt);k.vy=damp(k.vy,2.2,1.5,dt);k.x+=k.vx*dt;k.y+=k.vy*dt;k.z+=k.vz*dt;if(k.time<0||r>60){k.st='away';emit('calm')}}}

/* ---------- Dagens gang ---------- */
const ovenOn=()=>S.t<.36||S.t>.60||!!today().wind; // det fyres morgen og ettermiddag, og hele dagen i storm
function lose(title,text){S.mode='lost';S.end={title,text};emit('lost',title,text)}
function step(dt){if(S.mode==='night')return night(dt);if(S.mode!=='play'&&S.mode!=='free')return;const d=today(),b=S.b,free=S.mode==='free';S.clock+=dt;for(const k of['rest','hurt','slow'])S[k]=Math.max(0,S[k]-dt);
  if(!free)S.t+=dt/d.len;S.aim=-1;move(dt);const h=S.hid=hideAt(b),dark=S.t>1;food(dt);company(dt);if(free)return;
  rival(dt);cat(dt,h);hawk(dt,h);if(S.mode!=='play')return;
  /* varme */
  const p=b.on!==null&&PERCH[b.on],hot=p&&p.warm&&ovenOn();let use=b.air?(IN.up?.62:b.vy<-2?.36:.46):.20;use*=1+Math.max(0,-d.temp-5)*.012+(d.wind&&b.air?.2:0);if(hot){use=-1.7;goal('warm',dt);if(S.goal.k!=='warm'||S.warm<70)once('pipe','Varm luft fra ovnen. Her får du varmen tilbake.')}S.hot=!!hot;
  if(dark&&!(h&&h.sleep))use+=1.6+(S.t-1)*16;S.warm=Math.min(100,S.warm-dt*use*lv().drain);
  if(S.t>.80)once('kveld','Sola går snart ned. Finn et sted å sove: fuglekassen, grana eller en busk.',0,5);if(S.t>.97&&!S.late){S.late=1;emit('dusk');if(!h)say('Det blir mørkt. Kom deg i ly nå!',1,4)}
  if(S.warm<=0){S.warm=0;lose('Kulden tok deg',S.hurt>0||S.why&&S.clock-S.whyT<8?'Du mistet for mye varme.':dark?'Du rakk ikke å finne ly før mørket. Ute om natten varer ikke varmen lenge.':'Du gikk tom for varme. Flyging bruker dobbelt så mye som å sitte stille.');return}
  S.nest=S.t>.90&&h&&h.sleep&&!b.air&&!b.hop&&S.idle>.35&&S.cat.st!=='crouch'&&S.cat.st!=='leap'?S.nest+dt:0;if(S.nest>1.1)sleep(h)}
function sleep(h){const c=nightCost(h.q);Object.assign(S,{mode:'night',n:0,had:Math.round(S.warm),cost:c,place:h.name,from:S.t});S.hawk.st=S.cat.st='away';S.b.sing=0;if(S.b.on===null){let n=-1,m=1.2;PERCH.forEach((p,i)=>{const e=D3(p,S.b);if((p.cover||p.nest)&&e<m){m=e;n=i}});if(n>=0)sitOn(n)}emit('sleep')}
/* natten: fjorten sekunder der varmen langsomt siver ut */
const NIGHT=14;
function night(dt){S.n=Math.min(1,S.n+dt/NIGHT);S.clock+=dt;const e=smooth(.06,.92,S.n);S.warm=Math.max(0,S.had-S.cost*e);S.t=mix(S.from,1.3,smooth(0,.22,S.n));
  if(S.warm<=0){lose('Natten ble for lang',`Du la deg med ${S.had} varme, men natten kostet ${S.cost}. Streken på varmemåleren viser hvor mye du trenger.`);return}
  if(S.n>=1){S.warm=Math.max(1,S.had-S.cost);const was={had:S.had,cost:S.cost,left:S.warm,place:S.place};S.bed=S.b.on??HEROI;S.day++;/* trostene spiser av rogna om natten */for(let i=0;i<2;i++){const f=S.fruit.map((v,j)=>v?j:-1).filter(j=>j>=0);if(f.length>6)S.fruit[pick(f)]=0}
    if(S.day>6){S.mode='win';S.t=.18;emit('win',was)}else{dawn();S.late=0;emit('morning',was)}}}
