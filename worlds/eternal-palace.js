// عالم مستقل: قصر الأبد
// لتعديله أرسل هذا الملف فقط. يسجّل نفسه عبر DF.registerWorld.
(function(){
/* =====================================================================
   قصر الأبد - عالم فخم لـ Deep Flight (بلا شخصيات، مكان فقط)
   رخام أسود بعروق ذهب · قصر بأعمدة وأبراج · مجسّم فلكي ذهبي يدور في السماء
   جادّة مسلّات وبوابات ذهبية · جزر معلّقة · كوكب بحلقات · قمر ياقوتي
   أعمدة ضوء · شفق · جمر ذهبي صاعد · حقل جواهر
   كل جزء محميّ: لو تعطّل واحد يبقى العالم يعمل وتظهر رسالة باسم الجزء.
   ===================================================================== */
DF.registerWorld({
 name:'قصر الأبد',
 spawn:{x:0,z:-520,yaw:0},
 env:{clear:0x0a0712,top:0x1b0f2e,fog:0x2a1a10,density:.0008,stars:1,sky:1,dust:1},

 build(DF){
  const T=DF.THREE,root=DF.root,ZC=700,TAU=Math.PI*2;
  let s=13;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const col=(h,sa=.85,l=.55)=>new T.Color().setHSL(((h%1)+1)%1,sa,l);
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
   r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  const GOLD=0xe8b94a;
  const gold=new T.MeshStandardMaterial({color:GOLD,metalness:.8,roughness:.3,emissive:0x6a4510,emissiveIntensity:.8});
  const obs=new T.MeshStandardMaterial({color:0x0b0a12,metalness:.8,roughness:.2,emissive:0x1a1030,emissiveIntensity:.35});
  const edge=(m,c=GOLD)=>{m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry,20),new T.LineBasicMaterial({color:c})));return m};
  const halo=(x,y,z,sz,c)=>{const h=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));h.position.set(x,y,z);h.scale.set(sz,sz,1);root.add(h);return h};

  // إضاءة دافئة (تُستعاد عند المغادرة)
  this.sv={hc:DF.hemi.color.getHex(),hg:DF.hemi.groundColor.getHex(),hi:DF.hemi.intensity,sc:DF.sun.color.getHex(),si:DF.sun.intensity,sp:DF.sun.position.clone()};
  DF.hemi.color.setHex(0xffe2b0);DF.hemi.groundColor.setHex(0x2a1040);DF.hemi.intensity=1.1;
  DF.sun.color.setHex(0xffd9a0);DF.sun.intensity=1.4;DF.sun.position.set(-60,90,120);

  this.P=[];this.sol=[];this.arm=[];this.gates=[];this.M=[];this.au=[];this.pool=[];this.beams=[];this.em=[];this.emG=null;this.mand=null;this.acc=0;this.bad=0;
  const step=(n,f)=>{try{f()}catch(e){this.bad++;console.error('palace:'+n,e);DF.say('⚠ '+n+': '+(e&&e.message||e))}};

  step('ground',()=>{
   const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
   g.fillStyle='#0b0a10';g.fillRect(0,0,512,512);
   for(let i=0;i<26;i++){g.strokeStyle='rgba(232,185,74,'+(.12+rnd()*.25)+')';g.lineWidth=.6+rnd()*1.6;g.beginPath();let x=rnd()*512,y=rnd()*512;g.moveTo(x,y);
    for(let k=0;k<5;k++){x+=(rnd()-.5)*180;y+=(rnd()-.5)*180;g.quadraticCurveTo(x+(rnd()-.5)*90,y+(rnd()-.5)*90,x,y)}g.stroke()}
   g.strokeStyle='#e8b94a';g.lineWidth=4;g.strokeRect(0,0,512,512);g.lineWidth=1.5;g.strokeRect(24,24,464,464);
   g.beginPath();g.moveTo(256,60);g.lineTo(452,256);g.lineTo(256,452);g.lineTo(60,256);g.closePath();g.stroke();
   g.fillStyle='#fff3c4';g.beginPath();g.arc(256,256,4,0,TAU);g.fill();
   const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(150,150);tex.anisotropy=8;
   const gr=new T.Mesh(new T.PlaneGeometry(6000,6000),new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.35,roughness:.22,metalness:.7}));
   gr.rotation.x=-Math.PI/2;gr.position.set(0,0,400);root.add(gr);
  });

  step('mandala',()=>{
   const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');
   g.translate(512,512);g.strokeStyle='#f4cf72';g.shadowColor='#ffb830';g.shadowBlur=8;
   [500,470,400,330,250,160,80].forEach((r,i)=>{g.lineWidth=i%2?1.5:4;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()});
   g.lineWidth=1.2;for(let i=0;i<48;i++){const a=i/48*TAU;g.beginPath();g.moveTo(Math.cos(a)*250,Math.sin(a)*250);g.lineTo(Math.cos(a)*470,Math.sin(a)*470);g.stroke()}
   g.lineWidth=2;g.beginPath();for(let i=0;i<=12;i++){const a=(i*5%12)/12*TAU;i?g.lineTo(Math.cos(a)*400,Math.sin(a)*400):g.moveTo(Math.cos(a)*400,Math.sin(a)*400)}g.stroke();
   for(let i=0;i<16;i++){const a=i/16*TAU;g.save();g.rotate(a);g.beginPath();g.ellipse(0,290,26,70,0,0,TAU);g.stroke();g.restore()}
   const m=new T.Mesh(new T.PlaneGeometry(900,900).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
   m.position.set(0,.25,ZC);root.add(m);this.mand=m;
  });

  step('palace',()=>{
   const solid=(x,z,r,h,mat,geo)=>{const m=new T.Mesh(geo||new T.BoxGeometry(r*2,h,r*2),mat);m.position.set(x,h/2,z);root.add(m);this.P.push({x,z,r,h});return m};
   edge(solid(0,ZC,190,3,obs));edge(solid(0,ZC,168,6,obs));
   // أعمدة: حلقة خارجية (24) وداخلية (12) مع عوارض ذهبية
   [[105,24,64],[58,12,64]].forEach(([R,n,h])=>{
    for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a)*R,z=ZC+Math.sin(a)*R;
     const m=solid(x,z,4,h,obs,new T.CylinderGeometry(3.4,4.2,h,14));
     const cap=new T.Mesh(new T.CylinderGeometry(5.2,5.2,3,14),gold);cap.position.y=h/2;m.add(cap);
     const base=new T.Mesh(new T.CylinderGeometry(5.6,5.6,2.5,14),gold);base.position.y=-h/2+1.25;m.add(base)}
    const t=new T.Mesh(new T.TorusGeometry(R,3.2,10,96).rotateX(Math.PI/2),gold);t.position.set(0,h+3,ZC);root.add(t);
   });
   // أربعة أبراج بقمم ذهبية وأعمدة ضوء
   for(const sx of[-1,1])for(const sz of[-1,1]){
    const x=sx*150,z=ZC+sz*150;
    edge(solid(x,z,14,150,obs));this.sol.push({t:'y',x,z,r:9,y0:150,y1:196},{t:'s',x,y:200,z,r:5});
    const cone=new T.Mesh(new T.ConeGeometry(18,46,4),gold);cone.rotation.y=Math.PI/4;cone.position.set(x,173,z);root.add(cone);
    const orb=new T.Mesh(new T.SphereGeometry(5,16,12),new T.MeshBasicMaterial({color:0xfff4d6}));orb.position.set(x,200,z);root.add(orb);
    halo(x,200,z,90,0xffc860);
    const bm=new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.18,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
    const b=new T.Mesh(new T.CylinderGeometry(3,3,1100,16,1,true),bm);b.position.set(x,550,z);root.add(b);this.beams.push(bm);
   }
  });

  step('armillary',()=>{
   const g0=new T.Group();g0.position.set(0,185,ZC);root.add(g0);
   this.sol.push({t:'s',x:0,y:185,z:ZC,r:15});g0.add(new T.Mesh(new T.SphereGeometry(15,32,24),new T.MeshBasicMaterial({color:0xfff4d6})));
   const h=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffc860,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));h.scale.set(280,280,1);g0.add(h);
   [[150,2.4],[120,2.2],[95,2],[70,1.8]].forEach(([R,tb],i)=>{
    const gr=new T.Group();gr.rotation.set(i*.7,i*1.1,0);
    gr.add(new T.Mesh(new T.TorusGeometry(R,tb,10,96),gold));
    for(let k=0;k<4;k++){const a=k/4*TAU+i,gm=new T.Mesh(new T.OctahedronGeometry(5+i,0),new T.MeshStandardMaterial({color:col(i*.2+.02,.9,.55),emissive:col(i*.2+.02,.9,.45),emissiveIntensity:.9,flatShading:true}));
     gm.scale.y=1.5;gm.position.set(Math.cos(a)*R,Math.sin(a)*R,0);gr.add(gm)}
    g0.add(gr);this.arm.push({g:gr,a:.18+i*.07,b:(i%2?-1:1)*(.12+i*.05)});
   });
   const bm=new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
   const b=new T.Mesh(new T.CylinderGeometry(2.2,2.2,185,12,1,true),bm);b.position.set(0,92,ZC);root.add(b);this.beams.push(bm);
  });

  step('avenue',()=>{
   for(let i=0;i<10;i++)for(const sd of[-1,1]){
    const x=sd*45,z=-300+i*90,h=50+i*6;
    const m=new T.Mesh(new T.CylinderGeometry(1.4,5,h,4),obs);m.rotation.y=Math.PI/4;m.position.set(x,h/2,z);root.add(m);edge(m);
    const cap=new T.Mesh(new T.ConeGeometry(2.6,9,4),gold);cap.rotation.y=Math.PI/4;cap.position.set(x,h+4.5,z);root.add(cap);
    const gm=new T.Mesh(new T.OctahedronGeometry(3,0),new T.MeshBasicMaterial({color:col(i*.09,.9,.65)}));gm.position.set(x,h+14,z);root.add(gm);
    this.P.push({x,z,r:4,h});this.sol.push({t:'y',x,z,r:2,y0:h,y1:h+9},{t:'s',x,y:h+14,z,r:3.2});
   }
   // بوابات ذهبية للطيران عبرها
   for(let k=0;k<10;k++){
    const gr=new T.Group();gr.position.set(0,38+k*3.5,-250+k*72);root.add(gr);
    gr.add(new T.Mesh(new T.TorusGeometry(32,1.8,10,64),gold));
    const hc=col(k*.05+.08,.9,.62),inner=new T.Mesh(new T.TorusGeometry(26,.6,8,48),new T.MeshBasicMaterial({color:hc,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
    gr.add(inner);this.gates.push(inner);this.sol.push({t:'t',x:0,y:38+k*3.5,z:-250+k*72,nx:0,ny:0,nz:1,R:32,r:1.8});
    const gm=new T.Mesh(new T.OctahedronGeometry(3.4,0),new T.MeshBasicMaterial({color:hc}));gm.position.y=36;gr.add(gm);
   }
  });

  step('islands',()=>{
   for(let i=0;i<8;i++){
    const a=i*.8+.3,d=520+rnd()*500,r=90+rnd()*70,h=140+rnd()*120,y0=250+rnd()*230;
    const m=new T.Mesh(new T.ConeGeometry(r,h,28,1).rotateX(Math.PI),obs);
    const rim=new T.Mesh(new T.TorusGeometry(r,2.5,8,64).rotateX(Math.PI/2),gold);rim.position.y=h/2;m.add(rim);
    const top=new T.Mesh(new T.CircleGeometry(r*.97,32).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x14101e,emissive:col(.08+i*.1,.5,.18),emissiveIntensity:.8,roughness:.3,metalness:.5}));top.position.y=h/2+.4;m.add(top);
    const sp=new T.Mesh(new T.ConeGeometry(5,40,4),gold);sp.position.y=h/2+20;m.add(sp);
    m.position.set(Math.cos(a)*d,y0,ZC+Math.sin(a)*d);root.add(m);this.M.push({m,y0,ph:rnd()*6});{const X=m.position.x,Z=m.position.z;for(let j=0;j<4;j++)this.sol.push({t:'y',x:X,z:Z,r:r*(1-(j+.5)/4)+2,y0:y0+h/2-(j+1)*h/4,y1:y0+h/2-j*h/4,pm:m,pm0:y0});this.sol.push({t:'y',x:X,z:Z,r:3,y0:y0+h/2,y1:y0+h/2+40,pm:m,pm0:y0})}
   }
  });

  step('planet',()=>{
   const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
   for(let y=0;y<256;y+=4){g.fillStyle='hsl('+(30+Math.sin(y*.05)*14+rnd()*6)+','+(45+rnd()*25)+'%,'+(48+Math.sin(y*.11)*14)+'%)';g.fillRect(0,y,256,4)}
   const P=new T.Mesh(new T.SphereGeometry(340,48,32),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:.9,fog:false}));
   const pg=new T.Group();pg.position.set(-2500,1000,4100);pg.scale.setScalar(1.9);pg.rotation.z=.4;root.add(pg);pg.add(P);
   const rc=document.createElement('canvas');rc.width=rc.height=512;const r=rc.getContext('2d');
   for(let k=0;k<70;k++){const rad=256*(.63+k/70*.37);r.strokeStyle='rgba(240,214,160,'+(.12+rnd()*.5)+')';r.lineWidth=2+rnd()*5;r.beginPath();r.arc(256,256,rad,0,TAU);r.stroke()}
   const ring=new T.Mesh(new T.RingGeometry(340*1.45,340*2.3,128).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(rc),transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));pg.add(ring);
   const moon=new T.Mesh(new T.SphereGeometry(140,32,24),new T.MeshBasicMaterial({color:0xff4a6a,fog:false}));moon.position.set(2200,850,3300);root.add(moon);
   halo(2200,850,3300,1000,0xff2a50);this.sol.push({t:'s',x:-2500,y:1000,z:4100,r:646},{t:'s',x:2200,y:850,z:3300,r:140});
  });

  step('aurora',()=>{
   [.1,.4,.93].forEach((hh,i)=>{
    const u={uT:{value:0},uH:{value:hh}};
    const m=new T.Mesh(new T.PlaneGeometry(2000,300,90,1),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,
     vertexShader:'uniform float uT;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.y+=sin(p.x*.008+uT*.4)*50.+sin(p.x*.02-uT*.7)*14.;p.z+=sin(p.x*.005+uT*.3)*140.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
     fragmentShader:'uniform float uT,uH;varying vec2 vUv;vec3 hsv(float h,float s,float v){vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return v*mix(vec3(1.),k,s);}void main(){float a=smoothstep(0.,.25,vUv.y)*pow(1.-vUv.y,1.6);a*=.55+.45*sin(vUv.x*40.+uT);vec3 c=hsv(uH+vUv.x*.08,.7,1.);gl_FragColor=vec4(c*a,a);}'}));
    m.position.set(Math.sin(i*2.1)*500,720+i*70,ZC+Math.cos(i*2.1)*800);m.rotation.y=i*2.1;root.add(m);this.au.push(u);
   });
  });

  step('gems',()=>{
   const N=260,im=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true,metalness:.5,roughness:.2,emissive:0x442244,emissiveIntensity:.7}),N),d=new T.Object3D();
   const hues=[0,.38,.6,.12,.78];
   for(let i=0;i<N;i++){d.position.set((rnd()-.5)*2600,15+rnd()*520,-500+rnd()*2400);d.rotation.set(rnd()*6,rnd()*6,rnd()*6);const k=1.5+rnd()*5;d.scale.set(k,k*1.7,k);this.sol.push({t:'s',x:d.position.x,y:d.position.y,z:d.position.z,r:k*1.4});d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,col(hues[i%5],.85,.55))}
   im.frustumCulled=false;root.add(im);
  });

  step('embers',()=>{
   const N=1500,pp=new Float32Array(N*3),pc=new Float32Array(N*3);
   for(let i=0;i<N;i++){const c=col(rnd()<.7?.1:.95,.85,.65);pc[i*3]=c.r;pc[i*3+1]=c.g;pc[i*3+2]=c.b;this.em.push({a:rnd()*TAU,rad:rnd()*1500,f:rnd(),ph:rnd()*6,sp:.02+rnd()*.04})}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setAttribute('color',new T.BufferAttribute(pc,3));
   const p=new T.Points(g,new T.PointsMaterial({size:4,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.frustumCulled=false;root.add(p);this.emG=g;
  });

  step('ripples',()=>{
   for(let i=0;i<12;i++){
    const a=i/12*TAU,d=210+(i%3)*80;
    const m=new T.Mesh(new T.RingGeometry(10,11.5,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xf4cf72,transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
    m.position.set(Math.cos(a)*d,.5,ZC+Math.sin(a)*d);root.add(m);this.pool.push({m,ph:i/12});
   }
  });

  step('outer',()=>{
   const out=()=>{let x,z;do{x=(rnd()-.5)*5800;z=-2400+rnd()*5600}while(Math.abs(x)<1550&&z>-1130&&z<1930);return[x,z]};
   const obelisk=(x,z,h,i)=>{
    const m=new T.Mesh(new T.CylinderGeometry(1.4,5,h,4),obs);m.rotation.y=Math.PI/4;m.position.set(x,h/2,z);root.add(m);edge(m);
    const cap=new T.Mesh(new T.ConeGeometry(2.6,9,4),gold);cap.rotation.y=Math.PI/4;cap.position.set(x,h+4.5,z);root.add(cap);
    const gm=new T.Mesh(new T.OctahedronGeometry(3,0),new T.MeshBasicMaterial({color:col(i*.09,.9,.65)}));gm.position.set(x,h+14,z);root.add(gm);
    this.P.push({x,z,r:4,h});this.sol.push({t:'y',x,z,r:2,y0:h,y1:h+9},{t:'s',x,y:h+14,z,r:3.2});
   };
   for(let i=0;i<11;i++)for(const sd of[-1,1])obelisk(sd*45,-2400+i*190,50+(i%10)*6,i);
   for(let i=0;i<10;i++)for(const sd of[-1,1])obelisk(sd*45,1000+i*250,50+(i%10)*6,i);
   const pav=(px,pz,R,n)=>{
    const pl=new T.Mesh(new T.BoxGeometry(R*2.4,3,R*2.4),obs);pl.position.set(px,1.5,pz);root.add(edge(pl));this.P.push({x:px,z:pz,r:R*1.2,h:3});
    for(let i=0;i<n;i++){const a=i/n*TAU,x=px+Math.cos(a)*R,z=pz+Math.sin(a)*R;
     const c=new T.Mesh(new T.CylinderGeometry(2,2.5,34,12),obs);c.position.set(x,20,z);root.add(c);
     const cp=new T.Mesh(new T.CylinderGeometry(3,3,2,12),gold);cp.position.set(x,38,z);root.add(cp);this.sol.push({t:'y',x,z,r:3,y0:3,y1:39})}
    const rg=new T.Mesh(new T.TorusGeometry(R,1.6,8,64).rotateX(Math.PI/2),gold);rg.position.set(px,40,pz);root.add(rg);
    const orb=new T.Mesh(new T.SphereGeometry(6,16,12),new T.MeshBasicMaterial({color:0xfff4d6}));orb.position.set(px,22,pz);root.add(orb);halo(px,22,pz,80,0xffc860);
    const ar=new T.Group();ar.position.set(px,22,pz);root.add(ar);
    [[R*.45,2],[R*.32,1.6]].forEach(([q,tb],i)=>{const t2=new T.Mesh(new T.TorusGeometry(q,tb*.5,8,48),gold);t2.rotation.set(i*.9,i*1.3,0);ar.add(t2)});
    this.arm.push({g:ar,a:.3,b:-.25});this.sol.push({t:'s',x:px,y:22,z:pz,r:6});
   };
   for(let i=0;i<8;i++){const[x,z]=out();pav(x,z,36+rnd()*26,12)}
   for(let i=0;i<16;i++){
    const[ix,iz]=out(),r=90+rnd()*70,h=140+rnd()*120,y0=250+rnd()*230;
    const m=new T.Mesh(new T.ConeGeometry(r,h,28,1).rotateX(Math.PI),obs);
    const rim=new T.Mesh(new T.TorusGeometry(r,2.5,8,64).rotateX(Math.PI/2),gold);rim.position.y=h/2;m.add(rim);
    const top=new T.Mesh(new T.CircleGeometry(r*.97,32).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x14101e,emissive:col(.08+i*.1,.5,.18),emissiveIntensity:.8,roughness:.3,metalness:.5}));top.position.y=h/2+.4;m.add(top);
    const sp=new T.Mesh(new T.ConeGeometry(5,40,4),gold);sp.position.y=h/2+20;m.add(sp);
    m.position.set(ix,y0,iz);root.add(m);this.M.push({m,y0,ph:rnd()*6});
    for(let j=0;j<4;j++)this.sol.push({t:'y',x:ix,z:iz,r:r*(1-(j+.5)/4)+2,y0:y0+h/2-(j+1)*h/4,y1:y0+h/2-j*h/4,pm:m,pm0:y0});
    this.sol.push({t:'y',x:ix,z:iz,r:3,y0:y0+h/2,y1:y0+h/2+40,pm:m,pm0:y0});
   }
   {const N=320,im=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true,metalness:.5,roughness:.2,emissive:0x442244,emissiveIntensity:.7}),N),d=new T.Object3D(),hues=[0,.38,.6,.12,.78];
    for(let i=0;i<N;i++){const[x,z]=out(),y=15+rnd()*520,k=1.5+rnd()*5;d.position.set(x,y,z);d.rotation.set(rnd()*6,rnd()*6,rnd()*6);d.scale.set(k,k*1.7,k);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,col(hues[i%5],.85,.55));this.sol.push({t:'s',x,y,z,r:k*1.4})}
    im.frustumCulled=false;root.add(im)}
   for(let k=0;k<12;k++){const x=Math.sin(k*.5)*500,y=38+k*2.5,z=-2300+k*165;
    const gr=new T.Group();gr.position.set(x,y,z);root.add(gr);gr.add(new T.Mesh(new T.TorusGeometry(32,1.8,10,64),gold));
    const hc=col(k*.05+.08,.9,.62),inner=new T.Mesh(new T.TorusGeometry(26,.6,8,48),new T.MeshBasicMaterial({color:hc,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));gr.add(inner);this.gates.push(inner);
    const gm=new T.Mesh(new T.OctahedronGeometry(3.4,0),new T.MeshBasicMaterial({color:hc}));gm.position.y=36;gr.add(gm);
    this.sol.push({t:'t',x,y,z,nx:0,ny:0,nz:1,R:32,r:1.8})}
   for(let i=0;i<10;i++){const[x,z]=out(),h=120+rnd()*100;
    const tw=new T.Mesh(new T.BoxGeometry(24,h,24),obs);tw.position.set(x,h/2,z);root.add(edge(tw));this.P.push({x,z,r:12,h});
    const cone=new T.Mesh(new T.ConeGeometry(14,36,4),gold);cone.rotation.y=Math.PI/4;cone.position.set(x,h+18,z);root.add(cone);this.sol.push({t:'y',x,z,r:8,y0:h,y1:h+36});
    halo(x,h+40,z,80,0xffc860);
    const bm=new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.18,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
    const b=new T.Mesh(new T.CylinderGeometry(3,3,1100,16,1,true),bm);b.position.set(x,550,z);root.add(b);this.beams.push(bm)}
   for(let i=0;i<16;i++){const[x,z]=out();const m=new T.Mesh(new T.RingGeometry(10,11.5,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xf4cf72,transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.position.set(x,.5,z);root.add(m);this.pool.push({m,ph:rnd()})}
  });
  this.sol=this.sol.concat(this.P.map(p=>({t:'b',x:p.x,z:p.z,r:p.r,h:p.h})));
  if(!this.bad)DF.say('حلّق عبر البوابات الذهبية نحو القصر');
 },

 update(dt,t,DF){
  try{
   this.arm.forEach(o=>{o.g.rotation.x+=dt*o.a;o.g.rotation.y+=dt*o.b});
   this.gates.forEach((m,i)=>{m.rotation.z+=dt*(i%2?.7:-.7)});
   this.M.forEach(o=>{o.m.position.y=o.y0+Math.sin(t*.25+o.ph)*12});
   if(this.mand)this.mand.rotation.y+=dt*.03;
   this.beams.forEach((m,i)=>{m.opacity=.14+.08*Math.sin(t*1.3+i)});
   if(this.emG){const pa=this.emG.attributes.position.array;
    for(let i=0;i<this.em.length;i++){const o=this.em[i];o.f=(o.f+dt*o.sp)%1;const a=o.a+t*.04;
     pa[i*3]=Math.cos(a)*o.rad+Math.sin(o.f*12+o.ph)*10;pa[i*3+1]=2+o.f*430;pa[i*3+2]=700+Math.sin(a)*o.rad+Math.cos(o.f*9+o.ph)*10}
    this.emG.attributes.position.needsUpdate=true}
   this.au.forEach(u=>u.uT.value=t);
   this.pool.forEach(o=>{const k=(t*.3+o.ph)%1;o.m.scale.setScalar(1+k*6);o.m.material.opacity=.8*(1-k)});
   this.acc+=dt;if(this.acc>.15){this.acc=0;const T=DF.THREE,h=.75+.05*Math.sin(t*.05),c=(a,b,l)=>new T.Color().setHSL(a,b,l).getHex();
    DF.env({clear:c(h,.6,.04),top:c(h-.03,.6,.1),fog:c(.09+.02*Math.sin(t*.07),.5,.1)})}
  }catch(e){if(!this.ue){this.ue=1;console.error('palace:update',e);DF.say('⚠ '+(e&&e.message||e))}}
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
