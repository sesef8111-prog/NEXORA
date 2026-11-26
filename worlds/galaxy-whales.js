// عالم مستقل: حيتان المجرّة
// لتعديله أرسل هذا الملف فقط. يسجّل نفسه عبر DF.registerWorld.
(function(){
/* =====================================================================
   حيتان المجرّة - عالم كوني سحري · مكان فقط
   سماء سديم حيّ ونجوم · بحيرة مرآة تعكس المجرة وتنبض بحلقات ضوء
   شجرة العوالم العملاقة بتاج متوهّج وبتلات تتساقط · حيتان سماوية ضخمة تسبح
   قناديل بحر مضيئة · جزر بلورية بشلالات ضوء · بوابات طيران · كوكب بحلقات
   ===================================================================== */
DF.registerWorld({
 name:'حيتان المجرّة',
 spawn:{x:0,z:-750,y:70,yaw:0},
 env:{clear:0x05030f,top:0x0a0620,fog:0x120a2e,density:.00012,stars:0,sky:0,dust:1},

 build(DF){
  const T=DF.THREE,root=DF.root,ZC=600,TAU=Math.PI*2;
  let s=57;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const col=(h,sa=.8,l=.6)=>new T.Color().setHSL(((h%1)+1)%1,sa,l);
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
   r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  const halo=(x,y,z,sz,c,fog)=>{const h=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:!!fog}));h.position.set(x,y,z);h.scale.set(sz,sz,1);root.add(h);return h};
  const NEB=`
float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(hh(i),hh(i+vec3(1.,0.,0.)),f.x),mix(hh(i+vec3(0.,1.,0.)),hh(i+vec3(1.,1.,0.)),f.x),f.y),
mix(mix(hh(i+vec3(0.,0.,1.)),hh(i+vec3(1.,0.,1.)),f.x),mix(hh(i+vec3(0.,1.,1.)),hh(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p*=2.03;a*=.5;}return s;}
vec3 nebula(vec3 d,float t){
float a=fbm(d*2.2+vec3(0.,t*.01,0.));
float b=fbm(d*4.1+vec3(7.,0.,t*.015)+a*1.5);
vec3 c=mix(vec3(.02,.01,.09),vec3(.38,.09,.6),smoothstep(.3,.75,a));
c=mix(c,vec3(.0,.55,.72),smoothstep(.45,.85,b)*.8);
c+=vec3(.95,.3,.6)*pow(smoothstep(.5,.9,a*b*1.9),2.)*.7;
float band=exp(-pow(dot(d,normalize(vec3(.3,.8,.5))),2.)*10.);
c+=vec3(.5,.4,.8)*band*(.25+.5*fbm(d*9.));
float sd=hh(floor(d*320.));
c+=vec3(1.,.95,.9)*step(.9972,sd)*(.5+.5*hh(floor(d*320.)+3.));
c+=vec3(.7,.85,1.)*step(.9992,hh(floor(d*140.)))*1.4;
return c;}`;
  this.sv={hc:DF.hemi.color.getHex(),hg:DF.hemi.groundColor.getHex(),hi:DF.hemi.intensity,sc:DF.sun.color.getHex(),si:DF.sun.intensity,sp:DF.sun.position.clone()};
  DF.hemi.color.setHex(0xbfa8ff);DF.hemi.groundColor.setHex(0x10306a);DF.hemi.intensity=1.0;
  DF.sun.color.setHex(0xffc8ee);DF.sun.intensity=1.0;DF.sun.position.set(-50,80,60);
  this.P=[];this.sol=[];this.uT={value:0};this.whales=[];this.jel=[];this.gates=[];this.M=[];this.au=[];this.pet=[];this.petG=null;this.ff=[];this.ffG=null;this.orbs=[];this.beams=[];this.fallU=[];this.acc=0;this.bad=0;
  const step=(n,f)=>{try{f()}catch(e){this.bad++;console.error('whales:'+n,e);DF.say('⚠ '+n+': '+(e&&e.message||e))}};
  const CX=0,CZ=ZC;

  step('sky',()=>{
   const m=new T.Mesh(new T.SphereGeometry(9000,32,16),new T.ShaderMaterial({uniforms:{uT:this.uT},side:T.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uT;varying vec3 vD;'+NEB+'void main(){gl_FragColor=vec4(nebula(normalize(vD),uT),1.);}'}));
   m.renderOrder=-2;m.frustumCulled=false;root.add(m);this.sky=m;
  });

  step('lake',()=>{
   const g=new T.Mesh(new T.PlaneGeometry(40000,40000).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{uT:this.uT},
    vertexShader:'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
    fragmentShader:'uniform float uT;varying vec3 vW;'+NEB+`void main(){
vec3 V=normalize(vW-cameraPosition);
float d=length(vW.xz-vec2(0.,600.));float rip=sin(d*.05-uT*1.4)*exp(-d*.0007);
vec3 R=vec3(V.x,abs(V.y),V.z);
R=normalize(R+vec3(cos(vW.x*.03+uT*.5),0.,sin(vW.z*.027-uT*.4))*.012+vec3(rip*.05,0.,rip*.05));
vec3 c=nebula(R,uT)*.95+vec3(.015,.02,.06);
float ring=smoothstep(.96,1.,sin(d*.05-uT*1.4))*exp(-d*.001);c+=vec3(.3,.9,1.)*ring*.55;
vec2 q=abs(fract(vW.xz*.01)-.5);float gln=smoothstep(.485,.5,max(q.x,q.y))*.07*exp(-length(vW-cameraPosition)*.0004);c+=vec3(.5,.7,1.)*gln;
gl_FragColor=vec4(c,1.);}`}));
   g.position.set(0,0,ZC);root.add(g);
  });

  step('tree',()=>{
   const vc=document.createElement('canvas');vc.width=128;vc.height=256;const g=vc.getContext('2d');g.fillStyle='#0a0618';g.fillRect(0,0,128,256);
   g.shadowColor='#6ff';g.shadowBlur=6;g.strokeStyle='#7ff0ff';
   for(let i=0;i<14;i++){g.lineWidth=1+rnd()*2;g.beginPath();let x=rnd()*128,y=0;g.moveTo(x,y);for(let k=0;k<8;k++){x+=(rnd()-.5)*30;y+=32;g.lineTo(x,y)}g.stroke()}
   const vt=new T.CanvasTexture(vc);vt.wrapS=vt.wrapT=T.RepeatWrapping;vt.repeat.set(3,2);
   const H=430,geo=new T.CylinderGeometry(26,72,H,18,10);const pa=geo.attributes.position;
   for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),a=y*.012,cs=Math.cos(a),sn=Math.sin(a),w=1+.08*Math.sin(y*.05+Math.atan2(z,x)*3);pa.setX(i,(x*cs-z*sn)*w);pa.setZ(i,(x*sn+z*cs)*w)}
   geo.computeVertexNormals();
   const trunk=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x1a1030,metalness:.4,roughness:.5,emissive:0xffffff,emissiveMap:vt,emissiveIntensity:.9}));
   trunk.position.set(CX,H/2,CZ);root.add(trunk);
   for(let j=0;j<7;j++){const f=(j+.5)/7;this.sol.push({t:'y',x:CX,z:CZ,r:(72-46*f)*.92+2,y0:j*H/7,y1:(j+1)*H/7})}
   const bm=new T.MeshStandardMaterial({color:0x1a1030,metalness:.4,roughness:.5,emissive:0x2a1a6a,emissiveIntensity:.7});
   for(let i=0;i<7;i++){const a=i/7*TAU,len=210,br=new T.Mesh(new T.CylinderGeometry(5,13,len,8),bm);
    br.position.set(CX+Math.cos(a)*len*.25,H-10+len*.3,CZ+Math.sin(a)*len*.25);br.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9);root.add(br);
    const ex=CX+Math.cos(a)*len*.5,ey=H-10+len*.6,ez=CZ+Math.sin(a)*len*.5;
    for(let k=0;k<4;k++)this.sol.push({t:'s',x:CX+(ex-CX)*(k+1)/4,y:H-10+(ey-H+10)*(k+1)/4,z:CZ+(ez-CZ)*(k+1)/4,r:12-k*1.5})}
   const CY=H+110,N=300,im=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xffffff}),N),d=new T.Object3D();
   for(let i=0;i<N;i++){const a=rnd()*TAU,b=Math.acos(2*rnd()-1),r=110+rnd()*160,x=CX+Math.sin(b)*Math.cos(a)*r,y=CY+Math.cos(b)*r*.8,z=CZ+Math.sin(b)*Math.sin(a)*r,k=3+rnd()*8;
    d.position.set(x,y,z);d.scale.set(k,k,k);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,col([.52,.85,.95,.13,.75][i%5],.9,.62));
    if(i%5===0)this.sol.push({t:'s',x,y,z,r:k*1.1})}
   im.frustumCulled=false;root.add(im);
   halo(CX,CY,CZ,900,0xc86bff);halo(CX,CY,CZ,420,0x7ff0ff);
   const bmat=new T.MeshBasicMaterial({color:0xcfa8ff,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
   const b=new T.Mesh(new T.CylinderGeometry(6,6,1500,16,1,true),bmat);b.position.set(CX,CY+750,CZ);root.add(b);this.beams.push(bmat);
   const NP=1100,pp=new Float32Array(NP*3),pc=new Float32Array(NP*3);
   for(let i=0;i<NP;i++){const c=col(rnd()<.6?.92:.5,.8,.72);pc[i*3]=c.r;pc[i*3+1]=c.g;pc[i*3+2]=c.b;this.pet.push({a:rnd()*TAU,f:rnd(),sp:.02+rnd()*.03,r:80+rnd()*260,ph:rnd()*6})}
   const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));
   const pts=new T.Points(pg,new T.PointsMaterial({size:5,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pts.frustumCulled=false;root.add(pts);this.petG=pg;this.crownY=CY;
  });

  step('whales',()=>{
   const mk=(sc,hue,R,y,sp,a0)=>{
    const u=14*sc,g=new T.Group(),segs=[];
    const prof=[.55,.82,.98,1,.96,.86,.72,.56,.4,.28];
    const mA=new T.MeshStandardMaterial({color:col(hue,.5,.22),emissive:col(hue,.85,.32),emissiveIntensity:.55,roughness:.5,metalness:.2});
    const mB=new T.MeshStandardMaterial({color:col(hue+.04,.5,.3),emissive:col(hue+.06,.9,.5),emissiveIntensity:.9,roughness:.4,metalness:.2});
    for(let i=0;i<10;i++){
     const sg=new T.Group(),rad=u*prof[i],z=(3.5-i)*u*1.1;sg.position.set(0,0,z);
     const m=new T.Mesh(new T.SphereGeometry(1,16,12),i%2?mB:mA);m.scale.set(rad,rad*.9,u*.95);sg.add(m);
     for(const sd of[-1,1]){const dot=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col(hue+.15,.9,.7),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));dot.position.set(sd*rad*.95,rad*.2,0);dot.scale.set(rad*.8,rad*.8,1);sg.add(dot)}
     g.add(sg);segs.push({sg,i,rad});
    }
    const fl=new T.Mesh(new T.SphereGeometry(1,16,8),mB);fl.scale.set(u*2.6,u*.14,u*1.1);fl.position.set(0,0,-u*.9);segs[9].sg.add(fl);
    const fins=[-1,1].map(sd=>{const f=new T.Mesh(new T.SphereGeometry(1,12,8),mB);f.scale.set(u*1.5,u*.1,u*.55);f.position.set(sd*u*1.0,-u*.35,0);segs[2].sg.add(f);return{f,sd}});
    for(const sd of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(u*.12,10,8),new T.MeshBasicMaterial({color:0xffffff}));e.position.set(sd*u*.5,u*.12,u*.6);segs[0].sg.add(e)}
    const hl=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col(hue,.9,.6),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));hl.scale.set(u*14,u*8,1);g.add(hl);
    root.add(g);this.whales.push({g,segs,u,R,y,sp,a:a0,ph:rnd()*6,fins});
   };
   [[2.4,.78,1100,380,.020,0],[1.9,.52,1500,520,-.017,2],[3.0,.9,1900,300,.013,4],[1.6,.58,800,620,-.024,1],[2.2,.08,2300,460,.011,3],[1.4,.7,1250,210,.022,5]].forEach(a=>mk(...a));
  });

  step('jelly',()=>{
   for(let i=0;i<38;i++){
    const a=rnd()*TAU,r=200+rnd()*2800,y0=60+rnd()*640,rad=10+rnd()*22,hue=[.9,.5,.76,.12,.58][i%5],g=new T.Group();
    const bm=new T.MeshBasicMaterial({color:col(hue,.85,.6),transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
    g.add(new T.Mesh(new T.SphereGeometry(rad,18,10,0,TAU,0,Math.PI*.55),bm));
    const hl=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col(hue,.9,.65),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));hl.scale.set(rad*4,rad*4,1);g.add(hl);
    const lp=[];for(let k=0;k<8;k++){const t=k/8*TAU;for(let j=0;j<4;j++){lp.push(Math.cos(t)*rad*.7,-j*rad*.9,Math.sin(t)*rad*.7,Math.cos(t)*rad*.7+Math.sin(j+k)*rad*.2,-(j+1)*rad*.9,Math.sin(t)*rad*.7)}}
    const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(new Float32Array(lp),3));g.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:col(hue,.8,.7),transparent:true,opacity:.6,blending:T.AdditiveBlending})));
    const x=Math.cos(a)*r,z=ZC+Math.sin(a)*r;g.position.set(x,y0,z);root.add(g);this.jel.push({g,y0,ph:rnd()*6,rad});
    this.sol.push({t:'s',x,y:y0,z,r:rad*1.05,pm:g,pm0:y0});
   }
  });

  const fallMat=L=>{const u={uT:this.uT,uL:{value:L}};return new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float uT,uL;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){float x=vUv.x;float e=smoothstep(0.,.15,x)*smoothstep(1.,.85,x);float q=n(vec2(x*12.,vUv.y*uL*.03+uT*1.8))*.6+n(vec2(x*30.,vUv.y*uL*.08+uT*3.))*.4;float a=e*smoothstep(.2,.9,q)*.8;a*=smoothstep(0.,.04,vUv.y);vec3 c=mix(vec3(.2,.9,1.),vec3(1.,.4,.9),vUv.y);gl_FragColor=vec4(c*a,a);}'})};

  step('islands',()=>{
   const rock=new T.MeshStandardMaterial({color:0x1d1236,flatShading:true,roughness:.6,metalness:.3,emissive:0x2a1060,emissiveIntensity:.35});
   const top=new T.MeshStandardMaterial({color:0x14283a,roughness:.5,emissive:0x0a6a7a,emissiveIntensity:.7});
   const cry=new T.MeshStandardMaterial({color:0x8affff,flatShading:true,emissive:0x40e0f0,emissiveIntensity:.9,metalness:.5,roughness:.2});
   const cry2=new T.MeshStandardMaterial({color:0xff9aef,flatShading:true,emissive:0xff4ad0,emissiveIntensity:.9,metalness:.5,roughness:.2});
   for(let i=0;i<14;i++){
    const a=i*.9+.2,d=650+rnd()*2200,r=80+rnd()*80,h=130+rnd()*120,y0=170+rnd()*380,x=Math.cos(a)*d,z=ZC+Math.sin(a)*d;
    const m=new T.Mesh(new T.ConeGeometry(r,h,9,2).rotateX(Math.PI),rock);m.position.set(x,y0,z);root.add(m);
    const tp=new T.Mesh(new T.CylinderGeometry(r*.98,r,4,28),top);tp.position.y=h/2+2;m.add(tp);
    for(let k=0;k<4;k++){const aa=rnd()*TAU,dd=rnd()*r*.6,hc=40+rnd()*70,c=new T.Mesh(new T.ConeGeometry(5+rnd()*5,hc,5),k%2?cry:cry2);c.position.set(Math.cos(aa)*dd,h/2+4+hc/2,Math.sin(aa)*dd);c.rotation.z=(rnd()-.5)*.3;m.add(c)}
    this.M.push({m,y0,ph:rnd()*6});
    for(let j=0;j<4;j++)this.sol.push({t:'y',x,z,r:r*(1-(j+.5)/4)+2,y0:y0+h/2-(j+1)*h/4,y1:y0+h/2-j*h/4,pm:m,pm0:y0});
    this.sol.push({t:'y',x,z,r:6,y0:y0+h/2,y1:y0+h/2+70,pm:m,pm0:y0});
    const HH=h/2+y0+2;
    for(let q=0;q<2+(i%2);q++){const ph=rnd()*TAU,w=10+rnd()*18,W=new T.Mesh(new T.PlaneGeometry(w,HH),fallMat(HH));W.position.set(Math.cos(ph)*r*.95,h/2+2-HH/2,Math.sin(ph)*r*.95);W.rotation.y=Math.PI/2-ph;m.add(W);
     halo(x+Math.cos(ph)*r*.95,6,z+Math.sin(ph)*r*.95,w*5+40,0x9ff0ff)}
   }
  });

  step('gates',()=>{
   const pts=[];for(let k=0;k<16;k++){const a=-1.4+k*.5,rad=900-k*45;pts.push(new T.Vector3(CX+Math.cos(a)*rad,45+k*26,CZ+Math.sin(a)*rad-300+k*0))}
   pts.forEach((p,k)=>{const gr=new T.Group();gr.position.copy(p);const nx=pts[k+1]||new T.Vector3(CX,p.y+10,CZ);gr.lookAt(nx);const hc=col(.5+k*.025,.9,.62);
    gr.add(new T.Mesh(new T.TorusGeometry(28,1.6,10,48),new T.MeshStandardMaterial({color:hc,emissive:hc,emissiveIntensity:.95})));
    const inner=new T.Mesh(new T.TorusGeometry(21,.5,8,40),new T.MeshBasicMaterial({color:hc,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));gr.add(inner);root.add(gr);this.gates.push(inner);
    const nz=new T.Vector3().subVectors(nx,p).normalize();this.sol.push({t:'t',x:p.x,y:p.y,z:p.z,nx:nz.x,ny:nz.y,nz:nz.z,R:28,r:1.6})});
  });

  step('crystals',()=>{
   const m1=new T.MeshStandardMaterial({color:0x2a1a50,flatShading:true,metalness:.6,roughness:.25,emissive:0x6a2aff,emissiveIntensity:.7});
   for(let i=0;i<70;i++){const a=rnd()*TAU,d=250+rnd()*3000,x=Math.cos(a)*d,z=ZC+Math.sin(a)*d,h=40+rnd()*160,r=6+rnd()*14,hc=[.76,.52,.9,.58][i%4];
    if(Math.hypot(x-CX,z-CZ)<190)continue;
    const mt=m1.clone();mt.emissive=col(hc,.9,.5);const c=new T.Mesh(new T.ConeGeometry(r,h,5),mt);c.position.set(x,h/2,z);c.rotation.y=rnd()*3;root.add(c);
    this.sol.push({t:'y',x,z,r:r*.55,y0:0,y1:h*.85});if(i%3===0)halo(x,h*.6,z,r*8,col(hc,.9,.6).getHex())}
  });

  step('planet',()=>{
   const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
   for(let y=0;y<256;y+=4){g.fillStyle='hsl('+(280+Math.sin(y*.05)*30+rnd()*10)+','+(40+rnd()*30)+'%,'+(40+Math.sin(y*.11)*14)+'%)';g.fillRect(0,y,256,4)}
   const pg=new T.Group();pg.position.set(3400,1900,5200);pg.scale.setScalar(1.8);pg.rotation.z=-.4;root.add(pg);
   pg.add(new T.Mesh(new T.SphereGeometry(380,48,32),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:.9,emissive:0x20103a,emissiveIntensity:.5,fog:false})));
   const rc=document.createElement('canvas');rc.width=rc.height=512;const r=rc.getContext('2d');
   for(let k=0;k<70;k++){const rad=256*(.63+k/70*.37);r.strokeStyle='rgba(190,210,255,'+(.1+rnd()*.5)+')';r.lineWidth=2+rnd()*5;r.beginPath();r.arc(256,256,rad,0,TAU);r.stroke()}
   pg.add(new T.Mesh(new T.RingGeometry(380*1.4,380*2.3,128).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(rc),transparent:true,side:T.DoubleSide,depthWrite:false,fog:false})));
   const moon=new T.Mesh(new T.SphereGeometry(160,32,24),new T.MeshBasicMaterial({color:0x9ff0ff,fog:false}));moon.position.set(-2800,1500,4200);root.add(moon);halo(-2800,1500,4200,1100,0x40d0ff);
   this.sol.push({t:'s',x:-2800,y:1500,z:4200,r:160},{t:'s',x:3400,y:1900,z:5200,r:690});
  });

  step('aurora',()=>{
   [.75,.5,.9].forEach((hh,i)=>{const u={uT:{value:0},uH:{value:hh}};
    const m=new T.Mesh(new T.PlaneGeometry(2000,320,90,1),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,
     vertexShader:'uniform float uT;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.y+=sin(p.x*.008+uT*.4)*50.+sin(p.x*.02-uT*.7)*14.;p.z+=sin(p.x*.005+uT*.3)*140.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
     fragmentShader:'uniform float uT,uH;varying vec2 vUv;vec3 hsv(float h,float s,float v){vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return v*mix(vec3(1.),k,s);}void main(){float a=smoothstep(0.,.25,vUv.y)*pow(1.-vUv.y,1.6);a*=.5+.5*sin(vUv.x*40.+uT);vec3 c=hsv(uH+vUv.x*.1,.7,1.);gl_FragColor=vec4(c*a,a*.9);}'}));
    m.position.set(Math.sin(i*2.1)*900,820+i*80,ZC+Math.cos(i*2.1)*1200);m.rotation.y=i*2.1;root.add(m);this.au.push(u)});
  });

  step('fireflies',()=>{
   const N=1400,pp=new Float32Array(N*3),pc=new Float32Array(N*3);
   for(let i=0;i<N;i++){const c=col([.5,.9,.13][i%3],.8,.7);pc[i*3]=c.r;pc[i*3+1]=c.g;pc[i*3+2]=c.b;this.ff.push({x:(rnd()-.5)*5200,z:ZC+(rnd()-.5)*5200,y:5+rnd()*500,ph:rnd()*6,sp:.1+rnd()*.3})}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('color',new T.BufferAttribute(pc,3));
   const p=new T.Points(g,new T.PointsMaterial({size:4,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.frustumCulled=false;root.add(p);this.ffG=g;
  });

  this.sol=this.sol.concat(this.P.map(p=>({t:'b',x:p.x,z:p.z,r:p.r,h:p.h})));
  if(!this.bad)DF.say('حلّق نحو شجرة العوالم… والحيتان تسبح فوقك');
 },

 update(dt,t,DF){
  try{
   this.uT.value=t;this.sky.position.copy(DF.cam.position);
   this.whales.forEach(o=>{
    o.a+=o.sp*dt;const a=o.a,sg=Math.sign(o.sp);
    o.g.position.set(Math.cos(a)*o.R,o.y+Math.sin(t*.3+o.ph)*18,600+Math.sin(a)*o.R);
    o.g.rotation.y=Math.atan2(-Math.sin(a)*sg,Math.cos(a)*sg);
    o.segs.forEach(q=>{const ph=t*1.1-q.i*.6,k=.3+q.i*.09;q.sg.position.y=Math.sin(ph)*o.u*.3*k;q.sg.rotation.x=-Math.cos(ph)*.22*k});
    o.fins.forEach(f=>{f.f.rotation.z=f.sd*(.35+.35*Math.sin(t*1.1+o.ph))});
   });
   this.jel.forEach(o=>{const p=Math.sin(t*1.5+o.ph);o.g.position.y=o.y0+Math.sin(t*.4+o.ph)*14;o.g.scale.set(1-.08*p,1+.14*p,1-.08*p)});
   this.gates.forEach((m,i)=>{m.rotation.z+=dt*(i%2?.8:-.8)});
   this.M.forEach(o=>{o.m.position.y=o.y0+Math.sin(t*.25+o.ph)*12});
   this.beams.forEach((m,i)=>{m.opacity=.13+.07*Math.sin(t*1.2+i)});
   this.au.forEach(u=>u.uT.value=t);
   if(this.petG){const pa=this.petG.attributes.position.array;
    for(let i=0;i<this.pet.length;i++){const o=this.pet[i];o.f=(o.f+dt*o.sp)%1;const f=o.f,a=o.a+t*.12+f*3,r=o.r*(.35+f*1.1);
     pa[i*3]=Math.cos(a)*r+Math.sin(t*.5+o.ph)*8;pa[i*3+1]=this.crownY+60-f*(this.crownY+60);pa[i*3+2]=600+Math.sin(a)*r}
    this.petG.attributes.position.needsUpdate=true}
   if(this.ffG){const pa=this.ffG.attributes.position.array;
    for(let i=0;i<this.ff.length;i++){const o=this.ff[i];pa[i*3]=o.x+Math.sin(t*o.sp+o.ph)*30;pa[i*3+1]=o.y+Math.sin(t*o.sp*1.7+o.ph)*18;pa[i*3+2]=o.z+Math.cos(t*o.sp+o.ph)*30}
    this.ffG.attributes.position.needsUpdate=true}
   this.acc+=dt;if(this.acc>.2){this.acc=0;const T=DF.THREE,k=Math.sin(t*.04),c=(a,b,l)=>new T.Color().setHSL(a,b,l).getHex();
    DF.env({clear:c(.74+.02*k,.6,.03),top:c(.72+.02*k,.65,.07),fog:c(.74+.03*k,.55,.07)})}
  }catch(e){if(!this.ue){this.ue=1;console.error('whales:update',e);DF.say('⚠ '+(e&&e.message||e))}}
 },

 groundH(x,z){
  if(Math.abs(x)>6000||z<-3000||z>6000)return null;
  return 0;
 },

 dispose(DF){
  const o=this.sv;if(!o)return;
  DF.hemi.color.setHex(o.hc);DF.hemi.groundColor.setHex(o.hg);DF.hemi.intensity=o.hi;
  DF.sun.color.setHex(o.sc);DF.sun.intensity=o.si;DF.sun.position.copy(o.sp);
 }
});
})();
