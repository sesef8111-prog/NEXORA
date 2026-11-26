/* =====================================================================
   Online (Firebase Realtime Database, خطة Spark المجانية) - ميزة مستقلة
   - لا يُحمَّل أي شيء من Firebase إلا عند الضغط على «اتصال» في القائمة.
   - اللعب الفردي لا يتأثر: لو فشل الاتصال تبقى اللعبة تعمل كما هي.
   - البيانات: rooms/{room}/players/{uid} و rooms/{room}/msg/{uid}
   - عالم الغرفة = عالم "المضيف" (أقدم لاعب في الغرفة). الباقون يلحقون به تلقائياً.
   - اللاعب البعيد خارج الشاشة: مؤشر اتجاه صغير شفاف فقط (بدون تكبير للشخصيات).
   ===================================================================== */
(function(){
const FB_CONFIG={apiKey:"AIzaSyDf-Y-2fPwBAcCgGGVOOjjWp762eQhG35k",authDomain:"deep-flight-a24c9.firebaseapp.com",projectId:"deep-flight-a24c9",storageBucket:"deep-flight-a24c9.firebasestorage.app",messagingSenderId:"935530439325",appId:"1:935530439325:web:50bb029edb74206e8bea74"};
const DB_URL='https://deep-flight-a24c9-default-rtdb.europe-west1.firebasedatabase.app';
const SDK='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const MAXP=8,SEND_MS=100,HEART_MS=3000,STALE_MS=12000,POS_EPS=.05,ROT_EPS=.01;
const FAR_NEAR=60,JOIN_FAR=120;
try{
const oRoom=$('oRoom'),oGo=$('oGo'),oSt=$('oSt'),oCur=$('ocur'),oList=$('oList'),oJoin=$('oJoin'),oInd=$('oInd'),indLay=$('onInd');
const sdkP={};
function load(src){return sdkP[src]||(sdkP[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('sdk'));document.head.appendChild(s)}))}
async function ensureSdk(){await load(SDK+'app-compat.js');await Promise.all([load(SDK+'auth-compat.js'),load(SDK+'database-compat.js')])}
const setSt=(t,bad)=>{oSt.textContent=t;oSt.style.color=bad?'#ff9b9b':''};
try{oRoom.value=localStorage.getItem('df_room')||'main'}catch(_){oRoom.value='main'}
let showInd=true;try{showInd=localStorage.getItem('df_ind')!=='0'}catch(_){}
const paintInd=()=>{oInd.textContent='مؤشرات اتجاه اللاعبين البعيدين: '+(showInd?'تشغيل':'إيقاف')};paintInd();
oInd.addEventListener('click',()=>{showInd=!showInd;try{localStorage.setItem('df_ind',showInd?'1':'0')}catch(_){}paintInd()});

/* ---- العالم الحالي: نتتبعه بلفّ loadWorld (بدون تعديل الدالة الأصلية) ---- */
let curW=(new URLSearchParams(location.search).get('world'))||CFG.world||'';
{const _lw=window.loadWorld;window.loadWorld=function(f){curW=f||'';return _lw.apply(this,arguments)}}
const worlds=()=>window.DF_WORLDS||[];
const idxOf=f=>{if(!f)return 0;const i=worlds().findIndex(w=>w.f===f);return i<0?99:i+1};
const fileOf=i=>i>0&&worlds()[i-1]?worlds()[i-1].f:'';
const nameOf=i=>i===0?'الفراغ':(worlds()[i-1]?worlds()[i-1].n:'عالم');
const myIdx=()=>idxOf(curW);

let live=null;            // الجلسة الحالية
const R={};               // نسخ اللاعبين الآخرين: uid -> {g,tp,tr,seen,w}
const TB={};              // جدول بيانات اللاعبين الآخرين: uid -> {w,j,x,y,z,b}
const inds={};            // مؤشرات الاتجاه
window.DFNET={live:()=>live,R:R,idx:()=>myIdx()};   // واجهة للقدرات التكتيكية

/* كل لاعب بعيد يملك نسخاً مستقلة من الخامات (clone كان يشارك خامات لاعبك فيتغير لون الجميع معك) */
const SKSRC=new Map(TT.map(e=>[e[0],e[1]])),SKL=[accM,thM,purpM,ventM,visM,beamM];
function cloneMats(root,mp,list){root.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const s=o.material;let n=mp.get(s);
 if(!n){n=s.clone();if(SKSRC.has(s)){n.userData={c2:new THREE.Color()};n.onBeforeCompile=function(sh,rd2){s.onBeforeCompile(sh,rd2);sh.uniforms.uC2={value:n.userData.c2}};list.push({m:n,f:SKSRC.get(s),t:1})}else if(SKL.includes(s))list.push({m:n,f:1,t:2});mp.set(s,n)}
 o.material=n})}
function mkRemote(){const g=new THREE.Group();g.rotation.order='YXZ';const a=P.clone(true),b=C3.clone(true),mp=new Map(),ml=[];cloneMats(a,mp,ml);cloneMats(b,mp,ml);g.add(a,b);g.userData.ml=ml;scene.add(g);return g}
function paintRemote(r,i){const k=SK[i]||SK[0],Pc=new THREE.Color(k.p),Q=new THREE.Color(k.q),Lc=Q.clone().lerp(new THREE.Color(1,1,1),.25);
 r.g.userData.ml.forEach(e=>{if(e.t===1){e.m.color.copy(Pc).multiplyScalar(e.f);e.m.userData.c2.copy(Q).multiplyScalar(e.f)}else e.m.color.copy(Lc)});
 r.sk=i;if(r.trl)r.trl.paint(k.q)}
function putRemote(uid,v){
 let r=R[uid];
 if(!r){r={g:mkRemote(),tp:new THREE.Vector3(v.x,v.y,v.z),tr:{x:v.a||0,y:v.b||0,z:v.c||0},seen:0,w:0};r.g.position.copy(r.tp);r.g.rotation.set(r.tr.x,r.tr.y,r.tr.z);r.trl=typeof DFTrail!=='undefined'?DFTrail.createSet(SK[0].q,r.g.position,{far:true,full:false}):null;R[uid]=r;if(!inds[uid]){const e=document.createElement('i');e.textContent='▲';e.style.display='none';indLay.appendChild(e);inds[uid]=e}updCount()}
 r.tp.set(v.x,v.y,v.z);r.tr.x=v.a||0;r.tr.y=v.b||0;r.tr.z=v.c||0;r.seen=performance.now();r.w=v.w|0;r.v=v.v;r.e=v.e;r.f=v.f|0;
 {const kk=v.k|0,ch=kk%10,sk=Math.floor(kk/10)%SK.length;r.g.children[0].visible=ch===0;r.g.children[1].visible=ch===1;if(r.sk!==sk)paintRemote(r,sk)}
}
function dropRemote(uid){if(FOLLOW.on&&FOLLOW.uid===uid)stopFollow('اللاعب الذي تتبّعه غادر');const r=R[uid];if(r){scene.remove(r.g);if(r.trl)r.trl.dispose();delete R[uid]}delete TB[uid];if(inds[uid]){inds[uid].remove();delete inds[uid]}QMAPI.drop(uid);updCount();listUI()}
function updCount(){const n=Object.keys(R).length;oCur.textContent=live?('· '+(n+1)+' 👥'):''}

/* ---- المضيف = أقدم لاعب (أصغر j) ---- */
function hostUid(){let h=live.uid,hj=live.j;for(const u in TB){const t=TB[u];if(t.j<hj||(t.j===hj&&u<h)){h=u;hj=t.j}}return h}
function rank(){const a=[[live.uid,live.j]];for(const u in TB)a.push([u,TB[u].j]);a.sort((p,q)=>p[1]-q[1]||(p[0]<q[0]?-1:1));const m={};a.forEach((e,i)=>m[e[0]]=i+1);return m}

/* ---- الانتقال إلى لاعب (يغيّر العالم عند الحاجة ثم ينقلك بجانبه) ---- */
let goTok=0;
function nearPlayer(uid){
 const t=TB[uid];if(!t)return;
 const yw=t.b||0;placeAt(t.x-Math.sin(yw)*8,t.y+2.5,t.z-Math.cos(yw)*8,yw);
}
function goTo(uid,quiet){
 if(!live||!TB[uid])return;const tk=++goTok,w=TB[uid].w|0;
 if(w!==myIdx()){
  if(!quiet)say('الانتقال إلى عالم «'+nameOf(w)+'»...');
  loadWorld(fileOf(w));let n=0;
  const iv=setInterval(()=>{n++;
   if(tk!==goTok||!live){clearInterval(iv);return}
   if(w===0||W!==null||n>60){clearInterval(iv);if(n>60&&w!==0)return say('⚠ تعذّر تحميل عالم المجموعة');if(TB[uid])nearPlayer(uid)}
  },150);
 }else{nearPlayer(uid);if(!quiet)say('تم الانتقال')}
}
function followHost(){if(!live)return;const h=hostUid();if(h===live.uid){setSt('أنت مضيف الغرفة — الآخرون سينضمون إلى عالمك');return}goTo(h,false)}
oJoin.addEventListener('click',()=>{followHost();showPg('pgM')});

/* ---- التتبّع: شخصيتك تلحق لاعباً آخر وتكرر حركته (طيران/جري/قفز/هبوط/تسارع/اندفاع) ---- */
const FOLLOW=window.DFFOL={on:false,uid:null,snap:false,stop:()=>stopFollow()};
const stBtn=document.createElement('button');
stBtn.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 124px);left:50%;transform:translateX(-50%);z-index:30;display:none;padding:8px 18px;border-radius:20px;border:1px solid rgba(255,255,255,.45);background:rgba(255,90,90,.4);font:inherit;font-size:13px;font-weight:600;touch-action:manipulation';
stBtn.onclick=()=>stopFollow('تم إيقاف التتبّع');document.body.appendChild(stBtn);
function startFollow(uid){
 if(!live||!TB[uid]||!R[uid])return;
 if(R[uid].f){say('هذا اللاعب يتتبّع لاعباً آخر — تتبّع غيره');return}
 FOLLOW.on=true;FOLLOW.uid=uid;FOLLOW.snap=true;
 stBtn.textContent='⛔ إيقاف تتبّع لاعب '+(rank()[uid]||'');
 say('تتبّع لاعب '+(rank()[uid]||''));
 if((TB[uid].w|0)!==myIdx())goTo(uid,true);
 sendState(true);listUI();
}
function stopFollow(msg){
 if(!FOLLOW.on)return;FOLLOW.on=false;FOLLOW.uid=null;stBtn.style.display='none';
 if(boost){boost=false;$('boost').classList.remove('on')}
 if(surgeT>0&&!menuOpen)surgeGo();
 if(msg)say(msg);sendState(true);listUI();
}
const _fv=new THREE.Vector3(),_ff=new THREE.Vector3(),_fr=new THREE.Vector3(),_fp=new THREE.Vector3();
const angL=(a,b,k)=>{const d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*k};
FOLLOW.apply=function(dt){
 const r=R[FOLLOW.uid];
 if(!live||!r||performance.now()-r.seen>STALE_MS){stopFollow('انقطع اللاعب الذي تتبّعه');return}
 stBtn.style.display=menuOpen?'none':'block';
 if(r.w!==myIdx())return;                       // ننتظر تحميل عالمه
 dt=Math.max(dt,.001);
 const g=r.g,ext=r.v!==undefined,e=ext?(r.e|0):0;
 const gnd=ext?(e&3)===1:g.rotation.x<-1.3,lnd=ext&&(e&3)===2;
 const ly=g.rotation.y,lp=gnd?0:-g.rotation.x,lr=gnd?0:g.rotation.z,k=1-Math.exp(-10*dt);
 const cp=Math.cos(lp);_ff.set(Math.sin(ly)*cp,Math.sin(lp),Math.cos(ly)*cp);_fr.set(-Math.cos(ly),0,Math.sin(ly));
 const back=gnd?3.4:7.5,side=gnd?1.8:3.2;
 _fv.copy(g.position).addScaledVector(_ff,-back).addScaledVector(_fr,side);
 _fp.copy(pos);
 if(FOLLOW.snap||pos.distanceTo(_fv)>400){pos.copy(_fv);yaw=ly;pitch=lp;roll=lr;FOLLOW.snap=false;_fp.copy(pos)}
 else{pos.lerp(_fv,1-Math.exp(-9*dt));yaw=angL(yaw,ly,k);pitch+=(lp-pitch)*k;roll+=(lr-roll)*k}
 vfx=(pos.x-_fp.x)/dt;vfy=(pos.y-_fp.y)/dt;vfz=(pos.z-_fp.z)/dt;
 speed+=((ext?(r.v||0):Math.hypot(vfx,vfy,vfz))-speed)*Math.min(1,6*dt);
 const wm=gnd?'ground':'air';
 if(mode!==wm||landing!==lnd){mode=wm;landing=lnd;setModeUI()}
 inJump=!!(e&4);vyG=gnd?vfy:0;
 if(ext){
  const wb=!!(e&8);if(boost!==wb){boost=wb;$('boost').classList.toggle('on',wb)}
  if((surgeT>0)!==!!(e&16)&&!menuOpen)surgeGo();
 }
};

/* ---- المحاكاة: حركة سلسة + حدّ أدنى للحجم + مؤشرات الاتجاه ---- */
const _p=new THREE.Vector3();
function remoteStep(dt){
 const k=1-Math.exp(-14*dt),now=performance.now(),mi=myIdx();
 const W2=innerWidth,H2=innerHeight,ml=Math.min(W2,H2)*.06+10;
 for(const uid in R){const r=R[uid],g=r.g,ind=inds[uid];
  const vis=(now-r.seen<STALE_MS)&&r.w===mi;g.visible=vis;if(r.trl)r.trl.visible=vis;
  if(!vis){if(ind)ind.style.display='none';continue}
  g.position.lerp(r.tp,k);
  g.rotation.x+=(r.tr.x-g.rotation.x)*k;g.rotation.z+=(r.tr.z-g.rotation.z)*k;
  const d=((r.tr.y-g.rotation.y+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;g.rotation.y+=d*k;
  const dist=cam.position.distanceTo(g.position);
  // مؤشر اتجاه صغير شفاف للاعب البعيد خارج الشاشة فقط
  if(ind){
   let show=false;
   if(showInd&&dist>FAR_NEAR&&!document.body.classList.contains('m')){
    _p.copy(g.position).project(cam);
    const behind=_p.z>1;let nx=_p.x,ny=_p.y;if(behind){nx=-nx;ny=-ny}
    if(behind||Math.abs(nx)>.94||Math.abs(ny)>.94){
     const m=Math.max(Math.abs(nx),Math.abs(ny),1e-4);nx/=m;ny/=m;     // اسقاط على حافة الشاشة
     const x=W2/2+nx*(W2/2-ml),y=H2/2-ny*(H2/2-ml),ang=Math.atan2(-ny,nx)*180/Math.PI+90;
     ind.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+ang.toFixed(0)+'deg)';show=true}
   }
   ind.style.display=show?'block':'none';
  }
 }
}
const _render=renderer.render.bind(renderer);let lastT=performance.now();
renderer.render=function(a,b){try{const n=performance.now(),dt=Math.min((n-lastT)/1000,.05);lastT=n;remoteStep(dt)}catch(e){}return _render(a,b)};

/* ---- إرسال حالتي ---- */
const rd=(v,n)=>Math.round(v*n)/n;
function sendState(force){
 if(!live)return;const L=live,p=Rot.position,q=Rot.rotation,now=performance.now();
 const s={x:rd(p.x,100),y:rd(p.y,100),z:rd(p.z,100),a:rd(q.x,1000),b:rd(q.y,1000),c:rd(q.z,1000),k:chIdx+(L.noSkin?0:10*curSkin),w:myIdx(),j:L.j,h:Math.floor(now/HEART_MS)%1000};
 if(!L.noExt){s.v=Math.round(speed);s.e=(landing?2:(mode==='ground'?1:0))+(inJump?4:0)+(boost?8:0)+(surgeT>0?16:0);s.f=FOLLOW.on?1:0}
 const o=L.last,moved=!o||Math.abs(s.x-o.x)+Math.abs(s.y-o.y)+Math.abs(s.z-o.z)>POS_EPS||Math.abs(s.a-o.a)+Math.abs(s.b-o.b)+Math.abs(s.c-o.c)>ROT_EPS||s.k!==o.k||s.w!==o.w||(s.e!==undefined&&(s.e!==o.e||s.f!==o.f||Math.abs(s.v-o.v)>3));
 if(!force&&!moved&&!(now-L.lastSend>HEART_MS))return;
 L.last=s;L.lastSend=now;L.me.set(s).catch(()=>{if(!L.noExt){L.noExt=true;L.last=null;say('⚠ الخادم لا يقبل بيانات التتبّع الإضافية — يعمل التتبّع بشكل مبسّط');sendState(true)}else if(curSkin&&!L.noSkin){L.noSkin=true;L.last=null;say('تعذّرت مزامنة لون الشخصية');sendState(true)}});
}

/* ---- قائمة اللاعبين في صفحة الأونلاين (للانتقال إليهم) ---- */
function listUI(){
 if(!oList||!live||!$('pgO').classList.contains('on'))return;
 const rk=rank(),h=hostUid(),mi=myIdx(),ids=Object.keys(TB).sort((a,b)=>rk[a]-rk[b]);
 oList.innerHTML='';
 if(!ids.length){oList.textContent='لا يوجد لاعبون آخرون بعد — شارك رمز الغرفة';return}
 ids.forEach(u=>{const t=TB[u],row=document.createElement('div');row.className='orow';
  const same=(t.w|0)===mi,dist=same?Math.round(Math.hypot(t.x-Rot.position.x,t.y-Rot.position.y,t.z-Rot.position.z)):null;
  const lb=document.createElement('span');lb.textContent='لاعب '+rk[u]+(u===h?' 👑':'')+' · '+nameOf(t.w|0)+(same?' · '+dist+'م':'');
  const b=document.createElement('button');b.textContent='انتقل إليه';b.onclick=()=>{goTo(u,false);showPg('pgM')};
  const fb=document.createElement('button'),fon=FOLLOW.on&&FOLLOW.uid===u;fb.textContent=fon?'إيقاف التتبّع':'تتبّع';fb.onclick=()=>{if(fon)stopFollow('تم إيقاف التتبّع');else startFollow(u);showPg('pgM')};
  const bw=document.createElement('span');bw.style.cssText='display:flex;gap:6px';bw.append(fb,b);
  row.append(lb,bw);oList.appendChild(row)});
}

/* ---- الاتصال ---- */
async function connect(){
 const room=(oRoom.value||'main').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12)||'main';oRoom.value=room;
 try{localStorage.setItem('df_room',room)}catch(_){}
 oGo.disabled=true;setSt('جارٍ الاتصال...');
 try{
  await ensureSdk();
  if(!firebase.apps.length)firebase.initializeApp(Object.assign({databaseURL:DB_URL},FB_CONFIG));
  const cred=await firebase.auth().signInAnonymously(),uid=cred.user.uid,db=firebase.database();
  const pRef=db.ref('rooms/'+room+'/players'),mRef=db.ref('rooms/'+room+'/msg');
  const snap=await Promise.race([pRef.once('value'),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),10000))]);
  let cnt=snap.numChildren();if(snap.hasChild(uid))cnt--;
  if(cnt>=MAXP)throw new Error('full');
  const m0=await mRef.once('value'),seen={};m0.forEach(c=>{seen[c.key]=(c.val()||{}).n});
  const me=pRef.child(uid),mm=mRef.child(uid);
  me.onDisconnect().remove();mm.onDisconnect().remove();
  const L={uid,room,me,mm,pRef,mRef,last:null,lastSend:0,n:0,j:Date.now()};
  // ملاحظة: ننضم كآخر لاعب (j الأحدث) فيبقى المضيف الأقدم كما هو
  snap.forEach(c=>{const v=c.val();if(c.key!==uid&&v&&typeof v.x==='number')TB[c.key]={w:v.w|0,j:v.j||0,x:v.x,y:v.y,z:v.z,b:v.b||0}});
  const onP=s=>{
   if(s.key===uid)return;const v=s.val();
   if(!v||typeof v.x!=='number'||typeof v.y!=='number'||typeof v.z!=='number')return;
   const prev=TB[s.key],h0=hostUid();
   TB[s.key]={w:v.w|0,j:v.j||0,x:v.x,y:v.y,z:v.z,b:v.b||0};
   putRemote(s.key,v);
   // المضيف غيّر عالمه وأنا كنت معه ← ألحق به تلقائياً (إن كنت قد ابتعدت يدوياً لا أُزعجك)
   if(prev&&s.key===h0&&h0!==uid&&(prev.w|0)!==(v.w|0)&&(prev.w|0)===myIdx()){say('المضيف انتقل إلى «'+nameOf(v.w|0)+'»');goTo(s.key,true)}
   if(FOLLOW.on&&s.key===FOLLOW.uid){
    if(v.f){stopFollow('اللاعب بدأ يتتبّع غيرك — توقف التتبّع')}
    else if(prev&&(prev.w|0)!==(v.w|0)){FOLLOW.snap=true;goTo(s.key,true)}}
   listUI();
  };
  const onG=s=>dropRemote(s.key);
  const onM=s=>{const v=s.val();if(s.key===uid||!v||seen[s.key]===v.n)return;seen[s.key]=v.n;if(R[s.key])QMAPI.say(s.key,v.i|0,R[s.key].g,false)};
  L.onP=onP;L.onG=onG;L.onM=onM;live=L;
  pRef.on('child_added',onP);pRef.on('child_changed',onP);pRef.on('child_removed',onG);
  mRef.on('child_added',onM);mRef.on('child_changed',onM);
  L.iv=setInterval(()=>{sendState(false)},SEND_MS);L.iv2=setInterval(listUI,1500);
  QMAPI.onSend=i=>{if(live)live.mm.set({i:i,n:Date.now()+(++live.n)}).catch(()=>{})};
  // أول انضمام: ادخل عالم المضيف وقف بالقرب منه (مرة واحدة فقط)
  const ex=Object.keys(TB);
  if(ex.length){const h=hostUid(),t=TB[h];
   if((t.w|0)!==myIdx())goTo(h,false);
   else if(Math.hypot(t.x-pos.x,t.y-pos.y,t.z-pos.z)>JOIN_FAR)nearPlayer(h)}
  sendState(true);
  oGo.textContent='قطع الاتصال';oGo.disabled=false;oJoin.style.display='block';updCount();
  setSt('متصل بالغرفة «'+room+'» — اضغط «ابدأ» وشارك الرمز مع أصدقائك');
 }catch(e){
  const c=(e&&(e.code||e.message))||'';
  const msg=c==='auth/operation-not-allowed'||c==='auth/admin-restricted-operation'?'تعذّر تسجيل الدخول، حاول لاحقاً'
   :c==='timeout'?'تعذّر الوصول للخادم، حاول لاحقاً'
   :c==='full'?'الغرفة ممتلئة (الحد '+MAXP+' لاعبين)'
   :c==='sdk'?'تعذّر تحميل Firebase: تحقق من الإنترنت'
   :/PERMISSION_DENIED/i.test(c)?'الخادم رفض الاتصال، حاول لاحقاً'
   :c==='auth/unauthorized-domain'?'هذا الرابط غير مسموح له بالاتصال'
   :'تعذّر الاتصال: '+c;
  teardown();setSt(msg,true);oGo.textContent='اتصال';oGo.disabled=false;
 }
}
function teardown(){
 if(FOLLOW.on){FOLLOW.on=false;FOLLOW.uid=null;stBtn.style.display='none';if(boost){boost=false;$('boost').classList.remove('on')}if(surgeT>0&&!menuOpen)surgeGo()}
 const L=live;live=null;QMAPI.onSend=null;goTok++;
 if(L){clearInterval(L.iv);clearInterval(L.iv2);try{L.pRef.off('child_added',L.onP);L.pRef.off('child_changed',L.onP);L.pRef.off('child_removed',L.onG);L.mRef.off('child_added',L.onM);L.mRef.off('child_changed',L.onM);L.me.remove();L.mm.remove()}catch(_){}}
 Object.keys(R).forEach(dropRemote);Object.keys(TB).forEach(u=>delete TB[u]);oList.innerHTML='';oJoin.style.display='none';updCount();
}
oGo.addEventListener('click',()=>{if(live){teardown();oGo.textContent='اتصال';setSt('غير متصل')}else connect()});
setSt('غير متصل');
}catch(err){console.error('online disabled:',err)}
})();
