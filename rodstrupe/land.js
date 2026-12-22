/* Landskapet: terreng med snø, kontaktskygger, fjell, fjord og gårder. Alt bygges i kode, ingen modeller lastes.
   +x er øst, +z er sør (der sola står). Mål i meter. */
const HOUSE={x:-12,z:-10,w:4.3,d:2.9,eave:3.1,ridge:5.7};
const FEED={x:0,z:-1},BED={x:3,z:9},COMP={x:13.2,z:-1.4},SPR={x:18,z:8,h:12.5},ROW={x:9,z:-5},BIR={x:-16,z:8},APPLE={x:9.5,z:12.2};
const SHED={x:12.6,z:-15.2,ry:-.42},LAN={x:-8.9,z:-5.2},NEK={x:-3.6,z:-6.3},MAN={x:-3.4,z:3.2};
const BUSH=[[-4.6,9.4],[6.9,4.2],[-6.2,-2.6],[14,-10],[-14.4,1]].map(([x,z])=>({x,z}));
const GATE={x:-9.6,z:17},FENCES=[[[-25,9.5],[-21.5,17],[-10.4,17]],[[-8.8,17],[15.2,17],[23,14]]];
/* måkt sti fra trappa til grinda */
const PATH=new THREE.CatmullRomCurve3([[-10.95,-6.2],[-10.6,-3],[-8.7,2],[-8.6,8],[-9.7,13],[-9.6,17.5],[-8.2,27],[-2,40]].map(([x,z])=>new V3(x,0,z))).getPoints(90);
const segD=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);return Math.hypot(x-a-u*t,z-b-v*t)};
const pathD=(x,z)=>{let m=9;for(let i=1;i<PATH.length;i++){const a=PATH[i-1],b=PATH[i];if(Math.abs(z-a.z)<4&&Math.abs(x-a.x)<4)m=Math.min(m,segD(x,z,a.x,a.z,b.x,b.z))}return m};
const fenceD=(x,z)=>{let m=9;for(const f of FENCES)for(let i=1;i<f.length;i++)m=Math.min(m,segD(x,z,...f[i-1],...f[i]));return m};

/* ---------- Terreng ---------- */
const LAKE=-21;
function land(x,z){const r=Math.hypot(x,z),s=smooth(.05,.72,z/(r||1)),o=Math.max(0,r-31);
  let h=n2(x*.13+9,z*.13)*.9+n2(x*.4,z*.4+5)*.2-.5;h*=smooth(4,8,Math.hypot((x-HOUSE.x)*.8,z-HOUSE.z));h*=smooth(1.5,4,Math.hypot(x-SHED.x,z-SHED.z));
  const hill=Math.pow(Math.min(o,75)/40,1.35)*8*(.45+n2(x*.03+40,z*.03)*1.1);
  const v=-smooth(24,165,z)*24+smooth(335,460,z)*26,roll=(n2(x*.018+3,z*.018)-.5)*7*smooth(45,110,r)*(1-smooth(120,170,z))+(n2(x*.05,z*.05+7)-.5)*2.2*smooth(38,70,r);
  return h*(1-.6*smooth(40,120,r))+mix(hill,v,s)+roll}
/* full vintersnø: fonner mot vegger og gjerder, brønner rundt stammer, måkt sti med kanter */
const WELL=[[ROW.x,ROW.z,.18],[BIR.x,BIR.z,.2],[APPLE.x,APPLE.z,.16],[FEED.x,FEED.z,.05],[NEK.x,NEK.z,.04]];
function snowAt(x,z){const r=Math.hypot(x,z);let t=.36+(n2(x*.33+2,z*.33)-.5)*.2+(n2(x*1.1,z*1.1+4)-.5)*.05;if(r>45)return t;
  const hx=Math.max(Math.abs(x-HOUSE.x)-HOUSE.w,0),hz=Math.max(Math.abs(z-HOUSE.z)-HOUSE.d,0),hd=Math.hypot(hx,hz);t+=.32*Math.exp(-hd*1.5)*(.4+n2(x*.8+7,z*.8)*1.2);
  const f=fenceD(x,z);if(f<4)t+=.24*Math.exp(-Math.pow((f-.25)/.8,2))*(.35+n2(x*.45,z*.45+2)*1.3);
  for(const b of BUSH){const d=Math.hypot(x-b.x,z-b.z);t+=.14*Math.exp(-Math.pow((d-1.5)/.6,2))-.14*Math.exp(-d*d*1.4)}
  for(const[a,b,q]of WELL)t*=mix(.25,1,smooth(q,q+.55,Math.hypot(x-a,z-b)));
  t*=mix(.45,1,smooth(.8,1.4,Math.hypot((x-BED.x)/2.5,(z-BED.z)/1.25)));t*=mix(.22,1,smooth(1.2,3.6,Math.hypot(x-SPR.x,z-SPR.z)));t*=mix(.12,1,smooth(.75,1.25,Math.max(Math.abs(x-COMP.x),Math.abs(z-COMP.z))));
  const p=pathD(x,z)+(n2(x*1.4,z*1.4)-.5)*.22;t=t*mix(.26,1,smooth(.38,.95,p))+.17*Math.exp(-Math.pow((p-1.12)/.30,2))*(.4+n2(x*1.1,z*1.1)*1.1);return Math.max(.015,t)}
const soilAt=(x,z)=>1-smooth(.75,1.05,Math.hypot((x-BED.x)/2.5,(z-BED.z)/1.25)+(n2(x*2.2,z*2.2)-.5)*.25);
/* fast rutenett i hagen, grovere utover. ground() leser samme tall som tegnes, så føttene treffer flaten nøyaktig */
const CELL=.3,NC=112,GX=[];{let s=CELL,x=NC*CELL;const o=[];while(x<560){s*=1.115;x+=s;o.push(x)}for(const v of[...o].reverse())GX.push(-v);for(let i=-NC;i<=NC;i++)GX.push(i*CELL);GX.push(...o)}
const GW=GX.length,G0=(GW-1)/2-NC,HB=new Float32Array(GW*GW),HT=new Float32Array(GW*GW);let depth=1;
const terrain=(()=>{const P=new Float32Array(GW*GW*3),S=new Float32Array(GW*GW*2),I=[];
  for(let j=0;j<GW;j++)for(let i=0;i<GW;i++){const k=j*GW+i,x=GX[i],z=GX[j];HB[k]=land(x,z);HT[k]=snowAt(x,z);P[k*3]=x;P[k*3+2]=z;S[k*2]=HT[k];S[k*2+1]=Math.abs(x-BED.x)<5&&Math.abs(z-BED.z)<3?soilAt(x,z):-smooth(1.05,.35,pathD(x,z));if(i<GW-1&&j<GW-1)I.push(k,k+GW,k+1,k+1,k+GW,k+GW+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('snowT',new THREE.BufferAttribute(S,2));g.setIndex(I);
  const m=mesh(g,mat({roughness:.95},{kind:'ground',extra:{uSnowN:{value:TX.snow},uTurf:{value:TX.turf}}}),scene,false);m.frustumCulled=false;return m})();
function setSnow(d){depth=d;const p=terrain.geometry.attributes.position,a=p.array;for(let k=0;k<GW*GW;k++)a[k*3+1]=HB[k]+HT[k]*d;p.needsUpdate=true;terrain.geometry.computeVertexNormals()}
function lerpGrid(A,x,z){const u=clamp(x/CELL+NC,0,NC*2-.001),v=clamp(z/CELL+NC,0,NC*2-.001),i=u|0,j=v|0,a=u-i,b=v-j,k=(j+G0)*GW+i+G0,p=A[k+1],q=A[k+GW];if(a+b<=1){const o=A[k];return o+a*(p-o)+b*(q-o)}const o=A[k+GW+1];return o+(1-a)*(q-o)+(1-b)*(p-o)}
const inGrid=(x,z)=>Math.abs(x)<NC*CELL&&Math.abs(z)<NC*CELL;
const ground=(x,z)=>inGrid(x,z)?lerpGrid(HB,x,z)+lerpGrid(HT,x,z)*depth:land(x,z)+.36*depth;
const soil=(x,z)=>inGrid(x,z)?lerpGrid(HB,x,z):land(x,z); // bakken under snøen, det faste ting står på
for(const o of[FEED,BED,COMP,SPR,ROW,BIR,APPLE,SHED,LAN,NEK,MAN,GATE,...BUSH])o.g=soil(o.x,o.z);
setSnow(1);

/* ---------- Kontaktskygger: malt én gang på et kart over hagen ---------- */
{const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),k=N/GARDEN,X=v=>(v/GARDEN+.5)*N;g.fillStyle='#fff';g.fillRect(0,0,N,N);
 const spot=(x,z,r,a)=>{const q=g.createRadialGradient(X(x),X(z),0,X(x),X(z),r*k);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(.4,`rgba(0,0,0,${a*.55})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(X(x),X(z),r*k,0,TAU);g.fill()};
 const line=(pts,w,a)=>{g.lineCap=g.lineJoin='round';for(let i=0;i<6;i++){g.strokeStyle=`rgba(0,0,0,${a/6})`;g.lineWidth=w*k*(1-i/6);g.beginPath();pts.forEach(([x,z],j)=>j?g.lineTo(X(x),X(z)):g.moveTo(X(x),X(z)));g.stroke()}};
 const rect=(x,z,w,d,ry,a,s)=>{for(let i=0;i<9;i++){const e=s*(1-i/8);g.save();g.translate(X(x),X(z));g.rotate(-ry);g.fillStyle=`rgba(0,0,0,${a/9})`;const W=(w+e)*k,D=(d+e)*k,r=e*k;g.beginPath();g.moveTo(-W+r,-D);g.arcTo(W,-D,W,D,r);g.arcTo(W,D,-W,D,r);g.arcTo(-W,D,-W,-D,r);g.arcTo(-W,-D,W,-D,r);g.fill();g.restore()}};
 rect(HOUSE.x,HOUSE.z,HOUSE.w,HOUSE.d,0,.85,1.7);rect(SHED.x,SHED.z,1.9,1.3,SHED.ry,.8,1.1);for(const f of FENCES)line(f,.75,.55);line(PATH.map(p=>[p.x,p.z]),1.5,.16);
 for(const[x,z,r,a]of[[ROW.x,ROW.z,1.1,.7],[BIR.x,BIR.z,1.2,.7],[APPLE.x,APPLE.z,1,.7],[SPR.x,SPR.z,4.2,.85],[FEED.x,FEED.z,.9,.45],[NEK.x,NEK.z,.6,.5],[MAN.x,MAN.z,.95,.7],[LAN.x,LAN.z,.7,.5],[COMP.x,COMP.z,1.6,.7],...BUSH.map(b=>[b.x,b.z,1.9,.8])])spot(x,z,r,a);
 const t=new THREE.CanvasTexture(c);t.flipY=false;U.uAO.value=t}

/* ---------- Fjell rundt dalen, lavere i sør så sola slipper til ---------- */
{const p=[],ix=[],N=620,K=40,ridge=(x,z)=>{let a=1,s=0,w=1;for(let o=0;o<7;o++){let v=1-Math.abs(2*n2(x+o*17.3,z-o*9.1)-1);v=v*v*w;w=clamp(v*2.1,0,1);s+=v*a;a*=.46;const t=x*1.62-z*1.18;z=x*1.18+z*1.62;x=t}return s/1.55};
 for(let i=0;i<=N;i++)for(let k=0;k<K;k++){const a=i%N/N*TAU,f=k/(K-1),r=400+Math.pow(f,1.2)*700,dx=Math.sin(a),dz=Math.cos(a),x=dx*r*.0030+31,z=dz*r*.0030+27,wx=(n2(x*1.7+3,z*1.7)-.5)*.6,wz=(n2(x*1.7,z*1.7+9)-.5)*.6;
  const sa=Math.abs(angle(a)),m=mix(.24,1,smooth(.38,1.2,sa+(n2(a*2.2,3)-.5)*.5)),e=ridge(x+wx,z+wz),big=n2(dx*1.5+9,dz*1.5+9),y=LAKE-5+(Math.pow(e,1.15)*165+n2(x*2.2,z*2.2)*55)*Math.pow(smooth(0,.62,f),.8)*(1-.35*smooth(.75,1,f))*m*(.55+big*.9);
  p.push(dx*r,y,dz*r);if(i<N&&k<K-1){const o=i*K+k;ix.push(o,o+K,o+1,o+1,o+K,o+K+1)}}
 const m=mesh(geo(p,null,null,null,ix),mat({side:THREE.DoubleSide,roughness:1},{kind:'hill'}),scene,false);m.receiveShadow=false;m.frustumCulled=false}

/* ---------- Fjorden, gården og kirka i dalen ---------- */
const lakeM=mat({color:'#cfdbe9',roughness:.5});
{const g=new THREE.PlaneGeometry(900,320,1,1);g.rotateX(-Math.PI/2);const l=mesh(g,lakeM,scene,false);l.position.set(0,LAKE,300);l.receiveShadow=false}
const farWin=new THREE.MeshBasicMaterial({color:C('#ffb45c')});
{const T=[],W=[],hus=(x,z,w,h,d,ry,col,roof='#e9eef6')=>{const y=land(x,z)-.4,b=M(x,y,z,0,ry),a=(g,X,Y,Z,c,rz=0)=>T.push([g,b.clone().multiply(M(X,Y,Z,0,0,rz)),c]);a(box(w,h,d),0,h/2,0,col);const q=Math.atan2(w*.42,w/2),L=w*.72;for(const s of[-1,1])a(box(L,.35,d+.9),s*w*.27,h+w*.19,0,roof,-s*q);const S=new THREE.Shape([[-w/2,0],[w/2,0],[0,w*.42]].map(p=>new THREE.Vector2(...p)));a(new THREE.ExtrudeGeometry(S,{depth:d,bevelEnabled:false}),0,h,-d/2,col);
   const n=Math.max(2,Math.round(d/2.4));for(let i=0;i<n;i++)for(const s of[-1,1])W.push([box(.12,1.1,.8),b.clone().multiply(M(s*(w/2+.03),h*.52,(i+.5)/n*d-d/2))]);for(const s of[-1,1])for(const X of[-.25,.25])W.push([box(.8,1.1,.12),b.clone().multiply(M(X*w,h*.52,s*(d/2+.03)))])};
 hus(46,118,8,5,12,.5,'#d9d4c8');hus(66,126,11,6.5,21,-.35,'#8e2a1c');hus(52,140,5,3.2,6,1.2,'#8e2a1c');hus(-52,122,7.5,4.6,10,-.6,'#c9a25a');hus(-70,108,5,3.4,8,.3,'#8e2a1c');hus(-18,152,6.5,4.4,9,.2,'#ddd8cd');hus(18,158,4.6,3.2,6,-.7,'#8e2a1c');hus(112,150,7,4.4,10,.9,'#cfc9bc');hus(-120,140,7,4.4,9,-.2,'#8e2a1c');
 /* kirka */
 const kx=-30,kz=136,ky=land(kx,kz)-.5,b=M(kx,ky,kz,0,.55);hus(kx,kz,8.4,6.4,15,.55,'#efebe2');for(const[g,m,c]of[[box(5,12,5),M(0,6,9),'#efebe2'],[new THREE.ConeGeometry(3.7,13,4),M(0,18.4,9,0,Math.PI/4),'#46525c'],[cyl(.09,.09,2.6,5),M(0,26,9),'#d9b45a'],[box(1.1,.16,.16),M(0,26.4,9),'#d9b45a']])T.push([g,b.clone().multiply(m),c]);
 mesh(merge(T),mat({vertexColors:true},{snow:.7}),scene,false).receiveShadow=false;const w=new THREE.Mesh(merge(W.map(([g,m])=>[g,m,'#fff'])),farWin);scene.add(w)}
