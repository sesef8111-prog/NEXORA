/* =====================================================================
   ذيل الطاقة: عدة طبقات (هالة + جسم + قلب + خطّان رفيعان متعرجان)
   - يتبع المسار الفعلي، طوله يكبر مع السرعة، وأكثف وأعرض قرب الشخصية
   - مستقل: للاعب المحلي وللاعبين البعيدين (الأونلاين)
   ===================================================================== */
const DFTrail=(function(){
const L0=32,L1=92,STEP=.7,MAXP=140,NS=40,W0=2.2,AMP=.7,JUMP=90,list=new Set();
const PT=new Float32Array((MAXP+2)*3),LL=new Float32Array(MAXP+2),RS=new Float32Array(NS*3);
const vs='attribute float aT;attribute float aS;varying float vT;varying float vS;varying float vZ;void main(){vT=aT;vS=aS;vec4 mv=modelViewMatrix*vec4(position,1.);vZ=-mv.z;gl_Position=projectionMatrix*mv;}';
const fs='uniform vec3 uCol;uniform float uOp,uF,uE,uW,uN0,uN1;varying float vT;varying float vS;varying float vZ;void main(){float e=1.-abs(vS);float f=1.-vT;float a=pow(e,uE)*pow(f,uF)*uOp*smoothstep(uN0,uN1,vZ);vec3 c=mix(uCol,vec3(1.),pow(e,4.)*uW*f);gl_FragColor=vec4(c,a);}';
function create(color,target,o){
 o=o||{};const maxV=NS*2,pos=new Float32Array(maxV*3),aT=new Float32Array(maxV),aS=new Float32Array(maxV),idx=[];
 for(let i=0;i<NS-1;i++){const a=2*i;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 for(let i=0;i<NS;i++){aS[2*i]=-1;aS[2*i+1]=1}
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aT',new THREE.BufferAttribute(aT,1));g.setAttribute('aS',new THREE.BufferAttribute(aS,1));
 g.setIndex(idx);g.setDrawRange(0,0);
 const m=new THREE.ShaderMaterial({uniforms:{uCol:{value:new THREE.Color(color)},uOp:{value:0},uF:{value:o.fade||1.3},uE:{value:o.edge||1.5},uW:{value:o.wm==null?.75:o.wm},uN0:{value:1.2},uN1:{value:4.5}},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=2;mesh.visible=false;scene.add(mesh);
 const T={target,mesh,g,m,pos,aT,visible:true,far:!!o.far,op:o.op||1,ws:o.ws||1,am:o.amp==null?1:o.amp,fr:o.fr||1,off:o.off||0,lk:o.lk||1,len:L0*(o.lk||1),
  hist:new Float32Array(MAXP*3),n:0,prev:new THREE.Vector3(),has:false,spd:0,ph:Math.random()*6.283,
  reset(){this.n=0;this.has=false;this.mesh.visible=false},
  dispose(){scene.remove(mesh);g.dispose();m.dispose();list.delete(this)}};
 list.add(T);return T}
const sd=new THREE.Vector3(),sb=new THREE.Vector3(),tv=new THREE.Vector3(),vv=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0),EX=new THREE.Vector3(1,0,0);
function upd(T,dt,time){
 const tg=T.target;
 if(!T.visible){T.mesh.visible=false;T.has=false;T.n=0;return}
 const hx=tg.x,hy=tg.y,hz=tg.z;
 if(!T.has||Math.hypot(hx-T.prev.x,hy-T.prev.y,hz-T.prev.z)>JUMP){T.n=0;T.has=true;T.prev.set(hx,hy,hz);T.spd=0}
 const mvd=Math.hypot(hx-T.prev.x,hy-T.prev.y,hz-T.prev.z);
 T.spd+=(mvd/Math.max(dt,.001)-T.spd)*Math.min(1,8*dt);T.prev.set(hx,hy,hz);
 const k=Math.min(1,Math.max(0,(T.spd-2)/16));
 if(k<.01){T.mesh.visible=false;T.n=0;return}
 const want=(L0+(L1-L0)*Math.min(1,Math.max(0,(T.spd-50)/320)))*T.lk;T.len+=(want-T.len)*Math.min(1,6*dt);const LEN=T.len;
 const H=T.hist;let add=T.n===0;
 if(!add){const dx=hx-H[0],dy=hy-H[1],dz=hz-H[2];add=dx*dx+dy*dy+dz*dz>=STEP*STEP}
 if(add){const keep=Math.min(T.n,MAXP-1);H.copyWithin(3,0,keep*3);H[0]=hx;H[1]=hy;H[2]=hz;T.n=keep+1}
 let m=1,acc=0;PT[0]=hx;PT[1]=hy;PT[2]=hz;LL[0]=0;
 for(let i=0;i<T.n&&m<MAXP+2;i++){
  const x=H[i*3],y=H[i*3+1],z=H[i*3+2],px=PT[(m-1)*3],py=PT[(m-1)*3+1],pz=PT[(m-1)*3+2],d=Math.hypot(x-px,y-py,z-pz);
  if(d<1e-4)continue;
  if(acc+d>=LEN){const f=(LEN-acc)/d;PT[m*3]=px+(x-px)*f;PT[m*3+1]=py+(y-py)*f;PT[m*3+2]=pz+(z-pz)*f;acc=LEN;LL[m]=acc;m++;break}
  acc+=d;PT[m*3]=x;PT[m*3+1]=y;PT[m*3+2]=z;LL[m]=acc;m++}
 if(m<2||acc<.3){T.mesh.visible=false;return}
 // إعادة أخذ عيّنات بمسافات متساوية ليبقى التموج ناعماً حتى عند السرعات العالية
 const Lend=LL[m-1];let seg=0;
 for(let j=0;j<NS;j++){const s=j/(NS-1)*Lend;while(seg<m-2&&LL[seg+1]<s)seg++;const d=LL[seg+1]-LL[seg],f=d>1e-6?Math.min(1,(s-LL[seg])/d):0,a=seg*3;
  RS[j*3]=PT[a]+(PT[a+3]-PT[a])*f;RS[j*3+1]=PT[a+1]+(PT[a+4]-PT[a+1])*f;RS[j*3+2]=PT[a+2]+(PT[a+5]-PT[a+2])*f}
 const cp=cam.position,dist=Math.hypot(hx-cp.x,hy-cp.y,hz-cp.z),w0=W0*T.ws*(T.far?Math.min(5,Math.max(1,dist/40)):1),pos=T.pos,aT=T.aT;
 for(let j=0;j<NS;j++){
  const a=Math.max(j-1,0)*3,b=Math.min(j+1,NS-1)*3,c=j*3;
  tv.set(RS[a]-RS[b],RS[a+1]-RS[b+1],RS[a+2]-RS[b+2]);if(tv.lengthSq()<1e-8)tv.set(0,0,1);tv.normalize();
  vv.set(cp.x-RS[c],cp.y-RS[c+1],cp.z-RS[c+2]);const dj=Math.max(vv.length(),1e-3);vv.multiplyScalar(1/dj);
  sd.crossVectors(tv,vv);const l=sd.length();
  if(l<.25){sb.crossVectors(tv,Math.abs(tv.y)>.95?EX:UP).normalize();if(sb.dot(sd)<0)sb.negate();sd.addScaledVector(sb,(.25-l)*4)}
  if(sd.lengthSq()<1e-8)sd.set(1,0,0);sd.normalize();
  const u=j/(NS-1),s=u*Lend,amp=AMP*T.am*Math.pow(u,.8)*(.35+.65*k),ph=s*.85*T.fr-time*8+T.ph,
   sn=Math.sin(ph)*amp+T.off*(.5+.5*Math.sin(s*.25-time*3+T.ph))*(1-.4*u),cs=Math.cos(ph*.7+1)*amp*.6,w=Math.min(w0*(1-.82*u)*(.55+.45*k)*.5,dj*.14);
  const cx=RS[c]+sd.x*sn,cy=RS[c+1]+sd.y*sn+cs,cz=RS[c+2]+sd.z*sn,o=j*6;
  pos[o]=cx-sd.x*w;pos[o+1]=cy-sd.y*w;pos[o+2]=cz-sd.z*w;pos[o+3]=cx+sd.x*w;pos[o+4]=cy+sd.y*w;pos[o+5]=cz+sd.z*w;
  aT[j*2]=u;aT[j*2+1]=u}
 T.g.attributes.position.needsUpdate=true;T.g.attributes.aT.needsUpdate=true;T.g.setDrawRange(0,(NS-1)*6);
 T.m.uniforms.uOp.value=k*T.op;T.mesh.visible=true}
function step(dt,time){list.forEach(T=>upd(T,dt,time))}
function colorFor(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return new THREE.Color().setHSL((h%360)/360,1,.6)}
function createSet(color,target,o){
 o=o||{};const c=new THREE.Color(color),far=!!o.far,full=o.full!==false,W=new THREE.Color(1,1,1),mix=q=>c.clone().lerp(W,q);
 const defs=[{col:c.clone().multiplyScalar(.75),ws:2.1,op:.5,amp:.5,fr:.6,edge:1.1,fade:1.1,wm:.2},
  {col:c,ws:1,op:1,amp:1,fr:1,edge:1.5,fade:1.3,wm:.75},
  {col:mix(.85),ws:.34,op:1,amp:.55,fr:1.2,edge:1.2,fade:1,lk:.85,wm:.6}];
 if(full)defs.push({col:mix(.55),ws:.11,op:.95,amp:1.25,fr:2.6,off:1.15,edge:1.1,fade:.9,wm:.5},{col:mix(.55),ws:.11,op:.95,amp:1.25,fr:3.1,off:-1.15,lk:.9,edge:1.1,fade:.9,wm:.5});
 const ls=defs.map(d=>create(d.col,target,Object.assign({far},d)));
 const cf=[q=>q.clone().multiplyScalar(.75),q=>q.clone(),q=>q.clone().lerp(W,.85),q=>q.clone().lerp(W,.55),q=>q.clone().lerp(W,.55)];
 return{layers:ls,paint(col){const q=new THREE.Color(col);ls.forEach((l,i)=>l.m.uniforms.uCol.value.copy(cf[i](q)))},get visible(){return ls[0].visible},set visible(v){for(const l of ls)l.visible=v},reset(){for(const l of ls)l.reset()},dispose(){for(const l of ls)l.dispose()}}}
return{create,createSet,step,colorFor}})();
// ذيل اللاعب المحلي + ربطه بالرسم
let curSkin=0;   // رقم المظهر الحالي (يُرسل للاعبين الآخرين)
const myTrail=DFTrail.createSet(SK[0].q,Rot.position,{full:true});
{const _as=window.applySkin;window.applySkin=function(i){const r=_as.apply(this,arguments);curSkin=i;myTrail.paint(SK[i].q);return r}}
{const _pa=window.placeAt;window.placeAt=function(){myTrail.reset();return _pa.apply(this,arguments)};
 const _r=renderer.render.bind(renderer);let lt=performance.now();
 renderer.render=function(a,b){const n=performance.now(),dt=Math.min((n-lt)/1000,.05);lt=n;try{DFTrail.step(dt,n/1000)}catch(e){}return _r(a,b)}}
