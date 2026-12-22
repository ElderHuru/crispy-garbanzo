/* Dyrene: rødstrupe, hauk, småfugler, katt og elg, med pels og fjær i kode.
   Fuglene modelleres i sin egen målestokk og skaleres til naturlig størrelse med BIRD. */
const BIRD=.44;

/* ---------- Pels og fjær: skall utenpå en sveipet kropp ---------- */
/* pts: [z, y, radius, bredde] fra hale til nebb */
function sweep(pts,rings,seg,color,headY){const cv=[0,1,2,3].map(k=>new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[k]??1,0,0)),false,'catmullrom',.5));const at=t=>cv.map(c=>c.getPoint(t).x);
  const P=[],Q=[],T=[],K=[],W=[],I=[];for(let i=0;i<=rings;i++){const t=i/rings,[z,y,r0,w]=at(t),a=at(Math.max(0,t-.01)),b=at(Math.min(1,t+.01)),tz=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tz,ty)||1,r=i===0||i===rings?0:Math.max(.0005,r0);
    for(let j=0;j<=seg;j++){const th=j/seg*TAU,cs=Math.cos(th)*r,x=Math.sin(th)*r*w;P.push(x,y+cs*tz/l,z-cs*ty/l);T.push(j/seg,t);K.push(0,-ty/l,-tz/l);W.push(headY?smooth(headY[0],headY[1],y+cs*tz/l*.4):0);if(i<rings&&j<seg){const o=i*(seg+1)+j;I.push(o,o+1,o+seg+1,o+1,o+seg+2,o+seg+1)}}}
  const g=geo(P,null,T,null,I),n=g.attributes.normal;for(let i=0;i<=rings;i++){const a=i*(seg+1),b=a+seg;const v=new V3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();for(const q of[a,b])n.setXYZ(q,v.x,v.y,v.z)}
  const m=Math.floor(rings/2)*(seg+1),h=m+Math.floor(seg/2),out=n.getY(m)*(P[m*3+1]-P[h*3+1])+n.getZ(m)*(P[m*3+2]-P[h*3+2]);
  if(out<0){for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const s=ix[i];ix[i]=ix[i+1];ix[i+1]=s}}
  const col=[],c=new THREE.Color();for(let i=0;i<n.count;i++){color(c,P[i*3],P[i*3+1],P[i*3+2],n.getX(i),n.getY(i),n.getZ(i));col.push(c.r,c.g,c.b)}
  return{P,N:[...n.array],T,K,W,col,I:[...g.index.array],n:n.count}}
function fur(s,shells,len,cells,piv,lenf){const see=false;if(lenf){s={...s,N:s.N.slice(),K:s.K.slice()};for(let i=0;i<s.n;i++){const f=lenf(s.P[i*3],s.P[i*3+1],s.P[i*3+2]);for(let j=0;j<3;j++){s.N[i*3+j]*=f;s.K[i*3+j]*=f}}}const P=[],N=[],T=[],K=[],W=[],c=[],H=[],I=[];const put=(a,b)=>{for(let i=0;i<b.length;i++)a.push(b[i])};for(let k=0;k<shells;k++){put(P,s.P);put(N,s.N);put(T,s.T);put(K,s.K);put(W,s.W);put(c,s.col);for(let i=0;i<s.n;i++)H.push(k/(shells-1||1));for(const q of s.I)I.push(q+k*s.n)}
  const g=geo(P,N,T,c,I);g.setAttribute('sh',new THREE.Float32BufferAttribute(H,1));g.setAttribute('comb',new THREE.Float32BufferAttribute(K,3));g.setAttribute('hw',new THREE.Float32BufferAttribute(W,1));
  const un={uHead:{value:new THREE.Vector2()},uPiv:{value:piv||new V3()},uLen:{value:len},uPuff:{value:0},uCells:{value:new THREE.Vector2(...cells)}};
  const m=mesh(g,mat({vertexColors:true,roughness:1},{kind:'fur',extra:un,see}),null,false);const core=mesh(geo(s.P,s.N,s.T,null,s.I),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),m);core.receiveShadow=false;m.un=un;m.core=core;m.len=len;m.shells=shells;m.per=s.I.length;m.frustumCulled=false;return m}

/* ---------- Fjær ---------- */
const featherG=(()=>{const g=new THREE.PlaneGeometry(1,1,3,6);g.rotateX(-Math.PI/2);g.translate(0,0,-.5);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const z=-p.getZ(i),x=p.getX(i);p.setY(i,-z*z*.10-x*x*.35);u.setY(i,z)}g.computeVertexNormals();return g})();
/* Kroppsform delt av alle småfugler */
const BODY=[[-.262,.196,0],[-.25,.197,.022],[-.195,.203,.055],[-.115,.211,.094],[-.03,.224,.119],[.036,.256,.122],[.078,.308,.108],[.101,.358,.094],[.118,.402,.0835],[.130,.437,.068],[.137,.459,.043],[.139,.470,0]];
const ROBIN={k:1,flight:['#a08a68','#8a7452'],covert:'#a8956c',lid:'#a65f30',eye:'#120b08',beak:'#2d221c',leg:'#6b4632',tail:.225,prim:1,
  color(c,x,y,z,nx,ny,nz){const zc=.045+smooth(.27,.42,y)*.075,a=Math.atan2(Math.abs(x),z-zc),v=(n2(x*70+9,y*70)-.5)*.16;
    c.set('#877350');c.lerp(C('#6f5e41'),smooth(.42,.47,y)*.7);c.lerp(C('#957d52'),smooth(.02,-.16,z)*.5);
    const under=(1-smooth(.15,.215,y+Math.max(0,-z-.05)*.35+v*.15))*smooth(-.45,.25,-ny+nz*.5);c.lerp(C('#b98e5e'),(1-smooth(.02,.11,Math.abs(y-.205)))*smooth(.35,.8,Math.abs(nx))*.75);c.lerp(C('#ece4d6'),under);
    /* oransje: panne, kinn og bryst, smalere nedover */
    const w0=y>.40?mix(1.42,.98,smooth(.415,.452,y)):y<.31?mix(.62,1.32,smooth(.185,.31,y)):mix(1.32,1.42,smooth(.31,.4,y)),front=w0+v,o=(1-smooth(front-.16,front+.12,a))*smooth(.175,.235,y+v*.22)*(1-smooth(.446,.463,y));
    const gr=Math.exp(-Math.pow((a-front-.24)/.2,2))*smooth(.235,.31,y)*(1-smooth(.445,.47,y));c.lerp(C('#8c989c'),gr*.8);
    c.lerp(C('#dd621d'),o);c.lerp(C('#ec8a42'),o*smooth(.27,.19,y)*.6);c.lerp(C('#cc4f17'),o*smooth(.36,.42,y)*.5);c.multiplyScalar(1+(n2(x*160,y*160+z*90)-.5)*.22*o)}};
const HAWK={k:2.0,flight:['#6c7178','#4d5259'],covert:'#6d7882',eye:'#ffb300',beak:'#1c2024',leg:'#e0a820',tail:.42,prim:1.42,bars:1,lid:'#59636c',body:[[-.300,.196,0],[-.285,.197,.020],[-.215,.202,.046],[-.125,.210,.076],[-.03,.226,.100],[.036,.258,.107],[.078,.308,.098],[.101,.358,.084],[.118,.402,.0755],[.132,.437,.064],[.141,.459,.042],[.145,.468,0]],
  color(c,x,y,z,nx,ny,nz){const a=Math.atan2(Math.abs(x),z-.06),f=1-smooth(1.1,1.45,a);c.set('#5b666f');const b=Math.sin(y*236+Math.sin(x*60)*.7)*.5+.5,br=C('#e9dcc9').lerp(C('#a9673f'),smooth(.42,.8,b)*.8);c.lerp(br,f*(1-smooth(.4,.44,y)));c.lerp(br,1-smooth(.14,.2,y));c.lerp(C('#c07a4c'),f*smooth(.36,.40,y)*(1-smooth(.43,.45,y))*.7);c.lerp(C('#eee6da'),(1-smooth(.0,.012,Math.abs(y-.447)))*smooth(.8,1.1,a)*(1-smooth(1.5,1.9,a)))}};
/* dompap: korallrødt bryst, svart hette, hvit overgump */
const BULL={k:1.08,flight:['#23262c','#1c1e24'],covert:'#8d97a4',eye:'#0c0908',beak:'#191614',leg:'#4a3128',tail:.23,prim:1,fat:1.12,beakW:1.7,
  color(c,x,y,z,nx,ny,nz){const zc=.045+smooth(.27,.42,y)*.075,a=Math.atan2(Math.abs(x),z-zc),v=(n2(x*70+9,y*70)-.5)*.14;c.set('#7f8b99');c.lerp(C('#f4f1ec'),smooth(-.13,-.18,z));c.lerp(C('#e0533f'),(1-smooth(1.5,1.85,a+v))*smooth(.15,.21,y)*(1-smooth(.40,.42,y)));c.lerp(C('#f2ede6'),1-smooth(.13,.18,y));c.lerp(C('#111318'),smooth(.405,.42,y+Math.max(0,1.1-a)*.022+v*.03))}};
/* kjøttmeis: gult bryst med svart stripe, svart hode og hvite kinn */
const TIT={k:.98,flight:['#5c7686','#47606f'],covert:'#6f8b96',eye:'#0c0908',beak:'#17181a',leg:'#4b5a66',tail:.23,prim:.95,
  color(c,x,y,z,nx,ny,nz){const zc=.045+smooth(.27,.42,y)*.075,a=Math.atan2(Math.abs(x),z-zc),v=(n2(x*70+9,y*70)-.5)*.14;c.set('#75854a');c.lerp(C('#6d8592'),smooth(-.06,-.16,z));c.lerp(C('#e9c93a'),(1-smooth(1.45,1.8,a+v))*(1-smooth(.36,.375,y)));c.lerp(C('#f3efe2'),1-smooth(.13,.17,y));c.lerp(C('#14161a'),(1-smooth(.10,.20,a+v*.4))*smooth(.15,.2,y));c.lerp(C('#14161a'),smooth(.362,.375,y));const ch=Math.hypot((a-1.35)*.075,y-.402);c.lerp(C('#f8f6ef'),(1-smooth(.024,.034,ch)))}};

/* Fugl med to vingeledd (skulder og håndledd). lod: 0 full, 1 for fugler på avstand */
function bird(o,lod=0){const root=new THREE.Group(),body=new THREE.Group();root.add(body);root.scale.setScalar(o.k*BIRD);const fat=o.fat||1,rings=lod?44:76,seg=lod?36:68,shells=lod?8:18;
  const sp=sweep((o.body||BODY).map(([z,y,r])=>[z,y,r*(y<.4?fat:1)]),rings,seg,o.color,[.31,.385]);
  const piv=new V3(0,.335,.092),f=fur(sp,shells,.0165,o.bars?[190,170]:[150,104],piv,(x,y,z)=>mix(1,.55,smooth(.06,.12,z)*smooth(.38,.42,y)));body.add(f);
  const head=new THREE.Group();head.position.copy(piv);body.add(head);const eyeM=mat({color:o.eye,roughness:.06}),bk=mat({color:o.beak,roughness:.35}),lidM=mat({color:o.lid||'#8a6a4c',roughness:.9}),lids=[];
  for(const s of[-1,1]){const e=mesh(ball(.0142,lod?10:20,lod?8:16),eyeM,head,false);e.position.set(s*.0775,.0795,.066);const li=mesh(new THREE.TorusGeometry(.0148,.0026,8,22),bk,head,false);li.position.set(s*.081,.0795,.0668);li.rotation.y=s*1.18;const g=mesh(ball(.0036,8,6),new THREE.MeshBasicMaterial({color:'#fff'}),null,false);g.position.set(s*.0888,.0862,.0715);head.add(g);
    /* lukket øye: fjærene dekker det, og bare en mørk bue synes */const ar=mesh(new THREE.TorusGeometry(.0125,.0021,6,16,Math.PI*.86),bk,head,false);ar.position.set(s*.0815,.0838,.0690);ar.rotation.set(0,s*1.135,Math.PI*1.07);ar.visible=false;lids.push([g,li,ar,e]);
    if(o.bars){const q=mesh(ball(.0088,10,8),bk,head,false);q.position.set(s*.0812,.0795,.0702);const br=mesh(ball(1,12,8),lidM,head,false);br.position.set(s*.073,.0945,.064);br.scale.set(.013,.0055,.024);br.rotation.set(.34,s*.55,s*-.25);e.scale.setScalar(.86);li.scale.setScalar(.86)}}
  const up=new THREE.Group(),lo=new THREE.Group(),bw=o.beakW||(o.bars?1.6:1);for(const[g,y,q,l]of[[up,.0655,1,.082],[lo,.0585,.72,.072]]){g.position.set(0,y,.098);const c=new THREE.ConeGeometry(.0165*bw,l*(o.beakW?.8:.92),10);c.rotateX(Math.PI/2);c.translate(0,0,l*(o.beakW?.8:.92)/2);const m=mesh(c,bk,g);m.scale.set(q*.85,q*.62,1);if(o.bars&&q===1)m.rotation.x=.35;head.add(g)}
  /* bein: lår, tars og tær, så fuglen kan huke seg og hoppe */
  const lm=mat({color:o.leg,roughness:.6}),toes=(()=>{const L=[];for(const a of[-.45,0,.45,Math.PI])L.push([cyl(.0020,.0040,.056,6),M(Math.sin(a)*.027,.0045,.006+Math.cos(a)*.027,Math.PI/2,0,-a)],[new THREE.ConeGeometry(.0018,.016,5),M(Math.sin(a)*.060,.0025,.006+Math.cos(a)*.060,Math.PI/2+.25,0,-a)]);return merge(L)})();
  const legs=[-1,1].map(s=>{const th=mesh(cyl(.0050,.0072,1,7),lm,body),ts=mesh(cyl(.0042,.0050,1,7),lm,body),ft=mesh(toes,lm,body);return{s,th,ts,ft}});
  /* vinger: hver fjær er en egen instans som brettes ut */
  const fm=mat({map:TX.feather,alphaTest:.5,side:THREE.DoubleSide,roughness:.85}),list=[];
  /* j: 1 = håndsvingfjær (følger håndleddet), 0 = arm. u: feste langs armen/hånda, a: vinkel utslått, l,w: mål, f*: sammenslått */
  for(let i=0;i<9;i++)list.push({j:1,u:.10+i/8*.90,a:.24+Math.pow(i/8,.9)*1.18,l:(.178+Math.sin(i/8*2.35)*.056)*o.prim,w:.041-i*.0008,fx:.022+i*.003,fa:.05-i*.022,fl:.235-i*.006,c:o.flight[i%2],y:-i*.0012});
  for(let i=0;i<8;i++)list.push({j:0,u:(i+.5)/8,a:-.12+i*.035,l:.150+i*.002,w:.046,fx:-.022+i*.005,fa:.10-i*.012,fl:.175+i*.004,c:o.flight[(i+1)%2],y:.004+i*.0005});
  for(let i=0;i<9;i++)list.push({j:i>5?1:0,u:i>5?(i-5)*.26:(i+.5)/6,z:.010,a:i>5?.18+(i-5)*.24:-.05+i*.05,l:.094,w:.043,fx:-.026+i*.0055,fa:.12-i*.02,fl:.108+(i%2)*.012,c:o.covert,y:.013+i*.0007});
  for(let i=0;i<9;i++)list.push({j:i>5?1:0,u:i>5?(i-5)*.24:(i+.5)/6,z:.022,a:i>5?.20+(i-5)*.26:-.05+i*.05,l:.060,w:.037,fx:-.024+i*.005,fa:.1-i*.015,fl:.066+(i%3)*.008,c:o.covert,y:.022+i*.0006});
  const wings=[-1,1].map(s=>{const g=new THREE.Group(),w=new THREE.Group();g.scale.x=s;g.add(w);body.add(g);const im=new THREE.InstancedMesh(featherG,fm,list.length);im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;list.forEach((q,i)=>im.setColorAt(i,C(q.c)));w.add(im);
    /* arm: fyldig fremkant dekket av små fjær */const arm=mesh(ball(1,12,8),mat({color:o.covert,roughness:1}),w),hand=mesh(ball(1,12,8),arm.material,w);return{w,im,arm,hand}});
  const tl=new THREE.InstancedMesh(featherG,fm,10);tl.castShadow=true;tl.frustumCulled=false;for(let i=0;i<10;i++)tl.setColorAt(i,C(o.flight[i%2]));const tail=new THREE.Group();tail.position.set(0,.203,-.205);tail.add(tl);body.add(tail);
  const yv=new V3(.94,.34,-.16).normalize(),zv=new V3(.135,.27,.91),xv=yv.clone().cross(zv).normalize();zv.copy(xv).cross(yv);const qF=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xv,yv,zv)),qS=new THREE.Quaternion(),pF=new V3(.127*Math.pow(fat,.8),.312,.050),pS=new V3(.066,.342,.036);
  castIn(root,'near');
  let key='',fan=-1;const mm=new THREE.Matrix4(),e=new THREE.Euler(),sc=new V3(),AL=.115,HL=.088;
  /* p: open 0..1, flap skuldervinkel, fold håndledd 0..1, twist vridning, sweep fremover, pitch, hy/hp hode, fan, sing, tail, puff, crouch 0..1, legs 0..1 inntrukket, blink */
  function pose(p){const k=p.open,puff=p.puff||0,cr=p.crouch||0;body.rotation.set(p.pitch,0,p.roll||0);const drop=cr*.055+puff*.018;body.position.y=-drop+(p.dy||0);const sl=k*.07;body.scale.set(1+puff*.13-sl,1+puff*.02-sl,1+puff*.06+sl*.8);
    f.un.uHead.value.set(p.hy,p.hp);f.un.uLen.value=f.len*(1+puff*1.1);head.rotation.set(p.hp,p.hy,0,'YXZ');head.position.y=piv.y;head.position.z=piv.z;
    for(const[g,r,a,y]of lids){const b=(p.blink||0)>.45;a.visible=b;g.visible=r.visible=y.visible=!b}
    up.rotation.x=-(p.sing||0)*.26;lo.rotation.x=(p.sing||0)*.40;
    /* bein: hofta sitter i kroppen, foten står fast i verden (eller trekkes inn under flukt) */
    const c=Math.cos(p.pitch),s=Math.sin(p.pitch),tuck=p.legs||0;for(const{s:sd,th,ts,ft}of legs){const hx=sd*.040,hy=.155,hz=-.012;
      /* fotens mål i kroppens rom */const gy=drop+(p.foot||0),gz=.016+(p.reach||0)*.10;let fx=sd*.040,fy=c*(gy)+s*(gz)*1,fz=-s*(gy)+c*gz;fy=mix(fy,.128,tuck);fz=mix(fz,-.085,tuck);
      /* kne/hæl bøyes bakover */const dy=hy-fy,dz=fz-hz,l=Math.hypot(dy,dz),b=Math.sqrt(Math.max(0,.0105-l*l*.25))*1.0,mx=(hy+fy)/2,mz=(hz+fz)/2,ky=mx+dz/l*b*.35,kz=mz-dy/l*b;
      const seg=(m,ay,az,by,bz)=>{const Y=by-ay,Z=bz-az,L=Math.hypot(Y,Z);m.position.set(fx,(ay+by)/2,(az+bz)/2);m.scale.set(1,L,1);m.rotation.set(Math.atan2(Z,Y),0,0)};seg(th,ky,kz,hy,hz);seg(ts,fy,fz,ky,kz);ft.position.set(fx,fy,fz);ft.rotation.set(mix(-p.pitch,1.2,tuck),0,0);ft.scale.setScalar(1-tuck*.25)}
    const fold=p.fold||0,K=[k.toFixed(3),fold.toFixed(3),(p.sweep||0).toFixed(3)].join();
    if(K!==key){key=K;/* arm peker ut og litt frem, hånda bøyes bakover i håndleddet */const sw=p.sweep||0,aa=.20+sw*.5+fold*.42,ha=aa-.16-fold*1.75,wx=Math.cos(aa)*AL*(1-fold*.18),wz=Math.sin(aa)*AL,hx=Math.cos(ha),hz=Math.sin(ha);
      for(const{im,arm,hand}of wings){for(let i=0;i<list.length;i++){const q=list[i],L=mix(q.fl,q.l*(q.j?1-fold*.10:1),k);let x,z,a;if(q.j){x=wx+hx*HL*q.u;z=wz+hz*HL*q.u;a=q.a*(1-fold*.30)+(ha-.04)*1.0+.0}else{x=wx*q.u;z=wz*q.u;a=q.a+aa*.35+fold*q.u*-.20}
          z+=(q.z||0)*(1-fold*.4);e.set(0,-mix(q.fa,a,k),0);mm.makeRotationFromEuler(e);mm.scale(sc.set(q.w*mix(1,1.18,k),L,L));mm.setPosition(mix(q.fx,x,k),q.y*mix(.5,1,k),mix((q.z||0)*.6,z,k));im.setMatrixAt(i,mm)}im.instanceMatrix.needsUpdate=true;
        arm.visible=hand.visible=k>.25;const t=smooth(.25,.7,k);arm.position.set(wx*.5,.004,wz*.5+.004);arm.rotation.y=-aa;arm.scale.set(AL*.56*t,.0125*t,.020*t);hand.position.set(wx+hx*HL*.42,.002,wz+hz*HL*.42+.004);hand.rotation.y=-ha;hand.scale.set(HL*.52*t,.008*t,.0135*t)}}
    for(const{w}of wings){e.set(-p.pitch*.92+(p.twist||0),0,p.flap,'XYZ');qS.setFromEuler(e);w.quaternion.slerpQuaternions(qF,qS,k);w.position.lerpVectors(pF,pS,k);if(k<.5)w.position.x+=puff*.006;if(p.lift)w.position.y+=p.lift*(1-k)}
    if(Math.abs(fan-p.fan)>.004){fan=p.fan;for(let i=0;i<10;i++){const j=i-4.5;e.set(0,j*(.026+p.fan*.105),j*mix(.13,.03,p.fan));mm.makeRotationFromEuler(e);const L=o.tail*(1-Math.abs(Math.abs(j)-2.6)*.018);mm.scale(sc.set(.044,L*.9,L));mm.setPosition(j*.0054,(i%2)*.0014-Math.abs(j)*mix(.0052,.0018,p.fan),0);tl.setMatrixAt(i,mm)}tl.instanceMatrix.needsUpdate=true}
    tail.rotation.set(-.10+(p.tail||0)-k*.52,0,p.tailRoll||0)}
  pose({open:0,flap:0,pitch:0,hy:0,hp:0,fan:0});scene.add(root);return{root,body,pose,fur:f,cfg:o,
    /* færre skall når fuglen er liten på skjermen */detail(q){const n=clamp(Math.round(shells*q),4,shells);f.geometry.setDrawRange(0,n*f.per)}}}

/* ---------- Bevegelse: oversetter hva fuglen gjør til vinger, bein og hode ---------- */
function avatar(b,seed=1){const s={open:0,ph:0,amp:0,fold:0,pitch:0,hy:0,hp:0,hyT:0,hpT:0,look:.4,blink:0,bt:rnd(1,4),bob:0,bobT:rnd(1,4),puff:.1,tuck:0,reach:0,roll:0,tail:0,fan:.05,shake:0,shT:rnd(6,14),burst:0,rest:0,crouch:0,beat:0,settle:0,wasAir:0,sleep:0};
  /* q: air, vy, sp fart, up, land 0..1, hop fase 0..1, peck 0..1, sing 0..1, cold 0..1, sleep 0..1, alarm 0..1, aim [yaw,pitch] mot noe fuglen ser på, turn svinghastighet */
  function act(dt,T,q){const air=q.air?1:0,land=q.land||0,sing=q.sing||0,al=q.alarm||0,cold=q.cold||0,D=(k,v,r)=>{s[k]=damp(s[k],v,r,dt)};
    if(s.wasAir&&!air){s.settle=.55;s.crouch=.9}else if(!s.wasAir&&air){s.burst=9;s.rest=0;s.ph=0}s.wasAir=air;s.settle=Math.max(0,s.settle-dt);
    D('open',air,air?26:s.settle>.38?5:13);D('sleep',q.sleep||0,1.6);
    /* vingeslag: nedslag med strak vinge, oppslag med bøyd håndledd. Små fugler flakser i støt med korte pauser */
    const climb=q.up||q.vy>.6,dive=air&&q.vy<-2.6,glide=air&&!climb&&!land&&q.vy<-.9&&q.sp>1.2,hz=land>.2?11:climb?10.5:8.6;
    if(air&&!glide&&!dive){if(s.rest>0&&!climb&&!land){s.rest-=dt;if(s.rest<=0)s.burst=4+Math.random()*5|0}else{const o=s.ph;s.ph+=dt*hz;if(Math.floor(s.ph)>Math.floor(o)){s.beat++;q.flap&&q.flap(climb?1:.6);if(!climb&&!land&&--s.burst<=0)s.rest=.16+Math.random()*.10}}}else if(air)s.ph=mix(s.ph,Math.floor(s.ph)+.28,Math.min(1,dt*8));
    const resting=air&&s.rest>0&&!climb&&!land,flat=glide||dive;D('amp',!air?0:resting?.05:flat?.0:land>.2?1.05:climb?1.12:.92,resting||flat?16:22);
    const p=s.ph%1,a=p*TAU,upst=p>.5?Math.sin((p-.5)*TAU):0,flap=.16+Math.cos(a)*s.amp*(climb?1.02:.90)+(flat?.10+Math.sin(T*5+seed)*.03:0);
    D('fold',!air?0:resting?.92:dive?.62:upst*.86*Math.min(1,s.amp),resting?18:40);
    D('tuck',air?(land>.35?0:1):0,land>.35?12:air?7:30);D('reach',air?land:0,14);
    /* hode: raske rykk mellom hvilepunkter, slik fugler gjør */
    s.look-=dt;if(s.look<0){s.look=rnd(.35,al?.9:2.3);const w=Math.random();s.hyT=air?rnd(-.12,.12):w<.3?0:rnd(-.95,.95);s.hpT=air?0:rnd(-.16,.22)}
    let hy=s.hyT,hp=s.hpT;if(q.aim&&!s.sleep){const k=al||q.aim[2]||.8;hy=mix(hy,clamp(q.aim[0],-1.25,1.25),k);hp=mix(hp,clamp(-q.aim[1],-.6,.5),k)}if(sing){hy=Math.sin(T*2.1)*.22;hp=0}if(s.sleep>.05){hy=mix(hy,.28,s.sleep);hp=mix(hp,.34+Math.sin(T*.9)*.02,s.sleep)}
    D('hy',hy,s.sleep>.1?3:24);D('hp',hp,s.sleep>.1?3:20);
    s.bt-=dt;if(s.bt<0){s.bt=rnd(1.6,5);s.blink=1}s.blink=Math.max(0,s.blink-dt*7.5);const lid=Math.max(s.sleep>.35?1:0,Math.sin(Math.min(1,s.blink)*Math.PI));
    /* knegg og vingeristing som er typisk for rødstrupen */
    s.bobT-=dt;if(s.bobT<0&&!air&&!s.sleep){s.bobT=rnd(al?.5:2,al?1.4:6);s.bob=1}s.bob=Math.max(0,s.bob-dt*4.2);const bob=s.bob>0?Math.sin(s.bob*Math.PI):0,fl=s.bob>.35?Math.sin((s.bob-.35)/.65*Math.PI):0;
    s.shT-=dt*(cold>.3?2:1);if(s.shT<0&&!air&&!al&&!q.hop&&!sing){s.shT=rnd(9,20);s.shake=.62}s.shake=Math.max(0,s.shake-dt);const sh=s.shake>0?Math.sin(s.shake/.62*Math.PI):0;
    D('puff',air?-.15:clamp(.08+cold*.75+s.sleep*.9-al*.35+sing*.22+Math.sin(T*1.5+seed)*.03,-.3,1),sh?14:2.6);const puff=clamp(s.puff+sh*.55,-.3,1.1);
    /* hopp: kort fraspark, kast og landing */
    const h=q.hop||0,hopAir=h>.34?(h-.34)/.66:0,hy0=h?Math.max(0,4*hopAir*(1-hopAir)):0,push=h&&h<.34?Math.sin(h/.34*Math.PI):0;D('crouch',!air&&s.settle>.42?.85:0,s.settle>.42?40:9);
    const peck=q.peck||0,pk=peck>0?Math.sin(peck*Math.PI):0,cr=Math.max(s.crouch,bob*.62,push*.8,pk*.30,al*.12,s.sleep*.55);
    const wantP=air?(land?mix(.42,-.34,land):resting?.74:clamp(.62-q.vy*.075,.22,1.15)):h?.26:pk?.02:.02-sing*.16-al*.10+s.sleep*.10;D('pitch',wantP,air?9:12);const pitch=s.pitch+pk*.74+bob*.16;
    D('roll',air?clamp(-(q.turn||0)*.20,-.85,.85):0,7);D('fan',air?(land?1:clamp(.38+Math.abs(s.roll)*.7+(q.vy<-1&&!dive?.35:0),.1,1)):.04+sing*.08,12);
    const vib=sing*Math.sin(T*58)*.03;b.pose({open:s.open,flap,fold:s.fold,sweep:Math.sin(a)*.34*s.amp+(land?.35:0)-(dive?.25:0),twist:-Math.sin(a)*.34*s.amp+(land?-.55*land:0),pitch,hy:s.hy*(1-pk),hp:(air?-pitch*.70:s.hp)-sing*.46+vib+pk*.52+(h?-.22:0),
      fan:s.fan,sing:sing*(.35+.65*Math.abs(Math.sin(T*23+Math.sin(T*7)*3))),tail:(air?-land*.12+Math.cos(a)*.05*s.amp:bob*.28+fl*.55+sing*.16+vib*1.2-pk*.15),tailRoll:air?s.roll*-.35:0,puff,crouch:cr,legs:s.tuck,reach:s.reach-(h?hy0*.25:0),foot:0,blink:lid,
      dy:air?-Math.cos(a+.7)*.013*s.amp:hy0*.17,roll:sh*Math.sin(s.shake*62)*.16,lift:fl*.045});
    return s}
  return{act,s}}


/* ---------- Katt: ledd i alle bein, poter som står stille mot bakken ---------- */
function makeCat(){const root=new THREE.Group(),body=new THREE.Group();root.add(body);scene.add(root);root.scale.setScalar(.46);
  const base='#86745f',dark='#2b2420',pale='#e4d8c4',tab=(c,x,y,z,nx,ny)=>{c.set(base);const s=Math.sin(z*27+n2(x*9+4,z*5)*3.4+Math.abs(x)*9)*.5+.5;c.lerp(C(dark),smooth(.48,.78,s)*smooth(-.45,.2,ny)*.82);c.lerp(C(dark),smooth(.82,.97,ny)*.55);c.lerp(C(pale),smooth(.45,.95,-ny)*.85);c.multiplyScalar(.9+n2(x*30,z*30+y*20)*.2)};
  body.add(fur(sweep([[-.60,.60,0],[-.585,.60,.07],[-.50,.605,.145],[-.36,.60,.165],[-.16,.585,.150],[.06,.565,.158],[.24,.575,.172],[.38,.615,.155],[.50,.685,.118],[.58,.745,.095],[.63,.775,.04],[.64,.78,0]],60,44,tab),13,.040,[130,100]));
  const head=new THREE.Group();head.position.set(0,.80,.60);body.add(head);
  head.add(fur(sweep([[-.15,-.01,0],[-.135,-.01,.065],[-.07,.0,.122,1.1],[0,.004,.142,1.14],[.06,-.004,.130,1.14],[.105,-.026,.098,1.1],[.14,-.044,.070,1.12],[.168,-.050,.048,1.05],[.18,-.050,0]],44,44,(c,x,y,z,nx,ny,nz)=>{c.set(base);const st=Math.sin(x*92+Math.sin(z*30)*.6)*.5+.5;c.lerp(C(dark),smooth(.55,.8,st)*smooth(.25,.75,ny)*smooth(.13,.02,z)*.85);const ck=Math.sin((y+z*.5)*85)*.5+.5;c.lerp(C(dark),smooth(.7,.9,ck)*smooth(.55,.9,Math.abs(nx))*smooth(.05,-.04,z)*.6);c.lerp(C(pale),smooth(.092,.125,z+Math.max(0,-y-.01)*.9)*(1-smooth(-.022,.012,y))*.95);c.lerp(C(pale),smooth(-.5,-.9,ny)*.8);const e=Math.hypot((Math.abs(x)-.058)*1.0,(y-.026));c.lerp(C(pale),(1-smooth(.030,.044,e))*smooth(.07,.1,z)*.55)}),11,.030,[96,64],null,(x,y,z)=>mix(1,.20,smooth(.03,.10,z))*mix(.25,1,smooth(.022,.048,Math.hypot((Math.abs(x)-.060)*.9,y-.027)+(z<.06?1:0)))));
  const eyeT=tex(64,64,g=>{const q=g.createRadialGradient(32,32,4,32,32,31);q.addColorStop(0,'#c9c24a');q.addColorStop(.55,'#a8a83a');q.addColorStop(1,'#5b6a22');g.fillStyle=q;g.fillRect(0,0,64,64);g.fillStyle='#070707';g.beginPath();g.ellipse(32,32,6.5,25,0,0,TAU);g.fill()}),em=new THREE.MeshStandardMaterial({map:eyeT,roughness:.05,emissive:'#fff',emissiveMap:eyeT,emissiveIntensity:.22}),rim=mat({color:'#1a1411',roughness:.6}),white=new THREE.MeshBasicMaterial({color:'#fff'});
  const eyes=[];for(const s of[-1,1]){const g=new THREE.Group();g.position.set(s*.060,.027,.1265);g.rotation.y=s*.44;head.add(g);const e=new THREE.Mesh(new THREE.SphereGeometry(.0275,18,14,Math.PI*1.5-.9+Math.PI,1.8,.65,1.85),em);e.scale.set(1,.92,.8);g.add(e);const b=mesh(ball(.0268,14,10),rim,g,false);b.scale.set(1.04,.98,.74);b.position.z=-.0015;const li=mesh(new THREE.TorusGeometry(.0262,.0036,6,24),rim,g,false);li.scale.set(1.06,.84,1);li.rotation.z=s*.28;li.position.z=.0075;const h=mesh(ball(.0045,6,5),white,g,false);h.position.set(-.007,.010,.021);eyes.push(g);
    /* ører med lys innside */const E=new THREE.Group();E.position.set(s*.090,.118,-.022);E.rotation.set(-.12,s*.42,-s*.30);head.add(E);const o=new THREE.ConeGeometry(.060,.135,16,1,true);o.translate(0,.05,0);const m=mesh(o,mat({color:'#6d5d4b',side:THREE.DoubleSide,roughness:1}),E);m.scale.z=.42;const i=new THREE.ConeGeometry(.043,.104,12,1,true);i.translate(0,.046,0);const n=mesh(i,mat({color:'#c99a86',side:THREE.DoubleSide,roughness:1}),E,false);n.scale.z=.30;n.position.z=.014}
  mesh(merge([[ball(1,14,10),M(-.020,-.052,.166,0,0,0,.030,.022,.024),pale],[ball(1,14,10),M(.020,-.052,.166,0,0,0,.030,.022,.024),pale],[ball(1,12,8),M(0,-.076,.152,0,0,0,.024,.016,.022),pale],[ball(1,12,8),M(0,-.030,.184,.3,0,0,.0135,.0095,.009),'#b8695f'],[box(.002,.018,.004),M(0,-.046,.188),'#4a2a26']]),mat({vertexColors:true}),head,false);
  const wh=[];for(const s of[-1,1])for(let i=0;i<5;i++)wh.push([...rod([s*.036,-.052+i*.004,.172],[s*(.17+.012*(i%2)),-.072+i*.022,.165-i*.006],.0011,.0004,4),'#fff']);mesh(merge(wh),mat({color:'#fff'}),head,false);
  /* bein: lengder i kattens egne mål */
  const limb=(r,L,n=8)=>{const g=new THREE.Group();g.add(fur(sweep([[0,r[0]*.7,0],[0,r[0]*.45,r[0]*.72],[0,-L*.06,r[0]],[0,-L*.52,mix(r[0],r[1],.62)],[0,-L*.9,r[1]],[0,-L-r[1]*.35,r[1]*.9],[0,-L-r[1]*.85,0]],18,16,(c,x,y)=>{c.set(base).multiplyScalar(.96);c.lerp(C(dark),smooth(.55,.85,Math.sin(y*44+r[0]*90+x*14)*.5+.5)*.42);if(r[2])c.lerp(C(pale),smooth(-L*.45,-L*.8,y))}),n,.017,[34,40],null,(x,y)=>mix(.5,1,smooth(L*.05,-L*.2,y))*mix(1,.6,smooth(-L*.7,-L,y))));body.add(g);g.L=L;return g};
  const paw=()=>{const g=new THREE.Group();g.add(fur(sweep([[-.040,.022,0],[-.034,.022,.022],[.0,.024,.034,1.1],[.040,.021,.033,1.15],[.062,.016,.018,1.2],[.066,.015,0]],14,16,c=>c.set(pale)),6,.010,[26,16]));root.add(g);return g};
  const FL=[-1,1].flatMap(s=>[{s,f:1,x:s*.085,y:.60,z:.35,a:limb([.066,.042],.29),b:limb([.041,.027,1],.27),p:paw()},{s,f:0,x:s*.092,y:.60,z:-.40,a:limb([.092,.048],.27),b:limb([.047,.030],.22),c:limb([.030,.026,1],.18),p:paw()}]);
  const tail=[];let par=body;for(let i=0;i<11;i++){const g=new THREE.Group();g.position.set(0,i?0:.655,i?-.072:-.555);par.add(g);const r=.040-i*.0012;const m=fur(sweep([[-.095,0,0],[-.086,0,r*.75],[-.04,0,r],[0,0,r],[.02,0,0]],8,14,c=>c.set(i%2||i>8?dark:base)),6,.026,[26,12]);g.add(m);par=g;tail.push(g)}
  castIn(root,'near');const A=new V3(),B=new V3(),K=new V3(),Hk=new V3(),Q=new V3(),mi=new THREE.Matrix4(),dn=new V3(0,-1,0);
  const lay=(g,a,b)=>{Q.copy(b).sub(a);const l=Q.length();g.position.copy(a);g.quaternion.setFromUnitVectors(dn,Q.normalize());g.scale.set(1,l/g.L,1)};
  /* to bein i trekant: leddet skyves i retning dir (±z) */
  const bend=(a,b,la,lb,dir,out)=>{const y=b.y-a.y,z=b.z-a.z,l=clamp(Math.hypot(y,z),.02,la+lb-.004),t=(la*la-lb*lb+l*l)/(2*l),h=Math.sqrt(Math.max(0,la*la-t*t)),L=Math.hypot(y,z)||1;out.set(mix(a.x,b.x,t/l),a.y+y/L*t+dir*h*(z/L)*-1*-1,a.z+z/L*t+dir*h*(-y/L));return out};
  const st={cr:0,sit:0,leap:0,hy:0,hp:0,run:0};
  /* o: crouch, walk fase, speed, leap 0/1, air -1..1 (opp/ned), sit, aim [yaw,pitch], wig 0..1 */
  return{root,pose(o,T,dt=1/60){const D=(k,v,r)=>st[k]=dt?damp(st[k],v,r,dt):v,cr=D('cr',o.crouch||0,8),sit=D('sit',o.sit?1:0,5),lp=D('leap',o.leap?1:0,14),run=D('run',clamp((o.speed||0)/2.6,0,1),6),ph=(o.walk||0)%1,mv=(1-sit)*(1-lp)*Math.min(1,run*3);
    const wig=(o.wig||0)*Math.sin(T*34)*.07,bobY=Math.sin(ph*TAU*2)*.010*mv,py=-cr*.215-sit*.07+bobY,pitch=-sit*.58+lp*(o.air||0)*-.5+cr*.05*(1-lp);body.position.set(wig,py,sit*-.06);body.rotation.set(pitch,wig*1.2,0);
    if(o.aim){D('hy',clamp(o.aim[0],-1.1,1.1),9);D('hp',clamp(-o.aim[1],-.7,.6),9)}else{D('hy',Math.sin(T*.6)*.35,3);D('hp',0,3)}
    head.position.set(0,.80-cr*.055+sit*.03,.60+lp*.03);head.rotation.set(st.hp-pitch+cr*.02,st.hy,0,'YXZ');body.updateMatrix();mi.copy(body.matrix).invert();
    const S=.235*mix(.75,1.15,run);for(const l of FL){const off=l.f?(l.s<0?.25:.75):(l.s<0?0:.5),u=(ph+off)%1,sw=u>.62,k=sw?(u-.62)/.38:u/.62,step=sw?mix(-S,S,smooth(0,1,k)):mix(S,-S,k),lift=sw?Math.sin(k*Math.PI)*.10*mv:0;
      /* potens mål i kattens rom */B.set(l.x*(1+cr*.35),lift,(l.f?.36:-.36)+step*mv+(l.f?cr*.07:cr*.05));if(sit>.01){B.y=mix(B.y,0,sit);B.z=mix(B.z,l.f?.20:-.24,sit);B.x=mix(B.x,l.f?l.x*.8:l.x*1.45,sit)}if(lp>.01){B.y=mix(B.y,l.f?.52+(o.air||0)*.10:.36-(o.air||0)*.06,lp);B.z=mix(B.z,l.f?.86:-.88,lp)}
      l.p.position.copy(B);l.p.rotation.x=lp*(l.f?-.5:1.4)+(sw?Math.sin(k*Math.PI)*.7*mv:0);B.y+=.030;B.applyMatrix4(mi);A.set(l.x,l.y,l.z);
      if(l.f){bend(A,B,l.a.L,l.b.L,-1,K);lay(l.a,A,K);lay(l.b,K,B)}else{/* hasen ligger bak og over poten */Hk.set(B.x,B.y+.145*(1-sit*.62),B.z-.085-sit*.05);bend(A,Hk,l.a.L,l.b.L,1,K);lay(l.a,A,K);lay(l.b,K,Hk);lay(l.c,Hk,B)}}
    tail.forEach((g,i)=>{const up=(i?.15:.62)*(1-cr)*(1-sit)*(1-lp)+(i<3?-.10:.02)*cr+(sit?(i?.02:-.30)*sit:0)+lp*(i?.03:.1);g.rotation.x=up;g.rotation.y=Math.sin(T*(cr>.5?8:2)-i*.5)*(cr>.5?.05+i*.022:.07)+sit*.20})}}}
