/* Huset, vedskjulet, gjerdet og alt som står i hagen. Hver ting som fuglen kan sitte på legges i PERCH. */
const woodM=mat({map:TX.wood,normalMap:TX.woodN,vertexColors:true},{snow:.8}),paintM=mat({vertexColors:true,roughness:.62,normalMap:TX.woodN,normalScale:new THREE.Vector2(.35,.35)},{snow:.78});
const metalM=mat({vertexColors:true,roughness:.38,metalness:.55},{snow:.7}),stoneM=mat({map:TX.stone,normalMap:TX.stoneN,vertexColors:true,roughness:1},{snow:.8}),clothM=mat({vertexColors:true,roughness:1,side:THREE.DoubleSide},{snow:.55});
const capM=mat({color:'#e9eef8',roughness:.86},{snow:1.25}); // ren snø på ting
const PERCH=[],perch=(x,y,z,o={})=>PERCH.push({x,y,z,...o});
const glow=[]; // punktlys som tennes i skumringen
const local=(o,y=0)=>M(o.x,(o.g??0)+y,o.z,0,o.ry||0),put=(m4,x,y,z)=>new V3(x,y,z).applyMatrix4(m4);
/* snøputer: skaleres etter hvor mye snø dagen har */
const CAPS=[],cap=(x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>CAPS.push([x,y,z,rx,ry,rz,sx,sy,sz]);

const SLABS=[],slab=(x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>SLABS.push([new THREE.Matrix4().makeRotationY(ry).multiply(M(0,0,0,rx,0,rz)).setPosition(x,y,z),sx,sy,sz]);
const slabG=(()=>{const g=ball(1,40,22),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z)||1,k=1/Math.max(Math.abs(x),Math.abs(z),.0001)*r,m=Math.pow(r,.35);const X=x/r*mix(1,k,.86)*m,Z=z/r*mix(1,k,.86)*m;p.setXYZ(i,X,y>0?q(y,.62)*(1+(n2(X*3.1+4,Z*3.1)-.5)*.5):y*.12,Z)}g.computeVertexNormals();return g})();

/* ---------- Vinduer: malt interiør som lyser opp i mørket ---------- */
const winTex=[0,1,2].map(v=>tex(192,256,(g,w,h)=>{const q=g.createRadialGradient(w*.5,h*.40,6,w*.5,h*.45,h*.72);q.addColorStop(0,'#ffe9b8');q.addColorStop(.35,'#f6b765');q.addColorStop(1,'#7c3f1c');g.fillStyle=q;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(90,40,16,.55)';if(v===0){g.fillRect(58,120,76,8);for(let i=0;i<9;i++){g.fillStyle=['#7a2e1c','#a9793a','#4e5a3c','#d8b27a'][i%4];g.fillRect(62+i*8,120-22-(i*7%9),6,22+(i*7%9))}}else if(v===1){g.fillRect(66,58,60,46);g.fillStyle='#d9a35c';g.fillRect(71,63,50,36);g.fillStyle='#6d7a56';g.fillRect(71,84,50,15)}else{g.fillStyle='rgba(70,34,16,.8)';g.fillRect(84,96,24,110);g.fillStyle='#ffdf9c';g.beginPath();g.moveTo(66,96);g.lineTo(126,96);g.lineTo(112,60);g.lineTo(80,60);g.fill()}
  if(v===1){/* julestjerne */g.save();g.translate(96,62);g.shadowColor='#ffb347';g.shadowBlur=22;g.fillStyle='#fff1c4';g.beginPath();for(let i=0;i<14;i++){const r=i%2?13:36,a=i/14*TAU;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}g.fill();g.restore()}
  else{/* adventsstake */g.fillStyle='#6b3417';g.beginPath();g.moveTo(40,226);g.lineTo(152,226);g.lineTo(96,178);g.fill();for(let i=-3;i<=3;i++){const x=96+i*17,y=172+Math.abs(i)*14;g.fillStyle='#f7ecd2';g.fillRect(x-2.5,y,5,20);g.save();g.shadowColor='#ffb347';g.shadowBlur=14;g.fillStyle='#fffbe6';g.beginPath();g.ellipse(x,y-5,3.4,7,0,0,TAU);g.fill();g.restore()}}
  for(const s of[0,1])for(let i=0;i<46;i++){const k=i/46,x=s?w-i:i,sh=.5+.5*Math.sin(i*.62);g.fillStyle=`rgba(${190+sh*60},${168+sh*62},${140+sh*70},${.94-k*.10})`;g.fillRect(x,0,1.4,h*(1-.04*Math.sin(k*3)))}
  g.fillStyle='rgba(235,220,196,.95)';for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x+16,0);g.lineTo(x+16,20);g.quadraticCurveTo(x+8,32,x,20);g.fill()}}));
const winM=winTex.map(t=>mat({map:t,color:'#8791a0',roughness:.12,emissive:'#fff',emissiveMap:t,emissiveIntensity:.3}));

/* ---------- Våningshuset ---------- */
const roofY=lz=>mix(HOUSE.ridge,HOUSE.eave-.18,Math.abs(lz)/(HOUSE.d+.5));
const houseG=new THREE.Group();houseG.position.set(HOUSE.x,0,HOUSE.z);scene.add(houseG);
let ice;
{const h=houseG,{w,d,eave,ridge}=HOUSE,WH='#f1ece1',T=[],B=[],S=[],K=[];
 const wall=mat({map:TX.boards,normalMap:TX.boardsN},{snow:.12});
 const s=new THREE.Shape([[-d,-.3],[d,-.3],[d,eave],[0,ridge-.18],[-d,eave]].map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(s,{depth:w*2,bevelEnabled:false}),uv=g.attributes.uv,p=g.attributes.position,nn=g.attributes.normal;
 for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(nn.getZ(i))>.5?p.getX(i):p.getZ(i))/1.32,p.getY(i)/3.3);g.rotateY(Math.PI/2);g.translate(-w,0,0);castIn(mesh(g,wall,h),'far');
 /* tak med stein */
 const tileT=tex(128,128,(g,w,h)=>{g.fillStyle='#4b3b37';g.fillRect(0,0,w,h);for(let y=0;y<2;y++)for(let x=0;x<4;x++){const q=g.createLinearGradient(x*32,0,x*32+32,0);q.addColorStop(0,'#2b2120');q.addColorStop(.35,'#6d5550');q.addColorStop(.75,'#4f3e3a');q.addColorStop(1,'#231a19');g.fillStyle=q;g.fillRect(x*32,y*64,32,60);g.fillStyle='rgba(12,8,8,.8)';g.fillRect(x*32,y*64+58,32,6)}},{rep:[14,9]}),sl=Math.atan2(ridge-eave+.18,d+.5),L=Math.hypot(ridge-eave+.18,d+.5);
 const tile=mat({map:tileT,roughness:.8},{snow:.42});for(const q of[1,-1])castIn(mesh(box(w*2+.9,.13,L+.05),tile,h),'far').applyMatrix4(M(0,(ridge+eave-.18)/2,q*(d+.5)/2,q*sl));
 /* hjørnebord, vindskier, belistning */
 for(const x of[-w,w])for(const z of[-d,d])T.push([plank(.19,eave+.3,.19),M(x,(eave-.3)/2+.1,z),WH]);
 for(const q of[1,-1]){for(const x of[-w-.43,w+.43])T.push([plank(.07,.25,L+.1),M(x,(ridge+eave-.18)/2-.08,q*(d+.5)/2,q*sl),WH]);T.push([plank(w*2+.9,.2,.05),M(0,eave-.24,q*(d+.46)),WH]);S.push([cyl(.07,.07,w*2+.9,8),M(0,eave-.17,q*(d+.56),0,0,Math.PI/2),'#5c6166'])}
 for(const x of[-w-.02,w+.02])T.push([plank(.06,.16,d*2),M(x,eave+.02,0),WH]);
 for(const z of[-d-.06,d+.06])for(let i=0;i<16;i++)K.push([box(w/8-.02,.34,.16),M(-w+(i+.5)*w/8,.02,z,0,0,0,1,1+hs(i,z)*.1),['#8a857d','#77736c','#989289'][i%3]]);for(const x of[-w-.06,w+.06])for(let i=0;i<11;i++)K.push([box(.16,.34,d*2/11-.02),M(x,.02,-d+(i+.5)*d*2/11),['#8a857d','#77736c','#989289'][i%3]]);
 S.push([cyl(.045,.045,eave-.1,8),M(w+.10,eave/2-.1,d+.16),'#5c6166']);
 const win=(x,y,z,ry,v,k=1)=>{const R=M(x,y,z,0,ry,0,k),a=(g,X,Y,Z,c)=>T.push([g,R.clone().multiply(M(X,Y,Z)),c||WH]);a(plank(1.2,.14,.10),0,.76,.05);a(plank(1.34,.05,.18),0,.85,.08);a(plank(1.30,.07,.20),0,-.74,.09);for(const s of[-1,1])a(plank(.13,1.42,.10),s*.535,0,.05);a(plank(.05,1.36,.06),0,0,.045);for(const Y of[-.23,.23])a(plank(.95,.04,.06),0,Y,.045);
   mesh(new THREE.PlaneGeometry(.95,1.38),winM[v],h,false).applyMatrix4(R.clone().multiply(M(0,0,.02)))};
 win(-3.1,1.65,d+.01,0,0);win(-1.35,1.65,d+.01,0,2);win(3.05,1.65,d+.01,0,1);win(w+.01,1.65,1.25,Math.PI/2,2);win(w+.01,1.65,-1.25,Math.PI/2,0);win(w+.01,4.05,0,Math.PI/2,1,.86);win(-w-.01,1.65,.6,-Math.PI/2,2);win(-w-.01,4.05,0,-Math.PI/2,1,.86);win(-1.6,1.65,-d-.01,Math.PI,2);win(1.6,1.65,-d-.01,Math.PI,0);
 /* inngangsparti */
 const X=1.05,Z=d;T.push([plank(1,2.05,.07),M(X,1.31,Z+.03),'#1f4f4a'],[plank(.13,2.2,.12),M(X-.56,1.36,Z+.05),WH],[plank(.13,2.2,.12),M(X+.56,1.36,Z+.05),WH],[plank(1.36,.15,.15),M(X,2.45,Z+.06),WH]);
 for(const[x,y,q,r]of[[-.22,.62,.32,.55],[.22,.62,.32,.55],[-.22,1.32,.32,.5],[.22,1.32,.32,.5]])T.push([box(q,r,.02),M(X+x,y+.28,Z+.07),'#2b645d']);S.push([ball(.035),M(X+.38,1.22,Z+.12),'#d9ad4e']);
 K.push([box(2.1,.16,1.5),M(X,.20,Z+.75),'#918c84'],[box(2.1,.16,.42),M(X,.05,Z+1.68),'#837e77']);
 for(const s of[-1,1]){T.push([plank(.12,2.25,.12),M(X+s*.92,1.38,Z+1.32),WH],[plank(.09,.09,1.3),M(X+s*.92,2.46,Z+.68),WH],[plank(.06,.06,1.2),M(X+s*.92,1.02,Z+.70),WH]);for(let i=0;i<8;i++)T.push([plank(.045,.72,.045),M(X+s*.92,.64,Z+.16+i*.15),WH]);T.push([plank(1.34,.07,1.62),M(X+s*.60,2.80,Z+.75,0,0,-s*.52),'#5a4640'])}for(const s of[-1,1])slab(HOUSE.x+X+s*.60,2.825,HOUSE.z+Z+.76,.70,.11,.83,0,0,-s*.52);T.push([plank(2.0,.12,.07),M(X,2.50,Z+1.34),WH]);
 {const q=new THREE.Shape([[-1,0],[1,0],[0,.57]].map(p=>new THREE.Vector2(...p)));T.push([new THREE.ExtrudeGeometry(q,{depth:.05,bevelEnabled:false}),M(X,2.55,Z+1.31),'#93281b'])}
 for(let i=0;i<56;i++){const a=i/56*TAU;T.push([ball(.05,5,4),M(X+Math.cos(a)*(.20+hs(i,1)*.03),1.80+Math.sin(a)*(.20+hs(i,2)*.03),Z+.10+(i%3)*.018,i,i),i%8?['#2c5a34','#3a6b3c','#234a2c'][i%3]:'#c71f14'])}T.push([box(.1,.12,.02),M(X-.06,1.58,Z+.16,0,0,.5),'#c71f14'],[box(.1,.12,.02),M(X+.06,1.58,Z+.16,0,0,-.5),'#c71f14']);
 /* pipe */
 const ch=mat({map:TX.brick,normalMap:TX.brickN},{snow:.2}),cg=box(.78,1.75,.78);{const u=cg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.78,u.getY(i)*1.75)}castIn(mesh(cg,ch,h),'far').position.set(-1.8,ridge+.15,-.5);K.push([box(.94,.11,.94),M(-1.8,ridge+1.06,-.5),'#6b625b'],[box(.5,.12,.5),M(-1.8,ridge+1.14,-.5),'#3a3330'],[box(.4,.02,.4),M(-1.8,ridge+1.205,-.5),'#0e0b0a']);
 for(const[x,z]of[[-1.42,-.12],[-2.18,-.12],[-1.42,-.88]])perch(HOUSE.x+x,ridge+1.115,HOUSE.z+z,{warm:1});
 /* benk, ved, ski og spark */
 for(let i=0;i<3;i++)B.push([plank(1.75,.035,.12),M(-2.2,.50,d+.22+i*.135),'#9d8468']);B.push([plank(1.75,.14,.035),M(-2.2,.80,d+.10,-.12),'#9d8468']);for(const x of[-2.95,-1.45])B.push([plank(.06,.5,.42),M(x,.24,d+.34),'#7c6650']);slab(HOUSE.x-2.2,.52,HOUSE.z+d+.34,.86,.10,.20);
 {const r=seeded(52);for(let row=0;row<8;row++)for(let i=0;i<24-row%2;i++){const q=.062+r()*.022,x=w+.30+r()*.05,y=.10+row*.135,z=-2.45+i*.185+(row%2)*.09;B.push([cyl(q,q*.94,.44,8),M(x,y,z,r()*3,0,Math.PI/2),['#6b5442','#5d4a3c','#7a6250'][(r()*3)|0]],[cyl(q*.86,q*.86,.012,8),M(x+.22,y,z,0,0,Math.PI/2),['#dcb98c','#cfa678','#e3c69e'][(r()*3)|0]])}for(const z of[-2.62,1.98])B.push([plank(.07,1.35,.07),M(w+.42,.66,z),'#7c6650']);B.push([plank(.66,.03,4.9),M(w+.34,1.30,-.3,0,0,-.22),'#6e5a48']);slab(HOUSE.x+w+.34,1.315,HOUSE.z-.3,.33,.10,2.46,0,0,-.22)}
 for(const[x,c]of[[2.0,'#b8482f'],[2.12,'#b8482f'],[2.30,'#c9a15a'],[2.42,'#c9a15a']]){T.push([plank(.062,1.78,.018),M(x,1.10,d+.24,-.11),c],[plank(.062,.16,.016),M(x,2.04,d+.20,.5),c])}for(const x of[2.56,2.64])T.push([...rod([x,.15,d+.36],[x-.03,1.45,d+.12],.008),'#c9cdd2'],[cyl(.05,.05,.008,10),M(x,.24,d+.35,-.15),'#2d3338']);
 {const a=(p,q,r,c='#8b5a35')=>B.push([...rod(p,q,r,r,7),c]),x=3.45,z=d+1.35;for(const s of[-1,1]){const X=x+s*.17;S.push([...rod([X,.05,z-.95],[X,.05,z+.75],.011),'#7a8086'],[...rod([X,.05,z+.75],[X,.16,z+1.02],.011),'#7a8086'],[...rod([X,.16,z+1.02],[X,.36,z+1.05],.011),'#7a8086']);a([X,.05,z-.05],[X,.92,z-.18],.016);a([X,.05,z+.55],[X,.42,z+.50],.014);a([X,.42,z-.12],[X,.42,z+.55],.014);a([X,.36,z+1.05],[X,.42,z+.50],.012)}a([x-.27,.92,z-.18],[x+.27,.92,z-.18],.017);for(let i=0;i<5;i++)B.push([plank(.36,.018,.075),M(x,.445,z-.02+i*.115),'#a87446']);a([x-.17,.68,z-.15],[x+.17,.68,z-.15],.011);slab(HOUSE.x+x,.455,HOUSE.z+z+.2,.17,.055,.28);perch(HOUSE.x+x-.18,.945,HOUSE.z+z-.18,{ax:Math.PI/2});perch(HOUSE.x+x+.18,.945,HOUSE.z+z-.18,{ax:Math.PI/2})}
 S.push([box(.14,.2,.12),M(X+.80,2.12,Z+.12),'#33383c']);const lamp=mesh(ball(.055),new THREE.MeshBasicMaterial({color:C('#ffc070')}),h,false);lamp.position.set(X+.80,2.05,Z+.14);houseG.lamp=lamp;
 castIn(mesh(merge(T),paintM,h),'far');castIn(mesh(merge(B),woodM,h),'far');mesh(merge(S),metalM,h,false);castIn(mesh(merge(K),stoneM,h),'far');
 /* istapper */
 const L2=[],r=seeded(14);for(let i=0;i<78;i++){const l=.07+r()*r()*.5,x=-w-.3+r()*(w*2+.6);L2.push(M(x,eave-.22-l/2,d+.60,Math.PI,0,0,.55+r()*.9,l,.55+r()*.9))}ice=inst(new THREE.ConeGeometry(.018,1,7),keepA(new THREE.MeshStandardMaterial({color:'#dff0ff',emissive:'#5f86a8',emissiveIntensity:.25,roughness:.05,transparent:true,opacity:.62})),L2,h,false);
 const l=new THREE.PointLight('#ffad55',0,12,1.6);l.position.set(X+.5,2.0,Z+1.0);h.add(l);glow.push(l);
 for(let x=-3.9;x<4.1;x+=.8)perch(HOUSE.x+x,0,HOUSE.z,{roof:0,ax:Math.PI/2});for(let x=-3.9;x<4.1;x+=1.1)perch(HOUSE.x+x,0,HOUSE.z+d+.30,{roof:d+.30,ax:Math.PI/2});
 perch(HOUSE.x-2.9,.95,HOUSE.z+d+.12,{ax:Math.PI/2});perch(HOUSE.x+w+.55,1.32,HOUSE.z+.6);perch(HOUSE.x+w+.55,1.32,HOUSE.z-1.4);perch(HOUSE.x+X+.92,1.07,HOUSE.z+Z+1.1,{ax:0});perch(HOUSE.x+X-.92,1.07,HOUSE.z+Z+.6,{ax:0})}
/* snøteppet på taket bygges på nytt når det smelter */
const roofSnow=mesh(new THREE.BufferGeometry(),capM,houseG);castIn(roofSnow,'far');let roofT=.34;
function setRoof(k){const{w,d,eave,ridge}=HOUSE;roofT=k>.32?.10+.26*k:0;roofSnow.visible=roofT>0;for(const p of PERCH)if(p.roof!==undefined)p.y=roofY(p.roof)+.08+roofT*(p.roof?.72:1);if(!roofT)return;
  const t=roofT,e=d+.5+.13*k,sh=new THREE.Shape();sh.moveTo(-e,eave-.20);sh.quadraticCurveTo(-e-.11,eave-.06+t*.4,-e+.13,eave-.14+t*.86);sh.lineTo(-.42,ridge+t-.20);sh.quadraticCurveTo(0,ridge+t+.06,.42,ridge+t-.20);sh.lineTo(e-.13,eave-.14+t*.86);sh.quadraticCurveTo(e+.11,eave-.06+t*.4,e,eave-.20);sh.lineTo(0,ridge+.03);
  const g=new THREE.ExtrudeGeometry(sh,{depth:w*2+.74,steps:34,curveSegments:9,bevelEnabled:true,bevelSize:.08,bevelThickness:.10,bevelSegments:4});g.rotateY(Math.PI/2);g.translate(-w-.37,0,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),n=(n2(x*.8+5,z*.8)-.5)*.13+(n2(x*2.4,z*2.4+3)-.5)*.05;p.setY(i,p.getY(i)+n);if(Math.abs(z)>d+.3)p.setZ(i,z+Math.sign(z)*(n2(x*1.7,z>0?1:9)-.5)*.10)}
  g.computeVertexNormals();roofSnow.geometry.dispose();roofSnow.geometry=g}

/* ---------- Vedskjul ---------- */
{const o=local(SHED),T=[],B=[],a=(L,g,x,y,z,c,rx=0,ry=0,rz=0)=>L.push([g,o.clone().multiply(M(x,y,z,rx,ry,rz)),c]),G='#8d7f70',r=seeded(71);
 for(let i=0;i<21;i++)a(B,plank(.165,2.05+hs(i,1)*.05,.03),-1.75+i*.175,1.0,-1.2,['#8b7c6c','#7d7062','#988a79'][i%3]);for(const s of[-1,1])for(let i=0;i<13;i++)a(B,plank(.03,2.12+i*.030,.175),s*1.8,1.04+i*.015,-1.1+i*.183,['#8b7c6c','#7d7062','#988a79'][(i+1)%3]);
 for(let i=0;i<8;i++)a(B,plank(.16,2.42,.03),.52+i*.168,1.2,1.2,['#93281b','#8a2418','#9c2f20'][i%3]);for(const y of[.5,1.85])a(T,plank(1.2,.10,.03),1.1,y,1.23,'#e9e3d7');a(T,plank(.10,1.75,.03),1.1,1.18,1.235,'#e9e3d7',0,0,.62);
 for(const x of[-1.78,.45,1.80])a(B,plank(.11,2.5,.11),x,1.24,1.2,'#6e5f50');a(B,plank(3.7,.14,.12),0,2.46,1.2,'#6e5f50');a(B,plank(4.1,.07,3.1),0,2.42,0,'#4e443c',-.155);
 for(let y=0;y<11;y++)for(let i=0;i<12;i++){const q=.066+r()*.022;a(B,cyl(q,q*.94,.4,8),-1.64+i*.176+(y%2)*.08,.13+y*.142,.55+r()*.06,['#6b5442','#5d4a3c','#7a6250'][(r()*3)|0],Math.PI/2);a(B,cyl(q*.86,q*.86,.012,8),-1.64+i*.176+(y%2)*.08,.13+y*.142,.76+r()*.05,['#dcb98c','#cfa678','#e3c69e'][(r()*3)|0],Math.PI/2)}
 /* hoggestabbe med øks */
 a(B,cyl(.23,.26,.46,14),-1.0,.23,2.35,'#6b5442');a(B,cyl(.215,.215,.012,14),-1.0,.465,2.35,'#dcb98c');a(B,...[rod([0,0,0],[0,.62,0],.015,.013)[0]],-.86,.80,2.35,'#c79a63',0,0,-.55);a(T,box(.17,.10,.03),-1.05,.53,2.35,'#98a2aa',0,0,-.5);
 for(let i=0;i<9;i++)a(B,box(.09,.06,.32),-1.5+r()*1.4,.05+r()*.05,2.0+r()*1.0,'#d9b485',r(),r()*3,r());
 castIn(mesh(merge(B),woodM,scene),'far');castIn(mesh(merge(T),paintM,scene),'far');
 {const p=put(o,0,2.455,0);slab(p.x,p.y,p.z,2.10,.24,1.60,-.155,SHED.ry)}
 for(const x of[-1.6,-.6,.4,1.4]){const p=put(o,x,2.62+.19,1.42);perch(p.x,p.y,p.z,{ax:SHED.ry+Math.PI/2})}{const p=put(o,-.70,1.075,2.35);perch(p.x,p.y,p.z);const q=put(o,-1.12,.475,2.42);perch(q.x,q.y,q.z)}}

/* ---------- Stakittgjerde med grind ---------- */
{const F=[],W='#ebe6db',pk=new THREE.Shape([[-.045,0],[.045,0],[.045,.94],[0,1.02],[-.045,.94]].map(p=>new THREE.Vector2(...p))),pg=new THREE.ExtrudeGeometry(pk,{depth:.022,bevelEnabled:false});{const u=pg.attributes.uv,p=pg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*2,p.getY(i)*.7)}
 for(const f of FENCES)for(let i=1;i<f.length;i++){const[a,b]=f[i-1],[c,e]=f[i],L=Math.hypot(c-a,e-b),ry=-Math.atan2(e-b,c-a),n=Math.round(L/.145);for(let k=0;k<=n;k++){const t=k/n,x=mix(a,c,t),z=mix(b,e,t),y=soil(x,z),h=hs(x,z);F.push([pg,M(x,y+.04,z,(h-.5)*.05,ry,(hs(z,x)-.5)*.045,1,.97+h*.06,1),W]);cap(x+Math.sin(ry)*.011,y+1.045+h*.03,z+Math.cos(ry)*.011,.042,.028+h*.026,.028,0,ry);if(k%4===2)perch(x,y+1.055+h*.03,z,{ax:null,cap:.03})}
   const m=Math.round(L/2);for(let k=0;k<m;k++){const t=k/m,u=(k+1)/m,x=mix(a,c,t),z=mix(b,e,t),X=mix(a,c,u),Z=mix(b,e,u),y=soil(x,z),Y=soil(X,Z),l=Math.hypot(X-x,Y-y,Z-z);for(const h of[.30,.76])F.push([plank(l+.02,.075,.035),M((x+X)/2-Math.sin(ry)*.03,(y+Y)/2+h,(z+Z)/2-Math.cos(ry)*.03,0,ry,Math.atan2(Y-y,Math.hypot(X-x,Z-z))),W]);F.push([plank(.085,1.05,.085),M(x-Math.sin(ry)*.075,y+.48,z-Math.cos(ry)*.075,0,ry),'#dcd5c7'])}}
 for(const x of[-10.4,-8.8]){const y=soil(x,17);F.push([plank(.15,1.42,.15),M(x,y+.66,17),W],[box(.21,.05,.21),M(x,y+1.40,17),W]);cap(x,y+1.425,17,.115,.075,.115);perch(x,y+1.49,17)}
 {const o=M(-8.88,soil(-8.8,17)+.10,17.05,0,-1.95),a=(g,x,y,z,rz=0)=>F.push([g,o.clone().multiply(M(x,y,z,0,0,rz)),W]);for(let i=0;i<9;i++)a(pg,-.10-i*.155,0,0);for(const y of[.26,.74])a(plank(1.4,.075,.03),-.72,y,-.03);a(plank(1.38,.07,.03),-.72,.5,-.032,-.34)}
 castIn(mesh(merge(F),paintM,scene),'far');
 const x=-11.05,z=17.18,y=soil(x,z),P=[[plank(.08,1.15,.08),M(x,y+.5,z),'#6e5f50']];castIn(mesh(merge(P),woodM,scene),'far');castIn(mesh(merge([[box(.42,.26,.22),M(x,y+1.18,z),'#2f6b4c'],[cyl(.11,.11,.42,14),M(x,y+1.31,z,0,0,Math.PI/2),'#2f6b4c'],[box(.3,.012,.008),M(x,y+1.25,z+.114),'#16301f'],[box(.02,.14,.05),M(x+.225,y+1.32,z),'#c71f14']]),paintM,scene),'far');cap(x,y+1.405,z,.22,.06,.11);perch(x-.1,y+1.43,z)}

/* ---------- Fuglebrett ---------- */
FEED.y=FEED.g+1.58;
{const k=.44,o=M(FEED.x,FEED.y,FEED.z,0,.28),T=[],a=(g,x,y,z,c,rz=0)=>T.push([g,o.clone().multiply(M(x*k,y*k,z*k,0,0,rz)),c]),p=(w,h,d)=>plank(w*k,h*k,d*k);
 T.push([cyl(.034,.042,1.75,10),M(FEED.x,FEED.y-.86,FEED.z),'#8d7560']);for(const s of[-1,1])T.push([...rod([FEED.x,FEED.y-.30,FEED.z],[FEED.x+s*.2,FEED.y-.02,FEED.z],.013),'#8d7560']);
 a(p(1.5,.06,1.1),0,0,0,'#c39a6c');for(const s of[-1,1]){a(p(1.5,.12,.05),0,.06,s*.55,'#94714c');a(p(.05,.12,1.1),s*.75,.06,0,'#94714c');for(let i=0;i<5;i++)a(p(.215,.035,1.56),s*(.09+i*.185),1.20-i*.132,0,['#7a4a30','#85523a','#6d4029'][i%3],-s*.62);for(const z of[-1,1])a(p(.06,.92,.06),s*.66,.45,z*.46,'#94714c')}a(p(.12,.06,1.6),0,1.26,0,'#6d4029');
 castIn(mesh(merge(T),woodM,scene),'near');for(const s of[-1,1]){const q=put(o,s*.47*k,.965*k,0);slab(q.x,q.y,q.z,.232,.062,.352,0,.28,-s*.62)}
 FEED.sit=[[-.42,.34],[.42,.34],[-.42,-.34],[.42,-.34]].map(([x,z])=>put(o,x*k,.035*k+.004,z*k));for(const q of FEED.sit)perch(q.x,q.y,q.z,{food:1});{const q=put(o,0,1.32*k+.03,.5*k);perch(q.x,q.y,q.z)}
 FEED.seed=[...Array(6)].map((_,i)=>put(o,(-.34+(i%3)*.34)*k,.045*k,(i<3?-.16:.14)*k))}

/* ---------- Julenek på stang ---------- */
{const T=[],S=[],r=seeded(83),x=NEK.x,z=NEK.z,y=NEK.g;NEK.y=y+1.72;S.push([cyl(.028,.036,2.35,8),M(x,y+1.0,z),'#8d7560']);
 for(let i=0;i<150;i++){const a=r()*TAU,q=Math.sqrt(r()),lo=.10+q*.13,hi=.06+q*.25,c=['#d9b45e','#c79d45','#e6c878','#b98d3c'][(r()*4)|0],b=[x+Math.cos(a)*lo,NEK.y-.36-r()*.06,z+Math.sin(a)*lo],m=[x+Math.cos(a)*(.03+q*.045),NEK.y,z+Math.sin(a)*(.03+q*.045)],t=[x+Math.cos(a)*hi,NEK.y+.30+r()*.12-q*.10,z+Math.sin(a)*hi];T.push([...rod(b,m,.0035,.0035,4),c],[...rod(m,t,.0035,.0028,4),c]);
  for(let k=0;k<5;k++){const f=.80+k*.09,w=r()*TAU;T.push([ball(.0085,5,4),M(mix(m[0],t[0],f)+Math.cos(w)*.013,mix(m[1],t[1],f)-Math.max(0,f-1)*.12,mix(m[2],t[2],f)+Math.sin(w)*.013,a,0,.4,.8,2.0,.8),k%2?'#ecd08a':'#d8b05a'])}}
 T.push([new THREE.TorusGeometry(.062,.017,8,20),M(x,NEK.y,z,Math.PI/2),'#c21f16'],[box(.05,.10,.012),M(x+.05,NEK.y-.05,z+.07,0,.4,.4),'#c21f16'],[box(.05,.12,.012),M(x-.02,NEK.y-.06,z+.085,0,-.1,-.3),'#c21f16']);
 const g=new THREE.Group();scene.add(g);castIn(mesh(merge(T),mat({vertexColors:true},{snow:.42}),g),'near');g.add(castIn(mesh(merge(S),woodM),'near'));NEK.mesh=g;for(let i=0;i<4;i++){const a=i*1.57+.5;perch(x+Math.cos(a)*.10,NEK.y+.26,z+Math.sin(a)*.10,{nek:1,food:1})}}

/* ---------- Fuglekasse (halvåpen, slik rødstruper vil ha den) ---------- */
const NEST={ry:1.72};
{const f=NEST.ry,px=BIR.x+.115,k=1;NEST.x=BIR.x+.13+Math.sin(f)*.20;NEST.z=BIR.z+.05+Math.cos(f)*.20;NEST.g=BIR.g+2.28;NEST.y=NEST.g+.055;
 const o=M(NEST.x,NEST.g,NEST.z,0,f),T=[],a=(g,x,y,z,c,rx=0)=>T.push([g,o.clone().multiply(M(x,y,z,rx)),c]),c='#b98c62';a(plank(.24,.018,.21),0,.0,0,c);a(plank(.018,.27,.21),-.115,.13,0,c);a(plank(.018,.27,.21),.115,.13,0,c);a(plank(.24,.38,.018),0,.14,-.105,'#a67b54');a(plank(.24,.10,.018),0,.05,.10,c);a(plank(.31,.020,.31),0,.275,.025,'#6b4630',.16);
 for(let i=0;i<90;i++){const q=hs(i,4)*TAU,l=.03+hs(i,9)*.07;a(box(.004,.004,.08),Math.cos(q)*l,.022+hs(i,2)*.03,Math.sin(q)*l,['#7d6a3c','#5d6b34','#8f7a48','#4b4a2a'][i%4],hs(i,3)-.5)}
 castIn(mesh(merge(T),woodM,scene),'near');{const q=put(o,0,.284,.025);slab(q.x,q.y,q.z,.158,.055,.158,.16,f)}{const q=put(o,.05,.335,.03);perch(q.x,q.y,q.z,{cap:.02})}const q=put(o,0,.12,.115);perch(q.x,q.y,q.z,{ax:f+Math.PI/2,nest:1})}

/* ---------- Bed med spade, kompost ---------- */
{const cl=[],r=seeded(23);for(let i=0;i<620;i++){const x=BED.x+(r()+r()-1)*2.3,z=BED.z+(r()+r()-1)*1.05;cl.push(M(x,soil(x,z)-.005,z,r()*3,r()*3,r()*3,.4+r()*1.2))}inst(new THREE.DodecahedronGeometry(.034,0),mat({color:'#3a261b'},{snow:.05}),cl,scene,false);
 const x=BED.x+1.75,z=BED.z-.42,y=soil(x,z),o=M(x,y,z,.10,.6,.08),S=[[cyl(.017,.019,.86,8),o.clone().multiply(M(0,.62,0)),'#b98c5c'],[cyl(.017,.017,.16,8),o.clone().multiply(M(0,1.06,0,0,0,Math.PI/2)),'#b98c5c']];castIn(mesh(merge(S),woodM,scene),'near');castIn(mesh(merge([[box(.19,.29,.012),o.clone().multiply(M(0,.10,0)),'#7b868e'],[cyl(.024,.021,.16,8),o.clone().multiply(M(0,.30,0)),'#7b868e']]),metalM,scene),'near');const p=put(o,0,1.078,0);perch(p.x,p.y,p.z,{ax:.6+Math.PI/2,spade:1});
 const T=[],K='#8d7a66',a=(g,X,Y,Z,c,ry=0)=>T.push([g,M(COMP.x+X,COMP.g+Y,COMP.z+Z,0,ry),c]);for(const s of[-1,1])for(let i=0;i<6;i++){a(plank(1.36,.10,.025),0,.10+i*.135,s*.66,['#8d7a66','#7d6c5a','#9a8772'][i%3]);a(plank(.025,.10,1.36),s*.66,.10+i*.135,0,['#7d6c5a','#9a8772','#8d7a66'][i%3])}for(const X of[-1,1])for(const Z of[-1,1])a(plank(.07,.92,.07),X*.63,.44,Z*.63,'#6e5f50');
 const mg=ball(.72,22,12);{const p=mg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.max(-.1,p.getY(i)*.34)+(n2(p.getX(i)*6+4,p.getZ(i)*6)-.5)*.10)}mg.computeVertexNormals();COMP.y=COMP.g+.60;const m=castIn(mesh(mg,mat({color:'#45311f',map:TX.turf},{snow:.0}),scene),'far');m.position.set(COMP.x,COMP.y-.10,COMP.z);m.scale.set(.86,1,.86);
 const st=[...rod([COMP.x+.32,COMP.g+.55,COMP.z-.2],[COMP.x+.62,COMP.g+1.55,COMP.z-.42],.016,.015)];T.push([...st,'#b98c5c'],[cyl(.015,.015,.14,8),M(COMP.x+.625,COMP.g+1.56,COMP.z-.424,Math.PI/2),'#b98c5c']);castIn(mesh(merge(T),woodM,scene),'far');perch(COMP.x+.625,COMP.g+1.578,COMP.z-.424,{ax:0});for(const X of[-1,1])for(const Z of[-1,1])perch(COMP.x+X*.63,COMP.g+.905,COMP.z+Z*.63)}

/* ---------- Snølykt, snømann, epler, huske ---------- */
const lantern=(()=>{const L=[];for(let k=0;k<6;k++){const n=Math.max(3,11-k*2),q=.215*(1-k*.17);for(let i=0;i<n;i++){const a=(i+k*.5)/n*TAU;L.push(M(LAN.x+Math.cos(a)*q,LAN.g+.10+k*.098,LAN.z+Math.sin(a)*q,a,i,k,1+hs(i,k)*.12))}}L.push(M(LAN.x,LAN.g+.68,LAN.z));const g=new THREE.Group();castIn(inst(ball(.062,12,9),capM,L,g),'far');const f=new THREE.Mesh(ball(.05),new THREE.MeshBasicMaterial({color:C('#ffb04a').multiplyScalar(4)}));f.position.set(LAN.x,LAN.g+.20,LAN.z);g.add(f);const l=new THREE.PointLight('#ff9a3d',1,5,1.7);l.position.set(LAN.x,LAN.g+.35,LAN.z);g.add(l);glow.push(l);scene.add(g);perch(LAN.x,LAN.g+.735,LAN.z,{snow:.5});return g})();
const snowman=(()=>{const g=new THREE.Group(),b=new THREE.Group(),lump=(r,s)=>{const q=ball(r,26,18),p=q.attributes.position;for(let i=0;i<p.count;i++){const k=1+(n2(p.getX(i)*6/r*.4+s,p.getY(i)*6/r*.4+p.getZ(i)*3)-.5)*.13;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}q.computeVertexNormals();return q};
  castIn(mesh(merge([[lump(.40,1),M(0,.34,0,0,0,0,1,.92,1)],[lump(.285,4),M(0,.88,0)],[lump(.20,8),M(0,1.26,0)]]),capM,b),'far');const T=[],B=[];for(const[x,y]of[[-.065,1.31],[.065,1.31]])T.push([ball(.018,7,5),M(x,y,.183),'#15120f']);for(let i=0;i<5;i++){const a=(i-2)*.3;T.push([ball(.012,6,4),M(Math.sin(a)*.10,1.185+Math.abs(i-2)*.014,.175-Math.abs(i-2)*.008),'#15120f'])}for(const y of[.80,.90,1.0])T.push([ball(.019,7,5),M(0,y,.272),'#15120f']);
  T.push([new THREE.ConeGeometry(.024,.20,9),M(0,1.255,.275,Math.PI/2),'#e8771e'],[new THREE.TorusGeometry(.165,.040,8,22),M(0,1.085,0,Math.PI/2),'#b8231a'],[box(.09,.34,.03),M(.13,.93,.235,-.22,.3,.1),'#b8231a'],[box(.09,.05,.032),M(.142,.80,.265,-.22,.3,.1),'#f0e6d2']);
  for(const s of[-1,1]){B.push([...rod([s*.25,.92,.03],[s*.62,1.12,.12],.011,.007,6),'#4a382c'],[...rod([s*.52,1.07,.10],[s*.62,1.02,.2],.006,.003,5),'#4a382c'],[...rod([s*.55,1.085,.10],[s*.60,1.22,.06],.006,.003,5),'#4a382c'])}
  castIn(mesh(merge(T),clothM,b),'near');castIn(mesh(merge(B),woodM,b),'near');const hat=castIn(mesh(merge([[cyl(.205,.205,.016,24),M(0,0,0),'#22262b'],[cyl(.125,.135,.19,20),M(0,.10,0),'#22262b'],[cyl(.137,.137,.032,20),M(0,.03,0),'#9c2219']]),clothM),'near');g.add(b,hat);g.position.set(MAN.x,MAN.g+.12,MAN.z);g.rotation.y=1.0;scene.add(g);g.b=b;g.hat=hat;perch(MAN.x,MAN.g+1.70,MAN.z,{man:1});return g})();
/* smelter fra midten av februar: først slankere, så en haug, til slutt bare hatten */
function setMan(k){const u=smooth(.42,.95,k),g=snowman;g.visible=k>.02;g.b.visible=k>.30;g.b.scale.set(mix(1.18,1,u),mix(.42,1,u),mix(1.18,1,u));g.b.rotation.z=(1-u)*.16;const y=k>.30?mix(.60,1.43,u):.03;g.hat.position.set(k>.30?(1-u)*-.13:.3,y,0);g.hat.rotation.set(0,0,k>.30?.10+(1-u)*.25:.14);for(const p of PERCH)if(p.man){p.y=g.position.y+y+.205;p.x=MAN.x+Math.cos(1)*g.hat.position.x;p.z=MAN.z-Math.sin(1)*g.hat.position.x}}
const APPLES=[];{const r=seeded(44);for(let i=0;i<9;i++){const a=r()*TAU,d=.7+r()*1.3,x=APPLE.x+Math.cos(a)*d,z=APPLE.z+Math.sin(a)*d;APPLES.push({x,z,g:soil(x,z)})}}
const appleGeo=merge([[(()=>{const g=ball(.040,14,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z);p.setY(i,p.getY(i)*(.80+.24*smooth(0,.022,d)))}g.computeVertexNormals();return g})(),M(),'#fff'],[cyl(.0018,.0022,.03,5),M(0,.040,0,.2),'#4a3324']]);
const appleM=inst(appleGeo,mat({vertexColors:true,roughness:.35,color:'#fff'},{snow:.34}),[...APPLES.map(a=>M(a.x,a.g+.3,a.z)),...appT.sit.filter((_,i)=>i%5===2).slice(0,9).map(s=>M(s.x+.02,s.y-.09,s.z,0,s.x*9))],scene);castIn(appleM,'near');for(let i=0;i<appleM.count;i++)appleM.setColorAt(i,C(['#b5331f','#c8542a','#a92a1c','#c9762f'][i%4]));
const swing=(()=>{const[a,b]=(()=>{const L=birT.sit.filter(s=>s.y>BIR.g+2.6&&s.y<BIR.g+4.2&&Math.hypot(s.x-BIR.x,s.z-BIR.z)>.9).sort((p,q)=>p.y-q.y);return[L[0],L.find(q=>q!==L[0]&&Math.abs(D3(q,L[0])-.5)<.32)||L[1]]})(),g=new THREE.Group(),c=[(a.x+b.x)/2,Math.min(a.y,b.y)-.03,(a.z+b.z)/2],d=Math.atan2(b.x-a.x,b.z-a.z),l=c[1]-soil(c[0],c[2])-.62;g.position.set(...c);g.rotation.y=d;const h=new THREE.Group();g.add(h);const T=[];for(const s of[-1,1])T.push([...rod([0,.06,s*.24],[0,-l,s*.24],.0085,.0085,6),'#b9a27c'],[ball(.018,6,5),M(0,-l-.02,s*.24),'#b9a27c']);T.push([plank(.20,.028,.60),M(0,-l,0),'#9d5b3a']);castIn(mesh(merge(T),woodM,h),'far');const s=castIn(mesh(ball(1,16,10),capM,h),'near');s.position.set(0,-l+.012,0);s.scale.set(.085,.05,.24);g.snow=s;scene.add(g);g.h=h;perch(c[0],c[1]-l+.02,c[2]+.0,{swing:1,ax:d});return g})();

/* ---------- Dødvedgreiner inne i grana, så fuglen har noe å sitte på ---------- */
SPR.y=SPR.g+2.2;{const T=[],r=seeded(66);for(let i=0;i<11;i++){const a=i*2.4,y=SPR.g+1.3+i*.24,l=.8+r()*.5,e=[SPR.x+Math.cos(a)*l,y+.05,SPR.z+Math.sin(a)*l];T.push([...rod([SPR.x,y,SPR.z],e,.022,.012,6),'#6b5a4c']);perch(mix(SPR.x,e[0],.55),mix(y,e[1],.55)+.017,mix(SPR.z,e[2],.55),{ax:Math.atan2(Math.cos(a),Math.sin(a)),nest:1})}castIn(mesh(merge(T),mat({map:TX.bark,vertexColors:true},{see:true}),scene),'far')}
/* julelys på grana i desember og januar */
const fairy=(()=>{const L=[],r=seeded(61);for(let i=0;i<150;i++){const f=i/150,y=.10+f*.82,a=i*.62,q=(1-y)*.275+.02;L.push(M(SPR.x+Math.cos(a)*q*SPR.h,SPR.g+y*SPR.h-(1-f)*.35,SPR.z+Math.sin(a)*q*SPR.h,0,0,0,.8+r()*.4))}const m=new THREE.InstancedMesh(ball(.034,7,5),new THREE.MeshBasicMaterial({color:C('#ffbe6a')}),L.length);L.forEach((q,i)=>m.setMatrixAt(i,q));m.frustumCulled=false;scene.add(m);return m})();
/* klesvask i vårvinden */
const wash=(()=>{const g=new THREE.Group(),T=[],a=[1.6,-9.2],b=[6.6,-11.2];for(const[x,z]of[a,b]){const y=soil(x,z);T.push([plank(.09,2.2,.09),M(x,y+1.0,z),'#8d7a66'],[plank(.07,.07,.7),M(x,y+2.05,z,0,-.38),'#8d7a66'])}T.push([...rod([a[0],soil(...a)+2.05,a[1]],[b[0],soil(...b)+2.05,b[1]],.004,.004,4),'#e9e4da']);g.add(castIn(mesh(merge(T),woodM),'far'));
  const m=mat({color:'#fbf8f1',side:THREE.DoubleSide,roughness:1},{kind:'leaf',sway:false,see:true});m.onBeforeCompile=(f=>s=>{f(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat sw=(.5-uv.y)*1.2;sw=max(0.,sw+.1);transformed.z+=(sin(uTime*2.1+position.x*3.+position.y*2.)*.12+sin(uTime*1.3+position.x*1.4)*.16+.14)*(1.-uv.y)*(1.-uv.y)*1.5;')})(m.onBeforeCompile);m.customProgramCacheKey=()=>'vask';
  [[.16,1.15,1.35],[.42,.95,1.1],[.66,1.2,1.4],[.88,.6,.75]].forEach(([k,w,h],i)=>{const q=castIn(mesh(new THREE.PlaneGeometry(w,h,16,14),i===3?mat({color:'#5b7fb4',side:THREE.DoubleSide},{}):m,g),'near');q.position.set(mix(a[0],b[0],k),mix(soil(...a),soil(...b),k)+2.03-h/2,mix(a[1],b[1],k));q.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0])});scene.add(g);return g})();

/* ---------- Snøputer på busker, greiner og ting ---------- */
for(const[i,b]of BUSH.entries())for(let k=0;k<15;k++){const a=k*2.4,q=Math.sqrt(k/15)*.82,e=Math.sqrt(Math.max(0,1-q*q*.95));cap(b.x+Math.cos(a)*q*1.02,b.g+.02+e*(1.02+hs(i,1)*.18),b.z+Math.sin(a)*q*1.02,.36,.12+hs(k,i)*.05,.33,Math.sin(a)*q*.75,0,-Math.cos(a)*q*.75);if(k===0||k===3||k===6)perch(b.x+Math.cos(a)*q*1.02,b.g+.12+e*(1.02+hs(i,1)*.18),b.z+Math.sin(a)*q*1.02,{cap:.11,bush:1})}
const caps=inst(ball(1,14,9),capM,CAPS.map(()=>new THREE.Matrix4()),scene);caps.frustumCulled=false;
const slabs=inst(slabG,capM,SLABS.map(()=>new THREE.Matrix4()),scene);slabs.frustumCulled=false;
const V0=new V3();function setCaps(k){const m=new THREE.Matrix4();SLABS.forEach((c,i)=>slabs.setMatrixAt(i,k>.3?m.copy(c[0]).scale(V0.set(c[1],c[2]*mix(.35,1,clamp(k,0,1)),c[3])):m.makeScale(0,0,0)));slabs.instanceMatrix.needsUpdate=true;CAPS.forEach((c,i)=>{const s=k>.18?clamp(k*1.15-hs(i,7)*.5*(1-Math.min(1,k)),0,1.15):0;caps.setMatrixAt(i,s>.02?m.copy(M(c[0],c[1]+c[7]*.1,c[2],c[3],c[4],c[5],c[6]*mix(.8,1,s),c[7]*s,c[8]*mix(.8,1,s))):m.makeScale(0,0,0))});caps.instanceMatrix.needsUpdate=true}
for(const s of SIT)PERCH.push({x:s.x,y:s.y,z:s.z,ax:s.ax,branch:1,mark:s.mark});
