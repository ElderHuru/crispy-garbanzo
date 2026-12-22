/* Scenen: dyrene slik de vises, kamera, snøfall, pust, røyk, spor og merker i 3D. Leser tilstanden S og endrer den aldri. */

/* ---------- Myke partikler: snøføyke, røyk, damp og pust i én tegning ---------- */
const quadG=()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);return g};
const MISTN=260,mist=(()=>{const g=quadG(),p=new THREE.InstancedBufferAttribute(new Float32Array(MISTN*4),4),c=new THREE.InstancedBufferAttribute(new Float32Array(MISTN*4),4);p.setUsage(THREE.DynamicDrawUsage);c.setUsage(THREE.DynamicDrawUsage);g.setAttribute('p',p);g.setAttribute('c',c);g.instanceCount=0;
  const m=keepA(new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uN:U.uN},vertexShader:'attribute vec4 p,c;varying vec4 k;varying vec2 q;varying float s;void main(){k=c;q=position.xy;s=p.x+p.z;vec4 m=viewMatrix*vec4(p.xyz,1.);m.xy+=position.xy*p.w;k.a*=smoothstep(.05,.35,-m.z);gl_Position=projectionMatrix*m;}',
   fragmentShader:'varying vec4 k;varying vec2 q;varying float s;uniform sampler2D uN;void main(){float d=length(q)*2.;float n=texture2D(uN,q*.35+s*.13).g;float a=k.a*smoothstep(1.,.15,d+(n-.5)*.7);if(a<.004)discard;gl_FragColor=vec4(k.rgb,a);}'}));
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;scene.add(o);return{o,p,c,L:[]}})();
/* legger til en partikkel: farten, størrelsen, veksten, levetiden og fargen */
function fog1(x,y,z,o){if(mist.L.length>=MISTN)mist.L.shift();mist.L.push({x,y,z,vx:0,vy:0,vz:0,s:.1,g:.1,life:1,a:.5,t:0,drag:1,drop:0,c:null,wind:.3,...o})}
const mc=new THREE.Color(),snowC=new THREE.Color();
function mistTick(dt){const L=mist.L,w=(today().wind||0)*.8+U.uWind.value*.5;let n=0;for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt;if(q.t>=q.life){L.splice(i,1);continue}const k=Math.exp(-q.drag*dt);q.vx=q.vx*k+w*q.wind*(1-k);q.vy=q.vy*k-q.drop*dt;q.vz*=k;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.s+=q.g*dt}
  for(const q of L){const u=q.t/q.life,f=Math.min(1,u*8)*(1-u);mist.p.setXYZW(n,q.x,q.y,q.z,q.s);const c=q.c||snowC;mist.c.setXYZW(n,c.r,c.g,c.b,q.a*f);n++}mist.o.geometry.instanceCount=n;mist.p.needsUpdate=mist.c.needsUpdate=true}

/* ---------- Korn og fjær som faller ---------- */
const BITS=150,bits=[...Array(BITS)].map(()=>({a:0})),bitM=new THREE.InstancedMesh(ball(1,6,5),mat({color:'#fff',roughness:1}),BITS),DUN=26,dun=[...Array(DUN)].map(()=>({a:0})),dunM=new THREE.InstancedMesh(featherG,mat({map:TX.feather,alphaTest:.4,side:THREE.DoubleSide}),DUN);let bn=0,dn0=0;
for(const m of[bitM,dunM]){m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;scene.add(m);for(let i=0;i<m.count;i++)m.setColorAt(i,C('#fff'))}
function grains(p,n,v=1,col='#f4f7fc',size=.006){const c=C(col);for(let i=0;i<n;i++){const a=rnd(0,TAU),r=rnd(.15,.75)*v,q=bits[bn];Object.assign(q,{x:p.x+Math.cos(a)*.03,y:p.y+.02,z:p.z+Math.sin(a)*.03,vx:Math.cos(a)*r,vy:rnd(.5,1.5)*v,vz:Math.sin(a)*r,a:1,s:size*rnd(.5,1.5)});bitM.setColorAt(bn,c);bn=(bn+1)%BITS}bitM.instanceColor.needsUpdate=true}
function feathers(p,n){for(let i=0;i<n;i++){const q=dun[dn0],a=rnd(0,TAU);Object.assign(q,{x:p.x,y:p.y+.1,z:p.z,vx:Math.cos(a)*rnd(.3,1.4),vy:rnd(.4,1.6),vz:Math.sin(a)*rnd(.3,1.4),a:1,r:rnd(0,9),w:rnd(2,6)});dunM.setColorAt(dn0,C(pick(['#e2551a','#8a7452','#e9dcc9','#6b5a3e'])));dn0=(dn0+1)%DUN}dunM.instanceColor.needsUpdate=true}
function puff(p,k=1){if(depth<.12){grains(p,4*k|0,.6,'#6b5a3a',.004);return}for(let i=0;i<5*k;i++){const a=rnd(0,TAU);fog1(p.x+Math.cos(a)*.03,p.y+.02,p.z+Math.sin(a)*.03,{vx:Math.cos(a)*rnd(.2,.8)*k,vy:rnd(.1,.55)*k,vz:Math.sin(a)*rnd(.2,.8)*k,s:rnd(.03,.09),g:rnd(.12,.3),life:rnd(.5,1.1),a:.42,drag:3,drop:.25})}grains(p,8*k|0,.8*k)}
const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler(),s3=new V3(),p3=new V3();
function bitsTick(dt){for(let i=0;i<BITS;i++){const q=bits[i];if(q.a>0){q.a-=dt*1.1;q.vy-=6*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const s=q.s*Math.min(1,q.a*3);m4.makeScale(s,s,s).setPosition(q.x,q.y,q.z)}else m4.makeScale(0,0,0);bitM.setMatrixAt(i,m4)}bitM.instanceMatrix.needsUpdate=true;
  for(let i=0;i<DUN;i++){const q=dun[i];if(q.a>0){q.a-=dt*.32;const k=Math.exp(-2.6*dt);q.vx=q.vx*k+Math.sin(q.r*2)*.5*dt;q.vz*=k;q.vy=Math.max(-.42,q.vy*k-2.2*dt);q.r+=dt*q.w;q.x+=q.vx*dt;q.y=Math.max(ground(q.x,q.z)+.006,q.y+q.vy*dt);q.z+=q.vz*dt;const s=.052*Math.min(1,q.a*4);m4.compose(p3.set(q.x,q.y,q.z),q4.setFromEuler(e4.set(Math.sin(q.r)*.7,q.r*.6,Math.cos(q.r*.8)*.7)),s3.set(s*.5,s,s))}else m4.makeScale(0,0,0);dunM.setMatrixAt(i,m4)}dunM.instanceMatrix.needsUpdate=true}

/* ---------- Snøfall: korte streker som følger vinden ---------- */
const NF=phone?1500:3600,FB=15,flakes=(()=>{const g=quadG(),p=new Float32Array(NF*4);for(let i=0;i<NF*4;i++)p[i]=Math.random();g.setAttribute('p',new THREE.InstancedBufferAttribute(p,4));g.instanceCount=NF;
  const m=keepA(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},off:{value:new V3()},v:{value:new V3(0,-1,0)},cam:{value:new V3()},col:{value:C('#fff')},big:{value:1},px:{value:.001}},
   vertexShader:`attribute vec4 p;uniform vec3 cam,off,v;uniform float t,big,px;varying float o;varying vec2 q;void main(){const float B=${FB}.;vec3 w=p.xyz*B+off*(.75+p.w*.5);w.xz+=vec2(sin(t*(.6+p.w)+p.x*40.),cos(t*(.5+p.y)+p.z*40.))*.22;w=mod(w-cam,B)-B*.5+cam;vec4 m=viewMatrix*vec4(w,1.);float d=-m.z;vec3 vv=mat3(viewMatrix)*v;float l=length(vv.xy);vec2 a=l>.001?vv.xy/l:vec2(0.,1.),b=vec2(-a.y,a.x);
    float s=max(.0075*(.5+p.w)*big,px*d*1.5);o=smoothstep(7.5,4.,d)*smoothstep(.22,.8,d)*mix(1.,.45,smoothstep(1.5,.5,d));m.xy+=a*position.y*(s+l*.010)*1.6+b*position.x*s;q=position.xy*2.;gl_Position=projectionMatrix*m;}`,
   fragmentShader:'varying float o;varying vec2 q;uniform vec3 col;void main(){float a=o*smoothstep(1.,.1,length(q));if(a<.01)discard;gl_FragColor=vec4(col,a*.92);}'}));
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;scene.add(o);return o})();
function snowfall(dt,T,k,w){const u=flakes.material.uniforms;flakes.visible=k>.01;if(!flakes.visible)return;flakes.geometry.instanceCount=Math.round(NF*Math.min(1,k*(tier===TIER.lav?.55:1)));const g=w>.6?1+.35*Math.sin(T*.9)*Math.sin(T*.37+1):1;u.v.value.set(w*4.6*g,-.75-w*1.1-k*.25,w*1.6*g);if(!calm)u.off.value.addScaledVector(u.v.value,dt);u.t.value=calm?0:T;u.cam.value.copy(camr.position);u.px.value=2*Math.tan(camr.fov*Math.PI/360)/(innerHeight*scale);u.big.value=k<.1?.55:1;u.col.value.copy(snowC)}

/* ---------- Spor i snøen ---------- */
const stepT=(draw)=>tex(64,64,g=>{g.fillStyle='#fff';g.strokeStyle='#fff';g.lineCap='round';draw(g)});
const TRN=150,mkTracks=(t,s)=>{const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(s,s).rotateX(-Math.PI/2),keepA(new THREE.MeshBasicMaterial({map:t,color:'#3d5688',transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),TRN);m.frustumCulled=false;m.count=0;m.n=0;scene.add(m);return m};
const birdT=mkTracks(stepT(g=>{for(const s of[-1,1]){g.lineWidth=3;for(const a of[-.42,0,.42]){g.beginPath();g.moveTo(32+s*13,36);g.lineTo(32+s*13+Math.sin(a)*17,36-Math.cos(a)*17);g.stroke()}g.beginPath();g.moveTo(32+s*13,36);g.lineTo(32+s*13,50);g.stroke()}}),.085),pawT=mkTracks(stepT(g=>{g.beginPath();g.ellipse(32,40,11,9,0,0,TAU);g.fill();for(const[x,y]of[[-13,-2],[-5,-12],[5,-12],[13,-2]]){g.beginPath();g.ellipse(32+x,32+y,4.6,6,0,0,TAU);g.fill()}}),.058);
const nrm=new V3();function track(m,x,z,yaw){if(depth<.14||pathD(x,z)<.3)return;const e=.06,y=ground(x,z);nrm.set(ground(x-e,z)-ground(x+e,z),2*e,ground(x,z-e)-ground(x,z+e)).normalize();q4.setFromUnitVectors(UP,nrm).multiply(new THREE.Quaternion().setFromAxisAngle(UP,yaw+Math.PI));m.setMatrixAt(m.n,m4.compose(p3.set(x+nrm.x*.004,y+.004,z+nrm.z*.004),q4,s3.set(1,1,1)));m.n++;m.count=Math.max(m.count,m.n);m.n%=TRN;m.instanceMatrix.needsUpdate=true}
const wipeTracks=()=>{for(const m of[birdT,pawT])m.count=m.n=0};

/* ---------- Mat i bildet ---------- */
const seedM=castIn(inst(ball(.0058,6,5),mat({color:'#2b2521',roughness:.4}),[...Array(6*7)].map(()=>new THREE.Matrix4()),scene),'near');seedM.frustumCulled=false;
const wormM=[...Array(5)].map(()=>{const g=new THREE.Group(),m=mat({color:'#c0675c',roughness:.32});g.seg=[...Array(9)].map((_,i)=>mesh(ball(.0085-.0005*Math.abs(i-3),8,6),m,g));castIn(g,'near');scene.add(g);g.visible=false;return g});
const bugM=[...Array(4)].map(()=>{const g=new THREE.Group(),m=mat({color:'#2a1d16',roughness:.5}),L=[[ball(.0085,8,6),M(0,0,-.006,0,0,0,1,.85,1.25)],[ball(.0050,7,5),M(0,-.001,.007)]];for(const s of[-1,1])for(let i=0;i<4;i++){const a=(i-1.5)*.55;L.push([...rod([s*.004,0,.004-i*.003],[s*.018,.007,Math.sin(a)*.018],.0009,.0007,4)],[...rod([s*.018,.007,Math.sin(a)*.018],[s*.028,-.012,Math.sin(a)*.030],.0007,.0004,4)])}mesh(merge(L.map(([q,k])=>[q,k,'#2a1d16'])),mat({vertexColors:true}),g);mesh(cyl(.0006,.0006,1,3),mat({color:'#e8eef6'}),g,false).position.y=.5;castIn(g,'near');scene.add(g);g.visible=false;return g});
function foodView(T){const f=S.fruit;berryMesh.forEach((m,i)=>{const n=f?f[i]:2;m.visible=!today().wx.spring&&n>0;const s=(1+hs(i,3)*.35)*(n===1?.72:1);m.scale.setScalar(s);m.rotation.z=calm?0:Math.sin(T*1.6+i)*.06*(1+U.uWind.value*2)});
  const sd=S.seeds||[1,1,1,1,1,1];for(let i=0;i<6;i++)for(let j=0;j<7;j++){const p=FEED.seed[i];if(sd[i])m4.compose(p3.set(p.x+(hs(i+3,j)-.5)*.075,p.y+.001,p.z+(hs(j,i+9)-.5)*.06),q4.setFromEuler(e4.set(0,hs(i,j)*7,0)),s3.set(.95,.55,1.6));else m4.makeScale(0,0,0);seedM.setMatrixAt(i*7+j,m4)}seedM.instanceMatrix.needsUpdate=true;
  wormM.forEach((g,i)=>{const w=(S.worms||[])[i];g.visible=!!w;if(!w)return;const u=clamp(w.a*1.6,0,1)*clamp((w.life-w.a)*1.6,0,1);g.position.set(w.x,w.y,w.z);g.seg.forEach((q,j)=>{const h=j*.0105*u,b=j/8;q.position.set(Math.sin(T*2.6+j*.55+i)*.007*j*b+b*b*.02,h+.001-b*b*.018*u,Math.cos(T*2.1+j*.6+i)*.006*j*b)})});
  bugM.forEach((g,i)=>{const b=(S.bugs||[])[i];g.visible=!!b;if(!b)return;const p=CREV[b.i];g.position.set(p.x,p.y+Math.sin(T*.8+b.a)*.05,p.z);g.rotation.y=T*.4+b.a;g.children[1].scale.y=Math.max(.05,.24-Math.sin(T*.8+b.a)*.05);g.children[1].position.y=g.children[1].scale.y/2});
  const A=S.apple;for(let i=0;i<Math.min(9,appleM.count-9);i++){const n=A?A[i]??3:3,p=TREEAPPLE[i];m4.compose(p3.set(p.x,p.y,p.z),q4.setFromEuler(e4.set(0,p.x*9,0)),s3.setScalar(n?.62+.13*n:0));appleM.setMatrixAt(9+i,m4)}appleM.instanceMatrix.needsUpdate=true}

/* ---------- Dyrene ---------- */
const robin=bird(ROBIN),rob=avatar(robin,1);let other,oth,hawkB,hawkA,kat;const pals={};
/* resten lages når det er bruk for dem, så siden kommer raskt i gang */
const PALS={tit:TIT,bull:BULL,bullf:{...BULL,color:(c,...a)=>{BULL.color(c,...a);const k=clamp((c.r-c.b)*2.2,0,1);c.lerp(C('#a99a90'),k*.9)}}};
const LAZY=[()=>other||(other=bird({...ROBIN,k:.97},1),oth=avatar(other,5),other.root.visible=false),()=>pal(0,'tit'),()=>pal(1,'bull'),()=>pal(2,'tit'),()=>pal(3,'bullf'),()=>pal(4,'tit'),()=>kat||(kat=makeCat(),kat.root.visible=false),()=>hawkB||(hawkB=bird(HAWK),hawkA=avatar(hawkB,9),hawkB.root.visible=false)];
function pal(i,k){const id=i+k;if(!pals[id]){const b=bird(PALS[k],1);b.root.visible=false;pals[id]={b,a:avatar(b,i*3+2)}}return pals[id]}
const lazyStep=()=>{const f=LAZY.shift();if(f)f();return!!f};
const track0={};
function place(o,a,p,dt,T,q){o.root.visible=true;o.root.position.set(p.x,p.y,p.z);const y0=a.y0??p.yaw,yr=dt>0?angle(p.yaw-y0)/dt:0;a.y0=p.yaw;a.yr=damp(a.yr||0,clamp(yr,-5,5),10,dt);a.act(dt,T,{air:p.air,vy:p.vy||0,sp:p.sp||0,land:p.land||0,sing:p.sing>0?1:0,peck:p.peck||0,turn:a.yr,...q});o.root.rotation.set(0,p.yaw,a.s.roll,'YXZ')}
const look3=(p,q,h=.18)=>{const dx=q.x-p.x,dz=q.z-p.z;return[angle(Math.atan2(dx,dz)-p.yaw),Math.atan2(q.y-p.y-h,Math.hypot(dx,dz))]};
let flapT=0;
function animals(dt,T){const play=S.mode==='play'||S.mode==='pause'||S.mode==='free',night=S.mode==='night',b=S.b||bird0(HEROI),far=o=>1/(1+.42*Math.max(0,Math.hypot(o.x-camr.position.x,o.y-camr.position.y,o.z-camr.position.z)-.9));
  /* hva ser rødstrupen på? */
  let aim=null,al=0;const c=S.cat,k=S.hawk;if(play&&!b.air){if(k&&(k.st==='warn'||k.st==='dive')){aim=look3(b,k);al=1}else if(k&&k.st==='omen')al=1;else if(c&&c.st!=='away'&&Math.hypot(c.x-b.x,c.z-b.z)<7){aim=look3(b,{x:c.x,y:ground(c.x,c.z)+.3,z:c.z});al=c.st==='crouch'?1:.6}else if(S.rival&&S.rival.st==='sit'&&D3(S.rival,b)<8&&S.idle<9){aim=[...look3(b,S.rival,0),.7]}else if(S.worms&&S.worms.length){const w=S.worms.find(w=>Math.hypot(w.x-b.x,w.z-b.z)<2.2);if(w)aim=[...look3(b,w),.8]}}
  const closeUp=S.mode==='title'||S.mode==='win',flash=play&&S.hurt>1.2&&Math.sin(T*34)>.35;
  place(robin,rob,b,dt,T,{up:IN.up&&b.air,hop:b.hop,aim,alarm:al,cold:play||night?smooth(38,8,S.warm)*.9+(night?.2:0):.25,sleep:night||S.mode==='morning'?1:0,sing:b.sing>0||(S.mode==='win'&&Math.sin(T*.7)>.2)?1:0,flap:v=>play&&emit('flap',v)});robin.root.visible=!flash;robin.detail(1);
  /* rivalen eller maken */
  const r=S.rival;if(r&&r.st!=='away'&&(play||night||S.mode==='morning')&&(r.st!=='flee'||r.air)){LAZY[0]&&!other&&LAZY.shift()();place(other,oth,r,dt,T,{sleep:night&&r.mate?1:0,sing:r.sing>0?1:0,cold:.2});other.detail(far(r)*1.6)}
  else if(S.mode==='win'&&S.love&&other){place(other,oth,{...perchAt(MATEI),yaw:HANG-.35,air:0},dt,T,{sing:Math.sin(T*.7)<-.25?1:0});other.detail(1)}else if(other)other.root.visible=false;
  const used=new Set();if(play||S.mode==='title')(S.flock||titleFlock()).forEach((o,i)=>{if(o.gone>0&&!o.air||LAZY.length>1)return;const q=pal(i,o.k);used.add(q);place(q.b,q.a,o,dt,T,{cold:.3});q.b.detail(far(o)*1.5)});for(const i in pals)if(!used.has(pals[i]))pals[i].b.root.visible=false;
  if(kat){const on=play&&c&&c.st!=='away';kat.root.visible=!!on;if(on){const y=ground(c.x,c.z)+c.y;kat.root.position.set(c.x,Math.max(y,floorAt(c.x,c.z,y+.4)+c.y),c.z);kat.root.rotation.y=c.yaw;kat.pose({crouch:c.cr,walk:c.ph,speed:c.sp,leap:c.st==='leap',air:clamp(c.vy/4,-1,1),sit:c.st==='sit',aim:c.aim,wig:c.st==='crouch'?1:0},T,dt);const n=Math.floor(c.ph*4);if(n!==track0.cat&&c.st!=='leap'&&dt){track0.cat=n;const s=n&1?1:-1;track(pawT,c.x+Math.cos(c.yaw)*s*.045,c.z-Math.sin(c.yaw)*s*.045,c.yaw)}}}
  if(hawkB){const on=play&&k&&k.st!=='away'&&k.st!=='omen';hawkB.root.visible=!!on;if(on){const q={x:k.x,y:k.y,z:k.z,yaw:Math.atan2(k.vx,k.vz),air:1,vy:k.st==='warn'?-1.2:k.vy*.5,sp:9,land:k.st==='dive'&&!k.miss&&D3(k,b)<2.2?.8:0};place(hawkB,hawkA,q,dt,T,{});hawkB.detail(clamp(far(k)*2.4,.3,1))}}}
const tf=[];function titleFlock(){if(!tf.length)for(const[k,x]of[['tit',0],['bull',1],['tit',2]])tf.push({k,...bird0(FEEDI[x]),yaw:x*2+.6,sing:0});return tf}

/* ---------- Vær og liv rundt hagen ---------- */
let smokeT=0,breathT=1,steamT=0,dripT=0,gustT=0;
function ambience(dt,T){const d=today(),wx=d.wx,b=S.b,warmL=smooth(1.05,1.3,view.t),lit=mix(1,.34,warmL);snowC.copy(U.uGlow.value).lerp(mc.set('#fff'),.5).lerp(U.uSky.value,.25).multiplyScalar(mix(1.0,.42,warmL)*(1-.25*wx.over));
  snowfall(dt,T,wx.fall||0,wx.wind||0);
  if(!calm&&dt){
    /* ovnen: røyk fra pipa */smokeT-=dt;if(smokeT<0&&(S.mode==='title'||S.mode==='win'||S.mode==='free'||ovenOn())){smokeT=.17;fog1(HOUSE.x-1.8+rnd(-.05,.05),HOUSE.ridge+1.25,HOUSE.z-.5,{vy:.95,vx:rnd(-.1,.1),vz:rnd(-.1,.1),s:.22,g:.52,life:rnd(4.5,6.5),a:.30*lit+.05,drag:.35,wind:1.1,c:C('#fff').copy(snowC).multiplyScalar(.86).lerp(U.uFog.value,.35)})}
    steamT-=dt;if(steamT<0&&depth>.05){steamT=.36;fog1(COMP.x+rnd(-.3,.3),COMP.y+.08,COMP.z+rnd(-.3,.3),{vy:.22,s:.10,g:.20,life:rnd(1.6,2.6),a:.17*lit,drag:.6,wind:.8})}
    /* pusten synes i kulda */breathT-=dt;if(b&&!b.air&&breathT<0&&d.temp<0){breathT=b.sing>0?.34:rnd(1.1,1.7);const y=b.yaw+rob.s.hy,h=.205;fog1(b.x+Math.sin(y)*.11,b.y+h,b.z+Math.cos(y)*.11,{vx:Math.sin(y)*.16,vy:.05,vz:Math.cos(y)*.16,s:.018,g:.075,life:.9,a:.30*lit,drag:1.6,wind:.5})}
    /* dryppende istapper */if(wx.wet&&(dripT-=dt)<0){dripT=.09/wx.wet;const x=HOUSE.x+rnd(-4.3,4.3),q=bits[bn];Object.assign(q,{x,y:HOUSE.eave-.55,z:HOUSE.z+HOUSE.d+.6,vx:0,vy:-.3,vz:0,a:.75,s:.0055});bitM.setColorAt(bn,C('#cfe4f6'));bn=(bn+1)%BITS;bitM.instanceColor.needsUpdate=true}
    /* fokksnø langs bakken i vind */if(wx.wind>.6&&(gustT-=dt)<0){gustT=.05;const a=rnd(0,TAU),r=rnd(.5,7),x=camr.position.x+Math.cos(a)*r,z=camr.position.z+Math.sin(a)*r;if(inGrid(x,z))fog1(x,ground(x,z)+rnd(.02,.35),z,{vx:3.4,vz:1.1,s:rnd(.2,.6),g:.4,life:rnd(.6,1.3),a:.20,drag:.4,wind:3})}
    if(swing.h)swing.h.rotation.x=Math.sin(T*1.1)*(.03+(wx.wind||0)*.16)}
  mistTick(dt);bitsTick(dt)}

/* ---------- Merker i verden: hvor du lander, og en skygge rett under deg ---------- */
const ringT=tex(128,128,g=>{g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.arc(64,64,46,0,TAU);g.stroke();g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(64,64,9,0,TAU);g.fill()});
const ring=new THREE.Sprite(keepA(new THREE.SpriteMaterial({map:ringT,color:C('#ffd98a').multiplyScalar(1.6),transparent:true,depthTest:false,depthWrite:false,opacity:0})));ring.renderOrder=9;scene.add(ring);
const blob=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),keepA(new THREE.MeshBasicMaterial({map:TX.dot,color:'#16294a',transparent:true,opacity:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})));blob.renderOrder=1;scene.add(blob);
function marks3(dt){const b=S.b,on=(S.mode==='play'||S.mode==='free')&&b,i=on&&b.air?(b.home?b.home.i:S.aim):-1;let o=0;if(i>=0){const p=perchAt(i);ring.position.set(p.x,p.y+.02,p.z);const d=ring.position.distanceTo(camr.position);ring.scale.setScalar(clamp(d*.040,.045,.20));o=b.home?.9:.55}ring.material.opacity=damp(ring.material.opacity,o,12,dt);ring.visible=ring.material.opacity>.02;
  blob.visible=!!on;if(on){const f=floorAt(b.x,b.z,b.y+.05),h=b.y-f;blob.position.set(b.x,f+.012,b.z);blob.scale.setScalar(.20+Math.min(.5,h*.09));blob.material.opacity=b.on!==null&&h>.05?0:.46*clamp(1.1-h*.16,.12,1)}}

/* ---------- Kamera ---------- */
const view={t:.4,yaw:0,pit:.2,d:1.1,fov:50,snap:1,shake:0,cut:0,p:new V3(),k:new V3(),fade:1,f:1,idle:0,eye:0};
/* fast mark, hus og skjul: kameraet skal aldri inn i dem */
const inside=(x,y,z)=>{const lx=x-HOUSE.x,lz=z-HOUSE.z;if(Math.abs(lx)<HOUSE.w+.18&&Math.abs(lz)<HOUSE.d+.18&&y<roofY(lz)+.05)return true;if(Math.abs(lx)<HOUSE.w+.62&&Math.abs(lz)<HOUSE.d+.72&&y>roofY(lz)-.34&&y<roofY(lz)+.34+roofT)return true;const[sx,sz]=shedL(x,z);if(Math.abs(sx)<2.1&&Math.abs(sz)<1.6&&y<shedY(sz)+.12&&y>SHED.g+(sz>0?2.1:-1))return true;return y<ground(x,z)+.07};
const tv=new V3(),tk=new V3();
/* faste utsnitt */
const closeShot=(i,a,r,h,side,up)=>{const p=perchAt(i);tv.set(p.x+Math.sin(a)*r,p.y+h,p.z+Math.cos(a)*r);tk.set(p.x+Math.cos(a)*side,p.y+up,p.z-Math.sin(a)*side)};
function camera(dt,T){const b=S.b,w=innerWidth,h=innerHeight,wide=w>720&&w>h*1.05,m=S.mode,sw=calm?0:1;let fov=50;
  if((m==='play'||m==='pause'||m==='free')&&b){
    const look=IN.look||0;view.idle=S.idle>7&&!b.air&&!look&&m!=='pause'?Math.min(1,view.idle+dt*.25):Math.max(0,view.idle-dt*3);if(view.idle>0&&sw)S.cy+=dt*.05*view.idle;
    const cp=S.cp+(b.air&&!look?clamp(-b.vy*.045,-.20,.30):0),dist=(b.air?1.20+Math.max(0,b.sp-6)*.05:1.00-view.idle*.14)*(w<h?1.22:1)*(b.home?.94:1);view.yaw=view.snap?S.cy:turn(view.yaw,S.cy,1-Math.exp(-dt*11));view.pit=view.snap?cp:damp(view.pit,cp,5,dt);view.d=view.snap?dist:damp(view.d,dist,2.6,dt);
    /* punktet kameraet følger, litt etter fuglen */tk.set(b.x,b.y+.13,b.z);if(view.snap)view.k.copy(tk);else{view.k.x=damp(view.k.x,tk.x,16,dt);view.k.y=damp(view.k.y,tk.y,b.air?11:9,dt);view.k.z=damp(view.k.z,tk.z,16,dt)}
    const cy=Math.cos(view.pit),ox=-Math.sin(view.yaw)*cy,oy=Math.sin(view.pit),oz=-Math.cos(view.yaw)*cy;let d=view.d,o=view.k;for(let i=1;i<=9;i++){const q=view.d*i/9;if(inside(o.x+ox*q,o.y+.05+oy*q,o.z+oz*q)){d=Math.max(.34,view.d*(i-1)/9);break}}view.free=view.snap||d<(view.free??9)?d:damp(view.free,d,3.5,dt);d=view.free;
    camr.position.set(o.x+ox*d,Math.max(o.y+.06+oy*d,ground(o.x+ox*d,o.z+oz*d)+.09),o.z+oz*d);const a=b.air?.55:.30;tv.set(o.x+Math.sin(view.yaw)*a,o.y+(b.air?.05:.045)+(w<h?-.03:0),o.z+Math.cos(view.yaw)*a);fov=(w<h?64:51)+smooth(6.2,10.4,b.sp||0)*13;camr.lookAt(tv);view.snap=0}
  else if(m==='night'||m==='morning'){const n=S.n||0,i=b.on??HEROI,wideShot=m==='night'&&n>.24&&n<.80;
    if(wideShot){/* hagen under stjernene */const u=(n-.24)/.56,a=mix(-.55,.10,smooth(0,1,u));camr.position.set(-1.5+u*2.4,ground(-1.5,15)+1.0+u*1.3,15.2-u*1.2);tv.set(-6.5+u*2.2,4.2+u*3.6,-9);camr.lookAt(tv);fov=w<h?74:60}
    else{const p=PERCH[i],a0=p.nest&&!p.ax?NEST.ry:b.yaw,a=(p.cover||p.nest&&p.ax!=null&&p.y>SPR.g?a0:NEST.ry)+.55+Math.sin(T*.10)*.10*sw,r=(w<h?1.0:.78)*(1+.10*Math.sin(T*.07)*sw);closeShot(i,a,r,.16,wide?-.17:0,wide?.10:-.02);camr.position.copy(tv);if(camr.position.y<ground(tv.x,tv.z)+.1)camr.position.y=ground(tv.x,tv.z)+.1;camr.lookAt(tk)}view.snap=1}
  else{/* nærbilde på rogna, i tittelen og når våren kommer */const two=m==='win'&&S.love,a=HANG+Math.sin(T*.13)*.13*sw,r=(wide?.80:1.02)*(two?1.12:1);closeShot(HEROI,a,r,.145,wide?-.215:0,wide?.115:-.155);camr.position.copy(tv);camr.lookAt(tk);fov=wide?48:56;view.snap=1}
  if(view.shake>0&&sw){view.shake=Math.max(0,view.shake-dt*2.2);camr.position.x+=Math.sin(T*71)*view.shake*.03;camr.position.y+=Math.sin(T*83)*view.shake*.03}
  view.fov=view.snap?fov:damp(view.fov,fov,4,dt);if(Math.abs(camr.fov-view.fov)>.01){camr.fov=view.fov;camr.updateProjectionMatrix()}
  /* løv og bar foran fuglen løses opp */const hid=S.hid&&S.hid.id!=='tak'&&S.hid.id!=='kasse',e=(m==='play'||m==='free'||m==='pause')&&b||((m==='night'&&!(S.n>.24&&S.n<.80))||m==='morning');view.eye=damp(view.eye,e?1:0,9,dt);if(b)U.uEye.value.set(b.x,b.y+.10,b.z,view.eye)}

/* ---------- Ett bilde ---------- */
let seasonDay=-9;
function season(){const d=today(),id=S.mode==='win'?9:S.day;if(id!==seasonDay){seasonDay=id;setSeason(d.wx);wipeTracks();mist.L.length=0;U.uWind.value=.2+(d.wx.wind||0)*1.3;U.uMist.value=d.wx.mist||0;view.t=S.t}return d}
function show(dt,T){const d=season(),m=S.mode,b=S.b;view.t=Math.abs(view.t-S.t)>.25?S.t:damp(view.t,S.t,3,dt);
  animals(dt,T);camera(dt,T);lighting(view.t,d.wx,T);foodView(T);ambience(dt,T);marks3(dt);
  /* klipp mellom utsnittene i natten */let f=1;if(m==='night'){for(const c of[.24,.80])f*=smooth(.0,.022,Math.abs(S.n-c));f*=1-smooth(.955,1,S.n)}view.f=m==='night'?f:damp(view.f,view.fade,m==='morning'?2.2:4,dt);
  const p=b||bird0(HEROI),play=m==='play'||m==='free';p3.set(p.x,p.y+.1,p.z);if(play)p3.addScaledVector(s3.set(Math.sin(view.yaw),0,Math.cos(view.yaw)),b.air?1.6:.7);
  draw(dt,T,{focus:p3,soft:play||m==='pause'?0:1.2,hurt:play?clamp(S.hurt-1.4,0,1):0,cold:play?smooth(26,5,S.warm):m==='night'?smooth(20,2,S.warm):0,fade:view.f})}

on('eat',(k,p)=>{if(k==='berry'){grains(p,5,.5,'#c2160d',.004);if(depth>.2)puff({x:p.x,y:p.y+.05,z:p.z},.5)}else if(k==='seed'||k==='grain')grains(p,4,.4,k==='seed'?'#2b2521':'#d9b45e',.003);else if(k==='worm')grains(p,7,.6,'#3a261b',.005)});
on('takeoff',(b,g)=>{const p={x:b.x,y:b.y,z:b.z};if(g)puff(p,.9);else grains(p,depth>.2?7:0,.35)});
on('ground',(b,v)=>puff(b,.8+Math.min(1.2,v*.16)));on('land',(b,p)=>{if(depth>.2&&!p.nest&&!p.cover)grains(b,6,.3)});
on('hop',b=>{track(birdT,b.x,b.z,b.yaw);if(depth>.2)grains(b,2,.35)});on('thud',c=>puff({x:c.x,y:ground(c.x,c.z),z:c.z},2.2));
on('hurt',(b,n,soft)=>{feathers(b,soft?4:12);view.shake=calm?0:soft?.5:1.2});on('dawn',()=>{view.snap=1;view.f=0});on('day',()=>{view.snap=1});
