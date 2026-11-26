/* =====================================================================
   Deep Flight - ملف الشخصيات والحركة (مستقل تماماً عن أي عالم)
   - يعمل وحده: الشخصية تطير في فراغ لا نهائي.
   - العوالم ملفات .js منفصلة تسجّل نفسها عبر DF.registerWorld({...}) (انظر world-template.js)
   ===================================================================== */
const V3=THREE.Vector3,$=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rr=()=>Math.random()-.5,hx=n=>n.toString(16).padStart(6,'0');
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.2,20000);scene.add(cam);

// ---- environment: the default is an endless dark void with stars; a world may override it ----
const ENV0={clear:0x02040a,top:0x0a1630,fog:0x02040a,density:.0005,stars:1,sky:1,dust:1},envNow=Object.assign({},ENV0);
scene.fog=new THREE.FogExp2(ENV0.fog,ENV0.density);
const hemi=new THREE.HemisphereLight(0xcfe8ff,0x1a3a4a,.95),sunL=new THREE.DirectionalLight(0xfff1d6,1.3);sunL.position.set(30,30,90);scene.add(hemi,sunL);
const gc=document.createElement('canvas');gc.width=gc.height=64;
{const x=gc.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64)}
const gTex=new THREE.CanvasTexture(gc);
const skyU={uTop:{value:new THREE.Color()},uBot:{value:new THREE.Color()},uStar:{value:1}};
const skyM=new THREE.Mesh(new THREE.SphereGeometry(1500,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,
vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform vec3 uTop,uBot;uniform float uStar;varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=mix(uBot,uTop,clamp(d.y*.5+.5,0.,1.));c+=step(.9975,fract(sin(dot(floor(d*260.),vec3(12.9898,78.233,37.719)))*43758.5453))*uStar;gl_FragColor=vec4(c,1.);}`}));
skyM.renderOrder=-1;scene.add(skyM);
// drifting dust around the camera: the only visual reference for speed in the void
const DN=320,DB=70,dp=new Float32Array(DN*3);for(let i=0;i<DN*3;i++)dp[i]=(Math.random()-.5)*2*DB;
const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
const dust=new THREE.Points(dg,new THREE.PointsMaterial({size:.5,map:gTex,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));dust.frustumCulled=false;scene.add(dust);
const cc=[0,0,0];
function dustStep(){if(!dust.visible)return;const c=cam.position;cc[0]=c.x;cc[1]=c.y;cc[2]=c.z;for(let i=0;i<DN;i++)for(let k=0;k<3;k++){const j=i*3+k;dp[j]=cc[k]+(((dp[j]-cc[k]+DB)%(2*DB)+2*DB)%(2*DB)-DB)}dg.attributes.position.needsUpdate=true}
function setEnv(o){Object.assign(envNow,o||{});renderer.setClearColor(envNow.clear);scene.fog.color.setHex(envNow.fog);scene.fog.density=envNow.density;
 skyU.uBot.value.setHex(envNow.clear);skyU.uTop.value.setHex(envNow.top);skyU.uStar.value=envNow.stars?1:0;skyM.visible=!!envNow.sky;dust.visible=!!envNow.dust}
setEnv(ENV0);

// ---- character materials ----
const mat=new THREE.MeshStandardMaterial({color:0x2c343b,metalness:.75,roughness:.38}),mat2=new THREE.MeshStandardMaterial({color:0x151a1f,metalness:.6,roughness:.5});
const accM=new THREE.MeshBasicMaterial({color:0x7fd4ff});
const ptx=document.createElement('canvas');ptx.width=ptx.height=64;
{const x=ptx.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=112+Math.floor(Math.random()*88)+((i+j)%2?16:0);x.fillStyle='rgb('+v+','+v+','+(v+4)+')';x.fillRect(i*8,j*8,8,8)}
x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,0,64,2);x.fillRect(0,0,2,64);x.fillRect(0,62,64,2);x.fillRect(62,0,2,64)}
const iTex=new THREE.CanvasTexture(ptx);iTex.magFilter=THREE.NearestFilter;iTex.minFilter=THREE.NearestFilter;iTex.generateMipmaps=false;
const ironM=new THREE.MeshStandardMaterial({map:iTex,color:0xffffff,metalness:.45,roughness:.5}),suitM=new THREE.MeshStandardMaterial({color:0x1a2028,metalness:.3,roughness:.7}),redM=new THREE.MeshStandardMaterial({color:0xa3182a,metalness:.55,roughness:.38}),beltM=new THREE.MeshStandardMaterial({color:0x3a2a1c,metalness:.1,roughness:.85}),purpM=new THREE.MeshBasicMaterial({color:0xb06bff}),beamM=new THREE.MeshBasicMaterial({color:0x4aa8ff,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const goldM=new THREE.MeshStandardMaterial({color:0xe0b64a,metalness:.95,roughness:.2,emissive:0x3a2606,emissiveIntensity:.6}),capeM=new THREE.MeshStandardMaterial({color:0x7fd4ff,metalness:.15,roughness:.65,side:THREE.DoubleSide});capeM.color.multiplyScalar(.45);
const armW=new THREE.MeshStandardMaterial({color:0xe6e8ec,metalness:.3,roughness:.45}),armRd=new THREE.MeshStandardMaterial({color:0xc8222c,metalness:.35,roughness:.4}),plumeM=new THREE.MeshStandardMaterial({color:0xd8321e,roughness:.7,emissive:0x400800}),blastM=new THREE.MeshStandardMaterial({color:0x4a4d52,metalness:.55,roughness:.5}),ventM=new THREE.MeshBasicMaterial({color:0xff6a20}),visM=new THREE.MeshBasicMaterial({color:0x40e0ff});
const thM=new THREE.MeshBasicMaterial({color:0x7fd4ff,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),thW=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false});

// ---- shared helpers ----
const sph=r=>new THREE.SphereGeometry(r,16,12),cyl=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||10),bxg=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
function A(g,m,x,y,z,par,sc){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(sc)o.scale.set(sc[0],sc[1],sc[2]);par.add(o);return o}
const RX=(o,x,y,z)=>{o.rotation.set(x||0,y||0,z||0);return o},capes=[],thr=[];
const glG=new THREE.SphereGeometry(.1,8,8),glM=new THREE.MeshBasicMaterial({color:0xffffff});
function glow(par,x,y,z){const c=new THREE.Mesh(glG,glM);c.position.set(x,y,z);par.add(c)}
function mkCape(par,x,y,z,w,l,zx){const g=new THREE.Group();g.position.set(x,y,z);g.userData.zx=zx;
 if(zx){A(bxg(w,.04,l),capeM,0,0,-l/2,g);A(bxg(w+.05,.08,.08),goldM,0,0,-l,g)}else{A(bxg(w,l,.04),capeM,0,-l/2,0,g);A(bxg(w+.05,.08,.08),goldM,0,-l,0,g)}
 par.add(g);capes.push(g)}
function thruster(par,x,y,z,ax,r,list){const g=new THREE.Group();g.position.set(x,y,z);par.add(g);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(r,r*.14,8,28),thM),disc=new THREE.Mesh(new THREE.CircleGeometry(r*.9,24),thM);
 if(ax==='y'){ring.rotation.x=Math.PI/2;disc.rotation.x=Math.PI/2}
 g.add(ring,disc);
 [[r*.8,1.2,thM],[r*.4,.8,thW]].forEach(c=>{const cg=new THREE.ConeGeometry(c[0],1,12);cg.translate(0,.5,0);const m=new THREE.Mesh(cg,c[2]);m.rotation.x=ax==='y'?Math.PI:-Math.PI/2;m.userData.l=c[1];g.add(m);list.push(m)})}

// ======== character 1: الدرع الأصلي (head toward +z, back toward +y) ========
const Rot=new THREE.Group();Rot.rotation.order='YXZ';scene.add(Rot);const P=new THREE.Group();Rot.add(P);
function B(w,h,d,x,y,z,m,par){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||mat);o.position.set(x,y,z);(par||P).add(o);return o}
B(1.1,.5,1.5,0,0,0);B(.85,.14,1,0,.3,-.05,mat2);B(.95,.42,.55,0,-.02,-1.0);
const head=new THREE.Mesh(new THREE.SphereGeometry(.3,16,12),mat);head.position.set(0,.05,1.1);head.scale.z=1.15;P.add(head);
B(.3,.2,.3,0,.02,.82,mat2);
[-1,1].forEach(s=>{const sh=new THREE.Mesh(new THREE.SphereGeometry(.3,12,10),mat);sh.position.set(s*.72,0,.55);P.add(sh)});
function arm(s){const g=new THREE.Group();g.position.set(s*.72,0,.55);B(.24,.24,1.2,0,0,-.6,mat,g);B(.3,.3,.3,0,0,-1.3,mat2,g);glow(g,0,-.16,-1.35);g.rotation.y=-s*.25;P.add(g);return g}
const armL=arm(-1),armR=arm(1);
const legs1=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*.3,-.02,-1.0);B(.34,.34,1.3,0,0,-.65,mat,g);B(.38,.3,.55,0,0,-1.5,mat2,g);glow(g,0,-.1,-1.8);P.add(g);return g});
A(bxg(.1,.04,1.15),accM,0,.4,-.05,P);legs1.forEach(g=>A(bxg(.04,.04,.9),accM,0,.17,-.65,g));
A(bxg(.06,.22,.8),goldM,0,.36,1.0,P);A(new THREE.OctahedronGeometry(.13),accM,0,.33,.25,P);
[-1,1].forEach(s=>RX(A(new THREE.TorusGeometry(.34,.05,8,22),goldM,s*.72,0,.55,P),0,Math.PI/2));
[armL,armR].forEach(g=>RX(A(cyl(.18,.18,.14,12),goldM,0,0,-1.0,g),Math.PI/2));legs1.forEach(g=>RX(A(cyl(.21,.21,.1,12),goldM,0,0,-.25,g),Math.PI/2));
mkCape(P,0,.32,.5,.9,1.8,true);
legs1.forEach(g=>thruster(g,0,-.1,-1.82,'z',.26,thr));
B(1.0,.14,1.3,0,.34,.05,armW);B(.16,.16,1.0,0,.4,.05,armRd);B(.36,.1,.06,0,.14,1.45,visM);B(.07,.14,.5,0,.36,1.1,armW);
[-1,1].forEach(q=>{const sp=new THREE.Mesh(sph(.34),armW);sp.scale.set(1.1,.8,1.1);sp.position.set(q*.72,.1,.55);P.add(sp);B(.1,.1,.3,q*.72,.3,.55,armRd)});
[armL,armR].forEach(g=>{B(.34,.34,.7,0,0,-.5,armW,g);B(.36,.36,.14,0,0,-.95,armRd,g)});legs1.forEach(g=>{B(.42,.42,.8,0,0,-.7,armW,g);B(.44,.44,.16,0,0,-1.15,armRd,g)});

// ======== character 2: الدرع الحديدي (Iron Exosuit) ========
const C3=new THREE.Group(),G3=new THREE.Group();C3.rotation.x=Math.PI/2;C3.add(G3);Rot.add(C3);
A(sph(.5),suitM,0,-.2,0,G3,[1.05,.6,.72]);A(cyl(.42,.4,.6,10),suitM,0,.15,0,G3,[1,1,.66]);A(cyl(.7,.46,1.05,10),suitM,0,.85,0,G3,[1,1,.66]);A(cyl(.17,.2,.3,8),suitM,0,1.45,0,G3);
A(cyl(.84,.58,.82,8),ironM,0,.92,.06,G3,[1,1,.66]);
A(bxg(.62,.2,.3),ironM,0,.35,.3,G3);A(bxg(.56,.2,.28),ironM,0,.12,.3,G3);A(bxg(.5,.2,.26),ironM,0,-.1,.28,G3);
A(new THREE.CylinderGeometry(.2,.2,.08,6),accM,0,.98,.56,G3).rotation.x=Math.PI/2;glow(G3,0,.98,.6);A(new THREE.TorusGeometry(.26,.03,6,6),mat2,0,.98,.55,G3);
A(cyl(.5,.5,.14,10),beltM,0,-.18,0,G3,[1.08,1,.72]);A(bxg(.5,.42,.3),ironM,0,-.55,.34,G3);
[-1,1].forEach(s=>{A(bxg(.3,.34,.26),beltM,s*.62,-.28,.1,G3);A(bxg(.1,.1,.04),accM,s*.62,-.24,.24,G3);
 A(bxg(.78,.5,.8),ironM,s*1.0,1.2,0,G3);A(bxg(.6,.16,.7),ironM,s*1.02,1.5,0,G3);A(bxg(.08,.28,.5),accM,s*1.4,1.2,0,G3);
 A(sph(.09),mat2,s*1.3,1.28,.3,G3);A(sph(.09),mat2,s*1.3,1.28,-.3,G3);
 A(cyl(.1,.1,.08,10),mat2,s*.33,1.7,0,G3).rotation.z=Math.PI/2;A(sph(.04),accM,s*.38,1.7,0,G3);
 A(cyl(.09,.12,.4,8),mat2,s*.22,.3,-.6,G3);glow(G3,s*.22,.05,-.6)});
A(sph(.32),ironM,0,1.72,0,G3,[.95,1.1,1.05]);A(bxg(.38,.26,.12),suitM,0,1.7,.3,G3);A(bxg(.3,.03,.03),accM,0,1.8,.37,G3);A(bxg(.03,.2,.03),accM,.16,1.68,.36,G3);A(bxg(.03,.2,.03),accM,-.16,1.68,.36,G3);
A(bxg(.34,.12,.1),mat2,0,1.5,.3,G3);A(bxg(.06,.12,.5),mat2,0,2.02,0,G3);A(cyl(.015,.015,.7,6),mat2,-.3,2.05,-.1,G3).rotation.z=.12;
A(bxg(.8,.9,.34),suitM,0,.85,-.55,G3);A(bxg(.7,.1,.3),ironM,0,1.33,-.55,G3);A(cyl(.04,.04,.9,6),beltM,.52,1.7,-.45,G3).rotation.z=-.25;A(bxg(.16,.16,.16),ironM,.62,2.18,-.45,G3);
const arms3=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*1.0,1.0,0);
 A(cyl(.19,.16,.8,8),suitM,0,-.5,0,g);A(bxg(.42,.62,.46),ironM,s*.04,-.45,0,g);A(sph(.17),mat2,0,-.95,0,g);A(cyl(.17,.14,.8,8),suitM,0,-1.4,0,g);
 A(bxg(.46,.8,.5),ironM,0,-1.38,0,g);A(bxg(.06,.5,.3),accM,s*.24,-1.38,0,g);A(sph(.19),suitM,0,-1.95,0,g,[1,1.1,.9]);A(bxg(.26,.08,.06),accM,0,-2.02,.17,g);glow(g,0,-2.05,.1);
 if(s>0){A(cyl(.1,.13,.5,8),mat2,.32,-1.4,-.1,g);A(new THREE.CylinderGeometry(.03,.16,1.4,10,1,true),beamM,.32,-2.35,-.1,g);glow(g,.32,-2.1,-.1)}
 G3.add(g);return g});
const legs3=[-1,1].map(s=>{const g=new THREE.Group();g.position.set(s*.3,-.4,0);
 A(cyl(.25,.19,.95,8),suitM,0,-.5,0,g);A(bxg(.5,.85,.52),ironM,s*.04,-.45,.02,g);A(sph(.2),redM,0,-1.0,.08,g,[1,.9,1]);A(bxg(.1,.1,.06),accM,0,-1.0,.27,g);
 A(cyl(.2,.15,.85,8),suitM,0,-1.45,0,g);A(bxg(.44,.9,.5),redM,0,-1.45,.03,g);A(bxg(.05,.7,.06),accM,s*.2,-1.45,.2,g);A(bxg(.05,.5,.06),purpM,-s*.15,-1.45,.26,g);
 A(bxg(.46,.3,.8),mat2,0,-2.0,.14,g);A(bxg(.4,.12,.5),redM,0,-1.9,.2,g);A(bxg(.4,.04,.7),accM,0,-2.17,.14,g);glow(g,0,-2.2,.12);
 G3.add(g);return g});
[-1,1].forEach(s=>A(bxg(.64,.05,.74),goldM,s*1.02,1.6,0,G3));RX(A(new THREE.TorusGeometry(.3,.04,8,6),goldM,0,.98,.56,G3));
A(bxg(.05,.14,.56),goldM,0,2.14,-.02,G3);A(bxg(.22,.2,.06),goldM,0,-.18,.38,G3);legs3.forEach(g=>A(sph(.12),goldM,0,-1.0,.3,g));mkCape(G3,0,1.5,-.78,1.25,2.4,false);
legs3.forEach(g=>thruster(g,0,-2.2,.14,'y',.3,thr));
[0,1,2].forEach(i=>RX(A(bxg(.09,.5-i*.08,.16),plumeM,0,2.28+i*.04,-.1-i*.14,G3),-.35-i*.25));A(cyl(.52,.52,.1,10),goldM,0,-.04,0,G3,[1.08,1,.72]);
[-1,1].forEach(q=>RX(A(bxg(.4,.55,.1),ironM,q*.36,-.72,.36,G3),.15,0,q*.12));
{const bl=arms3[0];A(bxg(.78,.95,.78),blastM,0,-1.38,0,bl);[-1,1].forEach(q=>A(bxg(.1,.5,.06),ventM,q*.22,-1.38,.4,bl));A(sph(.5),blastM,-.15,.1,0,bl,[1,.8,1]);A(cyl(.2,.26,.55,8),blastM,0,-2.1,0,bl);A(bxg(.08,.3,.05),ventM,0,-2.0,.25,bl)}

// ---- skins: two-tone surfaces (primary on top/front faces, secondary on sides/under/back) ----
const SK=[{n:'الأساسي',p:0x3a4752,q:0x45c8ff},{n:'الظل',p:0x1a1c21,q:0xff4040},{n:'الثلج',p:0xdde5ee,q:0x3c82d6},{n:'الذهب',p:0x2a2210,q:0xf0bd45},{n:'الأحمر',p:0x8c1822,q:0xf0e4d0}];
SK.forEach(k=>{k.a=k.p;k.x=k.q});
const TT=[[mat,1],[mat2,.42],[suitM,.55],[redM,.95],[beltM,.6],[goldM,1.1],[capeM,.8],[armW,1.2],[armRd,.95],[plumeM,1],[blastM,.75]];
TT.forEach(([m])=>{m.userData.c2=new THREE.Color();m.onBeforeCompile=sh=>{sh.uniforms.uC2={value:m.userData.c2};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLN=normal;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLN;uniform vec3 uC2;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(uC2,diffuseColor.rgb,smoothstep(.12,.34,dot(normalize(vLN),vec3(0.,.9,.43))));')};m.needsUpdate=true});
function applySkin(i){const k=SK[i],Pc=new THREE.Color(k.p),Q=new THREE.Color(k.q),L=Q.clone().lerp(new THREE.Color(1,1,1),.25);
 TT.forEach(([m,f])=>{m.color.copy(Pc).multiplyScalar(f);m.userData.c2.copy(Q).multiplyScalar(f)});
 [accM,thM,purpM,ventM,visM,beamM].forEach(m=>m.color.copy(L));
 document.querySelectorAll('.sk').forEach((b,j)=>b.classList.toggle('sel',j===i))}

// ---- boost / surge particles ----
const N=300,pp=new Float32Array(N*3),pc=new Float32Array(N*3),pv=new Float32Array(N*3),pl=new Float32Array(N),pt=new Float32Array(N);let pi=0;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.7,map:gTex,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pts.frustumCulled=false;scene.add(pts);
function emit(x,y,z,vx,vy,vz,life,type){const i=pi++%N;pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;pv[i*3]=vx;pv[i*3+1]=vy;pv[i*3+2]=vz;pl[i]=life;pt[i]=type}
function stepParticles(dt){for(let i=0;i<N;i++){const a=Math.max(pl[i],0);if(pl[i]>0){pl[i]-=dt;pv[i*3+1]+=(pt[i]?1.8:-9)*dt;pp[i*3]+=pv[i*3]*dt;pp[i*3+1]+=pv[i*3+1]*dt;pp[i*3+2]+=pv[i*3+2]*dt}
 const f=Math.min(a,1)*(pt[i]?.7:.9);pc[i*3]=f*(pt[i]?.6:1);pc[i*3+1]=f*(pt[i]?.9:1);pc[i*3+2]=f}
 pg.attributes.position.needsUpdate=true;pg.attributes.color.needsUpdate=true}

// ---- blob shadow (shown only when the active world has ground) ----
const sc=document.createElement('canvas');sc.width=sc.height=64;
{const x=sc.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(0,0,0,.9)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64)}
const chSh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));chSh.rotation.x=-Math.PI/2;chSh.visible=false;scene.add(chSh);

// ---- speed shockwave (surge) ----
const SW=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.84,1,64),new THREE.MeshBasicMaterial({color:0xe6f6ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;scene.add(m);return{m,t:2,d:0}});
const swC=(()=>{const g=new THREE.ConeGeometry(1,1,40,1,true);g.rotateX(Math.PI/2);g.translate(0,0,-.5);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xcfeaff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;scene.add(m);return{m,t:2}})();

// ---- state ----
let yaw=0,pitch=0,roll=0,speed=0,T=0,last=performance.now(),hudT=0,sf=0,stf=0,lfK=0;
let vfx=0,vfy=0,vfz=0,vyG=0,shk=0,ovY=0,ovP=0,mode='air',landing=false,inJump=false,jp=0,fpWant=false,fpT=0,lookP=0,walkPh=0,wa=0;
let chIdx=0,menuOpen=true,boost=false,lookIdle=0,SENS=1.1,camVY=0,camVP=0,camDrag=0,lastTapT=0,lastTapX=0,lastTapY=0,lastMvT=0;
let swArmed=true,fovK=0,surgeT=0,surgeCD=0,surgeFx=0,surgeK=0,flashK=0,surgeSt='',sgShown=false,surgeW2=false;
let STK=1,INV=1,SHKK=1,CMB=true,hT2,prt=0;
const FEET=[2.85,2.6],HEADL=[1.1,1.75];
const pos=new V3(0,0,0),fwd=new V3(),camT=new V3(),look=new V3(),camRel=new V3(0,3,-9),camW=new V3(),cf=new V3(),fpE=new V3(),fpL=new V3();
cam.position.set(0,5,-8);

// ======================= world plug-in system =======================
let W=null,pendingW=null,wTok=0;
const PL={pos,get yaw(){return yaw},get pitch(){return pitch},get speed(){return speed},get mode(){return mode},get char(){return chIdx}};
const DF={THREE,scene,cam,renderer,root:null,sun:sunL,hemi,player:PL,time:()=>T,
 say:t=>say(t),env:o=>setEnv(o),registerWorld:w=>{pendingW=w},loadWorld:f=>loadWorld(f),unloadWorld:()=>unloadWorld()};
window.DF=DF;
const _t=new THREE.Vector3();
function solidPush(L,v,m){let hit=false;
 for(const s of L){const dy=s.pm?s.pm.position.y-s.pm0:0;
  if(s.t==='s'){const dx=v.x-s.x,ey=v.y-(s.y+dy),dz=v.z-s.z,d=Math.hypot(dx,ey,dz),R=s.r+m;if(d<R){if(d>1e-4){const k=R/d;v.x=s.x+dx*k;v.y=s.y+dy+ey*k;v.z=s.z+dz*k}else v.y=s.y+dy+R;hit=true}}
  else if(s.t==='y'){const y0=s.y0+dy,y1=s.y1+dy;if(v.y>y0-m&&v.y<y1+m){const dx=v.x-s.x,dz=v.z-s.z,d=Math.hypot(dx,dz),R=s.r+m,eR=R-d;if(eR>0){const eT=y1+m-v.y,eB=v.y-(y0-m),e=Math.min(eR,eT,eB);if(e===eT)v.y=y1+m;else if(e===eB)v.y=y0-m;else if(d>1e-4){v.x=s.x+dx*R/d;v.z=s.z+dz*R/d}else v.x+=R;hit=true}}}
  else if(s.t==='b'){if(v.y>-m&&v.y<s.h+m){const dx=v.x-s.x,dz=v.z-s.z,ex=s.r+m-Math.abs(dx),ez=s.r+m-Math.abs(dz);if(ex>0&&ez>0){const eT=s.h+m-v.y,e=Math.min(ex,ez,eT);if(e===eT)v.y=s.h+m;else if(ex<ez)v.x+=Math.sign(dx||1)*ex;else v.z+=Math.sign(dz||1)*ez;hit=true}}}
  else if(s.t==='t'){const dx=v.x-s.x,ey=v.y-s.y,dz=v.z-s.z,dn=dx*s.nx+ey*s.ny+dz*s.nz,px=dx-s.nx*dn,py=ey-s.ny*dn,pz=dz-s.nz*dn,pl=Math.hypot(px,py,pz)||1e-4,cx=px/pl*s.R,cy=py/pl*s.R,cz=pz/pl*s.R,fx=dx-cx,fy=ey-cy,fz=dz-cz,d=pl<1e-3?1e9:Math.hypot(fx,fy,fz),R=s.r+m;if(d<R){if(d>1e-4){const k=R/d;v.x=s.x+cx+fx*k;v.y=s.y+cy+fy*k;v.z=s.z+cz+fz*k}else{v.x=s.x+cx+px/pl*R;v.y=s.y+cy+py/pl*R;v.z=s.z+cz+pz/pl*R}hit=true}}
 }return hit}
const wGround=(x,z)=>{if(!W||!W.groundH)return null;try{const S=W.S||1,h=W.groundH(x/S,z/S);return(h==null||!isFinite(h))?null:h*S}catch(e){worldFail(e);return null}};
const wPush=(v,m,low)=>{if(!W||!W.sol)return false;try{const S=W.S||1;_t.copy(v).multiplyScalar(1/S);const h=solidPush(W.sol,_t,m/S);if(h)v.copy(_t).multiplyScalar(S);return h}catch(e){worldFail(e);return false}};
function worldFail(e){console.error(e);unloadWorld();say('⚠ خطأ في العالم - تمت العودة إلى الفراغ')}
function unloadWorld(){
 const w=W;W=null;
 if(w&&w.dispose){try{w.dispose(DF)}catch(e){console.error(e)}}
 if(DF.root){DF.root.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(q=>{if(q.map)q.map.dispose();q.dispose()})});scene.remove(DF.root);DF.root=null}
 setEnv(ENV0);document.body.classList.add('noground');
 if(mode==='ground'||landing){mode='air';landing=false;vyG=0;inJump=false}
 setModeUI();const wc=$('wcur');if(wc)wc.textContent='فراغ'}
function placeAt(x,y,z,yw){pos.set(x,y,z);yaw=yw||0;pitch=0;roll=0;speed=0;vfx=vfy=vfz=0;vyG=0;mode='air';landing=false;inJump=false;sf=0;ovY=ovP=0;camVY=camVP=0;camRel.set(0,3,-9);cam.position.copy(pos).add(camRel);setModeUI()}
function activate(w){
 DF.root=new THREE.Group();scene.add(DF.root);W=w;const S=w.S||1;w.S=S;DF.S=S;DF.root.scale.setScalar(S);
 try{
  if(w.build)w.build(DF);
  setEnv(Object.assign({},ENV0,w.env||{},{density:((w.env&&w.env.density)||ENV0.density)/S}));
  const s=w.spawn||{},x=(s.x||0)*S,z=(s.z||0)*S,g=wGround(x,z);
  placeAt(x,s.y!=null?s.y*S:(g!==null?g+FEET[chIdx]+8:0),z,s.yaw||0);
 }catch(e){worldFail(e);return}
 document.body.classList.toggle('noground',!w.groundH);
 $('wcur').textContent=w.name||'عالم';setModeUI()}
function loadWorld(f){
 unloadWorld();pendingW=null;const tok=++wTok;if(!f)return;
 if(window.DF_INLINE&&DF_INLINE[f]){try{DF_INLINE[f]()}catch(e){console.error(e)}if(pendingW){const w=pendingW;pendingW=null;activate(w)}else say('⚠ هذا الملف لا يسجّل عالماً - البقاء في الفراغ');return}
 const s=document.createElement('script');s.src=f;
 s.onload=()=>{s.remove();if(tok!==wTok)return;if(pendingW){const w=pendingW;pendingW=null;activate(w)}else say('⚠ هذا الملف لا يسجّل عالماً - البقاء في الفراغ')};
 s.onerror=()=>{s.remove();if(tok===wTok)say('⚠ تعذّر تحميل ملف العالم - البقاء في الفراغ')};
 document.head.appendChild(s)}

// ======================= modes, ui helpers =======================
function say(t){const h=$('hint');h.textContent=t;h.style.opacity=1;clearTimeout(hT2);hT2=setTimeout(hideHint,2600)}
function hideHint(){$('hint').style.opacity=0}setTimeout(hideHint,7000);
function setModeUI(){const g=mode==='ground';$('mode').textContent=g?'أرض':landing?'هبوط…':'جو';$('boost').textContent=g?'جري':'تسارع';document.body.classList.toggle('air',!g)}
function modeToggle(){if(menuOpen||!W||!W.groundH)return;
 if(mode==='ground'){mode='air';pitch=.45;speed=Math.max(speed,15)}
 else if(landing)landing=false;
 else if(wGround(pos.x,pos.z)!==null){landing=true;say('هبوط محسوب: انحدار بزاوية ثم تسوية قبل اللمس')}
 else say('لا توجد أرض تحت الشخصية');
 setModeUI()}
function camToggle(){if(menuOpen)return;fpWant=!fpWant;$('camb').textContent=fpWant?'منظور: أول':'منظور: ثالث'}
function pick(i){chIdx=i;P.visible=i===0;C3.visible=i===1;document.querySelectorAll('.card').forEach(c=>c.classList.toggle('sel',+c.dataset.i===i))}
function doJump(){if(menuOpen)return;
 if(mode==='ground'){if(!inJump){vyG=30;shk=Math.max(shk,.08)}else{mode='air';pitch=.35;vyG=0;speed=Math.max(speed,48);setModeUI()}}}
function shockwave(){SW.forEach((w,i)=>{w.t=0;w.d=i*.13;w.m.position.set(pos.x+fwd.x*2.5,pos.y+fwd.y*2.5,pos.z+fwd.z*2.5);w.m.lookAt(pos.x+fwd.x*10,pos.y+fwd.y*10,pos.z+fwd.z*10)});swC.t=0;fovK=1;shk=Math.max(shk,.55);
 for(let i=0;i<46;i++){let a=rr()*2,b=rr()*2,c=rr()*2;const d=a*fwd.x+b*fwd.y+c*fwd.z;a-=d*fwd.x;b-=d*fwd.y;c-=d*fwd.z;const l=Math.hypot(a,b,c)||1,v=18+Math.random()*30;emit(pos.x+fwd.x*2,pos.y+fwd.y*2,pos.z+fwd.z*2,a/l*v,b/l*v,c/l*v,.9,0)}}
function swStep(dt){for(const w of SW){if(w.t>=1){w.m.visible=false;continue}if(w.d>0){w.d-=dt;w.m.visible=false;continue}w.t+=dt/.65;const k=Math.min(w.t,1),e=1-Math.pow(1-k,3);w.m.visible=true;w.m.scale.setScalar(1+e*22);w.m.material.opacity=.85*Math.pow(1-k,1.6)}
 if(swC.t<1){swC.t+=dt/.5;const k=Math.min(swC.t,1),r=1.5+k*5;swC.m.visible=true;swC.m.position.set(pos.x+fwd.x*3,pos.y+fwd.y*3,pos.z+fwd.z*3);swC.m.lookAt(pos.x+fwd.x*10,pos.y+fwd.y*10,pos.z+fwd.z*10);swC.m.scale.set(r,r,5+k*9);swC.m.material.opacity=.55*(1-k)}else swC.m.visible=false;
 fovK*=Math.exp(-5*dt);
 if(!menuOpen){const th=165;if(swArmed&&speed>th&&mode!=='ground'){swArmed=false;shockwave()}else if(!swArmed&&speed<th*.62)swArmed=true}}
const sgB=$('surge'),slE=$('sl'),flE=$('fl');
function surgeGo(){if(menuOpen)return;
 if(surgeT>0){surgeT=0;surgeFx=0;return}
 surgeT=1e9;surgeFx=2;surgeW2=false;flashK=1;swArmed=false;shockwave();fovK=Math.max(fovK,1.6);shk=Math.max(shk,.9);try{navigator.vibrate&&navigator.vibrate([25,30,60])}catch(_){}}
function surgeStep(dt){if(menuOpen){surgeT=0;surgeFx=0}
 if(surgeFx>0){surgeFx-=dt;shk=Math.max(shk,.2);if(!surgeW2&&surgeFx<=1){surgeW2=true;shockwave()}
  for(let i=0;i<5;i++)emit(pos.x+rr()*5,pos.y+rr()*5,pos.z+rr()*5,-fwd.x*speed*.5,-fwd.y*speed*.5,-fwd.z*speed*.5,.5,1)}
 surgeK+=((surgeFx>0?1:0)-surgeK)*Math.min(1,(surgeFx>0?10:3)*dt);flashK*=Math.exp(-6*dt);
 slE.style.opacity=(surgeK*.9).toFixed(2);flE.style.opacity=(flashK*.55).toFixed(2);
 const st=surgeT>0?'إيقاف':'اندفاع';if(st!==surgeSt){surgeSt=st;sgB.textContent=st;sgB.classList.toggle('on',surgeT>0)}}

// ======================= input =======================
const S={x:0,y:0},K={};
const st=$('stick'),kn=$('knob');let sid=null;
function mv(e){const r=st.getBoundingClientRect(),R=r.width/2;let dx=e.clientX-(r.left+R),dy=e.clientY-(r.top+R);const m=Math.hypot(dx,dy);if(m>R){dx*=R/m;dy*=R/m}S.x=dx/R;S.y=-dy/R;{const q=r.width/(st.offsetWidth||r.width);kn.style.transform=`translate(${dx/q}px,${dy/q}px)`}}
st.addEventListener('pointerdown',e=>{sid=e.pointerId;st.setPointerCapture(e.pointerId);mv(e);hideHint()});
st.addEventListener('pointermove',e=>{if(e.pointerId===sid)mv(e)});
const rel=e=>{if(e.pointerId===sid){sid=null;S.x=S.y=0;kn.style.transform=''}};
st.addEventListener('pointerup',rel);st.addEventListener('pointercancel',rel);
const bb=$('boost');bb.addEventListener('pointerdown',e=>{e.preventDefault();boost=!boost;bb.classList.toggle('on',boost)});   // tap to latch
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(menuOpen)return;K[e.code]=1;hideHint();
 if(e.repeat)return;if(e.code==='KeyG')modeToggle();if(e.code==='KeyV')camToggle();if(e.code==='KeyJ')doJump();if(e.code==='KeyE')surgeGo()});
addEventListener('keyup',e=>{K[e.code]=0});
addEventListener('blur',()=>{boost=false;bb.classList.remove('on');S.x=S.y=0;Object.keys(K).forEach(k=>K[k]=0)});
$('mode').addEventListener('pointerdown',e=>{e.preventDefault();modeToggle()});$('camb').addEventListener('pointerdown',e=>{e.preventDefault();camToggle()});
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();doJump()});sgB.addEventListener('pointerdown',e=>{e.preventDefault();surgeGo()});
function lookBy(dx,dy){if(menuOpen)return;const k=SENS;lookIdle=0;
 if(mode==='ground'){yaw-=dx*.0055*k;lookP=clamp(lookP-dy*INV*.0045*k,-1.1,1.1)}
 else{const a=-dx*.0058*k,b=-dy*INV*.0046*k;ovY+=a;ovP=clamp(ovP+b,-1.0,1.25);const n=performance.now(),dm=Math.max(8,n-lastMvT)/1000;lastMvT=n;camVY+=(a/dm-camVY)*.4;camVP+=(b/dm-camVP)*.4}}   // orbit camera: drag = free orbit with flick inertia
{const cv=renderer.domElement;let dgp=null,lx=0,ly=0;cv.style.touchAction='none';
 cv.addEventListener('pointerdown',e=>{if(dgp===null){dgp=e.pointerId;lx=e.clientX;ly=e.clientY;camDrag=1;camVY=camVP=0;const n=performance.now();lastMvT=n;
  if(!menuOpen&&n-lastTapT<300&&Math.hypot(e.clientX-lastTapX,e.clientY-lastTapY)<40){ovY=ovP=0;camVY=camVP=0;lookIdle=9}   // double tap = snap camera behind
  lastTapT=n;lastTapX=e.clientX;lastTapY=e.clientY}});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==dgp)return;lookBy(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY});
 const up=e=>{if(e.pointerId===dgp){dgp=null;camDrag=0}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
$('mbtn').addEventListener('click',()=>{fpWant=false;$('camb').textContent='منظور: ثالث'});
$('go').onclick=()=>{menuOpen=false;document.body.classList.remove('m');hideHint()};
$('mbtn').onclick=()=>{menuOpen=true;speed=0;boost=false;sf=0;S.x=S.y=0;sid=null;Object.keys(K).forEach(k=>K[k]=0);kn.style.transform='';bb.classList.remove('on');document.body.classList.add('m')};

// ======================= main loop =======================
function resize(){renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
function frame(now){requestAnimationFrame(frame);
const dt=Math.min((now-last)/1000,.05);last=now;T+=dt;
const FOL=!!(window.DFFOL&&DFFOL.on);
const ix=(menuOpen||FOL)?0:clamp(S.x*STK+(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),-1,1);
const iy=(menuOpen||FOL)?0:clamp(S.y+(K.ArrowUp||K.KeyW?1:0)-(K.ArrowDown||K.KeyS?1:0),-1,1);
const bst=FOL?boost:(boost||K.ShiftLeft||K.Space);if(bst&&!menuOpen&&!sgShown){sgShown=true;document.body.classList.add('sg')}
if(W&&W.update){try{W.update(dt,T,DF)}catch(e){worldFail(e)}}
const gm=mode==='ground',cmb=CMB&&!menuOpen&&!landing,ft=FEET[chIdx];
yaw-=(cmb?0:ix)*(gm?1.7:1.5*clamp(1.2-(speed-54)/570,.4,1.2)*(landing?1.3:1))*dt;
if(cmb){const d=ovY*Math.min(1,9*dt);yaw+=d;ovY-=d}
if(gm){pitch=0;prt=0}
else{prt+=((cmb?0:iy)*1.25*clamp(1.2-(speed-54)/660,.45,1.2)-prt)*Math.min(1,8*dt);pitch+=prt*dt;
 if(landing){prt=0;if(wGround(pos.x,pos.z)===null)landing=false}
 if(cmb){const dp2=ovP*Math.min(1,9*dt);pitch+=dp2;ovP-=dp2}pitch=clamp(pitch,-1.5,1.5)}
let tgt=menuOpen?0:(bst?240:54);
if(gm)tgt=menuOpen?0:iy*(iy<0?15:(bst?144:30));
else if(landing)tgt=0;if(cmb&&!gm)tgt=iy*(iy<0?30:(bst?186:66));
if(surgeT>0&&!menuOpen&&!landing&&!(gm&&iy<0))tgt=gm?315:525;speed+=(tgt-speed)*Math.min(1,(surgeT>0?6.5:(gm?4:2.2))*dt);
sf+=((gm?1:(landing?lfK:0))-sf)*Math.min(1,4*dt);
const pe=pitch,cp=Math.cos(pe);fwd.set(Math.sin(yaw)*cp,Math.sin(pe),Math.cos(yaw)*cp);
const ox=pos.x,oz=pos.z,oy=pos.y;
if(gm){pos.addScaledVector(fwd,speed*dt);vfx=fwd.x*speed;vfy=0;vfz=fwd.z*speed}
else if(landing){const sh=wGround(pos.x,pos.z),h=Math.max(0,pos.y-ft-(sh===null?pos.y-ft:sh)),fl=h<18,g0=Math.hypot(vfx,vfz);   // computed approach: descent angle from height, flare near the ground
 const gs=g0+(Math.max(6,(fl?9:(h>60?42:30))*(1+.6*iy))+(bst?24:0)-g0)*Math.min(1,(fl?1.1:.7)*dt),gam=clamp(.12+h*.0045,.12,.62),vt=fl?-Math.max(1.4,h*.28):-Math.tan(gam)*Math.max(gs,20);
 vfy+=(vt-vfy)*Math.min(1,2.6*dt);vfx=Math.sin(yaw)*gs;vfz=Math.cos(yaw)*gs;speed=gs;
 pitch+=((Math.atan2(vfy,Math.max(gs,1))+(fl?.2*(1-h/18):0))-pitch)*Math.min(1,3.5*dt);lfK=clamp(1-h/20,0,1);
 pos.x+=vfx*dt;pos.y+=vfy*dt;pos.z+=vfz*dt}
else{const ka=Math.min(1,(5-3.4*clamp((speed-54)/480,0,1))*dt);vfx+=(fwd.x*speed-vfx)*ka;vfy+=(fwd.y*speed-vfy)*ka;vfz+=(fwd.z*speed-vfz)*ka;pos.x+=vfx*dt;pos.y+=vfy*dt;pos.z+=vfz*dt}
stf+=((cmb?ix*(bst?102:66):0)-stf)*Math.min(1,7*dt);if(Math.abs(stf)>.05){pos.x-=Math.cos(yaw)*stf*dt;pos.z+=Math.sin(yaw)*stf*dt}
{const ex=pos.x,ey=pos.y,ez=pos.z,sd=Math.hypot(ex-ox,ey-oy,ez-oz),ns=Math.max(1,Math.min(60,Math.ceil(sd/3)));let hitW=false;
 for(let i=1;i<=ns&&!hitW;i++){const k=i/ns;pos.set(ox+(ex-ox)*k,oy+(ey-oy)*k,oz+(ez-oz)*k);if(wPush(pos,.55,pos.y-(gm?ft-.4:1.6)))hitW=true}
 if(hitW)speed*=.6;
 let sh=wGround(pos.x,pos.z);
 if(gm){
  if(sh===null){pos.x=ox;pos.z=oz;speed*=.2;sh=wGround(pos.x,pos.z)}   // edge of the ground: blocked
  if(sh===null){mode='air';vyG=0;inJump=false;setModeUI()}            // no ground at all here: take off
  else{const tg=sh+ft;inJump=pos.y>tg+.35;
   if(pos.y>tg+.05||vyG>0){vyG=Math.max(vyG-32*dt,-160);pos.y+=vyG*dt;if(pos.y<=tg){if(vyG<-40)shk=Math.min(1,Math.abs(vyG)/120);pos.y=tg;vyG=0}}else{pos.y+=(tg-pos.y)*Math.min(1,14*dt);vyG=0}}}   // walking: stays on the surface
 else if(sh!==null){const fl=landing?sh+ft:sh+ft*.6;if(pos.y<fl){pos.y=fl;if(pitch<0)pitch*=.5}
  if(landing&&pos.y-ft<=sh+.3){shk=Math.min(1,Math.abs(vfy)/120);mode='ground';landing=false;inJump=false;pitch=0;vyG=0;speed=Math.min(Math.hypot(vfx,vfz),36);vfx=vfy=vfz=0;setModeUI()}}}
roll+=(ix*(.45+.5*clamp(speed/360,0,1))-roll)*Math.min(1,4*dt);
if(FOL){try{DFFOL.apply(dt)}catch(e){console.error(e);DFFOL.stop()}}   // وضع التتبّع (يُعرَّف في modules/online.js)
Rot.position.set(pos.x,pos.y+(gm?Math.abs(Math.sin(walkPh))*.1*wa:sf*Math.sin(T*1.8)*.07),pos.z);
const lean=gm?clamp(speed/144,0,1)*.26:0,bp=pitch*(1-sf)+sf*Math.PI/2-lean*sf;Rot.rotation.set(-bp,yaw,roll*(1-sf));
// ---- animation (arms, legs, capes, thrusters) ----
const sw=Math.sin(T*6)*.02;armL.rotation.y=.25+sw;armR.rotation.y=-.25-sw;arms3[0].rotation.z=-(.18+sw);arms3[1].rotation.z=.18+sw;
walkPh+=Math.min(Math.abs(speed),gm?22:14)*dt*.9;wa+=((gm&&!menuOpen?Math.min(Math.abs(speed)/5,1):0)-wa)*Math.min(1,8*dt);
jp+=((inJump&&gm?1:0)-jp)*Math.min(1,10*dt);const wsw=Math.sin(walkPh)*wa*(.75+lean*1.4);
legs1[0].rotation.x=wsw;legs1[1].rotation.x=-wsw;legs3[0].rotation.x=wsw;legs3[1].rotation.x=-wsw;[legs1,legs3].forEach(L=>{L[0].rotation.x-=jp*.7;L[1].rotation.x+=jp*.35});
armL.rotation.x=-wsw*.6;armR.rotation.x=wsw*.6;arms3[0].rotation.x=-wsw*.6-jp*.8;arms3[1].rotation.x=wsw*.6;
{const kk=clamp(Math.abs(speed)/180,0,1);capes.forEach((c,i)=>{c.rotation.x=.1+kk*.6+Math.sin(T*7+i*2)*.05*(.4+kk)});
 const th=(gm?Math.min(Math.abs(speed)/150,1)*.5:.35+Math.min(speed/210,1.2))+(bst&&!menuOpen?.6:0)+surgeK*1.4;thr.forEach(c=>{c.scale.y=c.userData.l*(.2+th*.9+Math.random()*.1)})}

// ---- camera: orbit (drag = free orbit with inertia; after a pause it swings back behind; double tap = snap behind) ----
if(camDrag)lookIdle=0;lookIdle+=dt;
fpT+=((fpWant?1:0)-fpT)*Math.min(1,5*dt);
if(!camDrag&&!menuOpen){ovY+=camVY*dt;ovP=clamp(ovP+camVP*dt,-1.0,1.25);const f=Math.exp(-5*dt);camVY*=f;camVP*=f}
if(menuOpen){ovY*=Math.exp(-3*dt);ovP*=Math.exp(-3*dt);camVY=camVP=0}
else if(!gm&&lookIdle>1.8&&Math.abs(speed)>4&&fpT<.5){ovY=Math.atan2(Math.sin(ovY),Math.cos(ovY));const rk=1-Math.exp(-(1.1+Math.min(Math.abs(speed)/480,1)*2.4)*dt);ovY-=ovY*rk;ovP-=ovP*rk}
const cyw=yaw+ovY,cvp=clamp((gm?lookP:pe)+ovP,-1.45,1.45),cvc=Math.cos(cvp);
cf.set(Math.sin(cyw)*Math.cos(cvp*.5),Math.sin(cvp*.5),Math.cos(cyw)*Math.cos(cvp*.5));
const camSpf=Math.min(Math.abs(speed)/360,1),uh=2.4;
const camDist=(cmb?6.2:8)+camSpf*2.5+(bst&&!gm?1.5:0)+surgeK*4;
camT.copy(pos).addScaledVector(cf,-camDist);camT.y+=uh;
{const hl=HEADL[chIdx];fpE.set(pos.x+Math.cos(bp)*Math.sin(yaw)*hl+Math.sin(yaw)*.3,pos.y+Math.sin(bp)*hl+.05,pos.z+Math.cos(bp)*Math.cos(yaw)*hl+Math.cos(yaw)*.3)}
camT.lerp(fpE,fpT);
camW.copy(camT).sub(pos);camRel.lerp(camW,1-Math.exp(-(7+14*fpT)*dt));cam.position.copy(pos).add(camRel);   // smoothed relative to the subject: no stretch at high speed
{const gc2=wGround(cam.position.x,cam.position.z);if(gc2!==null)cam.position.y=Math.max(cam.position.y,gc2+1.2);wPush(cam.position,.5,cam.position.y-.4)}
cam.position.y+=Math.sin(T*70)*shk*.5*SHKK;shk*=Math.exp(-7*dt);
const camLead=4+camSpf*3;
look.set(pos.x+Math.sin(cyw)*cvc*camLead,pos.y+uh*.45+Math.sin(cvp)*camLead,pos.z+Math.cos(cyw)*cvc*camLead);
fpL.set(cam.position.x+Math.sin(cyw)*cvc*10,cam.position.y+Math.sin(cvp)*10,cam.position.z+Math.cos(cyw)*cvc*10);
look.lerp(fpL,fpT);cam.lookAt(look);cam.updateMatrixWorld();
Rot.visible=fpT<.5;
{const gh=wGround(pos.x,pos.z),alt=gh===null?999:pos.y-ft-gh;chSh.visible=gh!==null&&alt<45;if(chSh.visible){chSh.position.set(pos.x,gh+.14,pos.z);const sz=2.4+Math.max(alt,0)*.08;chSh.scale.set(sz,sz,1);chSh.material.opacity=.55/(1+Math.max(alt,0)*.07)}}
const fvT=(bst?76:65)+fovK*14+surgeK*16+camSpf*5+fpT*6+(landing?Math.min(Math.abs(vfy)/160,1)*8:0);cam.fov+=(fvT-cam.fov)*Math.min(1,3*dt);cam.updateProjectionMatrix();
skyM.position.copy(cam.position);
swStep(dt);surgeStep(dt);dustStep();
// ---- boost trail ----
if(bst&&!menuOpen&&Math.abs(speed)>10){for(let i=0;i<2;i++)emit(pos.x-fwd.x*2.8+rr()*.8,pos.y-fwd.y*2.8+rr()*.8,pos.z-fwd.z*2.8+rr()*.8,-fwd.x*speed*.2,-fwd.y*speed*.2,-fwd.z*speed*.2,.5,1)}
stepParticles(dt);
hudT+=dt;if(hudT>.2){hudT=0;$('sp').textContent=Math.round(landing?Math.abs(vfy):Math.abs(speed))+' م/ث';const g2=wGround(pos.x,pos.z);$('dp').textContent=gm?'على الأرض':g2!==null?'ارتفاع '+Math.round(pos.y-ft-g2)+' م':'فراغ لا نهائي'}
renderer.render(scene,cam)}

// ======================= menu, settings (saved), on-screen layout editor =======================
const SETK='dfSet2',DEF={sens:1.1,stk:1,inv:0,shake:1,q:2,glb:1,cmb:1,lay:{},world:''};
let CFG=JSON.parse(JSON.stringify(DEF));
try{Object.assign(CFG,JSON.parse(localStorage.getItem(SETK)||'{}'))}catch(_){}
const saveCfg=()=>{try{localStorage.setItem(SETK,JSON.stringify(CFG))}catch(_){}};
const EL=[['stick','العصا'],['boost','تسارع / جري'],['jump','قفز'],['surge','اندفاع'],['mode','طيران / جري'],['camb','المنظور'],['mbtn','القائمة 📜'],['cmb','وضع القتال']];
function applyLay1(id){const e=$(id),l=CFG.lay[id]||{x:0,y:0,s:1},sc2=(l.s||1)*CFG.glb;e.style.translate=(l.x||l.y)?l.x+'px '+l.y+'px':'';e.style.scale=sc2===1?'':sc2}
function applyLay(){EL.forEach(([id])=>applyLay1(id))}
function clampEl(id){const e=$(id),r=e.getBoundingClientRect(),l=CFG.lay[id];if(!l)return;let dx=0,dy=0;if(r.left<0)dx=-r.left;else if(r.right>innerWidth)dx=innerWidth-r.right;if(r.top<0)dy=-r.top;else if(r.bottom>innerHeight)dy=innerHeight-r.bottom;if(dx||dy){l.x=Math.round(l.x+dx);l.y=Math.round(l.y+dy);applyLay1(id)}}
function updCmb(){const b=$('cmb');b.textContent=CMB?'🎯 قتال':'✈ حر';b.classList.toggle('on',CMB)}
function applyCfg(){SENS=+CFG.sens;STK=+CFG.stk;INV=CFG.inv?-1:1;CMB=!!CFG.cmb;updCmb();SHKK=CFG.shake?1:0;renderer.setPixelRatio(Math.min(devicePixelRatio||1,[1,1.25,1.75][CFG.q]));resize();applyLay()}
const SL2=[['sSens','vSens','sens'],['sStk','vStk','stk'],['sGlb','vGlb','glb']],TGS={tInv:['inv','عكس اتجاه التحكم الرأسي'],tShake:['shake','اهتزاز الشاشة']};
function syncUI(){SL2.forEach(([a,v,k])=>{$(a).value=CFG[k];$(v).textContent=(+CFG[k]).toFixed(2)});
 for(const id in TGS){const k=TGS[id][0];$(id).textContent=TGS[id][1]+': '+(CFG[k]?'مفعّل':'متوقف');$(id).classList.toggle('on',!!CFG[k])}
 document.querySelectorAll('.qb').forEach(b=>b.classList.toggle('sel',+b.dataset.q===CFG.q));
 document.querySelectorAll('.sc').forEach(b=>b.classList.toggle('sel',Math.abs(+b.dataset.s-CFG.sens)<.01))}
SL2.forEach(([a,v,k])=>{$(a).addEventListener('input',()=>{CFG[k]=+$(a).value;$(v).textContent=(+CFG[k]).toFixed(2);applyCfg();document.querySelectorAll('.sc').forEach(b=>b.classList.remove('sel'))});$(a).addEventListener('change',saveCfg)});
for(const id in TGS)$(id).addEventListener('click',()=>{const k=TGS[id][0];CFG[k]=CFG[k]?0:1;applyCfg();saveCfg();syncUI()});
document.querySelectorAll('.qb').forEach(b=>b.addEventListener('click',()=>{CFG.q=+b.dataset.q;applyCfg();saveCfg();syncUI()}));
document.querySelectorAll('.sc').forEach(b=>b.addEventListener('click',()=>{CFG.sens=+b.dataset.s;applyCfg();saveCfg();syncUI()}));
$('bReset').addEventListener('click',()=>{const w=CFG.world;CFG=JSON.parse(JSON.stringify(DEF));CFG.world=w;applyCfg();saveCfg();syncUI()});
function showPg(id){document.querySelectorAll('#menu .pg').forEach(p=>p.classList.toggle('on',p.id===id));$('menu').scrollTop=0}
document.querySelectorAll('[data-pg]').forEach(b=>b.addEventListener('click',()=>showPg(b.dataset.pg)));
$('mbtn').addEventListener('click',()=>{showPg('pgM');syncUI()});
document.querySelectorAll('.card').forEach(c=>c.onclick=()=>pick(+c.dataset.i));
SK.forEach((k,i)=>{const b=document.createElement('button');b.className='sk'+(i?'':' sel');b.title=k.n;b.style.background='linear-gradient(135deg,#'+hx(k.a)+' 50%,#'+hx(k.x)+' 50%)';b.onclick=()=>applySkin(i);$('skins').appendChild(b)});
// world picker: the list comes from the optional worlds.js manifest, so adding a world never touches this file
function chooseWorld(f){CFG.world=f||'';saveCfg();loadWorld(f);showPg('pgM')}
{const L=$('wlist'),add=(n,f)=>{const b=document.createElement('button');b.className='big wi';b.textContent=n;b.onclick=()=>chooseWorld(f);L.appendChild(b)};
 add('🌌 فراغ لا نهائي (بدون عالم)','');(window.DF_WORLDS||[]).forEach(w=>add('🌍 '+w.n,w.f));
 $('wgo').onclick=()=>{const f=$('wfile').value.trim();if(f)chooseWorld(f)}}
// layout editor: drag any control, pick it, resize it with the slider
const edp=document.createElement('div');edp.id='edp';edp.innerHTML='<b id="edn"></b><div style="font-size:11px;opacity:.7;margin:4px 0">اسحب العنصر لتحريكه · اضغط عليه لاختياره</div><input type="range" id="eds" min=".5" max="1.8" step=".05"><div><button id="edr">إعادة هذا العنصر</button><button id="eda">إعادة الكل</button><button id="edx">حفظ ✓</button></div>';document.body.appendChild(edp);
let edSel=null,edDrag=null;
function edPick(id){edSel=id;EL.forEach(([i])=>$(i).classList.toggle('ed-sel',i===id));$('edn').textContent=EL.find(q=>q[0]===id)[1];$('eds').value=(CFG.lay[id]&&CFG.lay[id].s)||1}
$('bEdit').addEventListener('click',()=>{document.body.classList.add('ed');EL.forEach(([id])=>$(id).classList.add('ed-el'));edPick('boost')});
$('eds').addEventListener('input',()=>{const l=CFG.lay[edSel]=CFG.lay[edSel]||{x:0,y:0,s:1};l.s=+$('eds').value;applyLay1(edSel)});
$('eds').addEventListener('change',()=>clampEl(edSel));
$('edr').addEventListener('click',()=>{delete CFG.lay[edSel];applyLay1(edSel);$('eds').value=1});
$('eda').addEventListener('click',()=>{CFG.lay={};applyLay();$('eds').value=1});
$('edx').addEventListener('click',()=>{document.body.classList.remove('ed');EL.forEach(([id])=>{$(id).classList.remove('ed-el','ed-sel')});saveCfg();showPg('pgS')});
document.addEventListener('pointerdown',e=>{if(!document.body.classList.contains('ed'))return;if(e.target.closest&&e.target.closest('#edp'))return;const el=e.target.closest&&e.target.closest('.ed-el');if(!el)return;e.preventDefault();e.stopPropagation();edPick(el.id);const l=CFG.lay[el.id]=CFG.lay[el.id]||{x:0,y:0,s:1};edDrag={id:el.id,pid:e.pointerId,x0:e.clientX,y0:e.clientY,lx:l.x,ly:l.y}},true);
addEventListener('pointermove',e=>{if(!edDrag||e.pointerId!==edDrag.pid)return;const l=CFG.lay[edDrag.id];l.x=Math.round(edDrag.lx+e.clientX-edDrag.x0);l.y=Math.round(edDrag.ly+e.clientY-edDrag.y0);applyLay1(edDrag.id)});
const edUp=e=>{if(edDrag&&e.pointerId===edDrag.pid){clampEl(edDrag.id);edDrag=null}};addEventListener('pointerup',edUp);addEventListener('pointercancel',edUp);
addEventListener('resize',()=>EL.forEach(([id])=>clampEl(id)));   // after rotating the phone keep every control on screen
$('cmb').addEventListener('pointerdown',e=>{e.preventDefault();CFG.cmb=CFG.cmb?0:1;applyCfg();saveCfg();say(CFG.cmb?'وضع القتال: العصا تنزلق جانبياً والجسم يتبع الكاميرا':'طيران حر: العصا توجّه الجسم')});

// ======================= boot =======================
pick(0);applySkin(0);applyCfg();syncUI();
addEventListener('error',e=>{const h=$('hint');h.style.opacity=1;h.style.top='12%';h.textContent='خطأ: '+e.message});
{const q=new URLSearchParams(location.search).get('world'),ok=f=>!!f&&((window.DF_INLINE&&DF_INLINE[f])||(window.DF_WORLDS||[]).some(w=>w.f===f));if(CFG.world&&!ok(CFG.world)){CFG.world='';saveCfg()}const w0=ok(q)?q:CFG.world;if(w0)loadWorld(w0)}   // no world selected = the void
requestAnimationFrame(frame);
