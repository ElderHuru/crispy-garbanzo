/* Verden: materialer, himmel, terreng, hus, trær og dyr. Alt er bygget i kode, ingen modeller lastes. */
const V3=THREE.Vector3,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},rnd=(a,b)=>a+Math.random()*(b-a);
const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
const C=h=>new THREE.Color(h);

/* ---------- Felles uniformer: vær og lys når alle materialer ---------- */
const U={uSnow:{value:1},uGreen:{value:0},uTime:{value:0},uFog:{value:C('#e8c8b0')},uGlow:{value:C('#ffb070')},uSun:{value:new V3(0,.2,1)},uDens:{value:.0088}};
const NOISE=`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.5+vn(p*2.1)*.27+vn(p*4.3)*.15+vn(p*9.)*.08;}
`;
const HEAD='varying vec3 vW;uniform float uSnow,uGreen,uTime,uDens;uniform vec3 uFog,uGlow,uSun;'+NOISE;
/* snow: hvor lett snøen legger seg. kind: 'ground' | 'leaf' | 'fur' | undefined */
function mat(o,{snow=0,kind,extra}={}){
  const m=new THREE.MeshStandardMaterial({roughness:.9,...o});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,extra||{});
    s.vertexShader='varying vec3 vW;uniform float uTime;\n'+(kind==='fur'?'attribute float sh;attribute vec3 comb;attribute float hw;varying float vSh;varying vec2 vF;uniform vec2 uHead;uniform vec3 uPiv;uniform float uLen;vec3 turn(vec3 p,float w){float a=uHead.y*w,c=cos(a),n=sin(a);p=vec3(p.x,c*p.y-n*p.z,n*p.y+c*p.z);a=uHead.x*w;c=cos(a);n=sin(a);return vec3(c*p.x+n*p.z,p.y,c*p.z-n*p.x);}\n':'')+s.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+(kind==='fur'?'objectNormal=turn(objectNormal,hw);':''))
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(kind==='fur'?'vSh=sh;vF=uv;transformed+=normal*sh*uLen+comb*sh*sh*uLen*1.5;transformed=turn(transformed-uPiv,hw)+uPiv;':kind==='leaf'?'transformed.y+=sin(uTime*1.3+position.x*2.+position.z*3.)*.012*length(position.xz);':''))
      .replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;');
    let f=HEAD+(kind==='fur'?'varying float vSh;varying vec2 vF;uniform vec2 uCells;\n':'')+s.fragmentShader;
    if(kind==='fur')f=f.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 q=vF*uCells;q.x+=mod(floor(q.y),2.)*.5;vec2 id=floor(q),fr=fract(q)-.5;float hh=h13(vec3(id,3.));
      if(vSh>.01&&(hh*.75+.3<vSh||length(fr*vec2(1.,.75))>.62*(1.-vSh)+.1))discard;
      diffuseColor.rgb*=mix(.5,1.18,vSh)*(.86+.28*hh);`);
    if(kind==='ground')f=f.replace('#include <normal_fragment_maps>',`
      float dist=length(cameraPosition-vW),nr=1.-smoothstep(8.,34.,dist);
      float n1=fbm(vec3(vW.xz*.16,1.)),n2=fbm(vec3(vW.xz*1.1,7.));
      float cov=smoothstep(.0,.09,uSnow*1.12-(n1*.72+n2*.36)+.02);cov=mix(cov,0.,step(uSnow,.01));
      vec3 gr=mix(vec3(.20,.15,.075),vec3(.30,.27,.12),n2);gr=mix(gr,mix(vec3(.10,.20,.035),vec3(.22,.36,.07),n2),uGreen);
      gr*=.65+.7*vn(vec3(vW.xz*14.,2.));
      vec3 sn=mix(vec3(.87,.90,.96),vec3(.97,.965,.955),smoothstep(.3,.7,n1));
      /* fotspor */
      vec2 pa=vec2(-10.6,-6.2),pb=vec2(-.6,-1.6),pd=pb-pa;float pl=length(pd);pd/=pl;vec2 pq=vW.xz-pa;float al=dot(pq,pd)+0.,ac=dot(pq,vec2(-pd.y,pd.x))+sin(al*.7)*.35;
      float st=floor(al/.42),sd=mod(st,2.)*2.-1.;vec2 fo=vec2((fract(al/.42)-.5)*.42,ac-sd*.13);float foot=(1.-smoothstep(.55,1.,length(fo/vec2(.17,.085))))*step(0.,al)*step(al,pl)*cov;
      diffuseColor.rgb=mix(gr,sn,cov)*mix(vec3(1.),vec3(.66,.74,.88),foot);
      vec2 e=vec2(.09,0.);
      #define DR(p) (vn(vec3((p)*vec2(.55,1.1),4.))*.7+vn(vec3((p)*vec2(1.9,3.4),8.))*.16+vn(vec3((p)*11.,3.))*mix(.09,.012,cov)*nr)
      float s0=DR(vW.xz);vec3 bump=vec3(s0-DR(vW.xz+e.xy),0.,s0-DR(vW.xz+e.yx))*mix(5.,1.9,cov);
      bump.xz+=foot*fo.yx*2.;
      normal=normalize(normal+(viewMatrix*vec4(bump,0.)).xyz);
      vec2 gc=floor(vW.xz*110.);float gh=h13(vec3(gc,9.));vec3 vd=normalize(cameraPosition-vW);
      float gl=step(.991,fract(gh*31.+dot(vd,vec3(3.1,5.3,2.7))))*cov*(1.-smoothstep(1.5,7.,dist))*(1.-smoothstep(.1,.45,length(fract(vW.xz*110.)-.5)));
      totalEmissiveRadiance+=gl*uGlow*.9;`);
    else if(kind==='hill')f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 wn=inverseTransformDirection(normal,viewMatrix);wn*=sign(wn.y);float k=smoothstep(.52,.74,wn.y+(fbm(vW*.16)-.5)*.75)*smoothstep(8.,22.,vW.y+(fbm(vW*.09)-.5)*22.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.94,1.),k*smoothstep(-.1,.8,uSnow+.35));}`);
    else f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      ${kind==='leaf'?'normal=normalize(vNormal);':''}
      ${kind==='leaf'&&snow?`{float k=smoothstep(.62,.84,diffuseColor.b/max(max(diffuseColor.r,diffuseColor.g),.02))*smoothstep(.22,.5,texture2D(map,vMapUv).b);float melt=smoothstep(.25,.95,uSnow*1.25-vn(vW*2.3)*.5);vec3 gn=mix(vec3(.026,.070,.044),vec3(.075,.150,.070),texture2D(map,vMapUv).g)*vColor;vec3 lf=mix(diffuseColor.rgb,gn,k);diffuseColor.rgb=mix(lf,vec3(.93,.95,.985)*mix(vec3(.55,.66,.86),vec3(1.),smoothstep(.45,1.,vColor.g)),k*melt);}`:snow?`{vec3 wn=inverseTransformDirection(normal,viewMatrix);float k=smoothstep(.15,.6,${kind==='leaf'?'abs(wn.y)*.62':'wn.y'}+(fbm(vW*3.2)-.5)*1.1+(${snow.toFixed(2)}-1.)*.6+(uSnow-1.)*1.2)*step(.02,uSnow);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.93,.98),k*${kind==='leaf'?'.86':'1.'});}`:''}`);
    s.fragmentShader=f.replace('#include <fog_fragment>',`{vec3 fd=vW-cameraPosition;float fl=length(fd);float fa=1.-exp(-fl*fl*uDens*uDens);
      fa*=exp(-max(vW.y-7.,0.)*.022);float sg=pow(max(dot(fd/fl,uSun),0.),5.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uFog,uGlow,sg*.55),fa);
#ifdef OPAQUE
gl_FragColor.a=clamp(fl/80.,0.,1.);
#endif
}`)};
  m.customProgramCacheKey=()=>[kind,snow].join();return m}

/* ---------- Teksturer tegnet i kode ---------- */
function tex(w,h,draw,srgb=true,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
const R1=seeded(77);
const TX={
  needle:tex(512,512,(g)=>{g.lineCap='round';const twig=(x,y,a,l,snow)=>{const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l+l*.10;
      for(let i=0;i<l*1.7;i++){const k=R1(),px=mix(x,ex,k),py=mix(y,ey,k),sd=R1()<.5?-1:1,b=a+sd*(.35+R1()*.65),n=(15+R1()*15)*(1-k*.45);g.strokeStyle=`hsl(${128+R1()*34},${26+R1()*16}%,${10+k*13+R1()*9}%)`;g.lineWidth=2.6;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(b)*n,py+Math.sin(b)*n);g.stroke()}
      if(snow)for(let k=.2;k<.95;k+=.125){const r=(8.5+R1()*7)*(1-k*.45);g.fillStyle=R1()<.3?'#e4ebf6':'#fbfcff';g.beginPath();g.ellipse(mix(x,ex,k)+R1()*4-2,mix(y,ey,k)-3,r*1.25,r*.72,a,0,TAU);g.fill()}};
    for(let i=0;i<11;i++){const y=470-i*39,l=(1-i/13)*200+26;twig(256,y,-Math.PI/2-1.0,l,1);twig(256,y-14,-Math.PI/2+1.0,l,1)}twig(256,505,-Math.PI/2,470,1)}),
  feather:tex(64,256,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.moveTo(32,h);g.bezierCurveTo(-4,h*.8,0,h*.15,30,2);g.bezierCurveTo(62,h*.12,68,h*.8,32,h);g.fill();g.globalCompositeOperation='source-atop';
    for(let y=0;y<h;y+=3){g.strokeStyle=`rgba(40,28,18,${.08+R1()*.2})`;g.lineWidth=1;g.beginPath();g.moveTo(32,y+18);g.lineTo(0,y-6);g.moveTo(32,y+18);g.lineTo(64,y-6);g.stroke()}
    const q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'rgba(255,236,205,.8)');q.addColorStop(.13,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(20,10,5,.45)');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#d8c6ae';g.fillRect(31,6,2,h)}),
  boards:tex(512,256,(g,w,h)=>{g.fillStyle='#8f2419';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){const x=i*32;g.fillStyle=`rgba(${R1()<.5?'255,120,80':'30,0,0'},${R1()*.14})`;g.fillRect(x,0,32,h);for(let k=0;k<24;k++){g.fillStyle=`rgba(30,4,0,${R1()*.16})`;g.fillRect(x+R1()*30,R1()*h,1,20+R1()*120)}g.fillStyle='rgba(20,0,0,.75)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,170,140,.22)';g.fillRect(x+3,0,2,h)}},true,[2,1]),
  wood:tex(256,256,(g,w,h)=>{g.fillStyle='#a88460';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.strokeStyle=`rgba(${R1()<.6?'60,34,16':'240,205,160'},${R1()*.28})`;g.lineWidth=.6+R1()*2;const x=R1()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+R1()*14-7,80,x+R1()*14-7,170,x+R1()*6,h);g.stroke()}},true,[1,1]),
  bark:tex(128,256,(g,w,h)=>{g.fillStyle='#6e5e52';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.fillStyle=`rgba(${R1()<.6?'28,20,16':'190,172,155'},${R1()*.35})`;g.fillRect(R1()*w,R1()*h,1+R1()*4,8+R1()*36)}},true,[1,1]),
  birch:tex(128,256,(g,w,h)=>{g.fillStyle='#e6dfd4';g.fillRect(0,0,w,h);for(let i=0;i<160;i++){g.fillStyle=`rgba(150,130,112,${R1()*.25})`;g.fillRect(R1()*w,R1()*h,10+R1()*40,1)}for(let i=0;i<34;i++){g.fillStyle=`rgba(28,23,21,${.5+R1()*.5})`;g.beginPath();g.ellipse(R1()*w,R1()*h,5+R1()*22,1+R1()*4,0,0,TAU);g.fill()}},true,[1,1]),
  leaf:tex(64,64,(g)=>{g.fillStyle='#fff';for(let i=0;i<5;i++)for(const s of[-1,1]){g.beginPath();g.ellipse(32+s*11,56-i*11,11,4.4,-s*.5,0,TAU);g.fill()}g.beginPath();g.ellipse(32,6,4,7,0,0,TAU);g.fill();g.fillRect(31,6,2,58)}),
  dot:tex(64,64,(g)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)})};

/* ---------- Geometrihjelp ---------- */
function geo(p,n,u,c,i){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(n)g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));if(c)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));if(i)g.setIndex(i);if(!n)g.computeVertexNormals();return g}
function merge(list){const p=[],n=[],u=[],c=[],ix=[];let o=0;for(const[g0,m,col]of list){const g=g0.clone();if(m)g.applyMatrix4(m);const k=g.attributes,N=k.position.count,cc=C(col||'#fff');for(let i=0;i<N;i++){p.push(k.position.getX(i),k.position.getY(i),k.position.getZ(i));n.push(k.normal.getX(i),k.normal.getY(i),k.normal.getZ(i));u.push(k.uv?k.uv.getX(i):0,k.uv?k.uv.getY(i):0);c.push(cc.r,cc.g,cc.b)}if(g.index)for(const q of g.index.array)ix.push(q+o);else for(let i=0;i<N;i++)ix.push(i+o);o+=N}return geo(p,n,u,c,ix)}
const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n),ball=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b);
function mesh(g,m,par,cast=true){const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;par&&par.add(o);return o}
function inst(g,m,mats,par,cast=true){const o=new THREE.InstancedMesh(g,m,mats.length);mats.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;par&&par.add(o);return o}

/* ---------- Terreng ---------- */
const hs=(x,z)=>{const v=Math.sin(x*127.1+z*311.7)*43758.5453;return v-Math.floor(v)};
function n2(x,z){const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hs(i,j),hs(i+1,j),u),mix(hs(i,j+1),hs(i+1,j+1),u),v)}
const HOUSE={x:-12,z:-10,w:4.3,d:2.9,eave:3.1,ridge:5.7};
function ground(x,z){const r=Math.hypot(x,z);let h=n2(x*.13+9,z*.13)*1+n2(x*.4,z*.4+5)*.22-.55;
  h*=smooth(4,8,Math.hypot((x-HOUSE.x)*.8,z-HOUSE.z));
  return h+Math.pow(Math.max(0,Math.min(r,88)-33)/40,1.5)*11*(.45+n2(x*.03+40,z*.03)*1.1)}

const scene=new THREE.Scene();
const terrain=(()=>{const g=new THREE.PlaneGeometry(300,300,220,220);g.rotateX(-Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i)/150,z=p.getZ(i)/150;x=Math.sign(x)*Math.pow(Math.abs(x),1.7)*150;z=Math.sign(z)*Math.pow(Math.abs(z),1.7)*150;p.setXYZ(i,x,ground(x,z),z)}
  g.computeVertexNormals();return mesh(g,mat({roughness:.95},{kind:'ground'}),scene,false)})();

/* ---------- Himmel ---------- */
const SU={top:{value:C('#3f6f9c')},hor:{value:C('#f3b995')},glow:U.uGlow,sun:U.uSun,night:{value:0},uTime:U.uTime,disc:{value:1}};
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:SU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
  fragmentShader:NOISE+`varying vec3 d;uniform vec3 top,hor,glow,sun;uniform float night,uTime,disc;void main(){vec3 v=normalize(d);float h=max(v.y,0.);
  vec3 c=mix(hor,top,1.-exp(-h*3.6));float s=max(dot(v,sun),0.);
  c+=glow*(pow(s,6.)*.2+pow(s,48.)*.55)*exp(-h*1.6);
  vec3 cp=v*vec3(2.6,6.2,2.6)+vec3(uTime*.004,0.,2.);float base=fbm(cp)+.5*fbm(cp*2.6+4.)*.55;
  float cl=base-.50-abs(h-.17)*.95;vec3 ls=normalize(sun+vec3(0.,.55,0.));float b2=fbm(cp+ls*.42)+.5*fbm((cp+ls*.42)*2.6+4.)*.55;
  float edge=smoothstep(.0,.035,cl),lit=smoothstep(-.07,.085,base-b2);
  vec3 cs=mix(mix(hor,top,.42)*.93,hor,.35),cb=mix(vec3(1.02,1.,.97),glow*1.15,.38+pow(s,3.)*.4)*mix(1.12,.22,night);
  c=mix(c,mix(cs,cb,lit*.85+.1),edge*smoothstep(-.02,.07,h)*mix(.95,.5,night));
  vec2 cu=v.xz/(h+.2);float ci=smoothstep(.5,.85,fbm(vec3(cu*vec2(.5,2.6),9.)));c=mix(c,cb,ci*.28*smoothstep(.2,.5,h)*(1.-night));
  c+=vec3(9.,7.4,5.)*smoothstep(.9991,.9996,s)*disc;
  vec3 st=floor(v*190.);float q=h13(st);c+=night*step(.9975,q)*(.5+.5*sin(uTime*2.+q*900.))*smoothstep(.05,.3,h)*1.1*(1.-smoothstep(.2,.5,length(fract(v*190.)-.5)));
  gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(500,48,32),skyMat);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
/* fjell */
{const p=[],c=[],ix=[],N=420,K=22,rg=(x,z)=>{const v=1-Math.abs(2*n2(x,z)-1);return v*v};
 for(let i=0;i<=N;i++)for(let k=0;k<K;k++){const a=i%N/N*TAU,f=k/(K-1),r=128+f*150,x=Math.cos(a)*r*.021+30,z=Math.sin(a)*r*.021+30;
  const e=rg(x,z)*.55+rg(x*2.1+5,z*2.1)*.27+rg(x*4.6,z*4.6+3)*.12+n2(x*11,z*11)*.06,y=-4+Math.pow(e,1.25)*128*Math.pow(f,.75)*(.55+n2(Math.cos(a)*1.4+9,Math.sin(a)*1.4+9)*.8);p.push(Math.cos(a)*r,y,Math.sin(a)*r);
  const q=C('#2f4a55').lerp(C('#6d7f92'),smooth(12,24,y+n2(x*14,z*14)*9));c.push(q.r,q.g,q.b);if(i<N&&k<K-1){const o=i*K+k;ix.push(o,o+1,o+K,o+1,o+K+1,o+K)}}
 const m=mat({vertexColors:true,side:THREE.DoubleSide},{kind:'hill'});mesh(geo(p,null,null,c,ix),m,scene,false).receiveShadow=false}

/* ---------- Gran ---------- */
const needleM=mat({map:TX.needle,alphaTest:.4,vertexColors:true,side:THREE.DoubleSide,roughness:1},{snow:.95,kind:'leaf'});
const barkM=mat({map:TX.bark},{snow:.55}),birchM=mat({map:TX.birch},{snow:.55}),woodM=mat({map:TX.wood,vertexColors:true},{snow:.8});
function card(P,N_,Uv,I,K,o,dir,len,wid,droop,seg,tilt){const base=P.length/3,side=new V3(-dir.z,tilt,dir.x).normalize();
  for(let s=0;s<=seg;s++){const k=s/seg,c=new V3(o.x+dir.x*len*k,o.y+dir.y*len*k-droop*k*k*len,o.z+dir.z*len*k);for(const e of[-1,1]){P.push(c.x+side.x*wid*e,c.y+side.y*wid*e-.12*wid,c.z+side.z*wid*e);const n=new V3(dir.x*.55+side.x*e*.3,.85,dir.z*.55+side.z*e*.3).normalize();N_.push(n.x,n.y,n.z);Uv.push(e*.5+.5,k);const ao=.34+.66*Math.pow(k,.7);K.push(ao*.96,ao,ao*1.0)}if(s<seg){const q=base+s*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}}
function spruceGeo(levels,per,seg,seed){const r=seeded(seed),P=[],N=[],T=[],I=[],K=[];for(let l=0;l<levels;l++){const f=l/levels,y=.07+f*.9,rad=(1-f)*.30*(.85+r()*.3)+.018,n=Math.max(4,Math.round(per*(1-f*.45)));for(let i=0;i<n;i++){const a=(i+r()*.6)/n*TAU+l*2.4;card(P,N,T,I,K,{x:0,y:y+r()*.02,z:0},{x:Math.cos(a),y:.12+f*.3,z:Math.sin(a)},rad,rad*.50+.014,.62-f*.3,seg,(r()-.5)*.5)}}
  for(let i=0;i<4;i++){const a=i*TAU/4;card(P,N,T,I,K,{x:0,y:.9,z:0},{x:Math.cos(a)*.2,y:1,z:Math.sin(a)*.2},.12,.028,0,1,0)}return geo(P,N,T,K,I)}
const spruceNear=spruceGeo(22,10,3,5),spruceFar=spruceGeo(15,8,2,9);
const SPR={x:18,z:8,h:12.5};
{const near=[],far=[],tr=[],r=seeded(31);const add=(x,z,h,L)=>{const y=ground(x,z)-.15;L.push(M(x,y,z,0,r()*TAU,0,h*(.9+r()*.25),h,h*(.9+r()*.25)));tr.push(M(x,y+h*.2,z,0,0,0,h*.016,h*.4,h*.016))};
 add(SPR.x,SPR.z,SPR.h,near);
 for(let i=0;i<620;i++){const a=r()*TAU,d=35+Math.pow(r(),1.15)*72,x=Math.cos(a)*d,z=Math.sin(a)*d;add(x,z,6.5+r()*8,d<44?near:far)}
 inst(spruceNear,needleM,near,scene);inst(spruceFar,needleM,far,scene,false);inst(cyl(.6,1.2,1,7),barkM,tr,scene)}

/* ---------- Løvtrær ---------- */
const HANG=1.13; // kameravinkel i nærbildet
function clearView(birds,p,r=.5){for(const b of birds)for(let t=-.25;t<=2;t+=.25){if(Math.hypot(p.x-b.x-Math.sin(HANG)*t,p.y-b.y-.24-t*.02,p.z-b.z-Math.cos(HANG)*t)<r)return false}return true}
function tree(seed,o){const r=seeded(seed),P=[],N=[],T=[],I=[],tips=[],mids=[];let onRing,mate,hero;
  const grow=(p,d,len,rad,dep)=>{const seg=[16,14,10,7][dep],sides=[14,10,7,5][dep];let q=p.clone(),v=d.clone().normalize(),b0=P.length/3;const kids=[],w=o.bend*[.33,.42,.5,.7][dep];
    for(let s=0;s<=seg;s++){const k=s/seg,R=rad*(1-k*.93)*(dep===0?1+.6*Math.pow(1-k,9):1+.35*Math.pow(1-k,10));const a=Math.abs(v.y)<.95?new V3(0,1,0):new V3(1,0,0),x=a.cross(v).normalize(),y=v.clone().cross(x);
      for(let i=0;i<=sides;i++){const t=i/sides*TAU,n=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t));P.push(q.x+n.x*R,q.y+n.y*R,q.z+n.z*R);N.push(n.x,n.y,n.z);T.push(i/sides*(dep?1:2),(k*len+p.y)*.5);if(s<seg&&i<sides){const c=b0+s*(sides+1)+i;I.push(c,c+1,c+sides+1,c+1,c+sides+2,c+sides+1)}}
      if(s===seg)break;
      if(dep===1&&onRing)onRing(s,q.clone().add(new V3(0,R,0)));if(dep===1&&s===6)mids.push(q.clone().add(new V3(0,R,0)));
      if(dep<o.dep&&(dep?s>1&&s%2===0:s>=o.first&&s%2===0)){const m=dep?1:o.fork;for(let j=0;j<m;j++){const an=r()*TAU,bd=x.clone().multiplyScalar(Math.cos(an)).addScaledVector(y,Math.sin(an)).multiplyScalar(o.spread).addScaledVector(v,.75);bd.y+=o.lift;kids.push([q.clone(),bd,len*(dep?.5:.62)*(.65+r()*.5)*(dep?1:1-k*.35),R*.62,dep+1])}}
      v.x+=(r()-.5)*w;v.y+=(r()-.5)*w*.6+o.up*(dep?1:0);v.z+=(r()-.5)*w;v.normalize();q.addScaledVector(v,len/seg)}
    for(const c of kids){if(hero&&[0,.25,.5,.75,1].some(k=>!clearView([hero,mate],c[0].clone().addScaledVector(c[1].clone().normalize(),k*c[2]),.58)))continue;grow(...c)} /* etter at egne ringer er ferdige, ellers brytes indeksene */
    if(dep===o.dep)tips.push(q.clone())};
  if(o.extra){onRing=(s,p)=>{if(s===3)mate=p;if(s===6)hero=p};grow(...o.extra);onRing=null}
  grow(new V3(0,-.3,0),new V3(.05,1,.02),o.h,o.rad,0);return{geo:geo(P,N,T,null,I),tips,mids,hero,mate}}
const ROW={x:9,z:-5},BIR={x:-16,z:8};ROW.y=ground(ROW.x,ROW.z);BIR.y=ground(BIR.x,BIR.z);
const rowT=tree(12,{h:5,rad:.2,dep:3,first:7,fork:2,spread:1.05,lift:.2,bend:.3,up:.02,extra:[new V3(0,1.95,0),new V3(-.42,.16,.9),2.9,.062,1]}),birT=tree(41,{h:9.5,rad:.23,dep:3,first:7,fork:1,spread:.8,lift:.35,bend:.14,up:-.035});
{const a=mesh(rowT.geo,barkM,scene);a.position.set(ROW.x,ROW.y,ROW.z);const b=mesh(birT.geo,birchM,scene);b.position.set(BIR.x,BIR.y,BIR.z)}
const leaves=(()=>{const g=new THREE.PlaneGeometry(.34,.44);const mk=(T,o,c)=>{const L=[];for(const t of T.tips)for(let i=0;i<3;i++)if(!T.hero||clearView([T.hero,T.mate],t,.75))L.push(M(o.x+t.x+rnd(-.2,.2),o.y+t.y+rnd(-.25,.1),o.z+t.z+rnd(-.2,.2),rnd(-1,1),rnd(0,TAU),rnd(2,4)));return inst(g,mat({map:TX.leaf,alphaTest:.4,side:THREE.DoubleSide,color:c},{kind:'leaf'}),L,scene)};return[mk(rowT,ROW,'#6f9f35'),mk(birT,BIR,'#8fb83c')]})();
/* rognebær: klaser spredt i krona */
const BERRY=(()=>{const c=rowT.tips.map(t=>new V3(ROW.x+t.x,ROW.y+t.y-.16,ROW.z+t.z)).filter(p=>p.y>ROW.y+1.6&&clearView([rowT.hero,rowT.mate],{x:p.x-ROW.x,y:p.y-ROW.y,z:p.z-ROW.z},.55)),out=[];const r=seeded(8);c.sort(()=>r()-.5);for(const p of c)if(out.length<18&&out.every(q=>q.distanceTo(p)>.85))out.push(p);return out})();
const berryGeo=(()=>{const L=[],r=seeded(4);for(let i=0;i<38;i++){const a=i*2.4,q=Math.sqrt(i/38)*.155;L.push([ball(.032,9,7),M(Math.cos(a)*q,-.02-r()*.07+q*.15,Math.sin(a)*q),['#c8140c','#d92512','#b30d0a'][i%3]])}L.push([cyl(.008,.012,.2,5),M(0,.08,0),'#5a4030']);return merge(L)})();
const berryMesh=BERRY.map(p=>{const m=mesh(berryGeo,berryGeo.m||(berryGeo.m=mat({vertexColors:true,roughness:.28,emissive:'#3a0200'},{snow:.42})),scene);m.position.copy(p);return m});

/* ---------- Busker, gress, blomster ---------- */
const BUSH=[[-4.5,8.5],[7.5,3.8],[-6,-3.6],[14,-10],[-14,1]].map(([x,z])=>({x,z,y:ground(x,z)}));
{const P=[],N=[],T=[],I=[],K=[],r=seeded(6);for(let i=0;i<620;i++){const a=r()*TAU,e=Math.asin(r()),l=.3+r()*.2,q=.5+r()*.35,x=Math.cos(a)*Math.cos(e),z=Math.sin(a)*Math.cos(e);card(P,N,T,I,K,{x:x*q,y:.05+Math.sin(e)*q*.95,z:z*q},{x:x*.8+(r()-.5)*.7,y:Math.sin(e)*.7+.25,z:z*.8+(r()-.5)*.7},l,l*.42,.35,1,(r()-.5)*.8)}
 inst(geo(P,N,T,K,I),mat({map:TX.needle,alphaTest:.4,vertexColors:true,side:THREE.DoubleSide,roughness:1},{snow:.5,kind:'leaf'}),BUSH.map((b,i)=>M(b.x,b.y-.1,b.z,0,i*2,0,1.28,1.2,1.28)),scene)}
const blade=(()=>{const p=[],n=[],c=[],ix=[],r=seeded(3);for(let i=0;i<13;i++){const a=r()*TAU,h=.16+r()*.42,x=(r()-.5)*.3,z=(r()-.5)*.3,l=.06+r()*.26,o=p.length/3,w=.0048;const s=[Math.cos(a+1.57)*w,Math.sin(a+1.57)*w];p.push(x-s[0],0,z-s[1],x+s[0],0,z+s[1],x+Math.cos(a)*l*.4-s[0]*.7,h*.6,z+Math.sin(a)*l*.4-s[1]*.7,x+Math.cos(a)*l*.4+s[0]*.7,h*.6,z+Math.sin(a)*l*.4+s[1]*.7,x+Math.cos(a)*l,h,z+Math.sin(a)*l);for(let k=0;k<5;k++){n.push(0,1,0);const q=k/4;c.push(.55+q*.45,.55+q*.45,.55+q*.4)}ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}return geo(p,n,null,c,ix)})();
const grassM=mat({color:'#a98b52',vertexColors:true,side:THREE.DoubleSide});
{const L=[],r=seeded(19);while(L.length<1500){const a=r()*TAU,d=Math.sqrt(r())*40,x=Math.cos(a)*d,z=Math.sin(a)*d;if(n2(x*.3+3,z*.3)<.5||Math.abs(x-HOUSE.x)<4.6&&Math.abs(z-HOUSE.z)<3.4||Math.abs(x-3)<2.8&&Math.abs(z-9)<1.3)continue;L.push(M(x,ground(x,z)-.05,z,0,r()*TAU,0,.6+r()*.75))}inst(blade,grassM,L,scene,false)}
const flowers=(()=>{const L=[[cyl(.006,.008,.16,5),M(0,.08,0),'#5d7a35'],[ball(.018,8,6),M(0,.17,0),'#f4f0d8']];for(let i=0;i<7;i++)L.push([ball(.03,8,5),M(Math.cos(i*.9)*.045,.165,Math.sin(i*.9)*.045,0,-i*.9,0,1.2,.35,.8),i%2?'#5467e0':'#6f7ff0']);const Q=[];for(let i=0;i<900;i++){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*30,x=Math.cos(a)*d,z=Math.sin(a)*d;if(n2(x*.25,z*.25)>.4)Q.push(M(x,ground(x,z),z,0,a,0,rnd(.8,1.5)))}return inst(merge(L),mat({vertexColors:true}),Q,scene,false)})();

/* ---------- Hus ---------- */
const glow=[],winM=mat({color:'#3a4a58',roughness:.12,emissive:'#ffab55',emissiveIntensity:.3});
const roofY=lz=>mix(HOUSE.ridge,HOUSE.eave-.18,Math.abs(lz)/(HOUSE.d+.5));
const roofSnow=(()=>{const h=new THREE.Group(),{w,d,eave,ridge}=HOUSE;h.position.set(HOUSE.x,0,HOUSE.z);scene.add(h);
  const wall=mat({map:TX.boards,bumpMap:TX.boards,bumpScale:2.2}),white=mat({color:'#f1ece2',roughness:.7},{snow:.8});
  const s=new THREE.Shape([[-d,-.3],[d,-.3],[d,eave],[0,ridge-.18],[-d,eave]].map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(s,{depth:w*2,bevelEnabled:false});const uv=g.attributes.uv,p=g.attributes.position,nn=g.attributes.normal;
  for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(nn.getZ(i))>.5?p.getX(i):p.getZ(i))*.2,p.getY(i)*.25);g.rotateY(Math.PI/2);g.translate(-w,0,0);mesh(g,wall,h);
  const sl=Math.atan2(ridge-eave+.18,d+.5),L=Math.hypot(ridge-eave+.18,d+.5);
  const tile=mat({color:'#3a3f45',roughness:.7},{snow:.2});for(const q of[1,-1])mesh(box(w*2+.9,.13,L+.05),tile,h).applyMatrix4(M(0,(ridge+eave-.18)/2,q*(d+.5)/2,q*sl));
  /* snøteppe med myk kant */
  const t=.36,e=d+.62,sh=new THREE.Shape();sh.moveTo(-e,eave-.22);sh.quadraticCurveTo(-e-.12,eave+.05,-e+.14,eave+t-.12);sh.lineTo(-.4,ridge+t-.12);sh.quadraticCurveTo(0,ridge+t+.12,.4,ridge+t-.12);sh.lineTo(e-.14,eave+t-.12);sh.quadraticCurveTo(e+.12,eave+.05,e,eave-.22);sh.lineTo(0,ridge+.05);
  const sg=new THREE.ExtrudeGeometry(sh,{depth:w*2+.7,steps:26,curveSegments:8,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:4});sg.rotateY(Math.PI/2);sg.translate(-w-.35,0,0);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)+(n2(x*.9+5,z*.9)-.5)*.16)}sg.computeVertexNormals()}
  const rs=mesh(sg,mat({color:'#eef2f8'}),h);
  const T=[];const wh='#f3eee4';for(const x of[-w,w])for(const z of[-d,d])T.push([box(.2,eave+.3,.2),M(x,(eave-.3)/2,z),wh]);
  for(const q of[1,-1])for(const x of[-w-.42,w+.42])T.push([box(.08,.26,L+.1),M(x,(ridge+eave-.18)/2-.08,q*(d+.5)/2,q*sl),wh]);
  T.push([box(w*2+.1,.3,.1),M(0,-.1,d),'#77736e'],[box(w*2+.1,.3,.1),M(0,-.1,-d),'#77736e'],[box(.1,.3,d*2),M(w,-.1,0),'#77736e']);
  const win=(x,y,z,ry)=>{const R=M(x,y,z,0,ry),a=(g,X,Y,Z,c)=>T.push([g,R.clone().multiply(M(X,Y,Z)),c||wh]);a(box(1.12,.13,.13),0,.72,.04);a(box(1.2,.1,.24),0,-.72,.08);for(const s of[-1,1])a(box(.13,1.4,.12),s*.5,0,.04);a(box(.06,1.3,.08),0,0,.04);a(box(.95,.05,.08),0,.12,.04);
    const m=mesh(new THREE.PlaneGeometry(.92,1.34),winM,h,false);m.applyMatrix4(R.clone().multiply(M(0,0,.03)));
    // lysestake
    a(box(.5,.05,.06),0,-.52,.06,'#e9ddc6');for(let i=-2;i<=2;i++)a(cyl(.016,.016,.16+(2-Math.abs(i))*.07,6),i*.1,-.42+(2-Math.abs(i))*.035,.06,'#fff3d0')};
  win(-2.7,1.55,d+.02,0);win(-1,1.55,d+.02,0);win(2.9,1.55,d+.02,0);win(w+.02,1.55,1.2,Math.PI/2);win(w+.02,1.55,-1.2,Math.PI/2);win(w+.02,3.75,0,Math.PI/2);win(-w-.02,1.55,0,-Math.PI/2);win(-1.4,1.55,-d-.02,Math.PI);win(1.4,1.55,-d-.02,Math.PI);
  T.push([box(1.02,2.15,.08),M(1.05,1.05,d+.03),'#1d4a46'],[box(.14,2.3,.13),M(.48,1.1,d+.05),wh],[box(.14,2.3,.13),M(1.62,1.1,d+.05),wh],[box(1.5,.16,.16),M(1.05,2.27,d+.06),wh],[box(1.7,.22,.9),M(1.05,-.02,d+.45),'#8b8781'],[box(2.1,.2,1.4),M(1.05,-.18,d+.6),'#75716c'],[ball(.045),M(1.42,1,d+.1),'#d6a849']);
  for(let i=0;i<40;i++){const a=i/40*TAU;T.push([ball(.06,6,5),M(1.05+Math.cos(a)*.23,1.6+Math.sin(a)*.23,d+.11+(i%3)*.02),i%7?'#2f5a33':'#c71f14'])}
  mesh(merge(T),mat({vertexColors:true,roughness:.75},{snow:.55}),h);
  const ch=mesh(box(.75,1.7,.75),mat({color:'#7d4030',roughness:1,bumpMap:TX.bark,bumpScale:3},{snow:.5}),h);ch.position.set(-1.8,ridge+.15,-.5);
  mesh(box(.9,.14,.9),mat({color:'#5b524c'},{snow:1.4}),h).position.set(-1.8,ridge+1,-.5);
  {const L=[],r=seeded(52);for(let row=0;row<5;row++)for(let i=0;i<21-row%2;i++)L.push([cyl(.085,.085,.42,9),M(w+.32,.07+row*.15,-2.3+i*.225+(row%2)*.11,0,r()*3,Math.PI/2,.86+r()*.26,1,.86+r()*.26),['#a97b52','#8f6440','#c19a6c','#7a5638'][(r()*4)|0]]);mesh(merge(L),mat({map:TX.wood,vertexColors:true},{snow:.5}),h)}
  /* istapper */
  const ice=[],r=seeded(14);for(let i=0;i<46;i++){const l=.12+r()*r()*.6;ice.push(M(-w-.2+r()*(w*2+.4),eave-.24-l/2,d+.56,Math.PI,0,0,.6+r(),l,.6+r()))}
  h.ice=inst(new THREE.ConeGeometry(.026,1,6),new THREE.MeshStandardMaterial({color:'#dff0ff',roughness:.08,transparent:true,opacity:.72}),ice,h,false);
  const lamp=new THREE.PointLight('#ffad55',0,14,1.6);lamp.position.set(.2,1.7,d+1.6);h.add(lamp);glow.push(lamp);rs.ice=h.ice;return rs})();

/* ---------- Hageting ---------- */
const FEED={x:0,z:-1};FEED.y=ground(FEED.x,FEED.z)+1.72;
const BED={x:3,z:9},FENCE={z:17,x0:-9,x1:15};
const NEST={x:BIR.x+.05,z:BIR.z,y:BIR.y+2.75};
{const T=[],y=FEED.y,a='#b98f63',b='#8d6440';
 T.push([cyl(.07,.09,1.9),M(0,-.95,0),b],[box(1.5,.07,1.1),M(0,0,0),a]);for(const s of[-1,1]){T.push([box(1.5,.13,.05),M(0,.06,s*.55),b],[box(.05,.13,1.1),M(s*.75,.06,0),b],[box(.9,.05,1.5),M(s*.42,1.03,0,0,0,-s*.62),'#7a4a30']);for(const z of[-1,1])T.push([box(.06,.85,.06),M(s*.66,.45,z*.46),b])}
 const f=mesh(merge(T),woodM,scene);f.position.set(FEED.x,y,FEED.z);
 const N=[[box(.5,.62,.46),M(0,0,0),'#c08a58'],[box(.72,.06,.66),M(0,.38,.06,.22),'#6b4630'],[cyl(.028,.028,.2,8),M(0,-.1,.3,Math.PI/2),'#6b4630']];
 const n=mesh(merge(N),woodM,scene);n.position.set(NEST.x+.0,NEST.y,NEST.z+.42);mesh(new THREE.CircleGeometry(.1,20),new THREE.MeshBasicMaterial({color:'#0d0705'}),n,false).position.set(0,.08,.235);n.rotation.y=.9;n.position.set(NEST.x+Math.sin(.9)*.42,NEST.y,NEST.z+Math.cos(.9)*.42);NEST.x=n.position.x;NEST.z=n.position.z;
 /* bed, spade */
 const cl=[],r=seeded(23);for(let i=0;i<420;i++){const x=BED.x+(r()+r()-1)*2.4,z=BED.z+(r()+r()-1)*1;cl.push(M(x,ground(x,z)+.02,z,r()*3,r()*3,r()*3,.6+r()*1.5))}
 inst(new THREE.DodecahedronGeometry(.075,0),mat({color:'#3d281c'},{snow:.08}),cl,scene);
 const S=[[cyl(.03,.034,1.25),M(0,.8,0),'#b98c5c'],[cyl(.028,.028,.3),M(0,1.43,0,0,0,Math.PI/2),'#b98c5c'],[box(.28,.4,.03),M(0,.08,0),'#6e7a82']];const sp=mesh(merge(S),woodM,scene);sp.position.set(BED.x+1.9,ground(BED.x+1.9,BED.z-.5),BED.z-.5);sp.rotation.set(.12,.6,.1);
 /* stakittgjerde */
 const F=[];const pk=new THREE.Shape([[-.075,0],[.075,0],[.075,1.02],[0,1.16],[-.075,1.02]].map(p=>new THREE.Vector2(...p)));const pg=new THREE.ExtrudeGeometry(pk,{depth:.04,bevelEnabled:false});
 for(let x=FENCE.x0;x<=FENCE.x1;x+=.27)F.push([pg,M(x,ground(x,FENCE.z)-.06,FENCE.z,0,0,Math.sin(x*9)*.02),'#e9e4da']);for(let x=FENCE.x0;x<FENCE.x1;x+=1.5){const a=ground(x,FENCE.z),b=ground(x+1.5,FENCE.z);for(const h of[.3,.8])F.push([box(1.52,.09,.05),M(x+.75,(a+b)/2+h,FENCE.z-.05,0,0,Math.atan2(b-a,1.5)),'#d8d1c4'])}
 mesh(merge(F),mat({vertexColors:true,roughness:.8},{snow:.75}),scene)}
/* snø som har lagt seg i puter og fonner */
const drifts=(()=>{const L=[],r=seeded(88),{x,z,w,d}=HOUSE;for(let i=0;i<44;i++){const s=r()<.5?-1:1,fr=r()<.62,a=fr?x+(r()*2-1)*(w+.3):x+s*(w+(s>0?.75:.2)),b=fr?z+s*(d+.15):z+(r()*2-1)*d;if(fr&&s>0&&Math.abs(a-x-1.05)<1.5)continue;L.push(M(a,ground(a,b)-.06,b,0,r()*3,0,.7+r()*.7,.16+r()*.22,.5+r()*.4))}
 for(let q=FENCE.x0;q<=FENCE.x1;q+=.27)L.push(M(q,ground(q,FENCE.z)+1.075,FENCE.z+.02,0,0,0,.075,.05+n2(q*5,1)*.035,.06));
 for(let q=FENCE.x0;q<FENCE.x1;q+=.5)L.push(M(q,ground(q,FENCE.z)-.03,FENCE.z,0,0,0,.55,.10+n2(q,3)*.16,.42));
 for(const s of[-1,1])for(let i=0;i<9;i++){const k=(i%3)/2;L.push(M(FEED.x+s*(.14+k*.56),FEED.y+1.36-k*.40,FEED.z-.52+Math.floor(i/3)*.52,0,0,-s*.62,.33,.075,.35))}
 L.push(M(NEST.x+.04,NEST.y+.42,NEST.z+.03,.1,.9,0,.36,.09,.33));for(const b of BUSH)L.push(M(b.x,b.y-.06,b.z,0,0,0,1.15,.12,1.15));
 return inst(ball(1,18,12),mat({color:'#eef2f8'}),L,scene)})();
/* snølykt */
const LAN={x:-7.4,z:-4.6};LAN.y=ground(LAN.x,LAN.z);
const lantern=(()=>{const L=[];for(let k=0;k<5;k++)for(let i=0;i<9-k*1.6;i++){const n=Math.ceil(9-k*1.6),a=(i+k*.5)/n*TAU,q=.42*(1-k*.2);L.push(M(Math.cos(a)*q,.12+k*.2,Math.sin(a)*q,0,a,0,1-k*.05))}const g=new THREE.Group();g.position.set(LAN.x,LAN.y,LAN.z);inst(ball(.135,12,9),mat({color:'#f0f4fa'}),L,g);const f=new THREE.Mesh(ball(.12),new THREE.MeshBasicMaterial({color:C('#ffb04a').multiplyScalar(4)}));f.position.y=.35;g.add(f);const l=new THREE.PointLight('#ff9a3d',3,9,1.7);l.position.y=.6;g.add(l);glow.push(l);scene.add(g);return g})();

/* ---------- Pels og fjær: skall utenpå en sveipet kropp ---------- */
function sweep(pts,rings,seg,color,headY){const cv=[0,1,2,3].map(k=>new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[k]??1,0,0)),false,'catmullrom',.5));const at=t=>cv.map(c=>c.getPoint(t).x);
  const P=[],Q=[],T=[],K=[],W=[],I=[];for(let i=0;i<=rings;i++){const t=i/rings,[z,y,r0,w]=at(t),a=at(Math.max(0,t-.01)),b=at(Math.min(1,t+.01)),tz=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tz,ty)||1,r=i===0||i===rings?0:Math.max(.0005,r0);
    for(let j=0;j<=seg;j++){const th=j/seg*TAU,cs=Math.cos(th)*r,x=Math.sin(th)*r*w;P.push(x,y+cs*tz/l,z-cs*ty/l);T.push(j/seg,t);K.push(0,-ty/l,-tz/l);W.push(headY?smooth(headY[0],headY[1],y+cs*tz/l*.4):0);if(i<rings&&j<seg){const o=i*(seg+1)+j;I.push(o,o+1,o+seg+1,o+1,o+seg+2,o+seg+1)}}}
  const g=geo(P,null,T,null,I),n=g.attributes.normal;for(let i=0;i<=rings;i++){const a=i*(seg+1),b=a+seg;const v=new V3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();for(const q of[a,b])n.setXYZ(q,v.x,v.y,v.z)}
  const m=Math.floor(rings/2)*(seg+1),h=m+Math.floor(seg/2),out=n.getY(m)*(P[m*3+1]-P[h*3+1])+n.getZ(m)*(P[m*3+2]-P[h*3+2]);
  if(out<0){for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const s=ix[i];ix[i]=ix[i+1];ix[i+1]=s}}
  const col=[],c=new THREE.Color();for(let i=0;i<n.count;i++){color(c,P[i*3],P[i*3+1],P[i*3+2],n.getX(i),n.getY(i),n.getZ(i));col.push(c.r,c.g,c.b)}
  return{P,N:[...n.array],T,K,W,col,I:[...g.index.array],n:n.count}}
function fur(s,shells,len,cells,piv){const P=[],N=[],T=[],K=[],W=[],c=[],H=[],I=[];for(let k=0;k<shells;k++){P.push(...s.P);N.push(...s.N);T.push(...s.T);K.push(...s.K);W.push(...s.W);c.push(...s.col);for(let i=0;i<s.n;i++)H.push(k/(shells-1||1));for(const q of s.I)I.push(q+k*s.n)}
  const g=geo(P,N,T,c,I);g.setAttribute('sh',new THREE.Float32BufferAttribute(H,1));g.setAttribute('comb',new THREE.Float32BufferAttribute(K,3));g.setAttribute('hw',new THREE.Float32BufferAttribute(W,1));
  const un={uHead:{value:new THREE.Vector2()},uPiv:{value:piv||new V3()},uLen:{value:len},uCells:{value:new THREE.Vector2(...cells)}};
  const m=mesh(g,mat({vertexColors:true,roughness:1},{kind:'fur',extra:un}),null,false);const core=mesh(geo(s.P,s.N,s.T,null,s.I),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),m);core.receiveShadow=false;m.un=un;m.frustumCulled=false;return m}

/* ---------- Fugler ---------- */
const featherG=(()=>{const g=new THREE.PlaneGeometry(1,1,3,6);g.rotateX(-Math.PI/2);g.translate(0,0,-.5);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const z=-p.getZ(i),x=p.getX(i);p.setY(i,-z*z*.10-x*x*.35);u.setY(i,z)}g.computeVertexNormals();return g})();
const ROBIN={k:1,flight:['#6e5a42','#5b4835'],covert:'#8a7554',eye:'#120b08',beak:'#2d221c',leg:'#6b4632',tail:.225,prim:1,
  color(c,x,y,z,nx,ny,nz){const zc=.045+smooth(.27,.42,y)*.075,a=Math.atan2(Math.abs(x),z-zc),v=(n2(x*70+9,y*70)-.5)*.16;
    c.set('#6b5a3e');c.lerp(C('#574a35'),smooth(.42,.47,y)*.7);c.lerp(C('#7d6844'),smooth(.02,-.16,z)*.5);
    const under=(1-smooth(.15,.215,y+Math.max(0,-z-.05)*.35+v*.15))*smooth(-.45,.25,-ny+nz*.5);c.lerp(C('#b98e5e'),(1-smooth(.02,.11,Math.abs(y-.205)))*smooth(.35,.8,Math.abs(nx))*.75);c.lerp(C('#ece4d6'),under);
    /* oransje: panne, kinn og bryst, smalere nedover */
    const w0=y>.40?mix(1.42,.98,smooth(.415,.452,y)):y<.31?mix(.62,1.32,smooth(.185,.31,y)):mix(1.32,1.42,smooth(.31,.4,y)),front=w0+v,o=(1-smooth(front-.16,front+.12,a))*smooth(.175,.235,y+v*.22)*(1-smooth(.446,.463,y));
    const gr=Math.exp(-Math.pow((a-front-.24)/.2,2))*smooth(.235,.31,y)*(1-smooth(.445,.47,y));c.lerp(C('#8c989c'),gr*.8);
    c.lerp(C('#e56a1f'),o);c.lerp(C('#f08a3e'),o*smooth(.27,.19,y)*.6);c.lerp(C('#d9581a'),o*smooth(.36,.42,y)*.45)}};
const HAWK={k:2.5,flight:['#59636c','#434c55'],covert:'#66717a',eye:'#ffb300',beak:'#22262a',leg:'#e0a820',tail:.34,prim:1.35,bars:1,
  color(c,x,y,z,nx,ny,nz){const a=Math.atan2(Math.abs(x),z-.06),f=1-smooth(1.1,1.45,a);c.set('#5b666f');const b=Math.sin(y*165)*.5+.5;c.lerp(C('#efe2cf').lerp(C('#a85e35'),smooth(.45,.7,b)),f*(1-smooth(.4,.44,y)));c.lerp(C('#efe2cf').lerp(C('#a85e35'),smooth(.45,.7,b)),1-smooth(.14,.2,y));c.lerp(C('#eee6da'),(1-smooth(.0,.012,Math.abs(y-.447)))*smooth(.8,1.1,a)*(1-smooth(1.5,1.9,a)))}};
function bird(o){const root=new THREE.Group(),body=new THREE.Group();root.add(body);root.scale.setScalar(o.k);
  const sp=sweep([[-.262,.196,0],[-.25,.197,.022],[-.195,.203,.055],[-.115,.211,.094],[-.03,.224,.119],[.036,.256,.122],[.078,.308,.108],[.101,.358,.094],[.118,.402,.0835],[.130,.437,.068],[.137,.459,.043],[.139,.470,0]],76,68,o.color,[.31,.385]);
  const piv=new V3(0,.335,.092),f=fur(sp,18,.0165,[150,104],piv);body.add(f);
  const head=new THREE.Group();head.position.copy(piv);body.add(head);const eyeM=mat({color:o.eye,roughness:.06}),bk=mat({color:o.beak,roughness:.35});
  for(const s of[-1,1]){const e=mesh(ball(.0142,20,16),eyeM,head,false);e.position.set(s*.0775,.0795,.066);const li=mesh(new THREE.TorusGeometry(.0148,.0026,8,22),bk,head,false);li.position.set(s*.081,.0795,.0668);li.rotation.y=s*1.18;const g=mesh(ball(.0036,8,6),mat({color:'#fff',emissive:'#fff',emissiveIntensity:1.2}),null,false);g.position.set(s*.0888,.0862,.0715);head.add(g);
    if(o.bars){const q=mesh(ball(.0095,10,8),bk,head,false);q.position.set(s*.0838,.0795,.0672)}}
  const up=new THREE.Group(),lo=new THREE.Group();for(const[g,y,q,l]of[[up,.0655,1,.082],[lo,.0585,.72,.072]]){g.position.set(0,y,.098);const c=new THREE.ConeGeometry(.0165*(o.bars?1.6:1),l,10);c.rotateX(Math.PI/2);c.translate(0,0,l/2);const m=mesh(c,bk,g);m.scale.set(q*.85,q*.62,1);if(o.bars&&q===1)m.rotation.x=.35;head.add(g)}
  /* føtter */
  const legs=new THREE.Group(),lm=mat({color:o.leg,roughness:.6}),LG=[];for(const s of[-1,1]){LG.push([cyl(.0046,.0054,.15,7),M(s*.04,.076,.0,.12)]);for(const a of[-.45,0,.45,Math.PI])LG.push([cyl(.0022,.0042,.066,6),M(s*.04+Math.sin(a)*.03,.004,.012+Math.cos(a)*.03,Math.PI/2,0,-a)])}mesh(merge(LG),lm,legs);body.add(legs);
  /* vinger: hver fjær er egen instans som brettes ut */
  const fm=mat({map:TX.feather,alphaTest:.5,side:THREE.DoubleSide,roughness:.85}),list=[];
  for(let i=0;i<9;i++)list.push({x:.125+i*.0105,z:.015-i*.002,a:.12+i*.142,l:(.20+Math.sin(i/8*2.6)*.045)*o.prim,w:.042,fx:.022+i*.003,fa:.05-i*.022,fl:.235-i*.006,c:o.flight[i%2],y:-i*.0012});
  for(let i=0;i<8;i++)list.push({x:.012+i*.0145,z:.0,a:-.10+i*.025,l:.155,w:.046,fx:-.022+i*.005,fa:.10-i*.012,fl:.175+i*.004,c:o.flight[(i+1)%2],y:.004+i*.0005});
  for(let i=0;i<9;i++)list.push({x:.008+i*.021,z:.014,a:-.05+i*.085,l:.092,w:.042,fx:-.026+i*.0055,fa:.12-i*.02,fl:.108+(i%2)*.012,c:o.covert,y:.013+i*.0007});
  for(let i=0;i<9;i++)list.push({x:.004+i*.017,z:.028,a:-.05+i*.06,l:.058,w:.036,fx:-.024+i*.005,fa:.1-i*.015,fl:.066+(i%3)*.008,c:o.covert,y:.022+i*.0006});
  const wings=[-1,1].map(s=>{const g=new THREE.Group(),w=new THREE.Group();g.scale.x=s;g.add(w);body.add(g);const im=new THREE.InstancedMesh(featherG,fm,list.length);im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;list.forEach((q,i)=>im.setColorAt(i,C(q.c)));w.add(im);return{w,im}});
  const tl=new THREE.InstancedMesh(featherG,fm,8);tl.castShadow=true;tl.frustumCulled=false;for(let i=0;i<8;i++)tl.setColorAt(i,C(o.flight[i%2]));const tail=new THREE.Group();tail.position.set(0,.203,-.205);tail.add(tl);body.add(tail);
  const yv=new V3(.94,.34,-.16).normalize(),zv=new V3(.13,.27,.91),xv=yv.clone().cross(zv).normalize();zv.copy(xv).cross(yv);const qF=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xv,yv,zv)),qS=new THREE.Quaternion(),pF=new V3(.138,.315,.054),pS=new V3(.075,.345,.03);
  let open=-1,fan=-1;const mm=new THREE.Matrix4(),e=new THREE.Euler();
  function pose(p){ // p: open 0..1, flap, pitch, yaw/pitch for hodet, fan, sing
    const k=p.open;body.rotation.x=p.pitch;body.position.y=Math.sin(k*1.57)*-.05*Math.min(1,p.pitch*2)+(p.dy||0);f.un.uHead.value.set(p.hy,p.hp);head.rotation.set(p.hp,p.hy,0,'YXZ');legs.rotation.x=k*1.5;legs.position.set(0,k*.10,-k*.02);legs.scale.y=1-.35*k;legs.visible=k<.6;
    up.rotation.x=-(p.sing||0)*.28;lo.rotation.x=(p.sing||0)*.42;
    if(Math.abs(open-k)>.002){open=k;for(const{im}of wings){list.forEach((q,i)=>{const L=mix(q.fl,q.l,k);e.set(0,-mix(q.fa,q.a,k),0);mm.makeRotationFromEuler(e);mm.scale(new V3(q.w*mix(1,1.12,k),1*L,L));mm.setPosition(mix(q.fx,q.x,k),q.y,mix(-.0+q.z*.4,q.z,k));im.setMatrixAt(i,mm)});im.instanceMatrix.needsUpdate=true}}
    for(const{w}of wings){e.set(-p.pitch*.92+p.flap*.12,0,p.flap,'XYZ');qS.setFromEuler(e);w.quaternion.slerpQuaternions(qF,qS,k);w.position.lerpVectors(pF,pS,k)}
    if(Math.abs(fan-p.fan)>.004){fan=p.fan;for(let i=0;i<8;i++){const j=i-3.5;e.set(0,j*(.035+p.fan*.12),0);mm.makeRotationFromEuler(e);mm.scale(new V3(.046,.3*o.tail,o.tail));mm.setPosition(j*.0062,-Math.abs(j)*.0025,0);tl.setMatrixAt(i,mm)}tl.instanceMatrix.needsUpdate=true}
    tail.rotation.x=-.10+(p.tail||0)-k*.12}
  pose({open:0,flap:0,pitch:0,hy:0,hp:0,fan:0});scene.add(root);return{root,pose}}

/* ---------- Katt ---------- */
function makeCat(){const root=new THREE.Group(),body=new THREE.Group();root.add(body);scene.add(root);
  const tab=(c,x,y,z,nx,ny)=>{c.set('#6c6258');const s=Math.sin(z*30+n2(x*9+4,z*5)*3)*.5+.5;c.lerp(C('#2a2522'),smooth(.45,.75,s)*smooth(-.35,.3,ny)*.85);c.lerp(C('#c9bba8'),smooth(.35,.95,-ny)*.7)};
  body.add(fur(sweep([[-.62,.60,0],[-.60,.60,.08],[-.48,.60,.165],[-.25,.585,.185],[0,.58,.185],[.25,.60,.19],[.42,.64,.165],[.55,.71,.12],[.60,.74,.05],[.61,.745,0]],54,40,tab),13,.05,[120,90]));
  const head=new THREE.Group();head.position.set(0,.80,.60);body.add(head);
  head.add(fur(sweep([[-.17,0,0],[-.155,0,.06],[-.09,.005,.135,1.08],[0,.0,.16,1.1],[.08,-.015,.135,1.1],[.14,-.04,.085,1.15],[.185,-.05,.058,1.1],[.2,-.05,0]],34,36,(c,x,y,z,nx,ny,nz)=>{c.set('#71675c');c.lerp(C('#2a2522'),smooth(.6,.8,Math.sin(x*75)*.5+.5)*smooth(.3,.8,ny)*.8);c.lerp(C('#ddd2c2'),smooth(.1,.16,z)*(1-smooth(-.02,.03,y)))}),11,.034,[80,50]));
  const em=new THREE.MeshStandardMaterial({color:'#b8c93a',roughness:.05,emissive:'#5a6a10',emissiveIntensity:.6}),bl=new THREE.MeshBasicMaterial({color:'#080808'}),ear=mat({color:'#4c443d',side:THREE.DoubleSide});
  for(const s of[-1,1]){const e=mesh(ball(.036),em,head,false);e.position.set(s*.075,.028,.14);const p=mesh(ball(.024),bl,head,false);p.scale.set(.42,1.1,.6);p.position.set(s*.08,.028,.167);const c=new THREE.ConeGeometry(.066,.16,4);const q=mesh(c,ear,head);q.scale.z=.5;q.position.set(s*.105,.18,-.02);q.rotation.set(-.1,0,-s*.28)}
  const no=mesh(ball(.02),mat({color:'#b06a60'}),head,false);no.position.set(0,-.018,.222);
  const wh=[];for(const s of[-1,1])for(let i=0;i<4;i++)wh.push([cyl(.0012,.002,.24,4),M(s*.16,-.05+i*.014,.17,0,s*.35,Math.PI/2+s*(i-1.5)*.13),'#fff']);mesh(merge(wh),mat({color:'#fff'}),head,false);
  const lg=()=>fur(sweep([[-.0,0,0],[.0,-.01,.06],[.0,-.16,.07],[.005,-.32,.05],[.0,-.47,.042],[.02,-.53,.05,1.1],[.03,-.565,.04],[.03,-.57,0]],24,18,(c,x,y)=>{c.set('#665c52');c.lerp(C('#2a2522'),smooth(.6,.8,Math.sin(y*45)*.5+.5)*.7);c.lerp(C('#e2d8c9'),1-smooth(-.53,-.46,y))}),8,.022,[36,40]);
  const legs=[[-.1,.42],[.1,.42],[-.11,-.42],[.11,-.42]].map(([x,z])=>{const g=new THREE.Group();g.position.set(x,.57,z);g.add(lg());body.add(g);return g});
  const tail=[];let par=body;for(let i=0;i<9;i++){const g=new THREE.Group();g.position.set(0,i?0:.64,i?-.085:-.56);par.add(g);const r=.05-i*.002;const m=fur(sweep([[-.115,0,0],[-.105,0,r*.7],[-.05,0,r],[0,0,r],[.02,0,0]],8,14,c=>c.set(i%2?'#2f2925':'#6c6258')),6,.03,[26,12]);g.add(m);par=g;tail.push(g)}
  return{root,pose(o,T){const cr=o.crouch,ph=o.walk;body.position.y=mix(0,-.2,cr)+(o.sit||0)*-.02;body.rotation.x=o.sit?-.5:o.pitch||0;body.position.y+=o.sit?-.1:0;head.position.y=mix(.80,.70,cr);head.rotation.set(o.sit?.35:0,Math.sin(T*.7)*.25*(1-cr),0);
    legs.forEach((g,i)=>{const s=Math.sin(ph+(i===0||i===3?0:Math.PI));g.rotation.x=o.leap?(i<2?-1.2:1.1):o.sit?(i<2?.45:-1.0):s*.5*(1-cr*.5)+(i<2?-.3:.35)*cr;g.scale.y=mix(1,.68,cr)});
    tail.forEach((g,i)=>{g.rotation.x=(i?.13:.4)*(1-cr)+(i?.05:0);g.rotation.y=Math.sin(T*(cr>.5?9:2)-i*.45)*(cr>.5?.2:.1)})}}}
