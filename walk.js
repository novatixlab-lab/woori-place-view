// 눈높이로 보기(2026-12-30): ① 「입체·무대」에서 무대를 가리는 것은 모두 옅게 ② 사람 키로 행사장을 걸어 다니기. 공유 보기 화면에도 싣는다
// 두 기능 모두 화면에서만 쓴다 — 배치 S·저장·되돌리기·공유 링크에 안 들어간다

// ── ① 가리는 것만 비치기: 「입체·무대」에서 카메라와 무대(LED) 사이에 낀 객석 의자·책상·비품·콘솔·카메라 단만 옅게 그린다.
// 공연장 발코니·벽·천장·기둥도 무대를 가리면 묶음째 옅게(대표 요청 — 실제 시야는 걷기에서 본다). 걷기·객석·카메라 화면은 아무것도 안 비친다
const FADE_OP=.16,FADE_TH=.05,FD={dyn:null,st:[],obj:[],inst:[],n:0,cam:new THREE.Vector3(1e9,0,0),key:'',t:0},fdMat=new WeakMap();
const fdGhost=(m,op=FADE_OP)=>{let g=fdMat.get(m);if(!g){g=m.clone();g.opacity=(m.transparent?m.opacity:1)*op;g.transparent=true;g.depthWrite=false;if(window.PHOTO3D&&PHOTO3D.has(m))PHOTO3D.patch(g);fdMat.set(m,g)}return g};
const fdMeshes=o=>{const a=[];o.traverse(q=>{if(q.isMesh&&!q.isInstancedMesh&&!q.userData.hit&&!q.userData.fru&&q.material&&!q.material.transparent)a.push(q)});return a};
function fadeTarget(){const st=G.st,L=G.led,fz=G.frontZ||0,W=st?st.w:L?L.sw:6,y0=st?(G.topH||G.ty||0):0,b=new THREE.Box3(new THREE.Vector3(-W/2,y0+.05,st?Math.max(st.z0,fz-14):fz-2),new THREE.Vector3(W/2,y0+2.4,fz));
  if(L&&L.sw)b.union(new THREE.Box3(new THREE.Vector3((L.x||0)-L.sw/2,L.bot,L.z-.05),new THREE.Vector3((L.x||0)+L.sw/2,L.top,L.z+.05)));return b}
function fadeScan(){FD.dyn=dyn;FD.obj=[];FD.st=[];const th={};for(const o of dyn.children){const k=o.userData.thg;if(!k)continue;if(!th[k])FD.st.push(th[k]={t:'th',k,ms:[],on:false});th[k].ms.push(o)}
  for(const e of(typeof DR==='undefined'?[]:DR.ms))FD.st.push({t:'th',k:'dr:'+e.k,ms:e.parts.map(p=>p[0]).concat(e.hem||[]),on:false});   // 막·커튼 — 무대 뒤에서 볼 때만 비친다
  FD.inst=[];FD.n=0;const fz=(G.frontZ||0)+.3,b=new THREE.Box3();dyn.updateMatrixWorld(true);
  const add=(o,t)=>{if(o.isLight||o.isSprite||o.userData.hit)return;if(o.isInstancedMesh)return;b.setFromObject(o);if(b.isEmpty()||b.max.z<fz)return;const ms=fdMeshes(o);if(!ms.length)return;
    const P=[];for(const x of[b.min.x,(b.min.x+b.max.x)/2,b.max.x])for(const y of[(b.min.y+b.max.y)/2,b.max.y])P.push(x,y,(b.min.z+b.max.z)/2);FD.obj.push({o,t,ms,P,on:false})};
  const pillar=(o,t)=>{if(t||o.isLight||o.isSprite||o.isInstancedMesh||o.isLine)return false;b.setFromObject(o);return !b.isEmpty()&&b.max.x-b.min.x<3&&b.max.z-b.min.z<3&&b.max.y-b.min.y>1.5&&b.min.y<1.5};   // 홀 안 기둥처럼 이름 없는 것
  const pickable=t=>t==='seats'||/^(item|con|cam):/.test(t||'');
  for(const o of dyn.children){if(o===helpers||o===roof)continue;const t=o.userData.sel;if(o.isInstancedMesh&&o.userData.seats)FD.inst.push({o,seats:o.userData.seats,src:o.instanceMatrix.array.slice(),g:null});else if(!o.userData.thg&&(pickable(t)||pillar(o,t)))add(o,t)}
  for(const o of helpers.children)if(/^cam:/.test(o.userData.sel||''))add(o,o.userData.sel)}
function fadeSet(e,on){if(e.on===on)return;e.on=on;for(const m of e.ms){if(on){m.userData.fm=m.material;m.material=fdGhost(m.material,e.t==='th'?FADE_TH:FADE_OP);if(e.t!=='seats'&&e.t!=='th')m.userData.fpick=1}else if(m.userData.fm){m.material=m.userData.fm;delete m.userData.fm;delete m.userData.fpick}}}
// 공연장 고정석(한 덩어리로 그린 수천 석)은 비칠 자리만 옅은 덩어리로 옮겨 그린다
let fdBits=null;
function fadeInst(bits){const n=bits?bits.reduce((a,v)=>a+v,0):0;if(!n&&!FD.n)return;if(bits&&fdBits&&fdBits.length===bits.length&&FD.n&&bits.every((v,i)=>v===fdBits[i]))return;fdBits=bits;FD.n=n;
  for(const e of FD.inst){const all=e.seats.length;if(n&&!e.g){e.g=new THREE.InstancedMesh(e.o.geometry,fdGhost(e.o.material,FADE_TH),all);e.g.frustumCulled=false;e.g.userData.sel=e.o.userData.sel;e.g.userData.ghost=1;dyn.add(e.g)}
    let a=0,b=0;const A=e.o.instanceMatrix.array,B=e.g&&e.g.instanceMatrix.array;for(let i=0;i<all;i++){const s=e.src.subarray(i*16,i*16+16);if(n&&bits[i])B.set(s,16*b++);else A.set(s,16*a++)}
    e.o.count=a;e.o.instanceMatrix.needsUpdate=true;if(e.g){e.g.count=b;e.g.visible=b>0;e.g.instanceMatrix.needsUpdate=true}}}
function fadeTick(force){const now=performance.now(),c=camera.position,TH=thGet(),low=c.y<(TH?thFloor(TH,c.x,c.z)+.05:.02),on=(view==='3d'||view==='stage')&&!low,key=[on,view,selAll().join()].join('|');
  if(FD.dyn===dyn&&!force&&(now-FD.t<50||(key===FD.key&&c.distanceToSquared(FD.cam)<1e-4)))return;
  if(FD.dyn!==dyn){if(!on){return}fadeScan()}FD.t=now;FD.key=key;FD.cam.copy(c);
  if(!on){FD.obj.concat(FD.st).forEach(e=>fadeSet(e,false));fadeInst(null);return}
  const T=fadeTarget(),lo=[T.min.x,T.min.y,T.min.z],hi=[T.max.x,T.max.y,T.max.z],C=[c.x,c.y,c.z];
  // 카메라에서 그 점을 지나 더 가면 무대·LED 에 닿는가
  const hides=(x,y,z)=>{const D=[x-C[0],y-C[1],z-C[2]];let a=0,b=1e9;for(let k=0;k<3;k++){if(Math.abs(D[k])<1e-9){if(C[k]<lo[k]||C[k]>hi[k])return false;continue}let p=(lo[k]-C[k])/D[k],q=(hi[k]-C[k])/D[k];if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q);if(a>b)return false}return a>1};
  // 건물(발코니·벽·천장)은 무대·LED 의 여러 점까지 선을 그어 걸리는지 본다
  const gone=new Set();if(FD.st.length){const L=G.led,z=L&&L.sw?L.z+.2:(lo[2]+hi[2])/2,rc=new THREE.Raycaster(),v=new THREE.Vector3(),left=new Set(FD.st),back=TH&&c.z<thZP(TH)-.5,hit=no=>{for(const e of left)if(!no.test(e.k)&&e.ms.some(m=>!m.isInstancedMesh&&(m.visible||m.userData.thx)&&rc.intersectObject(m,false).length)){left.delete(e);gone.add(e.k)}};for(const [q,zz] of[[.04,hi[2]-.3],[.3,z],[.6,z],[.96,z]])for(const p of[.03,.27,.5,.73,.97]){v.set(lo[0]+(hi[0]-lo[0])*p,lo[1]+(hi[1]-lo[1])*q,zz).sub(c);rc.far=v.length()-.1;rc.set(c,v.normalize());hit(back?/^$/:/^dr:/)}
    // 무대 뒤에서 볼 때: 객석까지 선을 그어 뒷벽·막·무대 틀·옆벽·천장을 비친다(대표 요청) — 의자와 무대 바닥은 그대로
    if(back){const Q=FD.inst.length?FD.inst[0].seats.filter(s=>!s[4]):[],n=Math.max(1,Math.floor(Q.length/28));for(let i=n>>1;i<Q.length;i+=n){v.set(Q[i][0],Q[i][1]+1,Q[i][2]).sub(c);rc.far=v.length()-.1;rc.set(c,v.normalize());hit(/^(lv|stage)/)}}
    FD.st.forEach(e=>fadeSet(e,gone.has(e.k)))}
  const sel=new Set(selAll());if(selTag)sel.add(selTag);
  for(const e of FD.obj){let h=false;if(!sel.has(e.t)||e.t==='seats')for(let i=0;i<e.P.length&&!h;i+=3)h=hides(e.P[i],e.P[i+1],e.P[i+2]);fadeSet(e,h)}
  if(FD.inst.length)fadeInst(Uint8Array.from(FD.inst[0].seats,s=>gone.has('lv'+s[4])&&s[4]>0||hides(s[0],s[1]+.95,s[2])||hides(s[0],s[1]+.5,s[2])?1:0))}

// ── ② 걷기: 눈높이 = 키 − 11cm(앉으면 의자 45cm + 앉은 눈높이). 방향키 ↑↓ 앞뒤 · ←→ 돌기 · A D 옆걸음 · Shift 빨리 · 끌면 둘러보기 · 두 번 누르면 그 자리로
const WK={x:0,z:0,yaw:0,pit:0,lv:0,tall:170,sit:false,fast:false,flip:false,y:0,ok:false,go:null,spot:''},WKEY=new Set();
try{const t=+localStorage.getItem('wplace-tall');if(t>=100&&t<=220)WK.tall=t;WK.flip=localStorage.getItem('wplace-walkflip')==='1'}catch(e){}
const wkOn=()=>view==='walk',wkEye=()=>WK.sit?.45+WK.tall/100*.46:WK.tall/100-.11;
const wkLevels=()=>{const t=thGet();return t?t.levels.slice(0,Math.max(1,Math.min(t.levels.length,t.show||5))).filter(l=>l.rows.length):[]};
function wkFloor(x,z,lv=WK.lv){const t=thGet(),l=t&&lv>0&&wkLevels()[lv];if(l)return thRowY(l,Math.hypot(x,z-thZP(t)+t.arc)-t.arc);return Math.max(G.fy?G.fy(x,z):0,!t&&G.tierY?G.tierY(x,z):0)}
// 벽 안쪽·층의 난간과 뒷벽 사이로만
function wkClamp(x,z){const {w,d}=S.venue,t=thGet(),cl=(v,a)=>Math.max(-a,Math.min(a,v));x=cl(x,w/2-.4);z=cl(z,d/2-.4);if(!t)return [x,z];const zP=thZP(t),l=wkLevels()[WK.lv];let u=z-zP;
  if(u>0||WK.lv>0){const lim=t.splay.x+(w/2-t.splay.x)*Math.max(0,Math.min(1,u/Math.max(.1,t.splay.u)));x=cl(x,Math.min(w/2,lim)-.5);let R=Math.hypot(x,u+t.arc),a=Math.atan2(x,u+t.arc),lo=WK.lv>0&&l?t.arc+(l.rail===undefined?l.rows[0][0]:l.rail+.35):0,hi=l?t.arc+l.back-.35:R,r=Math.max(lo,Math.min(hi,R));if(r!==R){x=r*Math.sin(a);z=zP-t.arc+r*Math.cos(a)}}
  return [x,z]}
function wkSpot(k){const t=thGet(),fz=G.frontZ||0;WK.go=null;WK.pit=0;WK.yaw=0;WK.x=0;WK.spot=k;
  if(k==='stage'){WK.lv=0;WK.x=1.2;WK.z=G.st?Math.max(G.st.z0+.4,fz-.9):fz-.5;WK.yaw=Math.PI}
  else{let a=fz+2,b=S.venue.d/2-.8;const l=wkLevels()[WK.lv];if(t&&l){a=thZP(t)+l.rows[0][0];b=thZP(t)+l.rows[l.rows.length-1][0]}else{const q=seatBox();if(q){a=Math.max(fz+1,q.min.z+.3);b=Math.min(b,q.max.z-.2)}}WK.z=k==='front'?a:k==='back'?b:(a+b)/2}
  [WK.x,WK.z]=wkClamp(WK.x,WK.z);WK.ok=true;WK.y=wkFloor(WK.x,WK.z);
  if(k!=='stage'){const L=G.led,dy=(L&&L.top?(L.top+L.bot)/2:(G.topH||0)+1.4)-WK.y-wkEye(),dz=Math.max(2,WK.z-(L&&L.sw?L.z:fz));WK.pit=Math.max(-.6,Math.min(.5,Math.atan2(dy,dz)))}}
function wkCam(){camera.position.set(WK.x,WK.y+wkEye(),WK.z);const c=Math.cos(WK.pit);controls.target.set(WK.x+5*Math.sin(WK.yaw)*c,camera.position.y+5*Math.sin(WK.pit),WK.z-5*Math.cos(WK.yaw)*c);camera.lookAt(controls.target)}
// applyView 가 부른다
function walkView(asp){camera.fov=asp<1?64:2*Math.atan(Math.tan(37.5*Math.PI/180)/asp)*180/Math.PI;if(WK.lv>=Math.max(1,wkLevels().length))WK.lv=0;if(!WK.ok)wkSpot('back');else{[WK.x,WK.z]=wkClamp(WK.x,WK.z);WK.y=wkFloor(WK.x,WK.z)}wkCam()}
function walkBar(){let b=document.querySelector('#walkbar');const on=wkOn();wkMapShow(on);document.body.classList.toggle('walking',on);if(!on){if(b)b.remove();const p=document.querySelector('#walkpad');if(p)p.remove();WKEY.clear();WK.go=null;return}
  if(!b){b=document.createElement('div');b.id='walkbar';document.querySelector('#main').append(b);const p=document.createElement('div');p.id='walkpad';p.innerHTML=[['up','앞으로','M6 15l6-6 6 6'],['left','왼쪽으로 돌기','M15 6l-6 6 6 6'],['right','오른쪽으로 돌기','M9 6l6 6-6 6'],['down','뒤로','M6 9l6 6 6-6']].map(q=>`<button data-wk="${q[0]}" class="wk-${q[0]}" aria-label="${q[1]}" title="${q[1]}"><svg viewBox="0 0 24 24"><path d="${q[2]}"/></svg></button>`).join('');document.querySelector('#main').append(p)}
  const L=wkLevels(),sg=(d,a,v)=>`<div class="seg">${a.map(q=>`<button data-${d}="${q[0]}" class="${String(v)===String(q[0])?'on':''}">${q[1]}</button>`).join('')}</div>`;
  b.innerHTML=`<div class="wkrow"><div class="seg wktall"><span>키</span><button data-wktall="-1" aria-label="키 1cm 줄이기">−</button><input id="wktall" type="number" min="100" max="220" step="1" value="${WK.tall}" aria-label="사람 키 cm"><span>cm</span><button data-wktall="1" aria-label="키 1cm 키우기">＋</button></div>${sg('wksit',[[0,'서서'],[1,'앉아서']],WK.sit?1:0)}${sg('wkspot',[['front','맨 앞'],['mid','가운데'],['back','맨 뒤'],['stage','무대 위']],WK.spot)}${L.length>1?sg('wklv',L.map((l,i)=>[i,(i+1)+'층']),WK.lv):''}${sg('wkfast',[[1,'빨리 걷기']],WK.fast?1:0)}</div><div class="wkfoot"><div class="wkinfo" id="wkinfo"></div><button data-wkflip="1" class="${WK.flip?'on':''}" aria-pressed="${WK.flip}" title="끌어서 둘러볼 때 도는 방향을 반대로 바꿉니다">끌기 반대로</button></div>`;wkInfo()}
let wkMsg='';
function wkInfo(){const e=document.querySelector('#wkinfo');if(!e)return;const L=G.led,D=L&&L.sw?Math.hypot(WK.x-Math.max((L.x||0)-L.sw/2,Math.min((L.x||0)+L.sw/2,WK.x)),WK.z-L.z):0,m=`눈높이 <b>${r2(wkEye())}m</b>${WK.y>.05?` · 바닥이 ${r2(WK.y)}m 높은 자리`:''}${D?` · LED까지 <b>${r1(D)}m</b>`:''}<i> · 방향키로 걷기 · 끌면 둘러보기</i>`;if(m!==wkMsg||!e.innerHTML){wkMsg=m;e.innerHTML=m}}
let wkT=0;
function walkTick(now){const dt=Math.min(.1,Math.max(0,(now-wkT)/1000));wkT=now;if(!wkOn()||(window.MEMO&&(MEMO.on||MEMO.shown)))return;
  const k=n=>WKEY.has(n)?1:0,f=k('up')-k('down'),s=k('sr')-k('sl'),r=k('right')-k('left');let mv=false;
  if(f||s||r){WK.go=null;WK.yaw+=r*dt*1.5;const v=(WK.fast||k('fast')?4:1.4)*dt/(f&&s?1.414:1);[WK.x,WK.z]=wkClamp(WK.x+(f*Math.sin(WK.yaw)+s*Math.cos(WK.yaw))*v,WK.z+(-f*Math.cos(WK.yaw)+s*Math.sin(WK.yaw))*v);if((f||s)&&WK.spot){WK.spot='';document.querySelectorAll('#walkbar [data-wkspot]').forEach(b=>b.classList.remove('on'))}mv=true}
  else if(WK.go){const dx=WK.go[0]-WK.x,dz=WK.go[1]-WK.z,D=Math.hypot(dx,dz),v=Math.min(D,Math.max(4,D*2.5)*dt);if(D<.02)WK.go=null;else [WK.x,WK.z]=[WK.x+dx/D*v,WK.z+dz/D*v];mv=true}
  const y=wkFloor(WK.x,WK.z);if(Math.abs(y-WK.y)>.002){WK.y+=(y-WK.y)*Math.min(1,dt*9);mv=true}else WK.y=y;   // 단·계단은 부드럽게 오르내린다
  wkMapTick();if(mv||WK.look){WK.look=false;wkCam();wkInfo()}}
// 메모의 「이 각도로 보기」: 저장된 카메라 자리에서 걷기 상태를 되살린다
function walkFrom(){const p=camera.position,d=controls.target.clone().sub(p).normalize();WK.x=p.x;WK.z=p.z;WK.yaw=Math.atan2(d.x,-d.z);WK.pit=Math.asin(Math.max(-1,Math.min(1,d.y)));WK.lv=0;wkLevels().forEach((l,i)=>{const e=p.y-wkFloor(p.x,p.z,i);if(e>.7&&e<2.2)WK.lv=i});WK.y=wkFloor(p.x,p.z);WK.ok=true;WK.spot='';walkBar()}
function wkTall(v){v=Math.round(+v);if(!(v>=100&&v<=220)){walkBar();return say('키는 100~220cm 사이로 적어 주세요.')}WK.tall=v;try{localStorage.setItem('wplace-tall',v)}catch(e){}wkCam();walkBar()}
{const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'sl',KeyD:'sr',ShiftLeft:'fast',ShiftRight:'fast'},off=()=>WKEY.clear();
  addEventListener('keydown',e=>{if(!wkOn()||e.metaKey||e.ctrlKey||e.altKey||(window.MEMO&&MEMO.on))return;const t=e.target,k=map[e.code];if(!k||t&&(/INPUT|SELECT|TEXTAREA/.test(t.tagName)||t.isContentEditable))return;if(k!=='fast'){e.preventDefault();e.stopImmediatePropagation();if(window.MEMO&&MEMO.shown&&MEMO.hide)MEMO.hide()}WKEY.add(k)},true);
  addEventListener('keyup',e=>{const k=map[e.code];if(k)WKEY.delete(k)},true);addEventListener('blur',off);document.addEventListener('visibilitychange',off);
  const main=document.querySelector('#main');let g=null,last=null;
  main.addEventListener('pointerdown',e=>{if(!wkOn())return;const b=e.target.closest&&e.target.closest('[data-wk]');
    if(b){e.preventDefault();if(window.MEMO&&MEMO.shown&&MEMO.hide)MEMO.hide();const k=b.dataset.wk;WKEY.add(k);b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(x){}const up=()=>{WKEY.delete(k);b.classList.remove('on');for(const n of['pointerup','pointercancel','lostpointercapture'])b.removeEventListener(n,up)};for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,up);return}
    if(e.target!==renderer.domElement)return;e.stopPropagation();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(g)return;g={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()}},true);
  addEventListener('pointermove',e=>{if(!g||g.id!==e.pointerId||!wkOn())return;if(window.MEMO&&MEMO.shown&&MEMO.hide)MEMO.hide();// 마우스는 끄는 쪽을 본다(고개 돌리기, 대표 요청) · 손가락·펜은 화면을 잡아 미는 느낌 그대로
    const q=camera.fov*Math.PI/180/el.clientHeight*1.2*((e.pointerType==='mouse')!==WK.flip?-1:1);WK.yaw-=(e.clientX-g.x)*q;WK.pit=Math.max(-1.3,Math.min(1.3,WK.pit+(e.clientY-g.y)*q));g.x=e.clientX;g.y=e.clientY;WK.look=true},true);
  const end=e=>{const d=g;if(!d||d.id!==e.pointerId)return;g=null;if(e.type!=='pointerup'||performance.now()-d.t>350||Math.hypot(e.clientX-d.x0,e.clientY-d.y0)>12){last=null;return}
    const n=performance.now();if(last&&n-last.t<420&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<28){last=null;const p=hitPoint(e.clientX,e.clientY)||floorHit(e.clientX,e.clientY,WK.y);if(p)WK.go=wkClamp(p.x,p.z)}else last={x:e.clientX,y:e.clientY,t:n}};
  addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
  main.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#walkpad'))e.preventDefault()});
  main.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#walkbar button');if(!b)return;const d=b.dataset;b.blur();
    if(d.wktall)return wkTall(WK.tall+ +d.wktall);if(d.wksit!==undefined)WK.sit=d.wksit==='1';if(d.wkfast)WK.fast=!WK.fast;if(d.wkflip){WK.flip=!WK.flip;try{localStorage.setItem('wplace-walkflip',WK.flip?'1':'0')}catch(x){}}if(d.wklv!==undefined){WK.lv=+d.wklv;wkSpot('front')}if(d.wkspot)wkSpot(d.wkspot);wkCam();walkBar()});
  main.addEventListener('change',e=>{if(e.target.id==='wktall')wkTall(e.target.value)});
  main.addEventListener('keydown',e=>{if(e.target.id==='wktall'&&e.key==='Enter')e.target.blur()})}

// ── ③ 걷기 지도: 위에서 본 도면을 한 번 찍어 두고(배치·층이 바뀔 때만 다시), 누르거나 끌면 그 자리로 바로 옮겨 선다
const WM={el:null,cv:null,dyn:null,key:'',rot:false,W:1,H:1,t:0,id:null,cam:new THREE.OrthographicCamera(-1,1,1,-1,.1,300)};
function wkMapShow(on){if(!on){if(WM.el)WM.el.style.display='none';return}
  if(!WM.el){const e=WM.el=document.createElement('div');e.id='walkmap';e.innerHTML='<div class="wmhd">누르면 그 자리로 갑니다</div><div class="wmin"><canvas></canvas><svg viewBox="-20 -20 40 40"><path d="M0 0L-13 -18A22 22 0 0 1 13 -18Z"/><circle r="5"/></svg></div>';WM.cv=e.querySelector('canvas');document.querySelector('#main').append(e);
    const go=(ev,tap)=>{const r=WM.cv.getBoundingClientRect(),p=(ev.clientX-r.left)/r.width-.5,q=(ev.clientY-r.top)/r.height-.5,x=WM.rot?-q*WM.H:p*WM.W,z=WM.rot?p*WM.W:q*WM.H;WK.go=null;[WK.x,WK.z]=wkClamp(x,z);WK.y=wkFloor(WK.x,WK.z);
      if(tap&&WK.z>(G.frontZ||0)){const L=G.led,tx=L&&L.sw?L.x||0:0,tz=L&&L.sw?L.z:(G.frontZ||0)-2;WK.yaw=Math.atan2(tx-WK.x,WK.z-tz)}   // 객석에 서면 무대를 보고 선다
      if(WK.spot){WK.spot='';document.querySelectorAll('#walkbar [data-wkspot]').forEach(b=>b.classList.remove('on'))}WK.look=true;wkCam();wkInfo();wkMapDot()};
    e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();if(WM.id!==null)return;if(window.MEMO&&MEMO.shown&&MEMO.hide)MEMO.hide();if(window.PHOTO3D&&PHOTO3D.tap(ev))return;WM.id=ev.pointerId;try{e.setPointerCapture(ev.pointerId)}catch(x){}go(ev,true)});
    e.addEventListener('pointermove',ev=>{if(ev.pointerId===WM.id)go(ev,true)});for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,ev=>{if(ev.pointerId===WM.id)WM.id=null})}
  WM.el.style.display=''}
function wkMapXY(x,z){return WM.rot?[(z/WM.W+.5)*100,(-x/WM.H+.5)*100]:[(x/WM.W+.5)*100,(z/WM.H+.5)*100]}
function wkMapDot(){const s=WM.el&&WM.el.querySelector('svg');if(!s)return;const p=WM.rot?WK.z/WM.W:WK.x/WM.W,q=WM.rot?-WK.x/WM.H:WK.z/WM.H;s.style.left=(p+.5)*100+'%';s.style.top=(q+.5)*100+'%';s.style.transform=`translate(-50%,-50%) rotate(${WK.yaw*180/Math.PI+(WM.rot?-90:0)}deg)`}
function wkMapTick(){if(!WM.el)return;if(performance.now()-(WM.bt||0)>250){WM.bt=performance.now();const m=document.querySelector('#main'),b=document.querySelector('#walkbar');if(b&&b.offsetHeight)m.style.setProperty('--wkb',Math.round(m.getBoundingClientRect().bottom-b.getBoundingClientRect().top)+'px')}
  const small=innerWidth<=800,mw=small?150:innerWidth<=1100?220:290,mh=small?92:innerWidth<=1100?170:215,key=[WK.lv,mw].join();if((WM.dyn!==dyn||WM.key!==key)&&performance.now()-WM.t>250){WM.dyn=dyn;WM.key=key;WM.t=performance.now();
    const {w,d}=S.venue;WM.rot=d>w*1.15;WM.W=(WM.rot?d:w)+.6;WM.H=(WM.rot?w:d)+.6;const k=Math.min(mw/WM.W,mh/WM.H),bw=Math.round(WM.W*k),bh=Math.round(WM.H*k),pr=renderer.getPixelRatio(),o=WM.cam,sz=renderer.getSize(new THREE.Vector2());
    WM.cv.style.width=bw+'px';WM.cv.style.height=bh+'px';WM.cv.width=bw*pr;WM.cv.height=bh*pr;document.querySelector('#main').style.setProperty('--wmh',bh+'px');
    o.left=-WM.W/2;o.right=WM.W/2;o.top=WM.H/2;o.bottom=-WM.H/2;o.position.set(0,150,0);o.up.set(WM.rot?1:0,0,WM.rot?0:-1);o.lookAt(0,0,0);o.updateProjectionMatrix();
    // 큰 화면 구석에 한 번 그려 옮겨 담는다(바로 뒤에 본화면이 덮어 그림). 지붕·이름표·윗층은 빼고 밝게
    const off=[],hide=q=>{if(q.visible){q.visible=false;off.push(q)}},f=scene.fog,hi=hemi.intensity;hide(roof);hide(helpers);dyn.children.forEach(q=>{const g=/^lv(\d)/.exec(q.userData.thg||'');if(q.isSprite||g&&+g[1]>WK.lv||/^(ceil|pros)$/.test(q.userData.thg||''))hide(q)});
    const cut=[];dyn.children.forEach(q=>{const a=q.isInstancedMesh&&q.userData.seats;if(a){const n=a.findIndex(v=>v[4]>WK.lv);if(n>0){cut.push([q,q.count]);q.count=n}}});
    scene.fog=null;hemi.intensity=1.3;renderer.setScissorTest(true);renderer.setScissor(0,0,bw,bh);renderer.setViewport(0,0,bw,bh);
    try{renderer.render(scene,o);const c=renderer.domElement;WM.cv.getContext('2d').drawImage(c,0,c.height-bh*pr,bw*pr,bh*pr,0,0,WM.cv.width,WM.cv.height)}finally{renderer.setScissorTest(false);renderer.setViewport(0,0,sz.x,sz.y);off.forEach(q=>{q.visible=true});cut.forEach(q=>{q[0].count=q[1]});scene.fog=f;hemi.intensity=hi}}
  wkMapDot()}
