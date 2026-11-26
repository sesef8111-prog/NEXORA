// عالم مستقل: عالم بلا اسم
// لتعديله أرسل هذا الملف فقط. يسجّل نفسه عبر DF.registerWorld.
(function(){
/* =====================================================================
   عالم بلا اسم - عالم خرافي لـ Deep Flight (بلا شخصيات، مكان فقط)
   شمسان (واحدة سوداء) · جبال مقلوبة معلّقة · أعمدة زجاجية صلبة · هرم مدرّج
   حلقات للطيران عبرها · عيون تراقبك · أنهار ضوء تصعد · شفق · أرض شبكية تنبض
   ===================================================================== */
DF.registerWorld({
 name:'عالم بلا اسم',
 spawn:{x:0,z:-420,yaw:0},
 env:{clear:0x1a0a35,top:0x07163f,fog:0x2b1157,density:.0009,stars:1,sky:1,dust:1},

 build(DF){
  const T=DF.THREE,root=DF.root,ZC=500;
  let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const col=(h,sa=.85,l=.55)=>new T.Color().setHSL(((h%1)+1)%1,sa,l);
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
   r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();

  // حفظ الإضاءة الأصلية لاستعادتها عند المغادرة
  this.sv={hc:DF.hemi.color.getHex(),hg:DF.hemi.groundColor.getHex(),hi:DF.hemi.intensity,sc:DF.sun.color.getHex(),si:DF.sun.intensity,sp:DF.sun.position.clone()};
  DF.hemi.color.setHex(0xc9a8ff);DF.hemi.groundColor.setHex(0x1a0a3a);DF.hemi.intensity=1.05;
  DF.sun.color.setHex(0xffc9f0);DF.sun.intensity=1.1;DF.sun.position.set(-40,60,90);
  this.P=[];this.sol=[];this.rings=[];this.gates=[];this.M=[];this.E=[];this.RV=[];this.rvG=null;this.au=[];this.pool=[];this.acc=0;this.bad=0;
  const step=(n,f)=>{try{f()}catch(e){this.bad++;console.error('dream-world:'+n,e);DF.say('⚠ '+n+': '+(e&&e.message||e))}};
  step('ground',()=>{
  // ---- الأرض: زجاج أسود بخطوط تتوهّج ----
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.fillStyle='#0c0520';g.fillRect(0,0,128,128);
  g.strokeStyle='#7affea';g.lineWidth=2;g.strokeRect(0,0,128,128);
  g.globalAlpha=.35;g.strokeStyle='#ff5bd6';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(128,128);g.stroke();
  g.globalAlpha=1;g.fillStyle='#fff';g.fillRect(62,62,4,4);
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(190,190);tex.anisotropy=8;
  const ground=new T.Mesh(new T.PlaneGeometry(6000,6000),new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.55,roughness:.35,metalness:.4}));
  ground.rotation.x=-Math.PI/2;ground.position.set(0,0,400);root.add(ground);
  });
  step('solid',()=>{
  // ---- صلب: الهرم المدرّج + الأعمدة ----
  this.P=[];
  const solid=(x,z,r,h,hue)=>{
   const geo=new T.BoxGeometry(r*2,h,r*2);
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x120826,metalness:.8,roughness:.25,emissive:col(hue),emissiveIntensity:.18}));
   m.position.set(x,h/2,z);
   m.add(new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:col(hue,1,.65)})));
   root.add(m);this.P.push({x,z,r,h});
  };
  [[70,12],[52,26],[36,42],[22,60]].forEach(([r,h],i)=>solid(0,ZC,r,h,.55+i*.1));
  for(let i=0;i<14;i++){const a=i*.9,d=120+i*45;solid(Math.cos(a)*d,ZC+Math.sin(a)*d,8+(i%3)*3,40+(i*37%100),i*.09)}
  });
  step('core',()=>{
  // ---- القلب: كرة سوداء تحيطها حلقات تدور ----
  const core=new T.Group();core.position.set(0,125,ZC);root.add(core);this.sol.push({t:'s',x:0,y:125,z:ZC,r:18});
  core.add(new T.Mesh(new T.SphereGeometry(18,32,24),new T.MeshBasicMaterial({color:0x000000})));
  this.rings=[0,1,2].map(i=>{const m=new T.Mesh(new T.TorusGeometry(26+i*9,.7,8,64),new T.MeshBasicMaterial({color:col(.85-i*.12,1,.65),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));core.add(m);return m});
  const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff4fd8,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));halo.scale.set(150,150,1);core.add(halo);
  });
  step('gates',()=>{
  // ---- حلقات الطيران (مسار حلزوني صاعد) ----
  this.gates=[];const pts=[];
  for(let k=0;k<14;k++)pts.push(new T.Vector3(Math.sin(k*.55)*220,40+k*22+Math.sin(k)*18,-300+k*95));
  pts.forEach((p,k)=>{
   const gr=new T.Group();gr.position.copy(p);
   const nx=pts[k+1]||new T.Vector3(p.x,p.y+10,p.z+100);gr.lookAt(nx);
   const hc=col(k*.07,.9,.6);
   gr.add(new T.Mesh(new T.TorusGeometry(26,1.5,10,48),new T.MeshStandardMaterial({color:hc,emissive:hc,emissiveIntensity:.9})));
   const inner=new T.Mesh(new T.TorusGeometry(19,.5,8,40),new T.MeshBasicMaterial({color:hc,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
   gr.add(inner);root.add(gr);this.gates.push(inner);{const nz=new T.Vector3().subVectors(nx,p).normalize();this.sol.push({t:'t',x:p.x,y:p.y,z:p.z,nx:nz.x,ny:nz.y,nz:nz.z,R:26,r:1.7})}
  });
  });
  step('mountains',()=>{
  // ---- جبال مقلوبة معلّقة ----
  this.M=[];
  for(let i=0;i<7;i++){
   const a=i*.9+.4,d=650+rnd()*500,r=110+rnd()*90,h=180+rnd()*150;
   const geo=new T.ConeGeometry(r,h,7,2);geo.rotateX(Math.PI);
   const pa=geo.attributes.position;
   for(let j=0;j<pa.count;j++){const x=pa.getX(j),y=pa.getY(j),z=pa.getZ(j);pa.setX(j,x+Math.sin(y*.05+z*.07)*r*.12);pa.setZ(j,z+Math.cos(y*.06+x*.05)*r*.12)}
   geo.computeVertexNormals();
   const hc=col(.1+i*.13,.8,.5),m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x1a0f33,flatShading:true,roughness:.6,metalness:.3,emissive:hc,emissiveIntensity:.12}));
   m.add(new T.LineSegments(new T.EdgesGeometry(geo,25),new T.LineBasicMaterial({color:hc})));
   const lake=new T.Mesh(new T.CircleGeometry(r*.92,7).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:hc}));lake.position.y=h/2+.6;m.add(lake);
   const y0=330+rnd()*140;m.position.set(Math.cos(a)*d,y0,ZC+Math.sin(a)*d);root.add(m);this.M.push({m,y0,ph:rnd()*6});{const X=m.position.x,Z=m.position.z;for(let j=0;j<4;j++)this.sol.push({t:'y',x:X,z:Z,r:r*.88*(1-(j+.5)/4)+4,y0:y0+h/2-(j+1)*h/4,y1:y0+h/2-j*h/4,pm:m,pm0:y0})}
  }
  });
  step('eyes',()=>{
  // ---- عيون عملاقة تراقب الطيّار ----
  this.E=[];
  for(let i=0;i<7;i++){
   const sz=20+rnd()*26,hc=col(rnd(),.9,.6),gr=new T.Group();
   gr.add(new T.Mesh(new T.SphereGeometry(sz,24,18),new T.MeshBasicMaterial({color:hc})));
   const rg=new T.Mesh(new T.TorusGeometry(sz*1.15,sz*.05,8,48),new T.MeshBasicMaterial({color:hc,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));gr.add(rg);
   const pu=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x000000}));pu.position.z=sz*1.003;pu.scale.set(sz*.28,sz*.85,1);gr.add(pu);
   const y0=130+rnd()*170,a=rnd()*6.28,d=200+rnd()*600;
   gr.position.set(Math.cos(a)*d,y0,ZC+Math.sin(a)*d);root.add(gr);this.E.push({gr,pu,sz,ph:rnd()*6,y0});this.sol.push({t:'s',x:gr.position.x,y:y0,z:gr.position.z,r:sz*1.1,pm:gr,pm0:y0});
  }
  });
  step('rivers',()=>{
  // ---- أنهار ضوء تصعد نحو السماء ----
  const NR=14,NP=170,pp=new Float32Array(NR*NP*3),pc=new Float32Array(NR*NP*3);
  this.RV=[];for(let r=0;r<NR;r++){const cx=(rnd()-.5)*5400,cz=ZC+(rnd()-.5)*5400,hc=col(rnd(),.9,.65);
   for(let i=0;i<NP;i++){const k=(r*NP+i)*3;pc[k]=hc.r;pc[k+1]=hc.g;pc[k+2]=hc.b;this.RV.push({cx,cz,f:i/NP,ph:r*1.7})}}
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(pp,3));rg.setAttribute('color',new T.BufferAttribute(pc,3));
  const rv=new T.Points(rg,new T.PointsMaterial({size:6,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));rv.frustumCulled=false;root.add(rv);this.rvG=rg;
  });
  step('shards',()=>{
  // ---- شظايا بلورية طائرة ----
  const N=240,sh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true,metalness:.6,roughness:.3,emissive:0x331a66,emissiveIntensity:.6}),N),d=new T.Object3D();
  for(let i=0;i<N;i++){d.position.set((rnd()-.5)*2600,20+rnd()*600,-600+rnd()*2400);d.rotation.set(rnd()*6,rnd()*6,rnd()*6);{const q=2+rnd()*7;d.scale.setScalar(q);this.sol.push({t:'s',x:d.position.x,y:d.position.y,z:d.position.z,r:q*.95})}d.updateMatrix();sh.setMatrixAt(i,d.matrix);sh.setColorAt(i,col(rnd(),.8,.62))}
  sh.frustumCulled=false;root.add(sh);
  });
  step('aurora',()=>{
  // ---- شفق ----
  this.au=[];
  for(let i=0;i<3;i++){
   const u={uT:{value:0},uH:{value:.55+i*.17}};
   const m=new T.Mesh(new T.PlaneGeometry(1800,300,90,1),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,
    vertexShader:'uniform float uT;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.y+=sin(p.x*.008+uT*.4)*50.+sin(p.x*.02-uT*.7)*14.;p.z+=sin(p.x*.005+uT*.3)*140.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'uniform float uT,uH;varying vec2 vUv;vec3 hsv(float h,float s,float v){vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return v*mix(vec3(1.),k,s);}void main(){float a=smoothstep(0.,.25,vUv.y)*pow(1.-vUv.y,1.6);a*=.55+.45*sin(vUv.x*40.+uT);vec3 c=hsv(uH+vUv.x*.25+uT*.02,.65,1.);gl_FragColor=vec4(c*a,a);}'}));
   m.position.set(Math.sin(i*2.1)*500,640+i*60,ZC+Math.cos(i*2.1)*700);m.rotation.y=i*2.1;root.add(m);this.au.push(u);
  }
  });
  step('suns',()=>{
  // ---- شمسان بعيدتان: سوداء وشاحبة ----
  const sun=(x,y,z,r,c0,c1,rings)=>{
   const gr=new T.Group();gr.position.set(x,y,z);
   gr.add(new T.Mesh(new T.SphereGeometry(r,32,24),new T.MeshBasicMaterial({color:c0,fog:false})));
   const h=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c1,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));h.scale.set(r*7,r*7,1);gr.add(h);
   for(let i=0;i<rings;i++)gr.add(new T.Mesh(new T.TorusGeometry(r*(1.25+i*.28),r*.012,6,96),new T.MeshBasicMaterial({color:c1,fog:false,transparent:true,opacity:.7-i*.15,blending:T.AdditiveBlending,depthWrite:false})));
   gr.lookAt(0,300,0);root.add(gr);this.sol.push({t:'s',x,y,z,r});
  };
  sun(-1400,800,3600,320,0x000000,0xc050ff,4);
  sun(1700,700,3300,115,0xfff0ff,0x9fe8ff,3);
  });
  step('pool',()=>{
  // ---- حبر على الأرض: حلقات تنبض ----
  this.pool=[];
  for(let i=0;i<9;i++){
   const m=new T.Mesh(new T.RingGeometry(10,12,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:col(i*.11,.9,.6),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   m.position.set((rnd()-.5)*1200,.4,-250+rnd()*1000);root.add(m);this.pool.push({m,ph:rnd()});
  }
  DF.say('اتبع الحلقات المضيئة نحو القلب الأسود');
  });
  step('outer',()=>{
   const out=()=>{let x,z;do{x=(rnd()-.5)*5800;z=-2400+rnd()*5600}while(Math.abs(x)<1550&&z>-1130&&z<1930);return[x,z]};
   const solid=(x,z,r,h,hue)=>{const geo=new T.BoxGeometry(r*2,h,r*2);const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x120826,metalness:.8,roughness:.25,emissive:col(hue),emissiveIntensity:.18}));m.position.set(x,h/2,z);m.add(new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:col(hue,1,.65)})));root.add(m);this.P.push({x,z,r,h})};
   for(let i=0;i<46;i++){const[x,z]=out();solid(x,z,8+(i%3)*3,40+(i*37%100)*1.4,i*.09)}
   for(let q=0;q<4;q++){const[px,pz]=out();[[54,10],[40,22],[28,36],[16,52]].forEach(([r,h],i)=>solid(px,pz,r,h,.55+i*.1+q*.05));
    const cg=new T.Group();cg.position.set(px,72,pz);root.add(cg);cg.add(new T.Mesh(new T.SphereGeometry(11,24,18),new T.MeshBasicMaterial({color:0x000000})));
    for(let i=0;i<3;i++){const m=new T.Mesh(new T.TorusGeometry(16+i*6,.5,8,48),new T.MeshBasicMaterial({color:col(.85-i*.12,1,.65),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));cg.add(m);this.rings.push(m)}
    const hl=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff4fd8,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));hl.scale.set(90,90,1);cg.add(hl);this.sol.push({t:'s',x:px,y:72,z:pz,r:11})}
   for(let i=0;i<16;i++){const[x,z]=out(),r=110+rnd()*90,h=180+rnd()*150,geo=new T.ConeGeometry(r,h,7,2);geo.rotateX(Math.PI);
    const pa=geo.attributes.position;for(let j=0;j<pa.count;j++){const gx=pa.getX(j),gy=pa.getY(j),gz=pa.getZ(j);pa.setX(j,gx+Math.sin(gy*.05+gz*.07)*r*.12);pa.setZ(j,gz+Math.cos(gy*.06+gx*.05)*r*.12)}geo.computeVertexNormals();
    const hc=col(.1+i*.13,.8,.5),m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x1a0f33,flatShading:true,roughness:.6,metalness:.3,emissive:hc,emissiveIntensity:.12}));
    m.add(new T.LineSegments(new T.EdgesGeometry(geo,25),new T.LineBasicMaterial({color:hc})));
    const lake=new T.Mesh(new T.CircleGeometry(r*.92,7).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:hc}));lake.position.y=h/2+.6;m.add(lake);
    const y0=330+rnd()*140;m.position.set(x,y0,z);root.add(m);this.M.push({m,y0,ph:rnd()*6});
    for(let j=0;j<4;j++)this.sol.push({t:'y',x,z,r:r*.88*(1-(j+.5)/4)+4,y0:y0+h/2-(j+1)*h/4,y1:y0+h/2-j*h/4,pm:m,pm0:y0})}
   for(let i=0;i<12;i++){const sz=20+rnd()*26,hc=col(rnd(),.9,.6),gr=new T.Group();
    gr.add(new T.Mesh(new T.SphereGeometry(sz,24,18),new T.MeshBasicMaterial({color:hc})));
    gr.add(new T.Mesh(new T.TorusGeometry(sz*1.15,sz*.05,8,48),new T.MeshBasicMaterial({color:hc,blending:T.AdditiveBlending,transparent:true,depthWrite:false})));
    const pu=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x000000}));pu.position.z=sz*1.003;pu.scale.set(sz*.28,sz*.85,1);gr.add(pu);
    const[x,z]=out(),y0=130+rnd()*170;gr.position.set(x,y0,z);root.add(gr);this.E.push({gr,pu,sz,ph:rnd()*6,y0});this.sol.push({t:'s',x,y:y0,z,r:sz*1.1,pm:gr,pm0:y0})}
   {const pts=[];for(let k=0;k<18;k++)pts.push(new T.Vector3(Math.sin(k*.5)*420,40+k*8,-2400+k*115));
    pts.forEach((p,k)=>{const gr=new T.Group();gr.position.copy(p);const nx=pts[k+1]||new T.Vector3(p.x,p.y+4,p.z+100);gr.lookAt(nx);const hc=col(k*.06,.9,.6);
     gr.add(new T.Mesh(new T.TorusGeometry(26,1.5,10,48),new T.MeshStandardMaterial({color:hc,emissive:hc,emissiveIntensity:.9})));
     const inner=new T.Mesh(new T.TorusGeometry(19,.5,8,40),new T.MeshBasicMaterial({color:hc,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));gr.add(inner);root.add(gr);this.gates.push(inner);
     const nz=new T.Vector3().subVectors(nx,p).normalize();this.sol.push({t:'t',x:p.x,y:p.y,z:p.z,nx:nz.x,ny:nz.y,nz:nz.z,R:26,r:1.7})})}
   {const N=320,sh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true,metalness:.6,roughness:.3,emissive:0x331a66,emissiveIntensity:.6}),N),d=new T.Object3D();
    for(let i=0;i<N;i++){const[x,z]=out(),y=20+rnd()*600,q=2+rnd()*7;d.position.set(x,y,z);d.rotation.set(rnd()*6,rnd()*6,rnd()*6);d.scale.setScalar(q);d.updateMatrix();sh.setMatrixAt(i,d.matrix);sh.setColorAt(i,col(rnd(),.8,.62));this.sol.push({t:'s',x,y,z,r:q*.95})}
    sh.frustumCulled=false;root.add(sh)}
   for(let i=0;i<12;i++){const[x,z]=out(),m=new T.Mesh(new T.RingGeometry(10,12,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:col(i*.11,.9,.6),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(x,.4,z);root.add(m);this.pool.push({m,ph:rnd()})}
  });
  this.sol=this.sol.concat(this.P.map(p=>({t:'b',x:p.x,z:p.z,r:p.r,h:p.h})));
  if(!this.bad)DF.say('اتبع الحلقات المضيئة نحو القلب الأسود');
 },

 update(dt,t,DF){
  try{
  this.rings.forEach((m,i)=>{m.rotation.x+=dt*(.5+i*.3)*(i%2?1:-1);m.rotation.y+=dt*(.3+i*.2)});
  this.gates.forEach((m,i)=>{m.rotation.z+=dt*(i%2?.8:-.8)});
  this.M.forEach(o=>{o.m.position.y=o.y0+Math.sin(t*.25+o.ph)*14;o.m.rotation.y+=dt*.02});
  this.E.forEach(o=>{o.gr.lookAt(DF.cam.position);o.pu.scale.y=o.sz*(.55+.35*Math.sin(t*.9+o.ph));o.gr.position.y=o.y0+Math.sin(t*.4+o.ph)*10});
  if(this.rvG){const pa=this.rvG.attributes.position.array;
  for(let i=0;i<this.RV.length;i++){const p=this.RV[i];p.f=(p.f+dt*.05)%1;const f=p.f,w=18+f*60;
   pa[i*3]=p.cx+Math.sin(f*8+p.ph+t*.3)*w;pa[i*3+1]=2+f*520;pa[i*3+2]=p.cz+Math.cos(f*7+p.ph)*w}
  this.rvG.attributes.position.needsUpdate=true}
  this.au.forEach(u=>u.uT.value=t);
  this.pool.forEach(o=>{const k=(t*.35+o.ph)%1;o.m.scale.setScalar(1+k*5);o.m.material.opacity=.85*(1-k)});
  // السماء تتبدّل ألوانها ببطء
  this.acc+=dt;if(this.acc>.12){this.acc=0;const T=DF.THREE,h=.74+.07*Math.sin(t*.05),c=(a,b,l)=>new T.Color().setHSL(a,b,l).getHex();
   DF.env({clear:c(h,.7,.07),top:c(h-.1,.8,.14),fog:c(h+.02,.6,.16)})}
  }catch(e){if(!this.ue){this.ue=1;console.error('dream-world:update',e);DF.say('⚠ '+(e&&e.message||e))}}
 },

 groundH(x,z){
  if(Math.abs(x)>2980||z<-2580||z>3380)return null;
  let h=0;for(const p of this.P)if(Math.abs(x-p.x)<p.r&&Math.abs(z-p.z)<p.r&&p.h>h)h=p.h;
  return h;
 },

 collide(v,m,low){
  let hit=false;
  for(const p of this.P){
   const dx=v.x-p.x,dz=v.z-p.z,ex=p.r+m-Math.abs(dx),ez=p.r+m-Math.abs(dz);
   if(ex>0&&ez>0&&low<p.h){hit=true;if(ex<ez)v.x+=Math.sign(dx||1)*ex;else v.z+=Math.sign(dz||1)*ez}
  }
  return hit;
 },

 dispose(DF){
  const o=this.sv;if(!o)return;
  DF.hemi.color.setHex(o.hc);DF.hemi.groundColor.setHex(o.hg);DF.hemi.intensity=o.hi;
  DF.sun.color.setHex(o.sc);DF.sun.intensity=o.si;DF.sun.position.copy(o.sp);
 }
});
})();
