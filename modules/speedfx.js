/* =====================================================================
   نظام مؤثرات السرعة الخارقة (Anime Super Speed VFX)
   1) هالة كهربائية  2) صور شبحية  3) موجات صدمية  4) غبار وأوراق وشرارات
   (الذيل في وحدة DFTrail). كل شيء مرتبط بسرعة الشخصية واتجاهها الحقيقيين.
   ===================================================================== */
const DFVfx=(function(){
const rn=Math.random,PI2=Math.PI*2,rs=()=>rn()*2-1,tA=new V3(),tB=new V3(),tC=new V3(),Z3=new V3(0,0,1);
function rdir(o){let x,y,z,l;do{x=rs();y=rs();z=rs();l=x*x+y*y+z*z}while(l>1||l<.04);l=Math.sqrt(l);o.set(x/l,y/l,z/l);return o}
/* ---------- مجمّع جسيمات (إضافي للشرر / عادي للغبار) ---------- */
const PV='attribute vec3 aC;attribute float aSz;attribute float aA;uniform float uPx;varying vec3 vC;varying float vA;void main(){vC=aC;vA=aA;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(aSz*uPx/max(-mv.z,.6),120.);gl_Position=projectionMatrix*mv;}';
const PF='varying vec3 vC;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(vC,pow(1.-r,1.4)*vA);}';
function Pool(N,add){
 const P=new Float32Array(N*3),C=new Float32Array(N*3),Z=new Float32Array(N),A=new Float32Array(N),Vv=new Float32Array(N*3),Lf=new Float32Array(N),Mx=new Float32Array(N),S0=new Float32Array(N),Gr=new Float32Array(N),Dr=new Float32Array(N);let ix=0;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aC',new THREE.BufferAttribute(C,3));g.setAttribute('aSz',new THREE.BufferAttribute(Z,1));g.setAttribute('aA',new THREE.BufferAttribute(A,1));
 const m=new THREE.ShaderMaterial({uniforms:{uPx:{value:600}},vertexShader:PV,fragmentShader:PF,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,fog:false});
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=3;scene.add(pts);
 return{
  emit(x,y,z,vx,vy,vz,life,size,r,gg,b,grav,drag){const i=ix;ix=(ix+1)%N;P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;Vv[i*3]=vx;Vv[i*3+1]=vy;Vv[i*3+2]=vz;Lf[i]=Mx[i]=life;S0[i]=size;C[i*3]=r;C[i*3+1]=gg;C[i*3+2]=b;Gr[i]=grav;Dr[i]=drag},
  step(dt,px){m.uniforms.uPx.value=px;
   for(let i=0;i<N;i++){if(Lf[i]<=0){A[i]=0;continue}Lf[i]-=dt;if(Lf[i]<=0){A[i]=0;continue}const t=Lf[i]/Mx[i],k=Dr[i]?Math.exp(-Dr[i]*dt):1;
    Vv[i*3]*=k;Vv[i*3+1]=Vv[i*3+1]*k+Gr[i]*dt;Vv[i*3+2]*=k;P[i*3]+=Vv[i*3]*dt;P[i*3+1]+=Vv[i*3+1]*dt;P[i*3+2]+=Vv[i*3+2]*dt;
    A[i]=Math.min(1,t*2.2);Z[i]=add?S0[i]*(.5+.5*t):S0[i]*(1+(1-t)*1.4)}
   const q=g.attributes;q.position.needsUpdate=q.aC.needsUpdate=q.aSz.needsUpdate=q.aA.needsUpdate=true}}}
const sparks=Pool(300,true),debris=Pool(240,false);
/* ---------- الهالة الكهربائية: أقواس متعرجة ومتفرعة (شرائط تواجه الكاميرا) ---------- */
const AV='attribute float aS;attribute float aB;varying float vS;varying float vB;varying float vZ;void main(){vS=aS;vB=aB;vec4 mv=modelViewMatrix*vec4(position,1.);vZ=-mv.z;gl_Position=projectionMatrix*mv;}';
const AF='uniform vec3 uCol;uniform float uOp;varying float vS;varying float vB;varying float vZ;void main(){float e=1.-abs(vS);float a=pow(e,1.1)*vB*uOp*smoothstep(.8,3.,vZ);gl_FragColor=vec4(mix(uCol,vec3(1.),pow(e,2.2)),a);}';
const MS=170,aP=new Float32Array(MS*12),aSd=new Float32Array(MS*4),aBr=new Float32Array(MS*4),sA=new Float32Array(MS*3),sB=new Float32Array(MS*3),sW=new Float32Array(MS),sBr=new Float32Array(MS);let ns=0;
const ag=new THREE.BufferGeometry(),aIdx=[];for(let i=0;i<MS;i++){const v=4*i;aIdx.push(v,v+1,v+2,v+1,v+3,v+2);aSd[v]=-1;aSd[v+1]=1;aSd[v+2]=-1;aSd[v+3]=1}
ag.setAttribute('position',new THREE.BufferAttribute(aP,3));ag.setAttribute('aS',new THREE.BufferAttribute(aSd,1));ag.setAttribute('aB',new THREE.BufferAttribute(aBr,1));ag.setIndex(aIdx);ag.setDrawRange(0,0);
const am=new THREE.ShaderMaterial({uniforms:{uCol:{value:new THREE.Color(0x6fdcff)},uOp:{value:0}},vertexShader:AV,fragmentShader:AF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
const arcM=new THREE.Mesh(ag,am);arcM.frustumCulled=false;arcM.renderOrder=4;arcM.visible=false;scene.add(arcM);
const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:gTex,color:0x55ccff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));spr.visible=false;scene.add(spr);
function addSeg(ax,ay,az,bx,by,bz,w,b){if(ns>=MS)return;const o=ns*3;sA[o]=ax;sA[o+1]=ay;sA[o+2]=az;sB[o]=bx;sB[o+1]=by;sB[o+2]=bz;sW[ns]=w;sBr[ns]=b;ns++}
function genArcs(R,p){ns=0;const nA=6+Math.round(6*p);
 for(let a=0;a<nA;a++){rdir(tA);const n=5+(rn()*4|0),b=.55+rn()*.45,w=(.1+.08*p)*(.7+rn()*.6);let px=0,py=0,pz=0,has=false;
  for(let k=0;k<=n;k++){tA.x+=rs()*1.1;tA.y+=rs()*1.1;tA.z+=rs()*1.1;tA.normalize();const rad=R*(.7+rn()*.55),x=tA.x*rad,y=tA.y*rad,z=tA.z*rad;
   if(has){addSeg(px,py,pz,x,y,z,w,b);
    if(rn()<.3&&k<n){rdir(tB);tB.addScaledVector(tA,1.2).normalize();const L=R*(.35+rn()*.35),mx=x+tB.x*L*.5+rs()*.15*R,my=y+tB.y*L*.5+rs()*.15*R,mz=z+tB.z*L*.5+rs()*.15*R;
     addSeg(x,y,z,mx,my,mz,w*.6,b*.8);addSeg(mx,my,mz,x+tB.x*L,y+tB.y*L,z+tB.z*L,w*.45,b*.7)}}
   px=x;py=y;pz=z;has=true}}}
function arcFrame(c,cp){
 for(let i=0;i<ns;i++){const o=i*3,ax=c.x+sA[o],ay=c.y+sA[o+1],az=c.z+sA[o+2],bx=c.x+sB[o],by=c.y+sB[o+1],bz=c.z+sB[o+2],
   dx=bx-ax,dy=by-ay,dz=bz-az,vx=cp.x-(ax+bx)/2,vy=cp.y-(ay+by)/2,vz=cp.z-(az+bz)/2;
  let sx=dy*vz-dz*vy,sy=dz*vx-dx*vz,sz=dx*vy-dy*vx,l=Math.hypot(sx,sy,sz);if(l<1e-6){sx=1;sy=0;sz=0;l=1}
  const k=sW[i]*.5/l;sx*=k;sy*=k;sz*=k;const q=i*12;
  aP[q]=ax-sx;aP[q+1]=ay-sy;aP[q+2]=az-sz;aP[q+3]=ax+sx;aP[q+4]=ay+sy;aP[q+5]=az+sz;aP[q+6]=bx-sx;aP[q+7]=by-sy;aP[q+8]=bz-sz;aP[q+9]=bx+sx;aP[q+10]=by+sy;aP[q+11]=bz+sz;
  const v=i*4;aBr[v]=aBr[v+1]=aBr[v+2]=aBr[v+3]=sBr[i]}
 ag.setDrawRange(0,ns*6);ag.attributes.position.needsUpdate=true;ag.attributes.aB.needsUpdate=true}
/* ---------- الصور الشبحية: لقطة مدمجة من جسم الشخصية (رسمة واحدة لكل شبح) ---------- */
function mergeChar(root){
 Rot.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(Rot.matrixWorld).invert(),mm=new THREE.Matrix4(),v=new V3(),pa=[],ia=[];let off=0;
 root.traverse(o=>{if(!o.isMesh||o.visible===false||!o.geometry||!o.geometry.attributes.position)return;const mt=o.material;if(mt&&(mt.transparent||mt.blending===THREE.AdditiveBlending))return;
  mm.multiplyMatrices(inv,o.matrixWorld);const p=o.geometry.attributes.position,ix=o.geometry.index;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mm);pa.push(v.x,v.y,v.z)}
  if(ix)for(let i=0;i<ix.count;i++)ia.push(ix.getX(i)+off);else for(let i=0;i<p.count;i++)ia.push(off+i);
  off+=p.count});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pa,3));g.setIndex(ia);return g}
const ghosts=[];let chGeo=null;
chGeo=null;   // الصور الشبحية محذوفة
if(chGeo)for(let i=0;i<8;i++){const m=new THREE.Mesh(chGeo[0],new THREE.MeshBasicMaterial({color:0x8fe4ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.visible=false;m.frustumCulled=false;m.renderOrder=1;scene.add(m);ghosts.push({m,l:0,s:1})}
const GL=.32;let gi=0;
function ghostSpawn(s){if(!ghosts.length)return;const g=ghosts[gi++%ghosts.length];g.l=GL;g.s=s;g.m.geometry=chGeo[chIdx]||chGeo[0];g.m.position.copy(Rot.position);g.m.quaternion.copy(Rot.quaternion);g.m.visible=true}
/* ---------- الموجات الصدمية: حلقات + قشرة تشوّه تتمدد حول نقطة الانطلاق وتبقى فيها ---------- */
const rc=document.createElement('canvas');rc.width=rc.height=128;
{const x=rc.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);[[0,0],[.7,0],[.88,.85],[.96,1],[1,0]].forEach(s=>g.addColorStop(s[0],'rgba(255,255,255,'+s[1]+')'));x.fillStyle=g;x.fillRect(0,0,128,128)}
const rTex=new THREE.CanvasTexture(rc),rGeo=new THREE.CircleGeometry(1,48),rings=[];
for(let i=0;i<7;i++){const m=new THREE.Mesh(rGeo,new THREE.MeshBasicMaterial({map:rTex,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.visible=false;m.frustumCulled=false;scene.add(m);rings.push({m,t:1,d:0,R:1,du:1,op:1})}
function ring(x,y,z,nx,ny,nz,R,du,d,op,col){const r=rings.find(q=>q.t>=1)||rings[0];r.t=0;r.d=d;r.R=R;r.du=du;r.op=op;r.m.position.set(x,y,z);tC.set(nx,ny,nz);r.m.quaternion.setFromUnitVectors(Z3,tC.normalize());r.m.material.color.setHex(col);r.m.visible=false}
const SV='varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
const SF='uniform float uOp;uniform vec3 uCol;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.6);gl_FragColor=vec4(uCol*(.7+f),(f*.9+.04)*uOp);}';
const sGeo=new THREE.SphereGeometry(1,24,14),shells=[0,1].map(()=>{const m=new THREE.Mesh(sGeo,new THREE.ShaderMaterial({uniforms:{uOp:{value:0},uCol:{value:new THREE.Color(.7,.9,1)}},vertexShader:SV,fragmentShader:SF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));m.visible=false;m.frustumCulled=false;scene.add(m);return{m,t:1,R:1}});
/* ---------- البيئة: غبار وأوراق ---------- */
const LEAF=[[.35,.55,.2],[.55,.42,.2],[.7,.5,.18],[.3,.45,.18]];
function lum(){return Math.max(.3,Math.min(1,.3+.7*(sunL.intensity/1.3)))}
function dustBurst(x,y,z,R,n,up){const l=lum();
 for(let i=0;i<n;i++){const a=rn()*PI2,s=Math.sin(a),c=Math.cos(a),v=R*(.35+rn()*.9);
  if(rn()<.22){const q=LEAF[rn()*4|0];debris.emit(x+c*1.5,y+.3,z+s*1.5,c*v*.8,up*(1+rn()*2),s*v*.8,1.6+rn()*1.2,.4+rn()*.3,q[0]*l,q[1]*l,q[2]*l,-5,.9)}
  else debris.emit(x+c*1.5,y+.3,z+s*1.5,c*v,up*(.6+rn()*1.6),s*v,.9+rn()*1.1,1.3+rn()*1.8,.74*l,.68*l,.58*l,-1.5,1.6)}}
const ftN=()=>FEET[chIdx];
function launch(st){
 const R=18+26*st,x=pos.x,y=pos.y,z=pos.z;
 ring(x,y,z,fwd.x,fwd.y,fwd.z,R,.75,0,.95,0xdff6ff);ring(x,y,z,fwd.x,fwd.y,fwd.z,R*.6,.62,.1,.8,0x7fdcff);ring(x,y,z,fwd.x,fwd.y,fwd.z,R*1.3,.95,.18,.5,0x9fc8ff);
 const sh=shells.find(q=>q.t>=1)||shells[0];sh.t=0;sh.R=R*.9;sh.m.position.set(x,y,z);
 const gh=wGround(x,z);
 if(gh!==null){const alt=y-ftN()-gh;if(alt<45){const k=1-alt/90;ring(x,gh+.3,z,0,1,0,R*1.15*k,.9,0,.65,0xeadfc8);dustBurst(x,gh+.3,z,10+14*st,Math.round(30+30*st),3+4*st)}}
 lastLaunch=performance.now()/1000}
let lastLaunch=-9;
/* ---------- حالة ---------- */
let pk=0,pkPrev=0,ac=0,prevSp=0,genT=0,ghT=0,spAcc=0,duAcc=0,pg=false,pvy=0,bad=false;
function step(dt,time){
 if(bad)return;
 const sp=Math.abs(speed),c=Rot.position,cp=cam.position,ft=ftN();
 const tg=menuOpen?0:Math.max(Math.min(1,Math.max(0,(sp-70)/170)),surgeK);
 pk+=(tg-pk)*Math.min(1,(tg>pk?9:2.6)*dt);
 ac+=(Math.min(1,Math.max(0,(sp-prevSp)/Math.max(dt,.001)/260))-ac)*Math.min(1,10*dt);prevSp=sp;
 if(!menuOpen&&mode==='ground'&&pkPrev<.12&&pk>=.12&&ac>.25&&time-lastLaunch>1.5)launch(.4);
 pkPrev=pk;
 const R=2.1+1.2*pk,onFp=fpT>.5;
 // 1) الهالة
 arcM.visible=false;spr.visible=false;   // الهالة الدائرية محذوفة
 // شرر وجسيمات متطايرة: كثافتها تزيد مع التسارع، وتُقذف عكس اتجاه الحركة
 if(pk>.05&&!menuOpen){spAcc+=(30+240*pk)*(1+1.2*ac)*dt;let n=0;
  while(spAcc>=1&&n<14){spAcc--;n++;const w=rn();
   sparks.emit(c.x-fwd.x*rn()*4+rs()*1.2,c.y-fwd.y*rn()*4+rs()*1.2,c.z-fwd.z*rn()*4+rs()*1.2,-fwd.x*sp*(.18+rn()*.25)+rs()*5,-fwd.y*sp*(.18+rn()*.25)+rs()*5,-fwd.z*sp*(.18+rn()*.25)+rs()*5,.35+rn()*.6,.2+rn()*.35,.5+.5*w,.85+.15*w,1,0,.8)}}
 // 2) الصور الشبحية
 ghT-=dt;
 for(const g of ghosts){if(g.l<=0){g.m.visible=false;continue}g.l-=dt;const t=Math.max(g.l,0)/GL;
  if(g.l<=0){g.m.visible=false;continue}
  const d=Math.hypot(g.m.position.x-cp.x,g.m.position.y-cp.y,g.m.position.z-cp.z);
  g.m.material.opacity=.42*t*t*g.s*Math.min(1,Math.max(0,(d-3)/6));g.m.material.color.setRGB(.3+.5*t,.75+.2*t,1)}
 // 3) الموجات الصدمية
 for(const r of rings){if(r.t>=1){r.m.visible=false;continue}if(r.d>0){r.d-=dt;continue}r.t+=dt/r.du;const k=Math.min(r.t,1),e=1-Math.pow(1-k,3);
  if(k>=1){r.m.visible=false;continue}r.m.visible=true;r.m.scale.setScalar(.5+e*r.R);r.m.material.opacity=r.op*Math.pow(1-k,1.5)}
 for(const s of shells){if(s.t>=1){s.m.visible=false;continue}s.t+=dt/.6;const k=Math.min(s.t,1),e=1-Math.pow(1-k,3);
  if(k>=1){s.m.visible=false;continue}s.m.visible=true;s.m.scale.setScalar(1+e*s.R);s.m.material.uniforms.uOp.value=.55*Math.pow(1-k,1.4)}
 // 4) تفاعل مع الأرض: غبار وأوراق أثناء الحركة القريبة منها + هبوط/إقلاع
 const gh=wGround(c.x,c.z);
 if(gh!==null&&!menuOpen){const alt=c.y-ft-gh;
  if(alt<16&&sp>25){duAcc+=Math.min(sp,300)*.18*(1-alt/16)*dt;let n=0,l=lum();
   while(duAcc>=1&&n<8){duAcc--;n++;const x=c.x-fwd.x*rn()*5+rs()*1.5,z=c.z-fwd.z*rn()*5+rs()*1.5;
    if(rn()<.2){const q=LEAF[rn()*4|0];debris.emit(x,gh+.3,z,-fwd.x*sp*.1+rs()*4,3+rn()*6,-fwd.z*sp*.1+rs()*4,1.4+rn()*1,.4+rn()*.3,q[0]*l,q[1]*l,q[2]*l,-5,.9)}
    else debris.emit(x,gh+.2,z,-fwd.x*sp*.12+rs()*3,2+rn()*5,-fwd.z*sp*.12+rs()*3,.7+rn()*.7,1+rn()*1.2,.74*l,.68*l,.58*l,-1.5,1.5)}}
  const grounded=mode==='ground'&&!inJump;
  if(grounded&&!pg&&pvy<-14){const imp=Math.min(1,Math.max(.15,-pvy/90));ring(c.x,gh+.3,c.z,0,1,0,8+16*imp,.7,0,.5*imp+.15,0xeadfc8);dustBurst(c.x,gh+.3,c.z,6+12*imp,Math.round(20+40*imp),2+4*imp)}
  else if(!grounded&&pg&&vyG>8)dustBurst(c.x,gh+.3,c.z,5,18,3);
  pg=grounded}
 else pg=false;
 pvy=mode==='ground'?vyG:vfy;
 sparks.step(dt,renderer.domElement.height/(2*Math.tan(cam.fov*Math.PI/360)));
 debris.step(dt,renderer.domElement.height/(2*Math.tan(cam.fov*Math.PI/360)))}
return{step,launch,hideGhosts(){ghosts.forEach(g=>{g.l=0;g.m.visible=false})},fail(){bad=true}}})();
// ربط: الموجة الصدمية الأصلية تُستبدل بموجة تبقى عند نقطة الانطلاق (يبقى اهتزاز الشاشة وتوسّع الزاوية)
{const _sw=window.shockwave;window.shockwave=function(){_sw.apply(this,arguments);try{SW.forEach(w=>{w.t=1});swC.t=1;DFVfx.launch(surgeT>0?1:.75)}catch(e){}};
 const _pa=window.placeAt;window.placeAt=function(){try{DFVfx.hideGhosts()}catch(e){}return _pa.apply(this,arguments)};
 const _r=renderer.render.bind(renderer);let lt=performance.now();
 renderer.render=function(a,b){const n=performance.now(),dt=Math.min((n-lt)/1000,.05);lt=n;try{DFVfx.step(dt,n/1000)}catch(e){console.error('DFVfx',e);DFVfx.fail()}return _r(a,b)}}
