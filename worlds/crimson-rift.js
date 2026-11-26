// عالم مستقل: الشق القرمزي
// لتعديله أرسل هذا الملف فقط. يسجّل نفسه عبر DF.registerWorld.
(function(){
/* =====================================================================
   الشق القرمزي - عالم موازٍ مرعب وغامض (خيال علمي) · مكان فقط
   مسلّة سوداء بنقوش تتوهج · قلب نابض يطفو فوقها · شمس سوداء · عين عملاقة تراقبك
   مدينة أبراج مهجورة · أضلاع عملاقة · بوابة دوّامة · كوكب متشقق · شفق أحمر
   ===================================================================== */
DF.registerWorld({
 name:'الشق القرمزي',
 spawn:{x:0,z:-620,y:90,yaw:0},
 env:{clear:0x12020a,top:0x4a0614,fog:0x3a060c,density:.0008,stars:1,sky:1,dust:1},
 build(DF){
  const T=DF.THREE,root=DF.root,ZC=600,TAU=Math.PI*2;
  let s=29;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const col=(h,sa=.9,l=.5)=>new T.Color().setHSL(((h%1)+1)%1,sa,l);
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
   r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  const halo=(x,y,z,sz,c,fog)=>{const h=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:!!fog}));h.position.set(x,y,z);h.scale.set(sz,sz,1);root.add(h);return h};
  const dark=new T.MeshStandardMaterial({color:0x0c0509,metalness:.75,roughness:.28,emissive:0x30040a,emissiveIntensity:.6});
  const redL=new T.LineBasicMaterial({color:0xff2a2a});
  const edge=m=>{m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry,20),redL));return m};
  const tmpV=new T.Vector3();
  this.sv={hc:DF.hemi.color.getHex(),hg:DF.hemi.groundColor.getHex(),hi:DF.hemi.intensity,sc:DF.sun.color.getHex(),si:DF.sun.intensity,sp:DF.sun.position.clone()};
  DF.hemi.color.setHex(0xff7a6a);DF.hemi.groundColor.setHex(0x2a0410);DF.hemi.intensity=1.05;
  DF.sun.color.setHex(0xff5a3a);DF.sun.intensity=1.25;DF.sun.position.set(40,90,-120);
  this.P=[];this.sol=[];this.rot=[];this.au=[];this.pool=[];this.beams=[];this.ash=[];this.acc=0;this.bad=0;
  const step=(n,f)=>{try{f()}catch(e){this.bad++;console.error('rift:'+n,e);DF.say('⚠ '+n+': '+(e&&e.message||e))}};
  const box=(x,z,r,h,m)=>{const b=new T.Mesh(new T.BoxGeometry(r*2,h,r*2),m);b.position.set(x,h/2,z);root.add(b);this.P.push({x,z,r,h});return b};

  step('ground',()=>{
   const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
   g.fillStyle='#07020a';g.fillRect(0,0,256,256);g.shadowColor='#ff1a1a';g.shadowBlur=6;g.strokeStyle='#ff2e2e';
   for(let i=0;i<9;i++){g.lineWidth=.8+rnd()*2.2;g.beginPath();let x=rnd()*256,y=rnd()*256;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rnd()-.5)*110;y+=(rnd()-.5)*110;g.lineTo(x,y)}g.stroke()}
   g.shadowBlur=0;g.strokeStyle='rgba(255,60,60,.3)';g.lineWidth=1;g.strokeRect(0,0,256,256);g.beginPath();g.arc(128,128,50,0,TAU);g.stroke();
   const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(84,84);tex.anisotropy=8;
   const gr=new T.Mesh(new T.PlaneGeometry(6000,6000),new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.7,roughness:.3,metalness:.6}));
   gr.rotation.x=-Math.PI/2;gr.position.set(0,0,400);root.add(gr);
  });

  step('monolith',()=>{
   const rc=document.createElement('canvas');rc.width=128;rc.height=512;const g=rc.getContext('2d');g.fillStyle='#0a0408';g.fillRect(0,0,128,512);
   g.strokeStyle='#ff3030';g.shadowColor='#ff2020';g.shadowBlur=5;g.lineWidth=2;
   for(let i=0;i<22;i++)for(let k=0;k<4;k++){const x=14+k*28,y=10+i*23;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*22,y+rnd()*16);g.lineTo(x+rnd()*20,y+16);g.stroke()}
   const tex=new T.CanvasTexture(rc);
   const mm=new T.Mesh(new T.CylinderGeometry(24,46,640,4,1).rotateY(Math.PI/4),new T.MeshStandardMaterial({color:0x0c0509,metalness:.7,roughness:.3,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.95}));
   mm.position.set(0,320,ZC);root.add(mm);
   for(let j=0;j<6;j++)this.sol.push({t:'y',x:0,z:ZC,r:(46-22*(j+.5)/6)*.78+2,y0:j*107,y1:(j+1)*107});
   [[190,4],[150,10],[110,18]].forEach(([r,h])=>edge(box(0,ZC,r,h,dark)));
   const hu={uT:{value:0}};this.hu=hu.uT;
   const heart=new T.Mesh(new T.SphereGeometry(42,40,28),new T.ShaderMaterial({uniforms:hu,
    vertexShader:'varying vec3 vN,vP,vV;void main(){vN=normalize(normalMatrix*normal);vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float uT;varying vec3 vN,vP,vV;void main(){float f=pow(1.-max(dot(normalize(vN),normalize(vV)),0.),2.2);float v=sin(vP.x*.5+uT*1.5)*sin(vP.y*.45-uT)*sin(vP.z*.55+uT*.7);float vein=smoothstep(.85,1.,abs(v));float p=.6+.4*sin(uT*2.2);vec3 c=mix(vec3(.25,0.,.02),vec3(1.,.15,.05),f*p+vein*.6);c+=vec3(1.,.6,.3)*vein*p*.6;gl_FragColor=vec4(c,1.);}'}));
   heart.position.set(0,790,ZC);root.add(heart);this.heart=heart;this.hmat=heart.material;this.sol.push({t:'s',x:0,y:790,z:ZC,r:48});
   halo(0,790,ZC,460,0xff2a1a);
   [[80,0,.4,.3],[102,.9,-.3,.2],[128,1.9,.2,-.35]].forEach(([R,tx,a,b])=>{const m=new T.Mesh(new T.TorusGeometry(R,1.8,8,90),new T.MeshBasicMaterial({color:0xff3a2a}));m.position.set(0,790,ZC);m.rotation.set(tx,0,0);root.add(m);this.rot.push({m,a,b})});
   const bm=new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
   const b=new T.Mesh(new T.CylinderGeometry(5,5,1400,16,1,true),bm);b.position.set(0,1480,ZC);root.add(b);this.beams.push(bm);
  });

  step('spires',()=>{
   const wc=document.createElement('canvas');wc.width=64;wc.height=256;const g=wc.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,256);
   for(let i=0;i<70;i++){g.fillStyle=rnd()<.6?'#ff4a2a':'#a01018';g.fillRect(4+Math.floor(rnd()*7)*8,6+Math.floor(rnd()*30)*8,4,5)}
   const m=new T.MeshStandardMaterial({color:0x100609,metalness:.6,roughness:.35,emissive:0xffffff,emissiveMap:new T.CanvasTexture(wc),emissiveIntensity:.85});
   const tip=new T.MeshBasicMaterial({color:0xff3a2a});
   for(let i=0;i<110;i++){
    const a=rnd()*TAU,d=260+rnd()*2700,w=10+rnd()*20,h=90+rnd()*330,x=Math.cos(a)*d,z=ZC+Math.sin(a)*d;
    box(x,z,w,h,m);
    const c=new T.Mesh(new T.ConeGeometry(w*1.45,h*.3,4),m);c.rotation.y=Math.PI/4;c.position.set(x,h+h*.15,z);root.add(c);
    const o=new T.Mesh(new T.SphereGeometry(2,10,8),tip);o.position.set(x,h*1.3+3,z);root.add(o);
    this.sol.push({t:'y',x,z,r:w*.62,y0:h,y1:h*1.3},{t:'s',x,y:h*1.3+3,z,r:2.5});
   }
  });

  step('ribs',()=>{
   const m=new T.MeshStandardMaterial({color:0x1a0a0e,metalness:.4,roughness:.5,emissive:0x5a0a10,emissiveIntensity:.5,flatShading:true});
   for(let i=0;i<20;i++){
    const R=90+rnd()*90,tb=6+rnd()*4,ang=rnd()*TAU,a=rnd()*TAU,d=300+rnd()*2500,px=Math.cos(a)*d,pz=ZC+Math.sin(a)*d;
    const r=new T.Mesh(new T.TorusGeometry(R,tb,8,40,Math.PI),m);r.position.set(px,0,pz);r.rotation.y=ang;root.add(r);
    for(let k=0;k<=12;k++){const th=k/12*Math.PI;this.sol.push({t:'s',x:px+Math.cos(th)*R*Math.cos(ang),y:Math.sin(th)*R,z:pz-Math.cos(th)*R*Math.sin(ang),r:tb+1.5})}
   }
  });

  step('portal',()=>{
   const pu={uT:{value:0}};this.pu=pu.uT;
   const g=new T.Group();g.position.set(0,85,ZC-400);root.add(g);
   g.add(edge(new T.Mesh(new T.TorusGeometry(70,5,10,64),dark)));
   const sw=new T.Mesh(new T.CircleGeometry(66,48),new T.ShaderMaterial({uniforms:pu,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 vUv;uniform float uT;void main(){vec2 p=vUv-.5;float r=length(p)*2.;float a=atan(p.y,p.x);float s=sin(a*4.+r*18.-uT*2.4)*.5+.5;float al=smoothstep(1.,.85,r)*(.25+.75*s*(1.-r*.4));vec3 c=mix(vec3(.05,0.,.02),vec3(1.,.12,.08),s*(1.-r*.5));gl_FragColor=vec4(c*al*1.4,al);}'}));
   g.add(sw);this.pmat=sw.material;this.sol.push({t:'t',x:0,y:85,z:ZC-400,nx:0,ny:0,nz:1,R:70,r:5});
   const pts=[];for(let k=0;k<8;k++)pts.push(new T.Vector3(Math.sin(k*.7)*130,45+k*12,ZC-250+k*60));
   pts.forEach((p,k)=>{const gr=new T.Group();gr.position.copy(p);const nx=pts[k+1]||new T.Vector3(p.x,p.y+8,p.z+60);gr.lookAt(nx);
    gr.add(new T.Mesh(new T.TorusGeometry(30,1.7,8,48),new T.MeshStandardMaterial({color:0x200608,emissive:0xff2a2a,emissiveIntensity:1})));root.add(gr);
    tmpV.subVectors(nx,p).normalize();this.sol.push({t:'t',x:p.x,y:p.y,z:p.z,nx:tmpV.x,ny:tmpV.y,nz:tmpV.z,R:30,r:1.7})});
  });

  step('sky',()=>{
   const sun=new T.Group();sun.position.set(-1700,800,4000);sun.scale.setScalar(1.75);root.add(sun);
   sun.add(new T.Mesh(new T.SphereGeometry(300,40,28),new T.MeshBasicMaterial({color:0x000000,fog:false})));
   for(let i=0;i<4;i++)sun.add(new T.Mesh(new T.TorusGeometry(300*(1.12+i*.2),3,6,128),new T.MeshBasicMaterial({color:0xff2a1a,fog:false,transparent:true,opacity:.75-i*.15,blending:T.AdditiveBlending,depthWrite:false})));
   const h=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff2210,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));h.scale.set(2200,2200,1);sun.add(h);
   sun.lookAt(0,400,0);this.sol.push({t:'s',x:-1700,y:800,z:4000,r:525});
   const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#3a0a10';g.fillRect(0,0,256,128);g.strokeStyle='#ff4a2a';g.shadowColor='#ff3a1a';g.shadowBlur=6;g.lineWidth=2;
   for(let i=0;i<14;i++){g.beginPath();let x=rnd()*256,y=rnd()*128;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rnd()-.5)*70;y+=(rnd()-.5)*50;g.lineTo(x,y)}g.stroke()}
   const pg=new T.Group();pg.position.set(2300,1100,3700);pg.scale.setScalar(1.6);pg.rotation.z=-.3;root.add(pg);
   pg.add(new T.Mesh(new T.SphereGeometry(220,40,28),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),fog:false})));
   const sat=new T.Mesh(new T.SphereGeometry(34,20,14),new T.MeshBasicMaterial({color:0xd8b0a8,fog:false}));sat.position.set(1900,1000,3300);sat.scale.setScalar(1.6);root.add(sat);
   this.sol.push({t:'s',x:2300,y:1100,z:3700,r:352},{t:'s',x:1900,y:1000,z:3300,r:54});
   // العين العملاقة
   const e=new T.Group();e.position.set(1100,1200,3000);e.scale.setScalar(1.5);root.add(e);
   e.add(new T.Mesh(new T.SphereGeometry(150,32,24),new T.MeshBasicMaterial({color:0x7a0a12})));
   const ir=new T.Mesh(new T.CircleGeometry(96,40),new T.MeshBasicMaterial({color:0xff6a1a}));ir.position.z=149;e.add(ir);
   const pu=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x000000}));pu.position.z=150;pu.scale.set(14,82,1);e.add(pu);
   root.add(e);halo(1100,1200,3000,1050,0xff2a1a);this.eye=e;this.pup=pu;this.sol.push({t:'s',x:1100,y:1200,z:3000,r:232});
  });

  step('crystals',()=>{
   const N=400,im=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true,metalness:.6,roughness:.25,emissive:0x701018,emissiveIntensity:.8}),N),d=new T.Object3D();
   for(let i=0;i<N;i++){const x=(rnd()-.5)*5600,y=20+rnd()*620,z=-2400+rnd()*5600,k=2+rnd()*9;d.position.set(x,y,z);d.rotation.set(rnd()*6,rnd()*6,rnd()*6);d.scale.set(k,k*2.6,k);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,col(rnd()<.8?.99:.05,.9,.45));this.sol.push({t:'s',x,y,z,r:k*1.2})}
   im.frustumCulled=false;root.add(im);
  });

  step('aurora',()=>{
   [0,.97,.04].forEach((hh,i)=>{
    const u={uT:{value:0},uH:{value:hh}};
    const m=new T.Mesh(new T.PlaneGeometry(2000,320,90,1),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,
     vertexShader:'uniform float uT;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.y+=sin(p.x*.008+uT*.4)*50.+sin(p.x*.02-uT*.7)*14.;p.z+=sin(p.x*.005+uT*.3)*140.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
     fragmentShader:'uniform float uT,uH;varying vec2 vUv;vec3 hsv(float h,float s,float v){vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return v*mix(vec3(1.),k,s);}void main(){float a=smoothstep(0.,.25,vUv.y)*pow(1.-vUv.y,1.5);a*=.5+.5*sin(vUv.x*38.+uT*1.3);vec3 c=hsv(uH+vUv.x*.05,.85,1.);gl_FragColor=vec4(c*a,a);}'}));
    m.position.set(Math.sin(i*2.1)*500,760+i*70,ZC+Math.cos(i*2.1)*800);m.rotation.y=i*2.1;root.add(m);this.au.push(u);
   });
  });

  step('fx',()=>{
   for(let i=0;i<20;i++){const a=i/20*TAU+.3,d=380+rnd()*2400,bm=new T.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:.15,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
    const b=new T.Mesh(new T.CylinderGeometry(2.5,2.5,1200,12,1,true),bm);b.position.set(Math.cos(a)*d,600,ZC+Math.sin(a)*d);root.add(b);this.beams.push(bm)}
   for(let i=0;i<24;i++){const m=new T.Mesh(new T.RingGeometry(10,11.5,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
    m.position.set((rnd()-.5)*5600,.5,-2400+rnd()*5600);root.add(m);this.pool.push({m,ph:rnd()})}
   const N=1600,pp=new Float32Array(N*3),pc=new Float32Array(N*3);
   for(let i=0;i<N;i++){const c=col(rnd()<.8?.0:.07,.9,.6);pc[i*3]=c.r;pc[i*3+1]=c.g;pc[i*3+2]=c.b;this.ash.push({x:(rnd()-.5)*5600,z:-2400+rnd()*5600,f:rnd(),ph:rnd()*6,sp:.015+rnd()*.03})}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('color',new T.BufferAttribute(pc,3));
   const p=new T.Points(g,new T.PointsMaterial({size:5,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.frustumCulled=false;root.add(p);this.ashG=g;
  });

  step('outer',()=>{
   const out=()=>{let x,z;do{x=(rnd()-.5)*5800;z=-2400+rnd()*5600}while(Math.abs(x)<1550&&z>-1130&&z<1930);return[x,z]};
   const rc=document.createElement('canvas');rc.width=128;rc.height=512;const g=rc.getContext('2d');g.fillStyle='#0a0408';g.fillRect(0,0,128,512);g.strokeStyle='#ff3030';g.shadowColor='#ff2020';g.shadowBlur=5;g.lineWidth=2;
   for(let i=0;i<22;i++)for(let k=0;k<4;k++){const x=14+k*28,y=10+i*23;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*22,y+rnd()*16);g.lineTo(x+rnd()*20,y+16);g.stroke()}
   const rm=new T.MeshStandardMaterial({color:0x0c0509,metalness:.7,roughness:.3,emissive:0xffffff,emissiveMap:new T.CanvasTexture(rc),emissiveIntensity:.95});
   for(let q=0;q<6;q++){const[x,z]=out(),H=260+rnd()*140;
    const mm=new T.Mesh(new T.CylinderGeometry(12,24,H,4,1).rotateY(Math.PI/4),rm);mm.position.set(x,H/2,z);root.add(mm);
    for(let j=0;j<4;j++)this.sol.push({t:'y',x,z,r:(24-12*(j+.5)/4)*.78+1.5,y0:j*H/4,y1:(j+1)*H/4});
    edge(box(x,z,60,3,dark));
    const hh=new T.Mesh(new T.SphereGeometry(16,24,18),this.hmat);hh.position.set(x,H+50,z);root.add(hh);halo(x,H+50,z,170,0xff2a1a);this.sol.push({t:'s',x,y:H+50,z,r:18})}
   for(let q=0;q<4;q++){const[x,z]=out(),ry=rnd()*TAU,gg=new T.Group();gg.position.set(x,70,z);gg.rotation.y=ry;root.add(gg);
    gg.add(edge(new T.Mesh(new T.TorusGeometry(55,4,10,56),dark)));gg.add(new T.Mesh(new T.CircleGeometry(52,40),this.pmat));
    this.sol.push({t:'t',x,y:70,z,nx:Math.sin(ry),ny:0,nz:Math.cos(ry),R:55,r:4})}
   {const pts=[];for(let k=0;k<12;k++)pts.push(new T.Vector3(Math.sin(k*.6)*220,45+k*3,-2400+k*165));
    pts.forEach((p,k)=>{const gr=new T.Group();gr.position.copy(p);const nx=pts[k+1]||new T.Vector3(p.x,p.y+3,p.z+165);gr.lookAt(nx);
     gr.add(new T.Mesh(new T.TorusGeometry(30,1.7,8,48),new T.MeshStandardMaterial({color:0x200608,emissive:0xff2a2a,emissiveIntensity:1})));root.add(gr);
     tmpV.subVectors(nx,p).normalize();this.sol.push({t:'t',x:p.x,y:p.y,z:p.z,nx:tmpV.x,ny:tmpV.y,nz:tmpV.z,R:30,r:1.7})})}
  });
  this.sol=this.sol.concat(this.P.map(p=>({t:'b',x:p.x,z:p.z,r:p.r,h:p.h})));
  if(!this.bad)DF.say('اقترب من القلب النابض… إن استطعت');
 },

 update(dt,t,DF){
  try{
   this.rot.forEach(o=>{o.m.rotation.x+=dt*o.a;o.m.rotation.y+=dt*o.b});
   if(this.hu)this.hu.value=t;if(this.pu)this.pu.value=t;
   if(this.heart)this.heart.scale.setScalar(1+.07*Math.pow(Math.sin(t*2.2),2));
   if(this.eye){this.eye.lookAt(DF.cam.position);this.pup.scale.x=14+8*Math.sin(t*.7)}
   this.beams.forEach((m,i)=>{m.opacity=.1+.14*Math.max(0,Math.sin(t*1.1+i*1.7))});
   this.au.forEach(u=>u.uT.value=t);
   this.pool.forEach(o=>{const k=(t*.3+o.ph)%1;o.m.scale.setScalar(1+k*6);o.m.material.opacity=.8*(1-k)});
   if(this.ashG){const pa=this.ashG.attributes.position.array;
    for(let i=0;i<this.ash.length;i++){const o=this.ash[i];o.f=(o.f+dt*o.sp)%1;pa[i*3]=o.x+Math.sin(t*.2+o.ph)*20;pa[i*3+1]=2+o.f*650;pa[i*3+2]=o.z+Math.cos(t*.17+o.ph)*20}
    this.ashG.attributes.position.needsUpdate=true}
   this.acc+=dt;if(this.acc>.15){this.acc=0;const T=DF.THREE,k=.5+.5*Math.sin(t*.35),c=(a,b,l)=>new T.Color().setHSL(a,b,l).getHex();
    DF.env({clear:c(.97,.8,.035+.015*k),top:c(.99,.85,.09+.03*k),fog:c(.99,.8,.07+.03*k)})}
  }catch(e){if(!this.ue){this.ue=1;console.error('rift:update',e);DF.say('⚠ '+(e&&e.message||e))}}
 },

 groundH(x,z){
  if(Math.abs(x)>2980||z<-2580||z>3380)return null;
  let h=0;for(const p of this.P)if(Math.abs(x-p.x)<p.r&&Math.abs(z-p.z)<p.r&&p.h>h)h=p.h;
  return h;
 },

 dispose(DF){
  const o=this.sv;if(!o)return;
  DF.hemi.color.setHex(o.hc);DF.hemi.groundColor.setHex(o.hg);DF.hemi.intensity=o.hi;
  DF.sun.color.setHex(o.sc);DF.sun.intensity=o.si;DF.sun.position.copy(o.sp);
 }
});
})();
