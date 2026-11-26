/* =====================================================================
   World-Space Quick Messages  (ميزة مستقلة - لا تعدّل أي نظام موجود)
   زر 💬 ← قائمة من 10 رسائل ← فقاعة كلام (Sprite) فوق الشخصية تواجه الكاميرا
   - نظام فقاعات متعدد: فقاعتي ('me') + فقاعة لكل لاعب آخر (عبر QMAPI).
   - الفقاعة عنصر مرئي فقط: ليست في DOM ولا تُستخدم في أي raycast ولا فيزياء.
   - لتعديل الرسائل: غيّر المصفوفة QM_MSGS فقط.
   ===================================================================== */
(function(){
const QM_MSGS=['Hello!','Follow me!','Wait here!','Come here!',"Let's go!",'Help me!','Thank you!','Sorry!','Watch out!','Goodbye!'];
const QM_SHOW=3.2,QM_IN=.18,QM_OUT=.45,QM_RISE=2.5,QM_SCREEN_H=.07,QM_MAX_W=.55;
window.QMAPI={msgs:QM_MSGS,onSend:null,say:function(){},drop:function(){}};
try{
const btn=$('qmBtn'),list=$('qmList'),cache={},BB={};
function makeTex(text){
 if(cache[text])return cache[text];
 const f=Math.min(devicePixelRatio||1,2),fs=46,padX=34,bh=84,tail=24,r=26;
 const m=document.createElement('canvas').getContext('2d');m.font='700 '+fs+'px system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif';
 const tw=Math.ceil(m.measureText(text).width),w=Math.max(150,tw+padX*2),h=bh+tail,b=4;
 const c=document.createElement('canvas');c.width=Math.ceil((w+b*2)*f);c.height=Math.ceil((h+b*2)*f);
 const x=c.getContext('2d');x.scale(f,f);x.translate(b,b);
 x.beginPath();x.moveTo(r,0);x.arcTo(w,0,w,bh,r);x.arcTo(w,bh,0,bh,r);
 x.lineTo(w/2+tail*.8,bh);x.lineTo(w/2,bh+tail);x.lineTo(w/2-tail*.8,bh);
 x.arcTo(0,bh,0,0,r);x.arcTo(0,0,w,0,r);x.closePath();
 x.fillStyle='rgba(255,255,255,.96)';x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=8;x.fill();
 x.shadowBlur=0;x.lineWidth=2.5;x.strokeStyle='rgba(20,50,70,.55)';x.stroke();
 x.fillStyle='#0b1a24';x.font=m.font;x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,bh/2+2);
 const T=new THREE.CanvasTexture(c);T.generateMipmaps=false;T.minFilter=THREE.LinearFilter;T.magFilter=THREE.LinearFilter;
 return cache[text]={tex:T,asp:c.width/c.height,ch:h+b*2,bh:bh};
}
// sprite = billboard by construction: always faces the camera, scales with distance like a real world object
function getB(key){
 if(BB[key])return BB[key];
 const spr=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false}));
 spr.center.set(.5,.0);spr.renderOrder=999;spr.visible=false;spr.frustumCulled=false;spr.raycast=function(){};scene.add(spr);
 return BB[key]={spr:spr,t:-1,tex:null,anchor:null,local:false};
}
function say(key,i,anchor,local){
 const text=QM_MSGS[i];if(text==null)return;
 const b=getB(key),q=makeTex(text);b.spr.material.map=q.tex;b.spr.material.needsUpdate=true;b.tex=q;b.t=0;b.anchor=anchor||null;b.local=!!local;
}
function drop(key){const b=BB[key];if(!b)return;scene.remove(b.spr);b.spr.material.dispose();delete BB[key]}
window.QMAPI.say=say;window.QMAPI.drop=drop;

function openList(v){list.classList.toggle('open',v);btn.classList.toggle('on',v)}
QM_MSGS.forEach((msg,i)=>{const b=document.createElement('button');b.textContent=msg;
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();say('me',i,null,true);openList(false);
  try{window.QMAPI.onSend&&window.QMAPI.onSend(i)}catch(_){}});   /* pointerdown not click: works while another finger holds the stick */
 list.appendChild(b)});
btn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(document.body.classList.contains('ed'))return;openList(!list.classList.contains('open'))});
document.addEventListener('pointerdown',e=>{if(list.classList.contains('open')&&!(e.target.closest&&(e.target.closest('#qmList')||e.target.closest('#qmBtn'))))openList(false)});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||menuOpen)return;if(e.code==='KeyM')openList(!list.classList.contains('open'));else if(e.code==='Escape')openList(false)});
$('mbtn').addEventListener('click',()=>{openList(false);const b=BB.me;if(b){b.t=-1;b.spr.visible=false}});   // opening the main menu hides my bubble

function qmStep(){
 const now=performance.now()/1000,dt=Math.min(now-(qmStep.l||now),.05);qmStep.l=now;
 for(const k in BB){
  const b=BB[k],spr=b.spr,tex=b.tex;
  if(b.t<0||!tex){spr.visible=false;continue}
  b.t+=dt;if(b.t>=QM_SHOW){b.t=-1;spr.visible=false;continue}
  if(b.local){if(fpT>.5||menuOpen){spr.visible=false;continue}spr.position.set(pos.x,pos.y+QM_RISE,pos.z)}
  else{const a=b.anchor;if(!a||!a.visible){spr.visible=false;continue}spr.position.set(a.position.x,a.position.y+QM_RISE*(a.scale.x||1),a.position.z)}
  spr.visible=true;
  // constant on-screen size (a fraction of the view height), capped by view width; slight pop-in
  const d=cam.position.distanceTo(spr.position),vh=2*d*Math.tan(cam.fov*Math.PI/360);
  let hh=vh*QM_SCREEN_H*tex.ch/(tex.bh+28);const ww=hh*tex.asp,mw=vh*cam.aspect*QM_MAX_W;if(ww>mw)hh*=mw/ww;
  const t=b.t,s=t<QM_IN?(1-Math.pow(1-t/QM_IN,3))*1.12:(t<QM_IN*2?1.12-.12*((t-QM_IN)/QM_IN):1);
  spr.scale.set(hh*tex.asp*s,hh*s,1);
  spr.material.opacity=t>QM_SHOW-QM_OUT?Math.max(0,(QM_SHOW-t)/QM_OUT):1;
 }
}
// run once per rendered frame, right before the scene is drawn (no edits to the existing loop)
const _render=renderer.render.bind(renderer);
renderer.render=function(a,b){try{qmStep()}catch(e){for(const k in BB)BB[k].spr.visible=false}return _render(a,b)};

// make the button movable / resizable in the existing layout editor, like every other control
EL.push(['qmBtn','رسائل سريعة 💬']);applyLay1('qmBtn');
}catch(err){console.error('quick messages disabled:',err)}
})();
