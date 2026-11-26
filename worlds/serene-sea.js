// عالم مستقل: بحر السكينة
// لتعديله أرسل هذا الملف فقط. يسجّل نفسه عبر DF.registerWorld.
(function(){
/* =====================================================================
   بحر السكينة - عالم مائي هادئ للاسترخاء والنوم · مكان فقط
   محيط لا نهائي ناعم · جزر طافية وأعمدة صخرية · عشرات الشلالات تنهمر إلى المحيط
   غيوم منخفضة وعالية وطبقة عليا فوقها جزر أخرى · غروب دافئ · فوانيس وأضواء تطفو
   ===================================================================== */
DF.registerWorld({
 name:'بحر السكينة',
 spawn:{x:0,z:-700,y:70,yaw:0},
 env:{clear:0xf7b48e,top:0x2a3a8f,fog:0xf0b4a4,density:.00007,stars:1,sky:1,dust:0},

 build(DF){
  const T=DF.THREE,root=DF.root,ZC=500,TAU=Math.PI*2;
  let s=41;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
   r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  const cloudTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
   for(let i=0;i<14;i++){const x=40+rnd()*176,y=44+rnd()*40,r=24+rnd()*34,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,128)}
   return new T.CanvasTexture(c)})();
  this.sv={hc:DF.hemi.color.getHex(),hg:DF.hemi.groundColor.getHex(),hi:DF.hemi.intensity,sc:DF.sun.color.getHex(),si:DF.sun.intensity,sp:DF.sun.position.clone()};
  DF.hemi.color.setHex(0xffd9c4);DF.hemi.groundColor.setHex(0x2a8aa0);DF.hemi.intensity=1.1;
  DF.sun.color.setHex(0xffc08a);DF.sun.intensity=1.0;DF.sun.position.set(-60,25,120);
  this.sol=[];this.pil=[];this.M=[];this.uT={value:0};this.ou={uT:this.uT};this.cl=[];this.pool=[];this.lan=[];this.acc=0;this.bad=0;
  const step=(n,f)=>{try{f()}catch(e){this.bad++;console.error('sea:'+n,e);DF.say('⚠ '+n+': '+(e&&e.message||e))}};
  const rock=new T.MeshStandardMaterial({color:0x8a7f9c,flatShading:true,roughness:.85,metalness:.05,emissive:0x2a2040,emissiveIntensity:.35});
  const grass=new T.MeshStandardMaterial({color:0x4aa57a,roughness:.9,emissive:0x1c5a40,emissiveIntensity:.5});
  const leaf=new T.MeshStandardMaterial({color:0x2f8a64,flatShading:true,emissive:0x124a34,emissiveIntensity:.5}),trunk=new T.MeshStandardMaterial({color:0x6a4a3a,flatShading:true});
  const mist=(x,y,z,sz)=>{const h=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xeaf6ff,blending:T.AdditiveBlending,transparent:true,opacity:.7,depthWrite:false}));h.position.set(x,y,z);h.scale.set(sz,sz*.7,1);root.add(h)};
  const fallMat=(L)=>new T.ShaderMaterial({uniforms:{uT:this.uT,uL:{value:L}},transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float uT,uL;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){float x=vUv.x;float e=smoothstep(0.,.12,x)*smoothstep(1.,.88,x);float q=n(vec2(x*14.,vUv.y*uL*.04+uT*2.2))*.6+n(vec2(x*34.,vUv.y*uL*.09+uT*3.4))*.4;float st=smoothstep(.25,.9,q);float a=e*(.35+.55*st);a*=smoothstep(0.,.03,vUv.y);vec3 c=mix(vec3(.55,.8,.95),vec3(1.),st);gl_FragColor=vec4(c,a);}'});

  // جزيرة طافية: صخر مقلوب + عشب + أشجار + شلالات تنزل حتى المحيط
  const island=(x,y,z,r,h,nf)=>{
   const m=new T.Mesh(new T.ConeGeometry(r,h,9,2).rotateX(Math.PI),rock);m.position.set(x,y,z);root.add(m);
   const top=new T.Mesh(new T.CylinderGeometry(r*.98,r,4,28),grass);top.position.y=h/2+2;m.add(top);
   for(let i=0;i<4;i++){const a=rnd()*TAU,d=rnd()*r*.6,tg=new T.Group();tg.position.set(Math.cos(a)*d,h/2+4,Math.sin(a)*d);
    const tr=new T.Mesh(new T.CylinderGeometry(1,1.4,10,6),trunk);tr.position.y=5;tg.add(tr);
    for(let k=0;k<3;k++){const c=new T.Mesh(new T.ConeGeometry(8-k*2,9,7),leaf);c.position.y=11+k*5;tg.add(c)}m.add(tg)}
   this.M.push({m,y0:y,ph:rnd()*6});
   for(let j=0;j<4;j++)this.sol.push({t:'y',x,z,r:r*(1-(j+.5)/4)+2,y0:y+h/2-(j+1)*h/4,y1:y+h/2-j*h/4,pm:m,pm0:y});
   const H=h/2+y+12;
   for(let i=0;i<nf;i++){
    const ph=rnd()*TAU,w=10+rnd()*24,W=new T.Mesh(new T.PlaneGeometry(w,H),fallMat(H));
    W.position.set(Math.cos(ph)*r*.95,h/2+2-H/2,Math.sin(ph)*r*.95);W.rotation.y=Math.PI/2-ph;m.add(W);
    const bx=x+Math.cos(ph)*r*.95,bz=z+Math.sin(ph)*r*.95;mist(bx,4,bz,w*4+60);mist(bx,14,bz,w*2.5+40);
    const rg=new T.Mesh(new T.RingGeometry(w*.5,w*.5+2,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));rg.position.set(bx,.6,bz);root.add(rg);this.pool.push({m:rg,ph:rnd(),w});
   }
  };

  step('ocean',()=>{
   const sd=new T.Vector3(-.4,.06,.91).normalize();
   const u={uT:this.uT,uH:{value:new T.Color(0xf0b4a4)},uL:{value:sd}};
   const o=new T.Mesh(new T.PlaneGeometry(24000,24000).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
    vertexShader:'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
    fragmentShader:`uniform float uT;uniform vec3 uH,uL;varying vec3 vW;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float wv(vec2 p){float w=0.,a=.5;for(int i=0;i<5;i++){w+=a*n(p+vec2(uT*.06*float(i+1),-uT*.045*float(i)));p=p*2.07+vec2(1.7,9.2);a*=.5;}return w;}
vec3 skyc(vec3 R){float y=clamp(R.y,0.,1.);vec3 c=mix(vec3(.98,.72,.62),vec3(.55,.5,.85),pow(y,.45));c=mix(c,vec3(.17,.2,.5),pow(y,1.2));
float s=max(dot(R,uL),0.);c+=vec3(1.,.72,.45)*(pow(s,6.)*.35+pow(s,64.)*.6+pow(s,900.)*8.);return c;}
void main(){
vec3 dv=cameraPosition-vW;float d=length(dv);vec3 V=dv/d;vec2 p=vW.xz*.045;
float amp=.9/(1.+d*.0007),e=.02;
float c0=wv(p),cx=wv(p+vec2(e,0.)),cz=wv(p+vec2(0.,e));
vec3 N=normalize(vec3(-(cx-c0)/e*.3*amp,1.,-(cz-c0)/e*.3*amp));
float ca=pow(1.-abs(n(p*6.+uT*.5)-n(p*6.3-uT*.4)),9.);
if(cameraPosition.y<0.){
 float t=abs(V.y);float win=smoothstep(.6,.78,t);
 vec3 col=mix(vec3(.02,.2,.3),vec3(.45,.92,.96)*(.7+.7*ca),win);
 col=mix(col,vec3(.03,.38,.5),1.-exp(-d*.0035));
 gl_FragColor=vec4(col,1.);return;}
float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);
vec3 R=reflect(-V,N);R.y=abs(R.y);
float sh=smoothstep(.38,.68,n(vW.xz*.0009+vec2(3.,7.)))*.85+.15*smoothstep(.4,.6,n(vW.xz*.004));
vec3 deep=vec3(.015,.17,.36),shal=vec3(.1,.78,.78);
vec3 body=mix(deep,shal,sh*.85+(1.-fr)*.1);
body+=vec3(.8,1.,.9)*ca*sh*.35;
float sss=pow(max(dot(normalize(vec3(uL.x,.15,uL.z)),-V),0.),3.)*c0*c0;
body+=vec3(.1,.6,.55)*sss*.8;
float foam=smoothstep(.74,.88,c0)*(.5+.5*n(p*9.+uT))*.4*(1.-fr);
vec3 col=mix(body,skyc(R),fr)+vec3(foam);
col=mix(col,uH,(1.-exp(-d*.00005))*.8);
gl_FragColor=vec4(col,1.);}`}));
   o.position.set(0,0,ZC);root.add(o);
  });

  step('seabed',()=>{
   const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#d9c79e';g.fillRect(0,0,256,256);
   for(let i=0;i<500;i++){g.fillStyle='rgba('+(150+rnd()*90|0)+','+(130+rnd()*80|0)+','+(90+rnd()*60|0)+','+(.15+rnd()*.2)+')';g.beginPath();g.ellipse(rnd()*256,rnd()*256,2+rnd()*14,1+rnd()*3,rnd()*3,0,TAU);g.fill()}
   const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(120,120);
   const sb=new T.Mesh(new T.PlaneGeometry(24000,24000).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:tex,roughness:1,emissive:0x1a4a5a,emissiveIntensity:.5}));sb.position.set(0,-300,ZC);root.add(sb);
   const N=420,im=new T.InstancedMesh(new T.ConeGeometry(1,1,6),new T.MeshStandardMaterial({flatShading:true,roughness:.7,emissive:0x331a2a,emissiveIntensity:.6}),N),d=new T.Object3D();
   for(let i=0;i<N;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*3200,k=6+rnd()*18,hh=12+rnd()*70;d.position.set(Math.cos(a)*r,-300+hh/2,ZC+Math.sin(a)*r);d.rotation.set((rnd()-.5)*.3,rnd()*6,(rnd()-.5)*.3);d.scale.set(k,hh,k);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,new T.Color().setHSL(.9+rnd()*.15,.7,.62))}
   im.frustumCulled=false;root.add(im);
  });

  step('rays',()=>{
   this.rays=[];
   for(let i=0;i<22;i++){const a=rnd()*TAU,r=rnd()*1800,m=new T.MeshBasicMaterial({color:0xbff6f0,transparent:true,opacity:.06,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
    const b=new T.Mesh(new T.CylinderGeometry(14+rnd()*20,50+rnd()*40,290,12,1,true),m);b.position.set(Math.cos(a)*r,-155,ZC+Math.sin(a)*r);b.rotation.z=.18;root.add(b);this.rays.push({m,ph:rnd()*6})}
  });

  step('bubbles',()=>{
   const N=220,pp=new Float32Array(N*3);for(let i=0;i<N*3;i++)pp[i]=(rnd()-.5)*120;
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));
   const m=new T.PointsMaterial({size:1.6,map:glowTex,color:0xd8fbff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false});
   const p=new T.Points(g,m);p.frustumCulled=false;root.add(p);this.bub={pp,g,m,N};
  });

  step('islands',()=>{
   const L=[[-420,300,300,150,110,3],[380,380,450,120,90,2],[-80,230,900,190,130,4],[640,330,1050,140,100,3],[-700,420,1100,170,120,3],[130,470,1500,200,140,4],[-360,260,-250,110,90,2],[520,310,-150,130,100,3],[-1000,360,500,160,110,3],[1000,280,700,150,100,3],
    [-200,1080,200,180,120,4],[380,1180,700,210,140,5],[-640,1130,1000,170,110,4],[100,1240,1400,230,150,5],[760,1100,1200,150,100,3]];
   L.forEach(a=>island(...a));
  });

  step('stacks',()=>{
   for(let i=0;i<28;i++){
    const a=rnd()*TAU,d=250+rnd()*2900,x=Math.cos(a)*d,z=ZC+Math.sin(a)*d,r=16+rnd()*18,h=110+rnd()*220;
    const p=new T.Mesh(new T.CylinderGeometry(r*.8,r*1.15,h+300,10),rock);p.position.set(x,(h-300)/2,z);root.add(p);
    const cap=new T.Mesh(new T.CylinderGeometry(r*.82,r*.8,3,10),grass);cap.position.set(x,h+1.5,z);root.add(cap);
    this.sol.push({t:'y',x,z,r:r*.95,y0:-300,y1:h+3});this.pil.push({x,z,r:r*.8,h:h+3});
    if(i%2===0){const W=new T.Mesh(new T.PlaneGeometry(r*.7,h),fallMat(h));W.position.set(x+r*.8,h/2,z);W.rotation.y=Math.PI/2;root.add(W);mist(x+r*.9,4,z,r*5)}
   }
  });

  step('clouds',()=>{
   const mk=(n,y0,y1,rad,s0,s1,tint,op,flat)=>{
    const g=new T.Group();
    for(let i=0;i<n;i++){const a=rnd()*TAU,d=200+Math.sqrt(rnd())*rad,sz=s0+rnd()*(s1-s0);
     const sp=new T.Sprite(new T.SpriteMaterial({map:cloudTex,color:tint,transparent:true,opacity:op,depthWrite:false,fog:false}));
     sp.position.set(Math.cos(a)*d,y0+rnd()*(y1-y0),ZC+Math.sin(a)*d);sp.scale.set(sz,sz*flat,1);g.add(sp)}
    root.add(g);this.cl.push(g)};
   mk(80,70,150,3400,260,520,0xffe6e0,.7,.5);
   mk(220,760,900,3600,420,900,0xffd2dc,.75,.45);
   mk(70,1500,1700,3600,900,1600,0xd8d0ff,.55,.3);
  });

  step('sky',()=>{
   const sun=new T.Mesh(new T.SphereGeometry(150,32,24),new T.MeshBasicMaterial({color:0xffe2b0,fog:false}));sun.position.set(-1500,230,3400);root.add(sun);
   const h=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffb890,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));h.position.copy(sun.position);h.scale.set(1500,1500,1);root.add(h);
   const mo=new T.Mesh(new T.SphereGeometry(110,32,24),new T.MeshBasicMaterial({color:0xe9eaff,fog:false}));mo.position.set(1400,1100,2600);root.add(mo);
   const h2=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xaab4ff,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));h2.position.copy(mo.position);h2.scale.set(700,700,1);root.add(h2);
   this.sol.push({t:'s',x:-1500,y:230,z:3400,r:150},{t:'s',x:1400,y:1100,z:2600,r:110});
  });

  step('lanterns',()=>{
   const N=1000,pp=new Float32Array(N*3),pc=new Float32Array(N*3);
   for(let i=0;i<N;i++){const c=new T.Color().setHSL(.07+rnd()*.06,.8,.7);pc[i*3]=c.r;pc[i*3+1]=c.g;pc[i*3+2]=c.b;this.lan.push({x:(rnd()-.5)*5600,z:-2400+rnd()*5600,f:rnd(),ph:rnd()*6,sp:.01+rnd()*.02})}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('color',new T.BufferAttribute(pc,3));
   const p=new T.Points(g,new T.PointsMaterial({size:5,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.frustumCulled=false;root.add(p);this.lanG=g;
  });

  step('outer',()=>{
   const out=()=>{let x,z;do{x=(rnd()-.5)*5800;z=-2400+rnd()*5600}while(Math.abs(x)<1550&&z>-1130&&z<1930);return[x,z]};
   for(let i=0;i<18;i++){const[x,z]=out(),hi=i%3===0,y=hi?1000+rnd()*260:220+rnd()*240,r=110+rnd()*110,h=90+rnd()*70;island(x,y,z,r,h,2+Math.floor(rnd()*3))}
   for(let i=0;i<8;i++){const[x,z]=out(),R=70+rnd()*40,tb=11,ang=rnd()*TAU;
    const m=new T.Mesh(new T.TorusGeometry(R,tb,8,28,Math.PI),rock);m.position.set(x,0,z);m.rotation.y=ang;root.add(m);
    for(let k=0;k<=10;k++){const th=k/10*Math.PI;this.sol.push({t:'s',x:x+Math.cos(th)*R*Math.cos(ang),y:Math.sin(th)*R,z:z-Math.cos(th)*R*Math.sin(ang),r:tb+1.5})}
    mist(x,4,z,R*2)}
  });

  if(!this.bad)DF.say('استرخِ… حلّق بين الشلالات والغيوم، أو انزل واغطس في البحر');
 },

 update(dt,t,DF){
  try{
   this.uT.value=t;
   this.M.forEach(o=>{o.m.position.y=o.y0+Math.sin(t*.2+o.ph)*6});
   this.cl.forEach((g,i)=>{g.rotation.y+=dt*.0012*(i+1)});
   this.pool.forEach(o=>{const k=(t*.25+o.ph)%1;o.m.scale.setScalar(1+k*5);o.m.material.opacity=.55*(1-k)});
   if(this.lanG){const pa=this.lanG.attributes.position.array;
    for(let i=0;i<this.lan.length;i++){const o=this.lan[i];o.f=(o.f+dt*o.sp)%1;pa[i*3]=o.x+Math.sin(t*.15+o.ph)*30;pa[i*3+1]=6+o.f*750;pa[i*3+2]=o.z+Math.cos(t*.12+o.ph)*30}
    this.lanG.attributes.position.needsUpdate=true}
   const cp=DF.cam.position,uw=cp.y<-.2;
   if(DF.player.pos.y<-285)DF.player.pos.y=-285;
   if(this.bub){this.bub.m.opacity=uw?.75:0;if(uw){const pa=this.bub.pp,cc=[cp.x,cp.y,cp.z];for(let i=0;i<this.bub.N;i++)for(let k=0;k<3;k++){const j=i*3+k;pa[j]=cc[k]+((((pa[j]+(k===1?dt*4:0)-cc[k]+60)%120)+120)%120-60)}this.bub.g.attributes.position.needsUpdate=true}}
   if(this.rays)this.rays.forEach(o=>{o.m.opacity=.05+.04*Math.sin(t*.6+o.ph)});
   this.acc+=dt;if(uw!==this.uw||this.acc>.2){this.acc=0;this.uw=uw;const T=DF.THREE,k=Math.sin(t*.03),c=(a,b,l)=>new T.Color().setHSL(a,b,l).getHex();
    if(uw){const dk=Math.max(0,1-(-cp.y)/330),l=.05+.2*dk;DF.env({clear:c(.53,.8,l),top:c(.53,.8,l*1.1),fog:c(.53,.78,l),density:.0034})}
    else DF.env({clear:0xf7b48e,top:c(.65+.02*k,.55,.27+.02*k),fog:c(.03+.01*k,.55,.76),density:.00007})}
  }catch(e){if(!this.ue){this.ue=1;console.error('sea:update',e);DF.say('⚠ '+(e&&e.message||e))}}
 },

 groundH(x,z){
  let h=null;for(const p of this.pil)if((x-p.x)*(x-p.x)+(z-p.z)*(z-p.z)<p.r*p.r&&(h===null||p.h>h))h=p.h;
  return h;
 },

 dispose(DF){
  const o=this.sv;if(!o)return;
  DF.hemi.color.setHex(o.hc);DF.hemi.groundColor.setHex(o.hg);DF.hemi.intensity=o.hi;
  DF.sun.color.setHex(o.sc);DF.sun.intensity=o.si;DF.sun.position.copy(o.sp);
 }
});
})();
