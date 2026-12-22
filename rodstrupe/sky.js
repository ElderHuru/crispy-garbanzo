/* Himmelen: skyene strålemarsjeres til et panorama i små biter, så de kan være store og detaljerte uten å koste noe per bilde. */
const PANO=(()=>{const q=+(new URLSearchParams(location.search).get('sky')||0);return q?[q|0,q/5|0]:matchMedia('(pointer:coarse)').matches?[2048,448]:[3584,704]})();
/* tredimensjonal støy: runde celler gir blomkålformen */
const N3=(()=>{const N=48,d=new Uint8Array(N*N*N*4),cells=(c,s)=>{const r=seeded(s),P=new Float32Array(c*c*c*3);for(let i=0;i<P.length;i++)P[i]=r();const o=new Float32Array(N*N*N),k=c/N;
   for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const px=x*k,py=y*k,pz=z*k,ix=px|0,iy=py|0,iz=pz|0;let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let e=-1;e<2;e++){const j=(((iz+a+c)%c)*c+(iy+b+c)%c)*c+(ix+e+c)%c,u=ix+e+P[j*3]-px,v=iy+b+P[j*3+1]-py,w=iz+a+P[j*3+2]-pz,q=u*u+v*v+w*w;if(q<m)m=q}o[(z*N+y)*N+x]=Math.max(0,1-Math.sqrt(m))}return o};
  const A=cells(4,3),B=cells(8,5),D=cells(16,7);const r=seeded(11),G=new Float32Array(512);for(let i=0;i<512;i++)G[i]=r();const vn=(x,y,z,c)=>{const i=x|0,j=y|0,k=z|0,f=q=>q*q*(3-2*q),u=f(x-i),v=f(y-j),w=f(z-k),h=(a,b,e)=>G[((a%c)+(b%c)*c+(e%c)*c*c)&511],l=(a,b,t)=>a+(b-a)*t;return l(l(l(h(i,j,k),h(i+1,j,k),u),l(h(i,j+1,k),h(i+1,j+1,k),u),v),l(l(h(i,j,k+1),h(i+1,j,k+1),u),l(h(i,j+1,k+1),h(i+1,j+1,k+1),u),v),w)};
  for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){d[i*4]=A[i]*255;d[i*4+1]=B[i]*255;d[i*4+2]=D[i]*255;d[i*4+3]=(vn(x/12,y/12,z/12,4)*.62+vn(x/6,y/6,z/6,8)*.38)*255}
  const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RGBAFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.needsUpdate=true;return t})();
const panoRT=()=>{const r=new THREE.WebGLRenderTarget(...PANO,{type:THREE.UnsignedByteType,depthBuffer:false});r.texture.wrapS=THREE.RepeatWrapping;r.scissorTest=true;return r};
const pano=[panoRT(),panoRT(),panoRT()];
/* ut: r=sollys gjennom skyen, g=høyde i skyen, a=dekning */
const cloudM=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false,uniforms:{n3:{value:N3},sun:{value:new V3()},cover:{value:.4},seed:{value:0},tall:{value:1}},vertexShader:'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`precision highp sampler3D;in vec2 v;out vec4 o;uniform sampler3D n3;uniform vec3 sun;uniform float cover,seed,tall;
 const float A=1.,B=4.2;
 float mass(vec3 p){float c=texture(n3,vec3(p.xz*.019+seed,.31+seed*.7)).a*.72+texture(n3,vec3(p.zx*.052+seed*1.7,.77)).a*.28;return smoothstep(1.-cover,1.-cover+.30,c);}
 float dens(vec3 p,bool fine){float m=mass(p);if(m<.01)return 0.;float H=(B-A)*mix(.22,1.,m*m)*tall,h=(p.y-A)/H;if(h<0.||h>1.)return 0.;
  float b=texture(n3,p*.15+seed).r*.62+texture(n3,p*.33+seed*.3).g*.38;float d=m*(1.-h*h*.86)*smoothstep(0.,.07,h)-(1.-b)*(.44+.40*h);if(d<=0.)return 0.;
  if(fine)d-=(1.-texture(n3,p*.62).g)*.105+(1.-texture(n3,p*1.15).b)*.055;return clamp(d*7.5,0.,1.);}
 void main(){float az=v.x*6.2831853,y=max(v.y*v.y,.0006),q=sqrt(1.-y*y);vec3 d=vec3(sin(az)*q,y,cos(az)*q);d.y+=.012;
  float t=A/d.y,t1=min(B/d.y,t+46.),T=1.,L=0.,S=0.;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float st=max(.055,t*.012);t+=st*j;
  for(int i=0;i<110;i++){if(t>t1||T<.02)break;vec3 p=d*t;float r=dens(p,true);if(r>0.){float od=0.,l=.07;vec3 s=p;for(int k=0;k<6;k++){s+=sun*l;od+=dens(s,k<3)*l;l*=1.75;}
    float li=exp(-od*3.4)*.72+exp(-od*.7)*.28;float a=1.-exp(-r*st*9.);L+=T*a*li;S+=T*a*clamp((p.y-A)/2.2,0.,1.);T*=1.-a;t+=st;}else t+=st*2.1;}
  float al=1.-T;o=vec4(al>.001?L/al:0.,al>.001?S/al:0.,0.,al*smoothstep(46.,30.,A/d.y));}`});
const SU={top:{value:C('#3f6f9c')},mid:{value:C('#9cc0dc')},hor:{value:C('#f3b995')},glow:U.uGlow,sun:U.uSun,uN:U.uN,night:{value:0},aur:{value:0},uTime:U.uTime,disc:{value:1},pa:{value:null},pb:{value:null},pk:{value:0},drift:{value:0},fade:{value:0},over:{value:0},moon:{value:new V3(-.42,.36,-.83).normalize()},cs:{value:C('#8fa2c4')},cl:{value:C('#fff4e4')}};
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:SU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
 fragmentShader:NOISE+`varying vec3 d;uniform sampler2D uN,pa,pb;uniform vec3 top,mid,hor,glow,sun,moon,cs,cl;uniform float night,uTime,disc,pk,drift,fade,over,aur;
 void main(){vec3 v=normalize(d);float h=max(v.y,0.),s=max(dot(v,sun),0.);
  vec3 c=mix(hor,mid,1.-exp(-h*9.));c=mix(c,top,1.-exp(-h*2.3));
  c+=glow*(pow(s,5.)*.16+pow(s,40.)*.42)*exp(-h*1.4)*(1.-night)*(1.-over*.7);
  vec2 cu=v.xz/(h+.16);float ci=texture2D(uN,cu*vec2(.030,.10)+vec2(drift*.4,.2)).r*.6+texture2D(uN,cu*vec2(.11,.31)+drift*.7).g*.4;c=mix(c,cl*1.02,smoothstep(.50,.78,ci)*.34*smoothstep(.06,.35,h)*(1.-night)*(1.-over));
  if(night>.01){vec3 g=v*170.,st=floor(g);float q=h13(st),br=smoothstep(.9965,1.,q);float band=exp(-pow(dot(v,normalize(vec3(.6,.35,-.7)))*3.2,2.));vec3 dust=vec3(texture2D(uN,v.xz*.7+v.y*.3).g);
    vec3 sky=vec3(0.);sky+=mix(vec3(.75,.85,1.),vec3(1.,.86,.68),fract(q*913.))*br*br*3.2*(.75+.25*sin(uTime*2.5+q*900.))*(1.-smoothstep(.12,.42,length(fract(g)-.5)));g=v*330.;q=h13(floor(g)+7.);sky+=vec3(.6,.7,.95)*step(.988-band*.010,q)*.30*(1.-smoothstep(.1,.4,length(fract(g)-.5)));
    sky+=vec3(.10,.12,.22)*band*(.35+dust*.65)*.55;
    /* nordlys: gardiner som integreres oppover */
    if(aur>.01&&h>.02){vec3 au=vec3(0.);float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<18;i++){float f=(float(i)+ig)/18.;vec2 p=v.xz/(h+.10)*(1.+f*.85);p=vec2(p.x*.055+uTime*.0016,p.y*.10-uTime*.0010);float w=texture2D(uN,p*.55+.2).r;float n=texture2D(uN,p+w*.22).r;float r=pow(1.-abs(2.*n-1.),16.)*smoothstep(.30,.62,texture2D(uN,p*.6+.5).r);float ray=.55+.75*texture2D(uN,vec2(p.x*7.+w*2.,.3+uTime*.004)).g;
       au+=mix(vec3(.10,1.,.45),vec3(.45,.20,.95),smoothstep(.15,.95,f))*r*ray*exp(-f*2.6);}
      sky+=au*.62*aur*smoothstep(.02,.16,h);}
    float md=dot(v,moon);vec3 mu=normalize(cross(moon,vec3(0.,1.,0.)));vec2 mp=vec2(dot(v,mu),dot(v,cross(mu,moon)))/.026;float ml=length(mp);if(md>0.&&ml<1.){float cr=texture2D(uN,mp*.19+.4).r;float ph=smoothstep(-.35,.25,mp.x+.35*(1.-dot(mp,mp)));sky=vec3(1.,.95,.84)*(1.5-.75*smoothstep(.42,.66,cr))*mix(.06,1.,ph)*smoothstep(1.,.93,ml);}
    sky+=vec3(.55,.68,1.)*(pow(max(md,0.),900.)*.8+pow(max(md,0.),60.)*.13);c+=sky*night*(1.-over*.92)*smoothstep(.0,.10,h);}
  /* skypanorama: to tidspunkt krysstones */
  vec2 pu=vec2(atan(v.x,v.z)/6.2831853+drift*.05,sqrt(h));vec4 a=texture2D(pa,pu),b=texture2D(pb,pu),k=mix(a,b,pk);float al=smoothstep(.02,.85,k.a)*fade*smoothstep(.0,.045,h)*(1.-over*.85);
  float li=smoothstep(.10,.74,k.r);vec3 lit=cl*(1.+pow(s,7.)*.9),sh=mix(cs,mix(cs,mid,.5),k.g);vec3 cc=mix(sh,lit,li*(.62+.38*k.g))+glow*pow(s,16.)*(1.-k.a*.7)*.9*(1.-night);cc=mix(cc,mix(hor,mid,.35),exp(-h*7.)*.72);c=mix(c,cc,al*mix(1.,.55,night));
  if(over>0.){float ov=texture2D(uN,cu*.035+drift*.6).r*.6+texture2D(uN,cu*.09-drift*.4).r*.4;c*=1.+(ov-.5)*.42*over*smoothstep(.02,.3,h);}
  c+=vec3(11.,8.6,5.4)*smoothstep(.99955,.99985,s)*disc*(1.-smoothstep(.25,.8,k.a*fade))*(1.-over);
  gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(500,48,32),skyMat);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);

/* Panoramaet tegnes i striper. Når ett er ferdig, tones det inn over det forrige. */
const SK={cover:.4,tall:1,seed:.2,x:0,busy:0,k:1,wait:0,first:1};
function skyScene(cover,tall,seed){if(SK.cover===cover&&SK.seed===seed&&!SK.first)return;Object.assign(SK,{cover,tall,seed,x:0,busy:1,first:1})}
function skyTick(run,dt,tiles=1){if(!SK.busy){SK.k=Math.min(1,SK.k+dt/3.5);SU.pk.value=smooth(0,1,SK.k);if(SK.k>=1&&(SK.wait-=dt)<0){SK.busy=1;SK.x=0}return}
  const u=cloudM.uniforms;u.cover.value=SK.cover;u.tall.value=SK.tall;u.seed.value=SK.seed;if(!SK.x)u.sun.value.copy(SU.night.value>.5?SU.moon.value:U.uSun.value).setY(Math.max(.10,U.uSun.value.y)).normalize();
  const w=Math.ceil(PANO[0]/64);for(let i=0;i<tiles&&SK.x<PANO[0];i++){pano[2].scissor.set(SK.x,0,w,PANO[1]);run(cloudM,pano[2]);SK.x+=w}
  if(SK.x>=PANO[0]){const o=pano.shift();pano.push(o);/* nå: [0]=forrige, [1]=ny, [2]=ledig */SU.pa.value=(SK.first?pano[1]:pano[0]).texture;SU.pb.value=pano[1].texture;SK.k=SK.first?1:0;SU.pk.value=SK.k;SK.first=0;SK.busy=0;SK.wait=5}}

/* ---------- Lys gjennom dagen ---------- */
/* t: 0 morgen, .5 midt på dagen, 1 solnedgang, 1.3 natt */
const KEY=[[0,'#3f79bd','#a9c6dc','#ffd3a6','#ffb274',3.0,'#8fb0e2',1.25],[.14,'#3274bf','#a5cbe4','#f8dfc0','#ffd5a0',3.6,'#97b9e8',1.35],[.45,'#2a72c4','#98c6e6','#dcebf0','#fff0d0',4.0,'#a0c2ee',1.45],[.72,'#2f72bd','#a5c8e2','#f3e2c8','#ffdca4',3.9,'#9fbde8',1.35],[.86,'#3a6db0','#b3bfd6','#ffc78c','#ffb161',3.6,'#93abdf',1.2],[.97,'#3a5a98','#b79fb8','#ff9a5e','#ff8744',2.7,'#8399d6',1.02],[1.06,'#2b4581','#7f7aa8','#f08a6c','#f2806a',.85,'#6f84c6',.92],[1.15,'#172d5e','#40508a','#8d6d90','#8f8ac0',.45,'#5a71b4',.80],[1.3,'#0a1836','#142a55','#2a4674','#a9c2ff',.85,'#4a66ac',.72]].map(k=>k.map((v,i)=>typeof v==='string'?C(v):v));
const OVER=[[0,'#8c9cb4','#b4bccb','#d6d2d6',.72],[.5,'#a3b2c6','#c3ccd8','#e2e6ec',.92],[.85,'#8f9ab4','#b9b6c8','#e0cdc8',.78],[1.05,'#59668a','#7f82a3','#a893a4',.45],[1.3,'#131d38','#1d2c50','#2c4068',.22]].map(k=>k.map((v,i)=>typeof v==='string'?C(v):v));
const kc=new THREE.Color(),kd=new THREE.Color();
const keyAt=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;return[K[i],K[i+1],clamp((t-K[i][0])/(K[i+1][0]-K[i][0]),0,1)]};
const NEAR=5; // halv bredde på det skarpe skyggekartet, i meter
const sun=new THREE.DirectionalLight('#fff',3),near=new THREE.DirectionalLight('#000',0),fill=new THREE.DirectionalLight('#bcd2f5',.3),hemi=new THREE.HemisphereLight('#a9c6ee','#e8d6c4',1.2);
{const a=sun.shadow,b=near.shadow;sun.castShadow=near.castShadow=true;a.mapSize.set(2048,2048);b.mapSize.set(1024,1024);a.bias=-.0014;a.normalBias=.05;b.bias=-.0010;b.normalBias=.006;a.autoUpdate=false;a.needsUpdate=true;
 const c=a.camera,R=35;c.left=c.bottom=-R;c.right=c.top=R;c.near=20;c.far=190;const n=b.camera;n.left=n.bottom=-NEAR;n.right=n.top=NEAR;n.near=8;n.far=95;
 for(const[s,w]of[[a,'far'],[b,'near']])s.updateMatrices=(f=>function(...x){shadowPass=w;return f.apply(this,x)})(s.updateMatrices);
 scene.add(sun,sun.target,near,near.target,hemi,fill,fill.target)}
/* wx: {over 0..1 skydekke, sun høyeste solhøyde, warm fargetone} */
function lighting(t,wx,T){const o=wx.over,[a,b,k]=keyAt(KEY,t),[p,q,j]=keyAt(OVER,t),m=(i,s,u)=>s.lerpColors(a[i],b[i],k).lerp(kd.lerpColors(p[u],q[u],j),o);
  m(1,SU.top.value,1);m(2,SU.mid.value,2);m(3,SU.hor.value,3);if(wx.tint)for(const c of[SU.top.value,SU.mid.value])c.multiply(wx.tint);
  U.uGlow.value.lerpColors(a[4],b[4],k).lerp(kc.set('#e9ecf4'),o*.75);sun.color.copy(U.uGlow.value);sun.intensity=mix(a[5],b[5],k)*(Math.pow(1-o,1.35)*.96+.04)*(wx.power||1);hemi.color.lerpColors(a[6],b[6],k).lerp(kc.set('#c2cfe2'),o*.7);
  const nt=smooth(1.03,1.26,t);hemi.intensity=mix(a[7],b[7],k)*mix(1,1.62,o*(1-nt));hemi.groundColor.copy(SU.hor.value).lerp(kc.set('#d5deee'),.62).multiplyScalar(mix(.92,.42,nt));U.uSky.value.copy(hemi.color).multiplyScalar(hemi.intensity);
  U.uFog.value.copy(SU.hor.value).lerp(SU.mid.value,.58).multiplyScalar(mix(.95,.86,nt));
  /* sola går fra sørøst til sørvest og blir gradvis høyere utover vinteren */
  const u=clamp(t,0,1.1),az=mix(.86,-.86,u),el=mix(.075,wx.sun,Math.pow(Math.sin(clamp(u,0,1)*Math.PI),.8))-Math.max(0,t-.93)*.62;SU.night.value=nt;SU.disc.value=t>1.12?0:1;SU.over.value=o;SU.aur.value=(wx.aurora||0)*smooth(1.12,1.3,t);
  if(t<1.14)U.uSun.value.set(Math.sin(az),el,Math.cos(az)).normalize();else U.uSun.value.copy(SU.moon.value).setY(.55).normalize();
  SU.cl.value.copy(U.uGlow.value).lerp(kc.set('#fffaf0'),mix(.62,.12,smooth(.7,1,t))).multiplyScalar(mix(1.18,.18,nt));SU.cs.value.copy(SU.top.value).lerp(SU.hor.value,.52).lerp(kc.set('#8c9cc4'),.35*(1-nt)).multiplyScalar(mix(.92,.5,nt));
  /* lys i vinduer og lykter */
  const w=Math.max(smooth(.76,1.02,t),o*.35);for(const m of winM)m.emissiveIntensity=.22+w*1.9;farWin.color.set('#ffb45c').multiplyScalar(.25+w*2.6);const fl=1+Math.sin(T*9)*.05+Math.sin(T*23)*.04;glow[0].intensity=w*9;glow[1].intensity=(.5+w*3.2)*fl;houseG.lamp.material.color.set('#ffc070').multiplyScalar(.7+w*3.4);fairy.material.color.set('#ffb860').multiplyScalar(.8+w*3.4)}
