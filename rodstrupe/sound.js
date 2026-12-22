/* Lyd og musikk. Alt lages i kode: fuglesang, vind, snø, kirkeklokke og et lite pianotema. */
const snd={ac:null,on:true,music:true,flight:0,danger:0,step:0};
const nowA=()=>snd.ac.currentTime;
/* alt går gjennom samme kjede: tørr lyd + romklang -> kompressor -> ut */
function wire(ac){const G=v=>{const g=ac.createGain();g.gain.value=v;return g},out=G(0),comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.22;const trim=G(.92);comp.connect(trim).connect(out).connect(ac.destination);
  const sfx=G(.9),amb=G(.8),mus=G(.62),rev=ac.createConvolver(),wet=G(.55),n=ac.sampleRate*2.3|0,b=ac.createBuffer(2,n,ac.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate,e=Math.pow(1-i/n,2.2)*Math.exp(-t*2.1);const k=clamp(.62-t*.26,.10,1);lp+=((Math.random()*2-1)-lp)*k;d[i]=lp*e*(t<.012?t/.012:1)}for(const t of[.013,.021,.034,.047])d[(t+c*.004)*ac.sampleRate|0]+=.5*(1-t*9)}
  rev.buffer=b;rev.normalize=true;rev.connect(wet).connect(comp);const send=G(1);send.connect(rev);for(const q of[sfx,amb,mus])q.connect(comp);
  const N=ac.sampleRate*3|0,nb=ac.createBuffer(1,N,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<N;i++)nd[i]=Math.random()*2-1;return{ac,out,sfx,amb,mus,send,noise:nb,wet}}
let A=null;
/* plassering i rommet: styrke og side ut fra kameraet */
const spot=(p,ref=2)=>{if(!p)return{g:1,p:0,w:.12};const dx=p.x-camr.position.x,dz=p.z-camr.position.z,dy=(p.y??0)-camr.position.y,d=Math.hypot(dx,dy,dz);const e=camr.matrixWorld.elements;return{g:ref/(ref+Math.max(0,d-.8)),p:clamp((dx*e[0]+dz*e[2])/(d+.6),-1,1)*.8,w:clamp(.10+d*.035,.1,.8)}};
function out(o,g,at,{bus=A.sfx,wet=.12,pan=0}={}){let n=g;if(pan&&A.ac.createStereoPanner){const p=A.ac.createStereoPanner();p.pan.value=pan;g.connect(p);n=p}n.connect(bus);if(wet>0){const s=A.ac.createGain();s.gain.value=wet;n.connect(s).connect(A.send)}}
/* tone med glidende tonehøyde. f = [[tid, hertz], …] */
function tone(t,f,len,vol,o={}){const ac=A.ac,q=ac.createOscillator(),g=ac.createGain(),a=o.a??.008,r=o.r??len*.45;q.type=o.type||'sine';q.frequency.setValueAtTime(f[0][1],t);for(let i=1;i<f.length;i++)q.frequency.exponentialRampToValueAtTime(Math.max(20,f[i][1]),t+f[i][0]);
  if(o.vib){const v=ac.createOscillator(),vg=ac.createGain();v.frequency.value=o.vib[0];vg.gain.value=o.vib[1];v.connect(vg).connect(q.frequency);v.start(t);v.stop(t+len+.05)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setValueAtTime(vol,t+Math.max(a,len-r));g.gain.linearRampToValueAtTime(0,t+len);q.connect(g);out(q,g,t,o);q.start(t);q.stop(t+len+.03)}
/* støy gjennom filter: vinger, snø, sus */
function hiss(t,len,vol,f,Q=1,o={}){const ac=A.ac,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=A.noise;b.type=o.type||'bandpass';b.Q.value=Q;const F=Array.isArray(f)?f:[f,f];b.frequency.setValueAtTime(F[0],t);b.frequency.exponentialRampToValueAtTime(F[1],t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(o.a??len*.2));g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(b).connect(g);out(s,g,t,o);s.start(t,Math.random()*2.4);s.stop(t+len+.02)}

/* ---------- Fuglene ---------- */
/* rødstrupens vintersang: et par tynne, høye fløytetoner, så en rask kaskade av klare, trillende toner */
function robinSong(t,vol=1,o={},r=Math.random){const R=(a,b)=>a+r()*(b-a);let at=t;const n=2+(r()*2|0);for(let i=0;i<n;i++){const f=R(5200,7000),l=R(.10,.22);tone(at,[[0,f],[l,f*R(.86,1.06)]],l,.030*vol,{...o,a:.02,vib:[R(24,34),R(30,90)]});at+=l+R(.03,.07)}
  const m=5+(r()*4|0);let f=R(3900,5000);for(let i=0;i<m;i++){const k=r();if(k<.34){const c=4+(r()*5|0),s=R(.036,.052),g=R(1.08,1.34);for(let j=0;j<c;j++){tone(at,[[0,f*g],[s*.8,f]],s*.92,.052*vol*(1-j/c*.35),{...o,a:.004,r:s*.5});at+=s}}
    else if(k<.58){const l=R(.09,.16);tone(at,[[0,f*R(1.3,1.7)],[l,f*R(.62,.85)]],l,.060*vol,{...o,a:.006});at+=l+.012}
    else if(k<.80){const l=R(.12,.24);tone(at,[[0,f],[l*.5,f*R(1.05,1.22)],[l,f*R(.9,1)]],l,.056*vol,{...o,a:.012,vib:[R(38,60),R(140,320)]});at+=l+.02}
    else{const l=R(.05,.08);tone(at,[[0,f*.8],[l,f*1.5]],l,.046*vol,{...o,a:.004});at+=l+.008}
    f=clamp(f*R(.80,1.16),2300,5600)}return at-t}
const tic=(t,n,vol=1,o={})=>{for(let i=0;i<n;i++){const u=t+i*rnd(.075,.105);hiss(u,.014,.20*vol,4700,3.5,{a:.001,...o});tone(u,[[0,5200],[.01,3900]],.013,.05*vol,{a:.001,...o})}};
const titCall=(t,vol,o)=>{const f=rnd(4300,4900),n=2+(Math.random()*3|0);for(let i=0;i<n;i++){tone(t+i*.30,[[0,f],[.10,f*.985]],.115,.045*vol,{a:.01,...o});tone(t+i*.30+.135,[[0,f*.76],[.11,f*.75]],.12,.045*vol,{a:.01,...o})}};
const bullCall=(t,vol,o)=>tone(t,[[0,2550],[.10,2480],[.30,2050]],.32,.036*vol,{a:.05,r:.2,...o});
const seet=(t,vol,o)=>tone(t,[[0,7600],[.45,7150]],.48,.022*vol,{a:.10,r:.2,...o});
const kek=(t,vol,o)=>{for(let i=0;i<9;i++){const u=t+i*.098,f=(2250+Math.sin(i*.7)*130);tone(u,[[0,f*.86],[.025,f*1.08],[.07,f*.84]],.072,.040*vol*(1-i*.05),{type:'sawtooth',a:.006,...o});tone(u,[[0,f*1.72],[.07,f*1.66]],.07,.018*vol,{a:.006,...o})}};
function meow(t,vol,o){const ac=A.ac,g=ac.createGain(),q=ac.createOscillator(),q2=ac.createOscillator();for(const x of[q,q2]){x.type='sawtooth';x.frequency.setValueAtTime(390,t);x.frequency.linearRampToValueAtTime(610,t+.18);x.frequency.linearRampToValueAtTime(560,t+.42);x.frequency.linearRampToValueAtTime(400,t+.72)}q2.detune.value=9;const F=[[700,1250,820,7,1],[1500,2300,1300,9,.5],[3100,3300,2900,9,.16]];for(const[a,b,c,Q,k]of F){const f=ac.createBiquadFilter(),v=ac.createGain();f.type='bandpass';f.Q.value=Q;f.frequency.setValueAtTime(a,t);f.frequency.linearRampToValueAtTime(b,t+.24);f.frequency.linearRampToValueAtTime(c,t+.72);v.gain.value=k;q.connect(f);q2.connect(f);f.connect(v).connect(g)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22*vol,t+.10);g.gain.setValueAtTime(.20*vol,t+.44);g.gain.linearRampToValueAtTime(0,t+.76);out(null,g,t,o);for(const x of[q,q2]){x.start(t);x.stop(t+.8)}}
/* kirkeklokka nede ved fjorden */
function bell(t,vol=1){for(const[k,a,d]of[[.5,.5,5.5],[1,.8,4.2],[1.19,.55,3.2],[1.5,.25,2.4],[2,.6,2.6],[2.52,.2,1.6],[2.98,.22,1.3],[4.1,.10,.8]]){const q=A.ac.createOscillator(),g=A.ac.createGain();q.frequency.value=233*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*.034*vol,t+.012);g.gain.exponentialRampToValueAtTime(.00008,t+d);q.connect(g);out(q,g,t,{bus:A.amb,wet:1,pan:-.25});q.start(t);q.stop(t+d+.1)}}
const crunch=(t,vol,o)=>{for(let i=0;i<4;i++)hiss(t+i*.011+Math.random()*.006,.026,.11*vol*(1-i*.17),rnd(1700,4200),1.6,{a:.002,...o})};
/* myk klangtone når fuglen spiser, stiger så lenge måltidet varer */
const SCALE=[0,2,4,7,9,12,14,16,19,21],hz=n=>440*Math.pow(2,(n-69)/12);
function pling(t,i,vol=1){const f=hz(77+SCALE[i%SCALE.length]);tone(t,[[0,f],[.4,f]],.55,.040*vol,{a:.003,r:.53,wet:.35});tone(t,[[0,f*3.01],[.1,f*3]],.12,.010*vol,{a:.002,r:.11,wet:.3})}

/* ---------- Pianotema i F-dur, tre fjerdedeler ---------- */
/* hver takt: akkord (dype toner) og melodi [slag, tone, lengde]. MIDI-tall */
const THEME=[[[41,57,60,64],[[0,72,2],[2,69,1]]],[[40,55,60,64],[[0,67,1.5],[1.5,69,.5],[2,72,1]]],[[38,57,60,65],[[0,74,2],[2,72,1]]],[[46,58,62,65],[[0,69,3]]],[[45,57,60,65],[[0,72,1],[1,77,1],[2,76,1]]],[[43,58,62,65],[[0,74,1.5],[1.5,72,.5],[2,70,1]]],[[48,55,58,65],[[0,69,1],[1,67,1],[2,70,1]]],[[48,55,60,64],[[0,67,3]]],
 [[41,57,60,64],[[0,72,2],[2,77,1]]],[[40,55,60,67],[[0,79,1.5],[1.5,77,.5],[2,76,1]]],[[38,57,60,65],[[0,77,2],[2,74,1]]],[[46,58,62,69],[[0,72,2],[2,70,1]]],[[45,60,65,69],[[0,69,1],[1,72,1],[2,77,1]]],[[43,58,62,65],[[0,74,1.5],[1.5,70,.5],[2,67,1]]],[[48,58,60,64],[[0,72,1],[1,67,1],[2,69,1]]],[[41,53,57,60],[[0,65,3]]]];
/* om natten: samme toner i moll, langsommere */
const NIGHTT=[[[38,57,62,65],[[0,69,2],[2,65,1]]],[[34,58,62,65],[[0,70,3]]],[[41,57,60,64],[[0,69,1.5],[1.5,67,.5],[2,65,1]]],[[36,55,60,64],[[0,67,3]]],[[38,57,62,65],[[0,74,2],[2,69,1]]],[[43,58,62,65],[[0,70,1.5],[1.5,69,.5],[2,67,1]]],[[45,57,61,64],[[0,69,3]]],[[38,50,57,62],[[0,62,3]]]];
const keysB=new Map();
/* én pianotone regnes ut én gang og gjenbrukes */
function key(n){let b=keysB.get(n);if(b)return b;const sr=A.ac.sampleRate,f=hz(n),L=clamp(4.4-(n-40)*.055,1.5,4.2),N=L*sr|0;b=A.ac.createBuffer(1,N,sr);const d=b.getChannelData(0),P=Math.min(9,(sr*.42/f)|0);for(let k=1;k<=P;k++){const F=f*k*Math.sqrt(1+.00038*k*k),a=Math.pow(k,-1.45)*(k===7?.3:1)*(k%2?1:.82),dec=(.9+k*.62+(n-40)*.035),w=TAU*F/sr,w2=TAU*F*1.0007/sr,ph=k*1.3;let c1=Math.cos(w),s1=Math.sin(w),x=Math.cos(ph),y=Math.sin(ph),c2=Math.cos(w2),s2=Math.sin(w2),u=Math.cos(ph+.6),v=Math.sin(ph+.6);const e1=Math.exp(-dec/sr),e2=Math.exp(-dec*.34/sr);let A1=a*.72,A2=a*.28;for(let i=0;i<N;i++){d[i]+=y*A1+v*A2;const nx=x*c1-y*s1;y=x*s1+y*c1;x=nx;const nu=u*c2-v*s2;v=u*s2+v*c2;u=nu;A1*=e1;A2*=e2}}
  let lp=0;const at=.004*sr;for(let i=0;i<N;i++){if(i<at)d[i]*=i/at;if(i<.03*sr){lp+=((Math.random()*2-1)-lp)*.12;d[i]+=lp*.35*(1-i/(.03*sr))}if(i>N-sr*.12)d[i]*=(N-i)/(sr*.12)}keysB.set(n,b);return b}
function piano(t,n,vol,len=3){const s=A.ac.createBufferSource(),g=A.ac.createGain(),l=A.ac.createBiquadFilter();s.buffer=key(n);l.type='lowpass';l.frequency.value=1200+vol*5200+(n-50)*26;g.gain.setValueAtTime(vol*.20,t);const e=t+len+.35;g.gain.setTargetAtTime(0,e,.22);s.connect(l).connect(g);out(s,g,t,{bus:A.mus,wet:.42,pan:clamp((n-62)*.012,-.35,.35)});s.start(t);s.stop(e+1.4)}
function strings(t,ns,len,vol,cut=780){const ac=A.ac,g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(cut*.6,t);f.frequency.linearRampToValueAtTime(cut,t+len*.5);f.frequency.linearRampToValueAtTime(cut*.55,t+len+1);f.Q.value=.3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*.020,t+Math.min(1.1,len*.45));g.gain.setValueAtTime(vol*.020,t+len*.8);g.gain.linearRampToValueAtTime(0,t+len+1.1);for(const n of ns)for(const d of[-7,6]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=hz(n);o.detune.value=d+Math.random()*3;o.connect(f);o.start(t);o.stop(t+len+1.2)}f.connect(g);out(null,g,t,{bus:A.mus,wet:.5})}
/* spilleplan: temaet kommer og går, med lange pauser der bare hagen høres */
const tune={next:0,bar:0,song:null,rest:0,pass:0};
function score(){if(!A||!snd.music)return;const t=nowA(),m=S.mode,want=m==='night'?'natt':m==='win'?'vaar':m==='title'?'tittel':'dag';if(tune.want!==want){tune.want=want;tune.song=null;tune.next=t+(want==='dag'?rnd(5,9):want==='natt'?.9:.7);tune.pass=0}
  while(tune.next<t+.6){if(!tune.song){tune.song=want==='natt'?NIGHTT:THEME;tune.bar=0}
    const bar=tune.song[tune.bar],night=want==='natt',beat=night?.86:want==='vaar'?.60:.70,at=Math.max(tune.next,t+.05),v=want==='dag'?.62:want==='vaar'?.95:.8,full=want==='vaar'||want==='tittel'||tune.pass%2===1,[ch,mel]=bar,hum=()=>rnd(0,.018);
    if(!(want==='dag'&&snd.danger>.4)){piano(at+hum(),ch[0],.46*v,beat*3);if(tune.bar%2===0||full)for(let i=1;i<ch.length;i++)piano(at+beat*(i===1?1:i===2?1.5:2)+hum(),ch[i],(.26+.05*Math.random())*v,beat*1.8);for(const[b,n,l]of mel)if(want!=='dag'||tune.pass%2===0||Math.random()<.8)piano(at+beat*b+hum(),n+(want==='vaar'&&tune.pass%2?12:0),(.60+.12*Math.random())*v,beat*l);if(want==='vaar'||(full&&want!=='dag'))strings(at,ch.slice(1).map(n=>n),beat*3,want==='vaar'?1:.65);else if(night)strings(at,[ch[0]+12,ch[1]],beat*3,.55,520)}
    tune.next=at+beat*3;tune.bar++;if(tune.bar>=tune.song.length){tune.song=null;tune.pass++;tune.next+=want==='dag'?rnd(16,30):want==='vaar'?.0:night?1:rnd(5,9)}}}

/* ---------- Vind og sus som går hele tiden ---------- */
function bed(){const mk=(type,f,Q)=>{const s=A.ac.createBufferSource(),b=A.ac.createBiquadFilter(),g=A.ac.createGain();s.buffer=A.noise;s.loop=true;s.loopEnd=2.9;b.type=type;b.frequency.value=f;b.Q.value=Q;g.gain.value=0;s.connect(b).connect(g).connect(A.amb);s.start(0,Math.random()*2);return{b,g}};A.air=mk('lowpass',420,.4);A.gust=mk('bandpass',520,1.8);A.rush=mk('bandpass',900,.7)}
function soundOn(){if(!snd.ac){try{const ac=new(window.AudioContext||window.webkitAudioContext)();snd.ac=ac;A=wire(ac);bed();tune.want=null}catch(e){snd.ac=null;return}}if(snd.ac.state==='suspended')snd.ac.resume().catch(()=>{});level()}
function level(){if(A)A.out.gain.setTargetAtTime(snd.on?1:0,nowA(),.05)}
let chirpT=0,dripA=0,ticT=0,tremT=0;
/* kalles for hvert bilde */
function soundTick(dt,T){if(!A||snd.ac.state!=='running')return;const t=nowA(),d=today(),wx=d.wx,b=S.b,play=S.mode==='play'||S.mode==='free',w=wx.wind||0,set=(g,v,k=.25)=>g.setTargetAtTime(v,t,k),h=b?clamp((b.y-ground(b.x,b.z))/8,0,1):.2,sp=play&&b&&b.air?b.sp:0;
  const quiet=S.mode==='pause'?.25:1,ind=S.hid?.5:1;set(A.air.g.gain,(.018+w*.12+h*.022)*quiet*ind);set(A.air.b.frequency,300+w*420+h*160);set(A.gust.g.gain,(w*.11+.004)*(.55+.45*Math.sin(T*.8)*Math.sin(T*.31+2))*quiet*ind);set(A.gust.b.frequency,430+w*300+Math.sin(T*.6)*140);set(A.rush.g.gain,clamp((sp-3)/7,0,1)**2*.085,.1);set(A.rush.b.frequency,560+sp*95,.1);
  A.mus.gain.setTargetAtTime(snd.music?(S.mode==='pause'?.25:.62):0,t,.4);snd.danger=damp(snd.danger,play&&(S.hawk&&S.hawk.st!=='away'&&S.hawk.st!=='leave'||S.cat&&(S.cat.st==='crouch'||S.cat.st==='stalk'))?1:0,1.6,dt);
  /* dype strykere som skjelver når noe er på jakt */if(snd.music&&snd.danger>.45&&(tremT-=dt)<0){tremT=.62;strings(t+.02,S.hawk&&S.hawk.st==='dive'?[38,39,45]:[38,41],.55,1.6*snd.danger,460)}
  /* småfugler og drypp */chirpT-=dt;if(chirpT<0){chirpT=rnd(2.5,8);if((play||S.mode==='title'||S.mode==='win')&&!w&&S.t<1&&snd.danger<.3||wx.spring){const o=pick((S.flock&&S.flock.length?S.flock:[{x:rnd(-9,9),y:3,z:rnd(-9,9),k:'tit'}]).filter(o=>!(o.gone>0))||[]);if(o){const s=spot(o,3),q={pan:s.p,wet:s.w*1.4,bus:A.amb};(o.k==='tit'?titCall:bullCall)(t+.02,s.g*1.5,q)}}}
  if(wx.wet&&S.mode!=='night'){dripA-=dt;if(dripA<0){dripA=rnd(.08,.5)/wx.wet;const p=spot({x:HOUSE.x+rnd(-4,4),y:.2,z:HOUSE.z+HOUSE.d+.6},4),f=rnd(1100,2400);tone(t+.01,[[0,f],[.03,f*1.7]],.045,.045*p.g,{pan:p.p,wet:.3,a:.002})}}
  /* varselrop: tic-tic når katt eller hauk er nær */if(play&&b&&!b.air){ticT-=dt;const c=S.cat,k=S.hawk;if(ticT<0){if(c&&(c.st==='stalk'||c.st==='crouch')&&Math.hypot(c.x-b.x,c.z-b.z)<6||k&&(k.st==='omen'||k.st==='warn')){ticT=rnd(.5,.95);tic(t+.01,2+(Math.random()*4|0),.8,{wet:.12})}}}
  score()}
const at=()=>nowA()+.012,live=()=>A&&snd.ac.state==='running';
const fx=(n,f)=>on(n,(...a)=>{if(live())f(at(),...a)});
let run0=0,runT=0;
fx('flap',(t,v)=>hiss(t,.075,.055*v,[rnd(700,900),rnd(320,420)],.8,{a:.018,wet:.05}));
fx('takeoff',t=>{for(let i=0;i<5;i++)hiss(t+i*.052,.06,.10*(1-i*.14),[980-i*40,380],.8,{a:.014,wet:.08})});
fx('hop',(t,b)=>{if(depth>.12)crunch(t,.42,{wet:.03});else hiss(t,.03,.05,1500,1,{a:.003})});
fx('ground',(t,b,v)=>{if(depth>.12){crunch(t,.8+v*.08,{wet:.06});hiss(t,.16,.09,[900,300],.6,{a:.01})}else hiss(t,.07,.09,[800,300],.8)});
fx('land',(t,b,p)=>{tone(t,[[0,p.branch||p.nest?300:210],[.05,130]],.055,.05,{a:.002,wet:.1});hiss(t,.035,.06,2600,1.2,{a:.002});if(p.branch&&depth>.2)hiss(t+.12,.30,.03,[2600,900],.5,{a:.06,wet:.15})});
fx('eat',(t,k)=>{run0=t-runT<2.2?run0+1:0;runT=t;hiss(t,.022,.14,k==='seed'||k==='grain'?3600:1900,2.2,{a:.001});tone(t+.012,[[0,k==='worm'?520:820],[.05,k==='worm'?260:480]],.055,.06,{a:.003});pling(t+.05,run0,1)});
fx('sing',(t,b)=>robinSong(t,1,{wet:.42}));fx('other',(t,r,v)=>{const s=spot(r,4);robinSong(t,1.15*s.g*(v>.5?1:.6),{wet:.25+s.w,pan:s.p})});
fx('duel',(t,r,ok)=>{if(ok){pling(t+.25,4,1);pling(t+.36,6,1)}});fx('love',t=>[0,2,4,7,9].forEach((n,i)=>pling(t+.2+i*.13,n,1)));fx('goal',t=>[4,6,8].forEach((n,i)=>pling(t+.3+i*.11,n,1)));
fx('cat',t=>{const s=spot({x:PORCH.x,y:1,z:PORCH.z},5);meow(t,Math.min(1,s.g*1.3),{wet:.4,pan:s.p})});fx('leap',(t,c)=>{const s=spot({x:c.x,y:ground(c.x,c.z),z:c.z},3);hiss(t,.30,.24*s.g,[420,1700],.9,{a:.10,pan:s.p})});fx('thud',(t,c)=>{const s=spot({x:c.x,y:ground(c.x,c.z),z:c.z},3);tone(t,[[0,120],[.1,55]],.13,.20*s.g,{a:.004});crunch(t,1.3*s.g)});
fx('scatter',(t,n)=>{for(let i=0;i<n*3;i++)hiss(t+Math.random()*.5,.09,.05,[900,400],.8,{a:.02,wet:.2,pan:rnd(-.6,.6)});for(let i=0;i<3;i++)seet(t+.15+i*.55,1,{wet:.4,pan:rnd(-.5,.5)})});
fx('hawk',t=>{const k=S.hawk,s=spot(k,9);kek(t,.9*s.g+.2,{wet:.6,pan:s.p})});fx('dive',t=>{const s=spot(S.hawk,9);hiss(t+.35,1.25,.17,[500,2300],1.1,{a:1.0,wet:.2,pan:s.p})});
fx('hurt',(t,b,n,soft)=>{hiss(t,.16,soft?.14:.30,[1400,300],.7,{a:.004});tone(t,[[0,3900],[.05,4700],[.13,2900]],.14,.07,{a:.004,wet:.2});if(!soft)tone(t,[[0,150],[.2,60]],.22,.22,{a:.004})});
fx('near',t=>{hiss(t,.45,.16,[2200,500],.8,{a:.04});pling(t+.42,5,1);pling(t+.52,7,1)});fx('dusk',t=>{for(let i=0;i<5;i++)bell(t+1+i*2.3,1)});
fx('sleep',t=>pling(t+.2,0,.7));fx('morning',t=>robinSong(t+.9,.5,{wet:.6}));fx('win',t=>{robinSong(t+1.2,1,{wet:.5})});fx('lost',t=>{for(const[i,n]of[[0,62],[.5,57],[1.1,50]])piano(t+i,n,.5,2.4)});
