/* Bildet: tegneoppsett, etterbehandling, årstid, partikler og kamera. */
const $=i=>document.getElementById(i),cv=$('c');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(pointer:coarse)').matches;
let R3;try{R3=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false})}catch(e){noWebGL();throw e}
function noWebGL(){$('body').innerHTML='<p>Nettleseren din får ikke startet 3D-grafikk (WebGL). Prøv en annen nettleser, eller slå på maskinvareakselerasjon.</p>';$('btns').hidden=true;$('panel').hidden=false;document.body.classList.add('ready')}
R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.outputColorSpace=THREE.LinearSRGBColorSpace;R3.info.autoReset=false;
const camr=new THREE.PerspectiveCamera(50,1,.03,1500);

/* ---------- Kvalitet ---------- */
const TIER={lav:{scale:.8,msaa:0,paint:2,shadow:1024,every:6},middels:{scale:1.1,msaa:4,paint:2,shadow:2048,every:4},hoy:{scale:1.75,msaa:4,paint:3,shadow:2048,near:2048,every:3}};
let tier=TIER.middels,scale=1;
const RT=(o={})=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false,...o});
let main=RT({samples:4,depthBuffer:true});const b1=RT(),b2=RT(),c1=RT(),c2=RT(),g1=RT(),g2=RT(),pt=RT();
const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fsS=new THREE.Scene(),fsC=new THREE.Camera();fsq.frustumCulled=false;fsS.add(fsq);
const pass=(u,f)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
const vec2=()=>({value:new THREE.Vector2()}),nul=()=>({value:null}),num=(v=0)=>({value:v});
const pBright=pass({t:nul(),px:vec2()},'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(t,v+px*vec2(i<2?-1.:1.,i%2==0?-1.:1.)).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.05,2.6,l),1.);}');
const pBlur=pass({t:nul(),d:vec2()},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.196;c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.297;c+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0945;c+=(texture2D(t,v+d*5.18).rgb+texture2D(t,v-d*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}');
/* solstråler: lyset fra åpen himmel dras utover fra sola */
const pRay=pass({t:nul(),s:vec2(),len:num(1),first:num(1)},`uniform sampler2D t;uniform vec2 s;uniform float len,first;void main(){vec2 d=(s-v)*len/10.;vec3 c=vec3(0.);float w=0.;for(int i=0;i<10;i++){vec2 p=v+d*float(i);vec4 q=texture2D(t,p);float k=1.-float(i)*.06;vec3 x=first>.5?min(q.rgb,vec3(5.))*smoothstep(.985,1.,q.a)*smoothstep(.62,.0,distance(p,s)):q.rgb;c+=x*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`);
/* Kuwahara-filter: legger bildet i små penselstrøk, mest på avstand. Fuglen beholder detaljene. */
const paintSrc=R=>`uniform sampler2D t;uniform vec2 px;uniform float soft;
 void main(){vec4 o=texture2D(t,v);float a=o.a,k=smoothstep(.022,.11,a);if(k<.02){gl_FragColor=o;return;}
 float an=sin(v.x*23.+v.y*9.)*.9+cos(v.y*31.-v.x*13.)*.9,ca=cos(an),sa=sin(an);mat2 ro=mat2(ca,sa,-sa,ca);float st=mix(.45,1.0,k)+soft*smoothstep(.018,.30,a);vec3 best=o.rgb;float mv=1e9;
 for(int q=0;q<4;q++){vec2 d=vec2(q==0||q==3?-1.:1.,q<2?-1.:1.);vec3 m=vec3(0.),s=vec3(0.);float n=0.;
  for(int i=0;i<=${R};i++)for(int j=0;j<=${R};j++){vec4 c=texture2D(t,v+ro*(vec2(float(i),float(j))*d*st)*px);float w=step(a*.55,c.a)*exp(-float(i*i+j*j)*.10);vec3 x=min(c.rgb,vec3(4.));m+=x*w;s+=x*x*w;n+=w;}
  m/=max(n,1.);s=abs(s/max(n,1.)-m*m);float e=s.r+s.g+s.b;if(n>1.&&e<mv){mv=e;best=m;}}
 gl_FragColor=vec4(mix(o.rgb,best,k*.85*step(max(o.r,max(o.g,o.b)),4.)),a);}`;
const paintU={t:nul(),px:vec2(),soft:num()},pPaint={2:pass(paintU,paintSrc(2)),3:pass(paintU,paintSrc(3))};
const pOut=pass({t:nul(),a:nul(),b:nul(),r:nul(),hurt:num(),cold:num(),asp:num(1),ex:num(1),rayC:{value:C('#fff')},px:vec2(),fade:num(1),uN:U.uN},`uniform sampler2D t,a,b,r,uN;uniform float hurt,cold,asp,ex,fade;uniform vec3 rayC;uniform vec2 px;
 vec3 tone(vec3 x){x*=ex;vec3 k=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return clamp(k,0.,1.);}
 float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
 vec3 tap(vec2 p){return min(texture2D(t,p).rgb,vec3(20.));}
 void main(){vec3 c=tap(v);
  /* mild kantutjevning */
  vec3 n=tap(v+vec2(0.,px.y)),s=tap(v-vec2(0.,px.y)),e=tap(v+vec2(px.x,0.)),w=tap(v-vec2(px.x,0.));float lc=lum(c)/(1.+lum(c)),ln=lum(n)/(1.+lum(n)),ls=lum(s)/(1.+lum(s)),le=lum(e)/(1.+lum(e)),lw=lum(w)/(1.+lum(w));float gx=abs(le-lw),gy=abs(ln-ls),ed=max(gx,gy);
  if(ed>.05){vec2 d=vec2(-(ln-ls),le-lw);d=normalize(d+1e-5)*px*.75;c=mix(c,(tap(v+d)+tap(v-d))*.5,smoothstep(.05,.22,ed)*.75);}
  c+=texture2D(a,v).rgb*.20+texture2D(b,v).rgb*.30;c+=texture2D(r,v).rgb*rayC;
  vec2 q=(v-.5)*vec2(min(asp,1.3),1.);float rr=dot(q,q);c*=1.-rr*.30;c=tone(c*.80);
  float l=lum(c);c=mix(vec3(l),c,1.12);c=mix(c,c*vec3(.93,.985,1.10),(1.-l)*.9);c=pow(max(c,0.),vec3(1./2.2));
  float gr=texture2D(uN,v*vec2(asp,1.)*2.7).a-.5;c+=gr*.012;
  float f=smoothstep(.12,.55,rr);c=mix(c,vec3(.75,.88,1.),f*cold*.6);c=mix(c,vec3(.6,.05,.02),f*hurt*.6);gl_FragColor=vec4(c*fade,1.);}`);
function run(m,to){fsq.material=m;R3.setRenderTarget(to);R3.render(fsS,fsC)}
function size(){const w=Math.max(2,innerWidth),h=Math.max(2,innerHeight),W=Math.max(4,w*scale|0),H=Math.max(4,h*scale|0);R3.setPixelRatio(scale);R3.setSize(w,h,false);main.setSize(W,H);pt.setSize(W,H);for(const[r,k]of[[b1,4],[b2,4],[c1,12],[c2,12],[g1,5],[g2,5]])r.setSize(Math.max(2,W/k|0),Math.max(2,H/k|0));camr.aspect=w/h;pOut.uniforms.asp.value=w/h;pOut.uniforms.px.value.set(1/W,1/H);camr.updateProjectionMatrix()}
function setTier(n){tier=TIER[n];scale=Math.min(tier.scale,(devicePixelRatio||1)*(n==='lav'?.8:1));if(phone)scale=Math.min(scale,1.4);if(main.samples!==tier.msaa){main.dispose();main=RT({samples:tier.msaa,depthBuffer:true})}for(const[l,s]of[[sun,tier.shadow],[near,tier.near||1024]])if(l.shadow.mapSize.x!==s){l.shadow.mapSize.set(s,s);l.shadow.map?.dispose();l.shadow.map=null}sun.shadow.radius=170/70*sun.shadow.mapSize.x*.0085;near.shadow.radius=87/(NEAR*2)*near.shadow.mapSize.x*.0085;sun.shadow.needsUpdate=true;size()}

/* ---------- Årstid ---------- */
let shown='';
/* wx: {depth snødybde, over, sun, fall, wind, cover, tall, seed, mist, wet, green, jul, spring} */
function setSeason(wx){const k=JSON.stringify([wx.depth,wx.green,wx.jul,wx.spring,wx.seed]);skyScene(wx.cover??.4,wx.tall??1,wx.seed??.2);if(k===shown)return;shown=k;const d=wx.depth;U.uSnow.value=d;U.uGreen.value=wx.green||0;U.uWet.value=wx.wet||0;setSnow(d);setRoof(d);setCaps(d);setMan(d);ice.visible=d>.15;lantern.visible=d>.55;fairy.visible=!!wx.jul;NEK.mesh.visible=!!wx.jul;
  const s=!!wx.spring;for(const l of leaves)l.visible=s;for(const m of WOOD)m[0].fine.visible=!s;flowers.visible=meadow.visible=blossom.visible=wash.visible=s;umbel.visible=!s;appleM.visible=!s;for(const m of berryMesh)m.visible=!s;swing.snow.visible=d>.4;grassM.color.set(s?'#7ba63c':'#a8946c');lakeM.color.set(s?'#3f7fb0':'#cfdbe9');lakeM.roughness=s?.16:.5;lakeM.needsUpdate=true;sun.shadow.needsUpdate=true}

/* ---------- Selve bildet ---------- */
let frameNo=0;const V=new V3(),V2=new V3(),sunP=new V3();
function draw(dt,T,{focus,soft=0,hurt=0,cold=0,fade=1}){frameNo++;R3.info.reset();
  skyTick(run,dt,SK.first?4:1);SU.fade.value=Math.min(1,SU.fade.value+(SK.first?0:dt*.8));SU.drift.value+=dt*.006;U.uTime.value=calm?0:T;
  sky.position.copy(camr.position);const d=U.uSun.value,ld=V.copy(d);ld.y=Math.max(ld.y,.085);ld.normalize();
  sun.target.position.set(0,0,0);sun.position.copy(ld).multiplyScalar(100);if(frameNo%tier.every===0||snapShadow){sun.shadow.needsUpdate=true;snapShadow=false}
  near.target.position.copy(focus);near.position.copy(focus).addScaledVector(ld,60);fill.position.copy(camr.position);fill.target.position.copy(focus);
  R3.setRenderTarget(main);R3.clear();R3.render(scene,camr);
  pBright.uniforms.t.value=main.texture;pBright.uniforms.px.value.set(1/main.width,1/main.height);run(pBright,b1);
  const bl=(a,b)=>{pBlur.uniforms.t.value=a.texture;pBlur.uniforms.d.value.set(1/a.width,0);run(pBlur,b);pBlur.uniforms.t.value=b.texture;pBlur.uniforms.d.value.set(0,1/a.height);run(pBlur,a)};bl(b1,b2);
  pBlur.uniforms.t.value=b1.texture;pBlur.uniforms.d.value.set(1/b1.width,0);run(pBlur,c1);bl(c1,c2);bl(c1,c2);
  /* solstråler bare når sola er foran kameraet */
  camr.getWorldDirection(V2);const f=V2.dot(d),o=pOut.uniforms;let ray=0;if(f>.05&&SU.disc.value){sunP.copy(camr.position).addScaledVector(d,100).project(camr);ray=smooth(.05,.6,f)*(1-SU.over.value);const u=pRay.uniforms;u.s.value.set(sunP.x*.5+.5,sunP.y*.5+.5);u.t.value=main.texture;u.len.value=.55;u.first.value=1;run(pRay,g1);u.t.value=g1.texture;u.len.value=.12;u.first.value=0;run(pRay,g2)}
  o.rayC.value.setScalar(ray*.26);o.r.value=g2.texture;
  const k=scale*Math.max(1,innerHeight/760);paintU.t.value=main.texture;paintU.px.value.set(k/main.width,k/main.height);paintU.soft.value=soft;run(pPaint[tier.paint],pt);
  o.t.value=pt.texture;o.a.value=b1.texture;o.b.value=c1.texture;o.hurt.value=hurt;o.cold.value=cold;o.fade.value=fade;run(pOut,null)}
let snapShadow=true;
