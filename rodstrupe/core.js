/* Felles verktøy: matte, støy, teksturer, materialer og geometrihjelp. */
const V3=THREE.Vector3,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt)); // utjevning som er lik på 30 og 144 bilder i sekundet
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a)),turn=(a,b,k)=>a+angle(b-a)*k;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
const D3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const C=h=>new THREE.Color(h);
const hs=(x,z)=>{const v=Math.sin(x*127.1+z*311.7)*43758.5453;return v-Math.floor(v)};
function n2(x,z){const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hs(i,j),hs(i+1,j),u),mix(hs(i,j+1),hs(i+1,j+1),u),v)}
/* enkel hendelsesbuss: reglene sier hva som skjer, lyd og bilde bestemmer hvordan det merkes */
const bus={},on=(n,f)=>(bus[n]??=[]).push(f),emit=(n,...a)=>bus[n]?.forEach(f=>f(...a));

/* ---------- Uniformer som deles av alle materialer: vær, lys og hvor fuglen er ---------- */
const U={uSnow:{value:1},uGreen:{value:0},uTime:{value:0},uWind:{value:.3},uFog:{value:C('#e8c8b0')},uGlow:{value:C('#ffb070')},uSky:{value:C('#9dbae6')},uSun:{value:new V3(0,.2,1)},
  uDens:{value:.0024},uMist:{value:.2},uEye:{value:new THREE.Vector4()},uAO:{value:null},uN:{value:null},uCloud:{value:0},uWet:{value:0}};
const GARDEN=72; // meter som kontaktskyggekartet dekker
const NOISE=`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.5+vn(p*2.1)*.27+vn(p*4.3)*.15+vn(p*9.)*.08;}
`;

/* ---------- Sol med to skyggekart: [0] dekker hele hagen, [1] er skarpere og følger fuglen. Halvskyggen vokser med avstanden til det som skygger ---------- */
const SOFT=8; // prøver per piksel
THREE.ShaderChunk.shadowmap_pars_fragment+=`
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
 uniform float uCloud;
 vec2 disk(int i,float n,float a){float r=sqrt((float(i)+.5)/n),t=float(i)*2.3999632+a;return r*vec2(cos(t),sin(t));}
 float soft(sampler2D m,vec3 p,vec2 px,float rk,float an,float hi){float b=0.,n=0.,d=unpackRGBAToDepth(texture2D(m,p.xy));if(d<p.z){b+=d;n+=1.;}
  for(int i=0;i<4;i++){d=unpackRGBAToDepth(texture2D(m,p.xy+disk(i,4.,an)*hi*.8*px));if(d<p.z){b+=d;n+=1.;}}
  if(n<.5)return 1.;float r=clamp((p.z-b/n)*rk,1.1,hi),t=0.;for(int i=0;i<${SOFT};i++)t+=step(p.z,unpackRGBAToDepth(texture2D(m,p.xy+disk(i,${SOFT}.,an)*r*px)));return t/${SOFT}.;}
 float sunShade(){
  float an=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 p=vDirectionalShadowCoord[1].xyz;vec2 e=smoothstep(vec2(.5),vec2(.40),abs(p.xy-.5));float k=p.z<1.?e.x*e.y:0.,a=1.,b=1.;
  if(k>0.){p.z+=directionalLightShadows[1].shadowBias;a=soft(directionalShadowMap[1],p,1./directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowRadius,an,7.);}
  if(k<1.){p=vDirectionalShadowCoord[0].xyz;e=smoothstep(vec2(.5),vec2(.45),abs(p.xy-.5));if(p.z<1.&&e.x*e.y>0.){p.z+=directionalLightShadows[0].shadowBias;b=mix(1.,soft(directionalShadowMap[0],p,1./directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowRadius,an,6.),e.x*e.y);}}
  return mix(b,a,k);}
#endif
`;
{const k='lights_fragment_begin',s=THREE.ShaderChunk[k],a=s.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'),b=s.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
 const hit='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
 THREE.ShaderChunk[k]=s.slice(0,a)+`#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  DirectionalLight directionalLight=directionalLights[0];float sunlit=1.;getDirectionalLightInfo(directionalLight,directLight);
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
  if(receiveShadow){sunlit=sunShade();directLight.color*=sunlit;}
  #endif
  ${hit}
  #if NUM_DIR_LIGHTS > 2
  directionalLight=directionalLights[2];getDirectionalLightInfo(directionalLight,directLight);${hit}
  #endif
 #endif
 `+s.slice(b)}

/* ---------- Skyggeleggerbiter ---------- */
const SH={
 head:'varying vec3 vW;uniform float uSnow,uGreen,uTime,uDens,uMist,uWet;uniform vec3 uFog,uGlow,uSun,uSky;uniform vec4 uEye;uniform sampler2D uN;'+NOISE,
 /* pels: skallene skyves ut langs normalen og kjemmes bakover. hw vrir hodet uten å dele opp kroppen */
 furV:`attribute float sh;attribute vec3 comb;attribute float hw;varying float vSh;varying vec2 vF;uniform vec2 uHead;uniform vec3 uPiv;uniform float uLen;
 vec3 turn(vec3 p,float w){float a=uHead.y*w,c=cos(a),n=sin(a);p=vec3(p.x,c*p.y-n*p.z,n*p.y+c*p.z);a=uHead.x*w;c=cos(a);n=sin(a);return vec3(c*p.x+n*p.z,p.y,c*p.z-n*p.x);}
 `,
 furF:`vec2 q=vF*uCells,fw=fwidth(q);float far=smoothstep(.22,.75,max(min(fw.x,4.),fw.y));q.x+=mod(floor(q.y),2.)*.5;vec2 id=floor(q),fr=fract(q)-.5;float hh=h13(vec3(id,3.)),ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(vSh>.01&&(mix(hh,.30+ig*.5,far)*.75+.3<vSh||length(fr*vec2(1.,.75))>mix(.62*(1.-vSh)+.1,1.,far)))discard;hh=mix(hh,.5,far);
  diffuseColor.rgb*=mix(.5,1.18,vSh)*(.86+.28*hh);`,
 /* bakken: snøen har en tykkelse per hjørne (vT) og smelter først der den er tynnest */
 ground:`
  float dist=length(cameraPosition-vW),nr=1.-smoothstep(3.,16.,dist),mr=1.-smoothstep(18.,70.,dist);
  vec4 a1=texture2D(uSnowN,vW.xz*.061),a2=texture2D(uSnowN,vW.zx*vec2(.23,-.23)+.37),a3=texture2D(uSnowN,vW.xz*vec2(.93,.93)+.11);
  float cov=smoothstep(-.02,.05,vT*uSnow-.045-(a2.b-.5)*.16*(1.2-uSnow)-(a1.b-.5)*.22*(1.1-uSnow));cov*=step(.02,uSnow);
  vec3 tf=texture2D(uTurf,vW.xz*.42).rgb,tg=texture2D(uTurf,vW.zx*.16+.3).rgb;tf=mix(tf,tg,.4)*mix(.7,1.25,a1.b);
  vec3 gr=mix(tf*vec3(1.02,.93,.72),tf.ggg*mix(vec3(.55,1.05,.22),vec3(.95,1.35,.38),a1.b),uGreen);float bed=max(vSoil,0.),path=max(-vSoil,0.);gr=mix(gr,vec3(.075,.05,.035)*(.6+a3.b*.9),bed*(1.-uGreen*.25));gr=mix(gr,vec3(.20,.17,.14)*(.55+a3.b*.9),path*.85);gr*=mix(1.,.62,uWet*(1.-cov));
  vec3 sn=mix(vec3(.86,.895,.96),vec3(.975,.97,.96),smoothstep(.25,.75,a1.b));
  sn=mix(sn,vec3(.56,.51,.47)*(.75+a3.b*.5),path*smoothstep(.36,.74,texture2D(uN,vW.xz*.9).g+(a2.b-.5)*.7)*.62);
  float ao=texture2D(uAO,vW.xz/${GARDEN}.+.5).r;ao=mix(ao,1.,smoothstep(33.,36.,max(abs(vW.x),abs(vW.z))));
  diffuseColor.rgb=mix(gr,sn,cov)*mix(vec3(.40,.49,.68),vec3(1.),ao);
  vec2 sl=(a1.rg-.5)*.95*mr+(a2.rg-.5)*.42*mr+(a3.rg-.5)*mix(1.1,.34,cov)*nr;sl*=mix(1.5,1.,cov);
  normal=normalize(normal+(viewMatrix*vec4(sl.x,0.,sl.y,0.)).xyz);
  /* glitter: enkelte krystaller speiler sola når blikket treffer riktig */
  vec2 gp=vW.xz*150.,gc=floor(gp);float gh=h13(vec3(gc,9.));vec3 vd=normalize(cameraPosition-vW);
  float gl=step(.9935,fract(gh*31.+dot(vd,vec3(5.1,8.3,4.7))))*cov*(1.-smoothstep(1.,5.,dist))*(.3+fract(gh*91.))*(1.-smoothstep(.1,.5,length(fract(gp)-.5)));
  vec2 gq=vW.xz*46.;gl+=.5*step(.9982,fract(h13(vec3(floor(gq),4.))*17.+dot(vd,vec3(2.1,3.3,1.7))))*cov*smoothstep(3.,6.,dist)*(1.-smoothstep(12.,24.,dist))*(1.-smoothstep(.05,.3,length(fract(gq)-.5)));
  roughnessFactor=mix(mix(.95,.5,uWet),.8,cov);`,
 hill:`{vec3 wn=inverseTransformDirection(normal,viewMatrix);wn*=sign(wn.y);
  float a=texture2D(uN,vW.xz*.006).r,b=texture2D(uN,vW.xz*.021+vW.y*.013).g;
  float k=smoothstep(.40,.66,wn.y+(b-.5)*.75)*smoothstep(18.,60.,vW.y+(a-.5)*50.+(b-.5)*24.);
  vec3 wood=mix(vec3(.020,.045,.042),vec3(.060,.098,.072),b)*mix(.8,1.2,a);wood=mix(wood,vec3(.62,.70,.80),uSnow*.22*smoothstep(.35,.7,b));
  vec3 rock=mix(vec3(.115,.130,.165),vec3(.23,.235,.26),b);
  diffuseColor.rgb=mix(wood,rock,smoothstep(34.,78.,vW.y+(a-.5)*54.+(b-.5)*22.));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.99),k*smoothstep(-.3,.6,uSnow+smoothstep(60.,130.,vW.y)));}`,
 /* bar: hvitt i teksturen er snø, som smelter til grønt */
 needle:`{vec4 tx=texture2D(map,vMapUv);float k=smoothstep(.62,.84,diffuseColor.b/max(max(diffuseColor.r,diffuseColor.g),.02))*smoothstep(.22,.5,tx.b);
  vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));fn*=sign(fn.y+1e-4);float above=smoothstep(-.10,.30,dot(normalize(cameraPosition-vW),fn)),nz=texture2D(uN,vW.xz*.11+vW.y*.07).g;
  float melt=smoothstep(.2,.9,uSnow*1.25-nz*.55)*mix(.10,1.,above);vec3 gn=mix(vec3(.018,.050,.026),vec3(.070,.140,.052),tx.g)*vColor*mix(.62,1.,above);vec3 lf=mix(diffuseColor.rgb*mix(.62,1.,above),gn,k);
  lf=mix(vec3(dot(lf,vec3(.3,.6,.1))),lf,.80);diffuseColor.rgb=mix(lf,vec3(.93,.95,.985)*mix(vec3(.50,.62,.84),vec3(1.),smoothstep(.40,1.,vColor.g)),k*melt);}`,
 /* løv og greiner mellom kameraet og fuglen løses opp, så du ser fuglen når den gjemmer seg */
 seeThrough:`if(uEye.w>0.){vec3 ea=uEye.xyz-cameraPosition;float es=dot(vW-cameraPosition,ea)/dot(ea,ea);if(es<.97){float ed=length(vW-cameraPosition-ea*max(es,0.));
  float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(smoothstep(.42,.12,ed)*uEye.w*1.05>ig)discard;}}`,
 snow:s=>`{vec3 wn=inverseTransformDirection(nonPerturbedNormal,viewMatrix);float nz=texture2D(uN,vW.xz*.9+vW.y*.37).r+(texture2D(uN,vW.zx*3.7+vW.y).g-.5)*.4;
  float k=smoothstep(.22,.5,wn.y+(nz-.5)*1.0+(${s.toFixed(2)}-1.)*.6+(min(uSnow,1.)-1.)*1.5)*step(.02,uSnow);
  diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.72,uWet),vec3(.90,.93,.985),k);normal=normalize(normal+(viewMatrix*vec4((nz-.5)*.5*k,.2*k,0.,0.)).xyz);}`,
 /* snø slipper lyset litt gjennom seg: varm kant mot sola, blå dybde i skyggen */
 snowGlow:`{float sn=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));sn=smoothstep(.55,.85,sn);vec3 sv=(viewMatrix*vec4(uSun,0.)).xyz;float w=clamp((dot(normal,sv)+.45)/1.45,0.,1.)-clamp(dot(normal,sv),0.,1.);
  outgoingLight+=sn*directionalLights[0].color*vec3(.30,.27,.27)*w*sunlit*.55;}`,
 fog:`{vec3 fd=vW-cameraPosition;float fl=length(fd);float fa=1.-exp(-pow(fl*uDens,1.35));fa*=mix(1.,.66,smoothstep(12.,120.,vW.y));
  float ms=uMist*(1.-exp(-max(fl-7.,0.)*.03))*exp(-max(vW.y+.4,0.)*.24);fa=1.-(1.-fa)*(1.-ms);
  float sg=pow(max(dot(fd/fl,uSun),0.),5.);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uFog,uGlow,sg*.5),fa);
#ifdef OPAQUE
gl_FragColor.a=clamp(fl/80.,0.,1.); /* avstanden brukes av penselfilteret */
#endif
}`,
 /* fine kvister: skarpe på nært hold, løses opp i dis på avstand */
 haze:`{vec2 a=dFdx(vMapUv*512.),b=dFdy(vMapUv*512.);float lod=max(0.,.5*log2(max(dot(a,a),dot(b,b)))),ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(diffuseColor.a<mix(.42,.06+ig*.94,smoothstep(.3,1.6,lod)))discard;}`,
 /* mykt motlys i dun og pels */
 rim:`{vec3 rv=normalize(vViewPosition);float rm=pow(1.-clamp(dot(normal,rv),0.,1.),2.6);vec3 sv=(viewMatrix*vec4(uSun,0.)).xyz;float bk=pow(max(dot(-rv,sv),0.),2.);
  outgoingLight+=diffuseColor.rgb*(uSky*rm*.30+uGlow*rm*bk*1.3*sunlit)*smoothstep(.2,1.,vSh);}
 `,
 /* lys gjennom tynne blader og barnåler */
 leafGlow:`{vec3 sv=(viewMatrix*vec4(uSun,0.)).xyz;float bk=pow(max(dot(-normalize(vViewPosition),sv),0.),3.);outgoingLight+=diffuseColor.rgb*directionalLights[0].color*(.05+.40*bk)*sunlit;}`};

/* snow: hvor lett snøen legger seg. kind: 'ground' | 'hill' | 'leaf' | 'fur' | ingen. see: løses opp foran fuglen. sway: bladverk som svaier */
function mat(o,{snow=0,kind='',extra,see=kind==='leaf',sway=kind==='leaf',haze=false}={}){
  const m=new THREE.MeshStandardMaterial({roughness:.9,...o}),fur=kind==='fur',gnd=kind==='ground';
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,extra||{});
    s.vertexShader='varying vec3 vW;uniform float uTime,uWind,uSnow;\n'+(fur?SH.furV:'')+(gnd?'attribute vec2 snowT;varying float vT,vSoil;\n':'')+s.vertexShader
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+(fur?'objectNormal=turn(objectNormal,hw);':''))
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(fur?'vSh=sh;vF=uv;transformed+=normal*sh*uLen+comb*sh*sh*uLen*1.5;transformed=turn(transformed-uPiv,hw)+uPiv;':sway?'transformed.y+=sin(uTime*1.3+position.x*2.+position.z*3.)*(.006+uWind*.014)*length(position.xz);':gnd?'vT=snowT.x;vSoil=snowT.y;':''))
      .replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;');
    let f=SH.head+(fur?'varying float vSh;varying vec2 vF;uniform vec2 uCells;\n':'')+(gnd?'uniform sampler2D uAO,uSnowN,uTurf;varying float vT,vSoil;\n':'')+s.fragmentShader;
    if(fur)f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+SH.furF);
    if(see)f=f.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+SH.seeThrough);
    if(haze)f=f.replace('#include <alphatest_fragment>',SH.haze);
    f=f.replace('#include <normal_fragment_maps>',gnd?SH.ground:'#include <normal_fragment_maps>\n'+(kind==='hill'?SH.hill:kind==='leaf'?'normal=normalize(vNormal);\n'+(snow?SH.needle:''):snow?SH.snow(snow):''));
    f=f.replace('#include <opaque_fragment>',(fur?SH.rim:kind==='leaf'?SH.leafGlow:gnd||snow?SH.snowGlow:'')+(gnd?'outgoingLight+=gl*directionalLights[0].color*sunlit*1.4;':'')+'\n#include <opaque_fragment>');
    s.fragmentShader=f.replace('#include <fog_fragment>',SH.fog)};
  m.customProgramCacheKey=()=>[kind,snow,see,sway,haze].join();return m}

/* ---------- Teksturer tegnet i kode ---------- */
function tex(w,h,draw,{srgb=true,rep}={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d',{willReadFrequently:true}),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
/* høydefelt -> tekstur med helning i R og G, høyde i B og valgfri verdi i A. Gjentar seg sømløst */
function slopes(N,H,k,al){const d=new Uint8Array(N*N*4),at=(x,y)=>H[(y&N-1)*N+(x&N-1)];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=clamp(127.5+(at(x-1,y)-at(x+1,y))*k,0,255);d[i+1]=clamp(127.5+(at(x,y-1)-at(x,y+1))*k,0,255);d[i+2]=clamp(at(x,y)*255,0,255);d[i+3]=al?clamp(al[y*N+x]*255,0,255):255}
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
/* støy som gjentar seg etter px*py ruter */
function tile(N,px,py,seed,out=new Float32Array(N*N),amp=1){const G=new Float32Array(px*py),r=seeded(seed);for(let i=0;i<G.length;i++)G[i]=r();for(let y=0;y<N;y++){const v=y/N*py,j=v|0;let b=v-j;b=b*b*(3-2*b);const j0=j*px,j1=((j+1)%py)*px;for(let x=0;x<N;x++){const u=x/N*px,i=u|0;let a=u-i;a=a*a*(3-2*a);const i1=(i+1)%px;out[y*N+x]+=amp*((G[j0+i]*(1-a)+G[j0+i1]*a)*(1-b)+(G[j1+i]*(1-a)+G[j1+i1]*a)*b)}}return out}
{ /* felles støytekstur: R store bølger, G fine, B midtre, A hvit */
 const N=256,a=tile(N,6,6,3,undefined,.52);tile(N,13,13,5,a,.27);tile(N,29,29,7,a,.14);tile(N,61,61,9,a,.07);const b=tile(N,24,24,11,undefined,.5);tile(N,51,51,13,b,.3);tile(N,110,110,17,b,.2);const c=tile(N,12,12,19,undefined,.6);tile(N,27,27,23,c,.4);
 const d=new Uint8Array(N*N*4),r=seeded(29);for(let i=0;i<N*N;i++){d[i*4]=a[i]*255;d[i*4+1]=b[i]*255;d[i*4+2]=c[i]*255;d[i*4+3]=r()*255}
 const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;U.uN.value=t}
const R1=seeded(77);
const TX={
  /* snøflate: vindblåste riller, myke puter og korn */
  snow:(()=>{const N=512,h=tile(N,5,6,41,undefined,.48);tile(N,11,14,43,h,.24);tile(N,23,28,47,h,.12);tile(N,53,59,53,h,.05);tile(N,128,128,59,h,.022);tile(N,256,256,61,h,.013);return slopes(N,h,1500)})(),
  turf:tex(512,512,(g,w,h)=>{g.fillStyle='#4a3f26';g.fillRect(0,0,w,h);const c=['#7d6a3c','#5f5330','#8f7a48','#3d3420','#6c6436','#a08a58','#4d4a28','#2f2818'];for(let i=0;i<9000;i++){const x=R1()*w,y=R1()*h,a=R1()*TAU,l=7+R1()*22;g.strokeStyle=c[R1()*c.length|0];g.globalAlpha=.35+R1()*.6;g.lineWidth=.7+R1()*1.5;g.beginPath();for(const[ox,oy]of[[0,0],[-w,0],[0,-h],[w,0],[0,h]]){if(ox&&(x+ox<-30||x+ox>w+30)||oy&&(y+oy<-30||y+oy>h+30))continue;g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+Math.cos(a)*l*.5+R1()*5,y+oy+Math.sin(a)*l*.5,x+ox+Math.cos(a+.4)*l,y+oy+Math.sin(a+.4)*l)}g.stroke()}
    for(let i=0;i<130;i++){g.globalAlpha=.75;g.fillStyle=['#6b3f1e','#83552a','#4b2c17','#94683a'][R1()*4|0];const x=R1()*w,y=R1()*h;g.beginPath();g.ellipse(x,y,4+R1()*6,2.5+R1()*3,R1()*TAU,0,TAU);g.fill()}g.globalAlpha=1},{rep:[1,1]}),
  needle:tex(512,512,g=>{g.lineCap='round';const nd=(px,py,b,n,k,w=2.4)=>{g.strokeStyle=`hsl(${104+R1()*36},${26+R1()*20}%,${8+k*14+R1()*10}%)`;g.lineWidth=w;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(b)*n,py+Math.sin(b)*n);g.stroke()};
    const twig=(x,y,a,l,main)=>{const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l+l*.12;g.strokeStyle='#3c2a1d';g.lineWidth=main?7:3.4;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke();
      for(let i=0;i<l*1.9;i++){const k=R1(),px=mix(x,ex,k),py=mix(y,ey,k),sd=R1()<.5?-1:1;nd(px,py,a+sd*(.35+R1()*.75),(13+R1()*13)*(1-k*.4),k)}
      /* sideskudd */if(!main)for(let k=.25;k<.9;k+=.22)for(const s of[-1,1]){const m=l*.24*(1.1-k)*(.7+R1()*.6),b=a+s*.75,px=mix(x,ex,k),py=mix(y,ey,k);for(let i=0;i<m*2.2;i++){const q=R1();nd(px+Math.cos(b)*m*q,py+Math.sin(b)*m*q,b+(R1()-.5)*2,(9+R1()*8)*(1-q*.4),k,2)}}
      let r=0,gap=0;for(let i=10;i<l;i+=3.2){const k=i/l;if(gap>0){gap-=3.2;continue}if(R1()<.045)gap=9+R1()*20;r=mix(r,(main?13:9.5)*(1-k*.45)*(.55+R1()*.9),.35);const v=R1();g.fillStyle=v<.16?'#dfe7f4':v<.4?'#eff3fb':'#fdfdff';g.beginPath();g.ellipse(mix(x,ex,k)+(R1()-.5)*6,mix(y,ey,k)-2+(R1()-.5)*6,r*(1+R1()*.5),r*.8,a+R1()-.5,0,TAU);g.fill()}
      for(let i=0;i<l*.28;i++){const k=R1(),sd=R1()<.5?-1:1;nd(mix(x,ex,k)+sd*3,mix(y,ey,k),a+sd*(.5+R1()*.6),(12+R1()*10)*(1-k*.4),k,2)}};
    for(let i=0;i<10;i++){const y=468-i*43+R1()*10,l=(1-i/12)*(188+R1()*34)+24;twig(256,y,-Math.PI/2-.95-R1()*.2,l);twig(256,y-16-R1()*8,-Math.PI/2+.95+R1()*.2,l*(.85+R1()*.2))}twig(256,508,-Math.PI/2,478,1)}),
  feather:tex(64,256,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.moveTo(32,h);g.bezierCurveTo(-4,h*.8,0,h*.15,30,2);g.bezierCurveTo(62,h*.12,68,h*.8,32,h);g.fill();g.globalCompositeOperation='source-atop';
    for(let y=0;y<h;y+=3){g.strokeStyle=`rgba(40,28,18,${.08+R1()*.2})`;g.lineWidth=1;g.beginPath();g.moveTo(32,y+18);g.lineTo(0,y-6);g.moveTo(32,y+18);g.lineTo(64,y-6);g.stroke()}
    const q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'rgba(255,236,205,.8)');q.addColorStop(.13,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(20,10,5,.45)');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#d8c6ae';g.fillRect(31,6,2,h)}),
  /* tømmermannspanel: brede bord med smale lekter over skjøtene */
  boards:tex(512,512,(g,w,h)=>{g.fillStyle='#7f271c';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){const x=i*64;g.fillStyle=`rgba(${R1()<.5?'255,120,80':'30,0,0'},${R1()*.12})`;g.fillRect(x,0,64,h);for(let k=0;k<70;k++){g.fillStyle=`rgba(${R1()<.7?'36,5,0':'255,150,120'},${R1()*.13})`;g.fillRect(x+R1()*62,R1()*h,1+R1()*1.5,20+R1()*190)}
    g.fillStyle='rgba(18,0,0,.62)';g.fillRect(x-1,0,4,h);g.fillStyle='rgba(18,0,0,.45)';g.fillRect(x+19,0,3,h);g.fillStyle='rgba(255,140,110,.13)';g.fillRect(x+3,0,16,h);g.fillStyle='rgba(255,190,165,.28)';g.fillRect(x+3,0,1.5,h);for(const y of[40,296]){g.fillStyle='rgba(20,4,0,.6)';g.beginPath();g.arc(x+11,y+R1()*12,1.6,0,TAU);g.fill()}}
    const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(20,0,0,.16)');q.addColorStop(.25,'rgba(0,0,0,0)');q.addColorStop(.8,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(40,20,14,.42)');g.fillStyle=q;g.fillRect(0,0,w,h)},{rep:[1,1]}),
  wood:tex(256,512,(g,w,h)=>{g.fillStyle='#e9e0d4';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.strokeStyle=`rgba(${R1()<.6?'82,62,46':'250,240,224'},${R1()*.15})`;g.lineWidth=.6+R1()*2.6;const x=R1()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+R1()*12-6,h*.3,x+R1()*12-6,h*.7,x+R1()*4,h);g.stroke()}for(let i=0;i<5;i++){const x=R1()*w,y=R1()*h;for(let r=9;r>1;r-=2){g.strokeStyle='rgba(50,32,20,.5)';g.lineWidth=1.2;g.beginPath();g.ellipse(x,y,r*.7,r*1.5,0,0,TAU);g.stroke()}}},{rep:[1,1]}),
  bark:tex(256,512,(g,w,h)=>{g.fillStyle='#75675a';g.fillRect(0,0,w,h);for(let i=0;i<950;i++){const s=R1()<.58;g.fillStyle=`rgba(${s?'30,23,19':'188,172,154'},${R1()*.3})`;const x=R1()*w,y=R1()*h,b=1+R1()*5,l=10+R1()*46;g.beginPath();g.ellipse(x,y,b,l,R1()*.16-.08,0,TAU);g.fill()}for(let i=0;i<46;i++){g.fillStyle=`rgba(150,160,120,${R1()*.28})`;g.beginPath();g.ellipse(R1()*w,R1()*h,3+R1()*12,3+R1()*9,0,0,TAU);g.fill()}for(let i=0;i<60;i++){g.fillStyle='rgba(196,170,136,.5)';g.fillRect(R1()*w,R1()*h,6+R1()*12,1.6)}},{rep:[1,1]}),
  birch:tex(256,512,(g,w,h)=>{g.fillStyle='#e4ddd2';g.fillRect(0,0,w,h);for(let i=0;i<520;i++){g.fillStyle=`rgba(${R1()<.7?'146,126,110':'255,250,240'},${R1()*.26})`;g.fillRect(R1()*w,R1()*h,14+R1()*70,.8+R1()*1.4)}for(let i=0;i<30;i++){const x=R1()*w,y=R1()*h,a=8+R1()*34,b=2+R1()*7;g.fillStyle=`rgba(30,25,23,${.6+R1()*.4})`;g.beginPath();g.moveTo(x-a,y);g.quadraticCurveTo(x,y-b*2.2,x+a,y);g.quadraticCurveTo(x,y+b*1.4,x-a,y);g.fill();for(let k=0;k<5;k++)g.fillRect(x-a+R1()*a*2,y-b,1+R1()*2,b*2)}},{rep:[1,1]}),
  stone:tex(256,256,(g,w,h)=>{g.fillStyle='#d9d6d0';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${R1()<.6?'60,58,56':'255,255,255'},${R1()*.16})`;const r=1+R1()*R1()*16;g.beginPath();g.ellipse(R1()*w,R1()*h,r,r*(.4+R1()*.6),R1()*3,0,TAU);g.fill()}},{rep:[1,1]}),
  brick:tex(256,256,(g,w,h)=>{g.fillStyle='#a89c90';g.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=-1;x<5;x++){const o=y%2*32;g.fillStyle=`hsl(${8+R1()*10},${34+R1()*18}%,${28+R1()*14}%)`;g.fillRect(x*64+o+2,y*32+2,60,28);for(let k=0;k<16;k++){g.fillStyle=`rgba(${R1()<.5?'0,0,0':'255,220,190'},${R1()*.16})`;g.fillRect(x*64+o+2+R1()*56,y*32+2+R1()*26,2+R1()*6,1+R1()*3)}}},{rep:[1,1]}),
  leaf:tex(64,64,g=>{g.fillStyle='#fff';for(let i=0;i<5;i++)for(const s of[-1,1]){g.beginPath();g.ellipse(32+s*11,56-i*11,11,4.4,-s*.5,0,TAU);g.fill()}g.beginPath();g.ellipse(32,6,4,7,0,0,TAU);g.fill();g.fillRect(31,6,2,58)}),
  dot:tex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)})};
/* normalkart fra lyshet i en tegnet tekstur */
function relief(t,k){const c=t.image,w=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,w,h).data,d=new Uint8Array(w*h*4),L=(x,y)=>{const i=((y+h)%h*w+(x+w)%w)*4;return s[i]*.35+s[i+1]*.5+s[i+2]*.15};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((h-1-y)*w+x)*4,a=(L(x-1,y)-L(x+1,y))*k,b=(L(x,y+1)-L(x,y-1))*k,l=127.5/Math.hypot(a,b,1);d[i]=127.5+a*l;d[i+1]=127.5+b*l;d[i+2]=127.5+l;d[i+3]=255}
  const n=new THREE.DataTexture(d,w,h);n.wrapS=n.wrapT=THREE.RepeatWrapping;n.minFilter=THREE.LinearMipmapLinearFilter;n.magFilter=THREE.LinearFilter;n.generateMipmaps=true;n.anisotropy=8;n.needsUpdate=true;return n}
for(const[k,v]of[['boards',.03],['wood',.022],['bark',.045],['birch',.018],['brick',.03],['stone',.02]])TX[k+'N']=relief(TX[k],v);

/* ---------- Geometrihjelp ---------- */
function geo(p,n,u,c,i){const g=new THREE.BufferGeometry(),f=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));f('position',p,3);if(n)f('normal',n,3);if(u)f('uv',u,2);if(c)f('color',c,3);if(i)g.setIndex(i);if(!n)g.computeVertexNormals();return g}
/* slår sammen [geometri, matrise, farge] til én geometri med hjørnefarger */
function merge(list){const p=[],n=[],u=[],c=[],ix=[];let o=0;for(const[g0,m,col]of list){const g=m?g0.clone().applyMatrix4(m):g0,k=g.attributes,N=k.position.count,cc=C(col||'#fff');for(let i=0;i<N;i++){p.push(k.position.getX(i),k.position.getY(i),k.position.getZ(i));n.push(k.normal.getX(i),k.normal.getY(i),k.normal.getZ(i));u.push(k.uv?k.uv.getX(i):0,k.uv?k.uv.getY(i):0);if(k.color&&!col)c.push(k.color.getX(i),k.color.getY(i),k.color.getZ(i));else c.push(cc.r,cc.g,cc.b)}if(g.index)for(const q of g.index.array)ix.push(q+o);else for(let i=0;i<N;i++)ix.push(i+o);o+=N}return geo(p,n,u,c,ix)}
const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n),ball=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b);
/* stang mellom to punkter */
const UP=new V3(0,1,0);
const rod=(a,b,r0,r1=r0,n=8)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),l=d.length();return[cyl(r1,r0,l,n),new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()),new V3(1,1,1))]};
/* planke med teksturkoordinater langs lengden, så åringene går riktig vei */
function plank(w,h,d,k=1){const g=box(w,h,d),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,L=Math.max(w,h,d),ax=L===w?'getX':L===h?'getY':'getZ',o=hs(w*91+h*17,d*53);for(let i=0;i<p.count;i++){const l=p[ax](i),t=Math.abs(n[ax](i))>.5?.02:l/L*Math.min(1,L*.8);u.setXY(i,((ax==='getX'?p.getY(i)+p.getZ(i):ax==='getY'?p.getX(i)+p.getZ(i):p.getX(i)+p.getY(i))*1.7*k+o),t+o)}return g}
function mesh(g,m,par,cast=true){const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;par&&par.add(o);return o}
function inst(g,m,mats,par,cast=true){const o=new THREE.InstancedMesh(g,m,mats.length);mats.forEach((q,i)=>o.setMatrixAt(i,q));o.castShadow=cast;o.receiveShadow=true;o.computeBoundingSphere();o.boundingSphere.radius*=1.1;par&&par.add(o);return o}
/* gjennomsiktige ting skal ikke røre avstanden i alfakanalen */
const keepA=m=>Object.assign(m,{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
/* hvilket av de to skyggekartene som tegnes akkurat nå. Skogen bare i det store, dyr bare i det nære, resten i begge */
let shadowPass='far';
const castIn=(o,w)=>{if(w!=='far')o.traverse(q=>{if(q.isMesh&&q.castShadow)Object.defineProperty(q,'castShadow',{get:()=>shadowPass===(w==='skog'?'far':w),set(){},configurable:true})});return o};
const scene=new THREE.Scene();
