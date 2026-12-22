/* Trær, busker, gress og blomster. */
Object.assign(TX,{
  /* bare kvister, til vinterkroner og busker */
  twig:tex(512,512,g=>{g.lineCap='round';const br=(x,y,a,l,w)=>{if(w<1.5||l<9)return;const ex=x+Math.sin(a)*l,ey=y-Math.cos(a)*l,mx=mix(x,ex,.55)+R1()*8-4,my=mix(y,ey,.55);g.strokeStyle=`hsl(${14+R1()*16},${16+R1()*14}%,${15+R1()*13}%)`;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,ex,ey);g.stroke();if(R1()<.5){g.strokeStyle='#f4f7fc';g.lineWidth=w*.8;g.beginPath();g.moveTo(mix(x,mx,.4),mix(y,my,.4)-w*.5);g.lineTo(mx,my-w*.5);g.stroke()}
     br(ex,ey,a+(R1()-.5)*.5,l*.84,w*.80);br(mx,my,a+(.45+R1()*.45),l*.70,w*.64);br(mix(x,ex,.8),mix(y,ey,.8),a-(.45+R1()*.45),l*.72,w*.66)};
    br(256,510,0,92,10);br(256,440,-.6,80,7);br(256,430,.62,80,7)}),
  /* barlind: korte, tette kvister i vifte med snø på oversiden */
  yew:tex(512,512,g=>{g.lineCap='round';g.scale(2,2);for(let t=0;t<9;t++){const a=(t-4)*.25+R1()*.12-.06,l=170+R1()*56-Math.abs(t-4)*14;for(let i=0;i<l;i+=2.2){const k=i/l,x=128+Math.sin(a)*i,y=250-Math.cos(a)*i,n=(13+R1()*8)*(1-k*.5);for(const s of[-1,1]){const b=a+s*(.85+R1()*.3);g.strokeStyle=`hsl(${106+R1()*34},${30+R1()*20}%,${8+k*13+R1()*10}%)`;g.lineWidth=2.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(b)*n,y-Math.cos(b)*n);g.stroke()}}
      for(let k=.45;k<.98;k+=.13)if(R1()<.62){const r=6+R1()*6;g.fillStyle=R1()<.3?'#e2e9f5':'#fbfcff';g.beginPath();g.ellipse(128+Math.sin(a)*l*k+R1()*5,250-Math.cos(a)*l*k,r,r*.8,a,0,TAU);g.fill()}}})});
const needleM=mat({map:TX.needle,alphaTest:.4,vertexColors:true,side:THREE.DoubleSide,roughness:1},{snow:.95,kind:'leaf'});
const twigM=mat({map:TX.twig,alphaTest:.4,vertexColors:true,side:THREE.DoubleSide,roughness:1},{kind:'leaf',haze:true});
const yewM=mat({map:TX.yew,alphaTest:.4,vertexColors:true,side:THREE.DoubleSide,roughness:1},{snow:.9,kind:'leaf'});
const barkM=mat({map:TX.bark,normalMap:TX.barkN,vertexColors:true},{snow:.62,see:true}),birchM=mat({map:TX.birch,normalMap:TX.birchN},{snow:.58,see:true});

/* ---------- Kvast: et bøyd kort med tekstur, byggesteinen i bar og kvister ---------- */
function card(o,{x,y,z},dir,len,wid,droop,seg,tilt,ao0=.34,nrm){const base=o.P.length/3,side=new V3(-dir.z,tilt,dir.x).normalize();
  for(let s=0;s<=seg;s++){const k=s/seg,cx=x+dir.x*len*k,cy=y+dir.y*len*k-droop*k*k*len,cz=z+dir.z*len*k;for(const e of[-1,1]){o.P.push(cx+side.x*wid*e,cy+side.y*wid*e-.12*wid,cz+side.z*wid*e);const n=nrm?nrm:new V3(dir.x*.55+side.x*e*.3,.85,dir.z*.55+side.z*e*.3).normalize();o.N.push(n.x,n.y,n.z);o.T.push(e*.5+.5,k);const ao=ao0+(1-ao0)*Math.pow(k,.7);o.K.push(ao*.96,ao,ao)}if(s<seg){const q=base+s*2;o.I.push(q,q+1,q+2,q+1,q+3,q+2)}}}
const cards=()=>({P:[],N:[],T:[],K:[],I:[]}),cgeo=o=>geo(o.P,o.N,o.T,o.K,o.I);
function spruceGeo(levels,per,seg,seed,wide=.30,droop=.62){const r=seeded(seed),o=cards();for(let l=0;l<levels;l++){const f=l/levels,y=.06+f*.91,rad=(1-f)*wide*(.82+r()*.36)+.016,n=Math.max(4,Math.round(per*(1-f*.45)));for(let i=0;i<n;i++){const a=(i+r()*.6)/n*TAU+l*2.4;card(o,{x:0,y:y+r()*.02,z:0},{x:Math.cos(a),y:.12+f*.3,z:Math.sin(a)},rad*(.85+r()*.3),rad*.50+.014,droop-f*.3,seg,(r()-.5)*.5)}}
  for(let i=0;i<4;i++){const a=i*TAU/4;card(o,{x:0,y:.9,z:0},{x:Math.cos(a)*.2,y:1,z:Math.sin(a)*.2},.12,.028,0,1,0)}return cgeo(o)}
/* furu: naken stamme og skyer av bar øverst */
function pineGeo(seed){const r=seeded(seed),o=cards();for(let c=0;c<19;c++){const f=c/19,a=c*2.4+r(),q=(.06+r()*.11)*(1-f*.72),y=.50+f*.46,X=Math.cos(a)*q,Z=Math.sin(a)*q;for(let i=0;i<8;i++){const b=i/8*TAU+r()*.5,e=.15+r()*.55;card(o,{x:X,y:y+(r()-.5)*.02,z:Z},{x:Math.cos(b)*Math.cos(e),y:Math.sin(e),z:Math.sin(b)*Math.cos(e)},.075+r()*.03,.052,.35,1,(r()-.5)*.6,.35)}}return cgeo(o)}
/* bar bjørk på avstand */
function bareGeo(seed){const r=seeded(seed),o=cards();for(let i=0;i<30;i++){const f=i/30,a=i*2.4+r(),y=.30+f*.62,e=.55+f*.7;card(o,{x:0,y,z:0},{x:Math.cos(a)*Math.cos(e),y:Math.sin(e),z:Math.sin(a)*Math.cos(e)},(.26-.13*f)*(.8+r()*.4),.085,.28,2,(r()-.5)*.8,.75)}return cgeo(o)}

/* ---------- Skogen: åpen mot dalen i sør ---------- */
{const G=[[spruceGeo(22,10,3,5),needleM],[spruceGeo(24,9,3,17,.21,.8),needleM],[spruceGeo(14,8,2,9),needleM],[spruceGeo(16,7,2,23,.20,.8),needleM],[pineGeo(7),needleM],[bareGeo(3),twigM]],L=G.map(()=>[]),tint=G.map(()=>[]),tr=[],wt=[],r=seeded(31);
 const add=(x,z,h,t)=>{const y=soil(x,z)-.1,w=h*(.88+r()*.28);L[t].push(M(x,y,z,0,r()*TAU,0,w,h,w));const b=.8+r()*.35;tint[t].push(C('#fff').setRGB(b*(1.0+r()*.10),b,b*(.92+r()*.12)));
   if(t===5)wt.push(M(x,y+h*.42,z,(r()-.5)*.05,r()*9,(r()-.5)*.05,h*.013,h*.88,h*.013));else tr.push(t===4?M(x,y+h*.36,z,0,0,0,h*.015,h*.74,h*.015):M(x,y+h*.2,z,0,0,0,h*.016,h*.4,h*.016))};
 add(SPR.x,SPR.z,SPR.h,0);
 let n=0;while(n<640){const a=r()*TAU,d=36+Math.pow(r(),1.25)*92,s=Math.abs(angle(a)),edge=.92+(n2(a*4,2)-.5)*.35;if(s<edge&&!(s>edge-.35&&r()<.22&&d>44))continue;if(Math.hypot(Math.sin(a)*d-SPR.x,Math.cos(a)*d-SPR.z)<6)continue;const near=d<47,k=r();const t=k<.10?5:k<.15&&d>70?4:near?(k<.6?0:1):(k<.68?2:3);add(Math.sin(a)*d,Math.cos(a)*d,t===5?7+r()*4:t===4?11+r()*5:(near&&r()<.25?3+r()*2.5:7.5+r()*8),t);n++}
 /* spredte trær på jordet mot fjorden, og langs stranda */
 for(const[x,z,h,t]of[[-21,30,8.5,5],[-24,33,7,5],[25,27,9,5],[14,46,4.2,2],[-9,56,8,5],[-12,58,9.5,5],[33,52,9,2],[37,55,11,3],[-40,60,10,2],[-44,66,12,3],[-37,71,9,2],[8,88,9,5],[70,84,12,2],[76,80,10,3],[-78,86,13,2]])add(x,z,h,t);
 for(let i=0;i<170;i++){const x=(r()-.5)*420,z=128+r()*40;if(land(x,z)>LAKE+.4&&n2(x*.03,z*.05)>.42)add(x,z,6+r()*7,r()<.7?2:3)}
 G.forEach(([g,m],t)=>{if(L[t].length){const o=inst(g,m,L[t],scene);tint[t].forEach((c,i)=>o.setColorAt(i,c));castIn(o,t<2||t===5?'skog':'aldri')}});castIn(inst(cyl(.6,1.2,1,7),barkM,tr,scene),'skog');inst(cyl(.55,1.15,1,7),birchM,wt,scene,false)}

/* ---------- Løvtrær: greiner vokser ut av stammen, og hver vannrett strekning blir sitteplass ---------- */
const HANG=1.13; // kameravinkel i nærbildet
function clearView(birds,p,r=.24){for(const b of birds)for(let t=-.12;t<=1.2;t+=.12){if(Math.hypot(p.x-b.x-Math.sin(HANG)*t,p.y-b.y-.12-t*.04,p.z-b.z-Math.cos(HANG)*t)<r)return false}return true}
function tree(seed,o){const r=seeded(seed),P=[],N=[],T=[],I=[],K=[],tips=[],sit=[];let mark=null;
  const grow=(p,d,len,rad,dep)=>{const seg=[18,14,10,7][dep],sides=[16,11,8,5][dep];let q=p.clone(),v=d.clone().normalize(),b0=P.length/3;const kids=[],w=o.bend*[.33,.42,.5,.7][dep];
    for(let s=0;s<=seg;s++){const k=s/seg,R=Math.max(rad*(1-k*.93),.0032)*(dep===0?1+.7*Math.pow(1-k,12):1+.35*Math.pow(1-k,10));const a=Math.abs(v.y)<.95?new V3(0,1,0):new V3(1,0,0),x=a.cross(v).normalize(),y=v.clone().cross(x);
      for(let i=0;i<=sides;i++){const t=i/sides*TAU,n=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y,Math.sin(t)),lump=1+(n2(i*1.3+dep*9,(k*len+p.y)*5)-.5)*(dep?.12:.2);P.push(q.x+n.x*R*lump,q.y+n.y*R*lump,q.z+n.z*R*lump);N.push(n.x,n.y,n.z);T.push(i/sides*(dep?1:2),(k*len+p.y)*(dep?1.4:.6));const c=dep>1?.72:1;K.push(c,c*.95,c*.92);if(s<seg&&i<sides){const c=b0+s*(sides+1)+i;I.push(c,c+1,c+sides+1,c+1,c+sides+2,c+sides+1)}}
      if(s===seg)break;
      if(dep&&dep<3&&s>1&&s<seg-1&&Math.abs(v.y)<.78&&R>.006&&q.y>1.1)sit.push({x:q.x,y:q.y+R*.92,z:q.z,ax:Math.atan2(v.x,v.z),mark:mark&&s===mark[0]?'mate':mark&&s===mark[1]?'hero':''});
      if(dep<o.dep&&(dep?s>1&&s%2===0:s>=o.first&&s%2===0)){const m=dep?1:o.fork;for(let j=0;j<m;j++){const an=r()*TAU,bd=x.clone().multiplyScalar(Math.cos(an)).addScaledVector(y,Math.sin(an)).multiplyScalar(o.spread).addScaledVector(v,.75);bd.y+=o.lift;kids.push([q.clone(),bd,len*(dep?.5:.62)*(.65+r()*.5)*(dep?1:1-k*.35),R*.62,dep+1])}}
      v.x+=(r()-.5)*w;v.y+=(r()-.5)*w*.6+o.up*(dep?1:0);v.z+=(r()-.5)*w;v.normalize();q.addScaledVector(v,len/seg)}
    mark=null;const H=[sit.find(q=>q.mark==='hero'),sit.find(q=>q.mark==='mate')].filter(q=>q);
    for(const c of kids){if(H.length&&[0,.25,.5,.75,1].some(k=>!clearView(H,c[0].clone().addScaledVector(c[1].clone().normalize(),k*c[2]),.27)))continue;grow(...c)} /* etter at egne ringer er ferdige, ellers brytes indeksene */
    if(dep===o.dep)tips.push(Object.assign(q.clone(),{v:v.clone()}))};
  if(o.extra){mark=o.mark||null;grow(...o.extra)}
  grow(new V3(0,-.3,0),new V3(...(o.lean||[.05,1,.02])),o.h,o.rad,0);return{geo:geo(P,N,T,K,I),tips,sit,hero:sit.find(q=>q.mark==='hero'),mate:sit.find(q=>q.mark==='mate')}}
const rowT=tree(12,{h:5,rad:.17,dep:3,first:7,fork:2,spread:1.05,lift:.2,bend:.3,up:.02,mark:[5,6],extra:[new V3(0,1.95,0),new V3(-.42,.16,.9),2.9,.050,1]});
const birT=tree(41,{h:9.5,rad:.2,dep:3,first:7,fork:1,spread:.8,lift:.35,bend:.14,up:-.035,extra:[new V3(0,2.95,0),new V3(.95,.13,.42),2.5,.062,2]});
const appT=tree(63,{h:3.3,rad:.16,dep:3,first:6,fork:2,spread:1.35,lift:.06,bend:.55,up:.035,lean:[.16,1,-.1]});
/* kvist: tynne bånd som smalner av, med vekselvise sideskudd og knopper */
const SPRIG=[1,2,3].map(k=>{const P=[],N=[],K=[],I=[],r=seeded(k*37),line=(p,d,l,w,n,dep)=>{let q=p.clone(),v=d.clone();const s=new V3(r()-.5,r()-.5,r()-.5).cross(v).normalize(),b=P.length/3;for(let i=0;i<=n;i++){const e=w*(1-i/n*.72);for(const u of[-1,1]){P.push(q.x+s.x*e*u,q.y+s.y*e*u,q.z+s.z*e*u);const m=s.clone().cross(v);N.push(m.x,Math.abs(m.y)+.35,m.z);const c=dep?.86:1;K.push(c,c,c)}if(i<n){const o=b+i*2;I.push(o,o+1,o+2,o+1,o+3,o+2);if(!dep&&i>0)for(let j=0;j<2;j++)if(r()<.8)line(q.clone(),v.clone().multiplyScalar(.8).add(new V3(r()-.5,r()*.3,r()-.5).multiplyScalar(1.5)).normalize(),l*(.52-.32*i/n)*(.7+r()*.6),w*.62,3,1)}v.add(new V3(r()-.5,(r()-.35)*.8,r()-.5).multiplyScalar(.34)).normalize();q.addScaledVector(v,l/n)}};line(new V3(),new V3(0,1,0),.42,.0030,6,0);return geo(P,N,null,K,I)});
const sprigM=mat({color:'#6d5748',vertexColors:true,side:THREE.DoubleSide},{snow:.30,see:true}),sprigB=mat({color:'#6b4a44',vertexColors:true,side:THREE.DoubleSide},{snow:.30,see:true});
const WOOD=[[rowT,ROW,barkM],[birT,BIR,birchM],[appT,APPLE,barkM]],SIT=[];
for(const[t,o,m]of WOOD){const a=castIn(mesh(t.geo,m,scene),'far');a.position.set(o.x,o.g,o.z);for(const s of t.sit){s.x+=o.x;s.y+=o.g;s.z+=o.z;if(s.mark||!SIT.some(q=>!q.mark&&D3(q,s)<.42))SIT.push(s)}
  /* fine kvister ytterst i krona */
  const L=[[],[],[]],r=seeded(5),H=t.hero&&[t.hero,t.mate].map(h=>({x:h.x-o.x,y:h.y-o.g,z:h.z-o.z}));for(const p of t.tips){if(H&&!clearView(H,p,.42))continue;const v=p.v,q=new THREE.Quaternion().setFromUnitVectors(UP,new V3(v.x,v.y+.18,v.z).normalize());for(let i=0;i<2;i++){const s=.8+r()*.7;L[r()*3|0].push(new THREE.Matrix4().compose(new V3(p.x+o.x-v.x*.06,p.y+o.g-v.y*.06,p.z+o.z-v.z*.06),q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((r()-.5)*.8*i,r()*TAU,(r()-.5)*.8*i))),new V3(s,s,s)))}}
  t.fine=new THREE.Group();scene.add(t.fine);L.forEach((l,i)=>l.length&&inst(SPRIG[i],m===birchM?sprigB:sprigM,l,t.fine))}
const HERO=SIT.find(s=>s.mark==='hero'),MATE=SIT.find(s=>s.mark==='mate');
const leaves=(()=>{const g=new THREE.PlaneGeometry(.17,.22);const mk=(T,o,c,k)=>{const L=[],h=T.hero&&[T.hero,T.mate].map(h=>({x:h.x-o.x,y:h.y-o.g,z:h.z-o.z}));for(const t of T.tips)for(let i=0;i<k;i++){const p={x:t.x+rnd(-.24,.24),y:t.y+rnd(-.28,.16),z:t.z+rnd(-.24,.24)};if(!h||clearView(h,p,.3))L.push(M(o.x+p.x,o.g+p.y,o.z+p.z,rnd(-1,1),rnd(0,TAU),rnd(2,4),rnd(.8,1.3)))}const m=castIn(inst(g,mat({map:TX.leaf,alphaTest:.4,side:THREE.DoubleSide,color:c},{kind:'leaf'}),L,scene),'far');for(let i=0;i<L.length;i++){const b=rnd(.7,1.25);m.setColorAt(i,C('#fff').setRGB(b*rnd(.9,1.15),b,b*.9))}return m};return[mk(rowT,ROW,'#7ba83a',9),mk(birT,BIR,'#97c044',8),mk(appT,APPLE,'#86b148',8)]})();
/* epleblomster om våren */
const blossom=(()=>{const L=[],K=[];for(let i=0;i<5;i++)K.push([ball(.017,6,4),M(Math.cos(i*1.256)*.019,0,Math.sin(i*1.256)*.019,0,-i*1.256,0,1.1,.3,.8),i%2?'#ffe9ee':'#fff7f6']);K.push([ball(.007,5,4),M(0,.006,0),'#ffd35c']);for(const t of appT.tips)for(let i=0;i<7;i++)L.push(M(APPLE.x+t.x+rnd(-.22,.22),APPLE.g+t.y+rnd(-.2,.16),APPLE.z+t.z+rnd(-.22,.22),rnd(-.7,.7),rnd(0,TAU),rnd(-.7,.7),rnd(.9,1.7)));return inst(merge(K),mat({vertexColors:true,emissive:'#3a2024',emissiveIntensity:.25},{kind:'leaf'}),L,scene,false)})();

/* ---------- Rognebær: klaser spredt i krona, med små snøhatter ---------- */
const BERRY=(()=>{const c=rowT.tips.map(t=>new V3(ROW.x+t.x,ROW.g+t.y-.10,ROW.z+t.z)).filter(p=>p.y>ROW.g+1.5&&clearView([HERO,MATE],p,.27)),out=[],r=seeded(8);c.sort(()=>r()-.5);
  /* to klaser rammer inn nærbildet */out.push(new V3(HERO.x-.30,HERO.y+.12,HERO.z+.22),new V3(HERO.x+.08,HERO.y-.17,HERO.z-.34));
  for(const p of c)if(out.length<26&&out.every(q=>q.distanceTo(p)>.55))out.push(p);return out})();
const berryGeo=(()=>{const L=[],r=seeded(4),n=44;for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt(i/n)*.082,y=-.012-r()*.034+q*.22,x=Math.cos(a)*q,z=Math.sin(a)*q;L.push([ball(.0128+r()*.002,9,7),M(x,y,z),['#c2160d','#d92a12','#ad100c','#e0451a'][i%4]]);if(i%3===0)L.push([cyl(.0014,.0022,.075,4),M(x*.5,y*.4+.030,z*.5,Math.cos(a+1.57)*.0,0,x*7),'#5a3c30'])}L.push([cyl(.003,.0045,.12,5),M(0,.075,0),'#5a4030']);return merge(L)})();
const berryM=mat({vertexColors:true,roughness:.24,emissive:'#3a0400'},{snow:.30,see:true});
const berryMesh=BERRY.map((p,i)=>{const m=castIn(mesh(berryGeo,berryM,scene),'far');m.position.copy(p);m.rotation.y=i*2.1;m.scale.setScalar(1+hs(i,3)*.35);return m});

/* ---------- Busker ---------- */
{const o=cards(),r=seeded(6);for(let i=0;i<760;i++){const a=r()*TAU,e=Math.asin(r()*1.04-.04),l=.24+r()*.15,q=.42+r()*.46,bump=1+(n2(Math.cos(a)*2+4,Math.sin(a)*2+e*3)-.5)*.35,x=Math.cos(a)*Math.cos(e),z=Math.sin(a)*Math.cos(e),n=new V3(x,Math.sin(e)*1.1+.25,z).normalize();card(o,{x:x*q*bump,y:.06+Math.sin(e)*q*bump,z:z*q*bump},{x:x*.8+(r()-.5)*.8,y:Math.sin(e)*.7+.3,z:z*.8+(r()-.5)*.8},l,l*.55,.25,1,(r()-.5)*.9,.18+q*.5,n)}
 castIn(inst(cgeo(o),yewM,BUSH.map((b,i)=>M(b.x,b.g-.06,b.z,0,i*2,0,1.24,1.12+hs(i,1)*.2,1.24)),scene),'far');
 /* nyperose: buede grener med røde nyper */
}
const HIPS=[[-1.4,14.9],[11.9,15.4],[-19.5,14.2]].map(([x,z])=>({x,z,g:soil(x,z)}));
{const T=[],H=[],o=cards(),r=seeded(15);for(let i=0;i<26;i++){const a=r()*TAU,h=.8+r()*.7,q=.5+r()*.7;let p=[Math.cos(a)*.08,0,Math.sin(a)*.08];for(let k=1;k<=5;k++){const f=k/5,n=[Math.cos(a)*q*f*f,h*Math.sin(f*2.1)/1,Math.sin(a)*q*f*f];T.push([...rod(p,n,.011*(1-f*.6)+.002,.009*(1-f*.6)+.002,5),'#6a4038']);if(k>1&&r()<.85)H.push([n[0]+(r()-.5)*.06,n[1]-.02,n[2]+(r()-.5)*.06]);if(k>2)card(o,{x:n[0],y:n[1],z:n[2]},{x:Math.cos(a+r()*2-1),y:.5,z:Math.sin(a+r()*2-1)},.32,.13,.3,1,.3,.8);p=n}}
 for(const[x,y,z]of H)T.push([ball(.013,8,6),M(x,y,z,0,0,0,1,1.35,1),['#d5230f','#c01a10','#e2451c'][(x*99&3)%3]],[cyl(.001,.004,.012,5),M(x,y-.022,z),'#3a2018']);const g=merge(T),L=HIPS.map((b,i)=>M(b.x,b.g,b.z,0,i*2.2,0,1));castIn(inst(g,mat({vertexColors:true,roughness:.5},{snow:.62}),L,scene),'far');inst(cgeo(o),twigM,L,scene,false);
 HIPS.pts=HIPS.flatMap((b,i)=>H.map(([x,y,z])=>{const c=Math.cos(i*2.2),s=Math.sin(i*2.2);return{x:b.x+x*c+z*s,y:b.g+y,z:b.z-x*s+z*c}}))}

/* ---------- Gress, frøstander og blomster ---------- */
const blade=(n,h0,h1,lean,w,seed)=>{const p=[],q=[],c=[],ix=[],r=seeded(seed);for(let i=0;i<n;i++){const a=r()*TAU,h=h0+r()*h1,x=(r()-.5)*.26,z=(r()-.5)*.26,l=lean*(.3+r()),o=p.length/3,s=[Math.cos(a+1.57)*w,Math.sin(a+1.57)*w],dx=Math.cos(a)*l,dz=Math.sin(a)*l;p.push(x-s[0],0,z-s[1],x+s[0],0,z+s[1],x+dx*.4-s[0]*.7,h*.6,z+dz*.4-s[1]*.7,x+dx*.4+s[0]*.7,h*.6,z+dz*.4+s[1]*.7,x+dx,h,z+dz);for(let k=0;k<5;k++){q.push(0,1,0);const f=k>>1;c.push(.45+f*.28,.45+f*.28,.45+f*.25)}ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}return geo(p,q,null,c,ix)};
const free=(x,z)=>!(Math.abs(x-HOUSE.x)<4.6&&Math.abs(z-HOUSE.z)<3.4)&&Math.hypot(x-SHED.x,z-SHED.z)>2.4&&Math.hypot((x-BED.x)/2.6,(z-BED.z)/1.3)>1&&pathD(x,z)>.75;
const grassM=mat({color:'#a8946c',vertexColors:true,side:THREE.DoubleSide},{kind:'leaf',see:true});
{const L=[],r=seeded(19);while(L.length<1700){const a=r()*TAU,d=Math.sqrt(r())*42,x=Math.cos(a)*d,z=Math.sin(a)*d,e=Math.min(fenceD(x,z),4);if(n2(x*.3+3,z*.3)+(1-e/4)*.35<.56||!free(x,z))continue;L.push(M(x,soil(x,z)-.02,z,0,r()*TAU,0,.8+r()*.75))}inst(blade(9,.22,.36,.22,.0017,3),grassM,L,scene,false)}
/* skjermplanter som stikker opp av snøen */
let umbel;{const T=[],r=seeded(37);T.push([...rod([0,0,0],[.03,.86,.01],.0055,.0035,5),'#7a5f42']);for(const[k,h]of[[1,.86],[.55,.62]]){const cx=k<1?.15:.03;if(k<1)T.push([...rod([.02,.45,.01],[cx,h,.02],.003,.0024,4),'#7a5f42']);for(let i=0;i<11;i++){const a=i*2.4,q=Math.sqrt((i+.4)/11)*.13*k,x=cx+Math.cos(a)*q,z=.01+Math.sin(a)*q,y=h+.075*k-q*.22;T.push([...rod([cx,h,.01],[x,y,z],.0016,.0014,3),'#7d6246'],[ball(.014*k+.005,6,4),M(x,y+.006,z,0,0,0,1,.7,1),'#6d5138'],[ball(.016*k+.005,6,4),M(x,y+.017,z,0,0,0,1,.55,1),'#f3f6fc'])}}
 const L=[];while(L.length<150){const a=r()*TAU,d=8+r()*30,x=Math.cos(a)*d,z=Math.sin(a)*d;if((fenceD(x,z)>2.2&&d<25)||!free(x,z)||n2(x*.5,z*.5+8)<.45)continue;L.push(M(x,soil(x,z),z,(r()-.5)*.25,r()*TAU,(r()-.5)*.25,.75+r()*.6))}umbel=inst(merge(T),mat({vertexColors:true},{kind:'leaf',see:true}),L,scene,false)}
const meadow=(()=>{const L=[],r=seeded(91);while(L.length<5200){const a=r()*TAU,d=Math.sqrt(r())*30,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!free(x,z))continue;L.push(M(x,soil(x,z)-.02,z,0,r()*TAU,0,.7+r()*.9*(.4+n2(x*.4,z*.4))))}const m=inst(blade(16,.09,.20,.13,.0042,8),mat({color:'#6fa334',vertexColors:true,side:THREE.DoubleSide},{kind:'leaf',see:true}),L,scene,false);for(let i=0;i<L.length;i++){const b=.75+hs(i,2)*.5;m.setColorAt(i,C('#fff').setRGB(b*(.85+hs(i,5)*.4),b,b*.8))}return m})();
const flowers=(()=>{const L=[[cyl(.0024,.0032,.11,4),M(0,.055,0),'#5d7a35'],[ball(.0075,7,5),M(0,.117,0),'#f6eeb0']];for(let i=0;i<7;i++)L.push([ball(.0125,7,4),M(Math.cos(i*.9)*.019,.113,Math.sin(i*.9)*.019,0,-i*.9,0,1.25,.35,.75),'#fff']);const Q=[],K=[];for(let i=0;i<2600;i++){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*30,x=Math.cos(a)*d,z=Math.sin(a)*d,b=n2(x*.25,z*.25);if(b>.42&&free(x,z)){Q.push(M(x,soil(x,z),z,0,a,0,rnd(.9,1.7)));K.push(n2(x*.4+30,z*.4)>.5?C(pick(['#5467e0','#6f7ff0','#7a66e4'])):C(pick(['#fffdf6','#fff6fb'])))}}const m=inst(merge(L),mat({vertexColors:true},{kind:'leaf',see:true}),Q,scene,false);K.forEach((c,i)=>m.setColorAt(i,c));return m})();
