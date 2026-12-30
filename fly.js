// 날기(2026-12-30, 대표 요청) — 「입체」처럼 무대를 가리는 것은 비치게 두고, 중심축을 도는 대신 내가 직접 날아다니며 본다. 벽·바닥도 지나간다.
// 보기 이름은 그대로 '3d'(비치기·고르기·이름표가 입체와 같게)이고 FLY.on 만 켠다. 카메라만 움직이고 배치 S 는 건드리지 않는다. 공유 보기 화면에도 싣는다
const FLY={on:false,spd:4,vel:new THREE.Vector3(),rush:new THREE.Vector3(),go:null,pad:null,pol:null,keys:new Set(),pt:new Map(),t:0};
try{const s=Math.round(+localStorage.getItem('wplace-flyspd'));if(s>=1&&s<=10)FLY.spd=s}catch(e){}
const flyOn=()=>FLY.on&&view==='3d',flyV=()=>FLY.spd*FLY.spd/4;   // 1~10 → 초속 0.25~25m, 처음 4m
const flyHush=()=>!!(window.MEMO&&MEMO.on),flyWake=()=>{if(window.MEMO&&MEMO.shown&&MEMO.hide)MEMO.hide()};
function flySpd(v){FLY.spd=Math.max(1,Math.min(10,Math.round(+v)||4));try{localStorage.setItem('wplace-flyspd',FLY.spd)}catch(e){}}
function flyStop(){FLY.keys.clear();FLY.pt.clear();FLY.vel.set(0,0,0);FLY.rush.set(0,0,0);FLY.go=null}
// 지금 보던 자리에서 그대로 떠오른다(위에서 보기만 입체 처음 자리에서)
function flyGo(){const keep=view!=='top',p=camera.position.clone(),d=controls.target.clone().sub(p).normalize();flyStop();WALK=null;view='3d';if(!FLY.on){FLY.pol=controls.maxPolarAngle;controls.maxPolarAngle=Math.PI}FLY.on=true;camHome();bar();applyView();
  if(keep){camera.position.copy(p);controls.target.copy(p).addScaledVector(d,6)}flyCam();document.body.classList.add('flying');if(window.NAVFLY)NAVFLY(true);
  say(matchMedia('(pointer:coarse)').matches?'날기 — 한 손가락으로 둘러보고, 두 손가락을 벌리면 앞으로 · 밀면 옆과 위아래로 갑니다':'날기 — W A S D 로 이동, 방향키는 좌우·위아래로 고개 돌리기, E·Q 는 높낮이, 끌면 둘러보기, 휠은 앞뒤, Shift 는 빨리')}
function flyOff(){if(!FLY.on)return;FLY.on=false;flyStop();controls.maxPolarAngle=FLY.pol;document.body.classList.remove('flying');if(window.NAVFLY)NAVFLY(false)}
// 보는 방향은 늘 카메라에서 읽는다 — 메모·다른 기능이 카메라를 옮겨도 거기서 이어서 난다
function flyLook(dy,dp){const d=controls.target.clone().sub(camera.position).normalize(),y=Math.atan2(d.x,-d.z)+dy,p=Math.max(-1.5,Math.min(1.5,Math.asin(Math.max(-1,Math.min(1,d.y)))+dp)),c=Math.cos(p);controls.target.copy(camera.position).add(d.set(Math.sin(y)*c,Math.sin(p),-Math.cos(y)*c).multiplyScalar(6))}
function flyCam(){const f=el.clientWidth<el.clientHeight?70:55,v=camera.view&&camera.view.enabled;if(v)camera.clearViewOffset();if(v||camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}flyLook(0,0);camera.lookAt(controls.target);camera.updateMatrixWorld()}
function flyMove(v){const {w,d,h}=S.venue,p=camera.position,q=p.clone().add(v);q.x=Math.max(-w/2-60,Math.min(w/2+60,q.x));q.z=Math.max(-d/2-60,Math.min(d/2+60,q.z));q.y=Math.max(-15,Math.min(h+60,q.y));controls.target.add(q.clone().sub(p));p.copy(q)}
const flyAx=()=>{camera.updateMatrixWorld();const m=camera.matrixWorld;return {r:new THREE.Vector3().setFromMatrixColumn(m,0),u:new THREE.Vector3().setFromMatrixColumn(m,1),f:new THREE.Vector3().setFromMatrixColumn(m,2).negate()}};
function flyTick(now){const dt=Math.min(.05,Math.max(0,(now-FLY.t)/1000));FLY.t=now;if(!FLY.on)return;if(view!=='3d')return flyOff();if(flyHush()||(window.MEMO&&MEMO.shown&&!FLY.keys.size&&!(FLY.pad&&(FLY.pad.up||FLY.pad.rot[0]||FLY.pad.rot[1]||FLY.pad.pan[0]||FLY.pad.pan[1]))))return;flyWake();
  const K=n=>FLY.keys.has(n)?1:0,P=FLY.pad||{rot:[0,0],pan:[0,0],up:0},A=flyAx(),turn=K('right')-K('left')+P.rot[0],look=K('pu')-K('pd')-P.rot[1],to=new THREE.Vector3();
  to.addScaledVector(A.f,K('up')-K('down')-P.pan[1]).addScaledVector(A.r,K('sr')-K('sl')+P.pan[0]);to.y+=K('rise')-K('sink')+P.up;const L=to.length();if(L>1)to.divideScalar(L);
  if(L||turn||look)FLY.go=null;to.multiplyScalar(flyV()*(K('fast')?2.5:1));FLY.vel.lerp(to,1-Math.exp(-dt*9));if(!L&&FLY.vel.length()<.01)FLY.vel.set(0,0,0);   // 스르르 출발하고 스르르 선다
  const mv=FLY.vel.clone().multiplyScalar(dt),e=1-Math.exp(-dt*10);mv.addScaledVector(FLY.rush,e);FLY.rush.multiplyScalar(1-e);
  if(FLY.go){const g=FLY.go.clone().sub(camera.position);if(g.length()<.03)FLY.go=null;else mv.add(g.multiplyScalar(1-Math.exp(-dt*4)))}
  if(turn||look)flyLook(turn*1.3*dt,look*1.1*dt);if(mv.lengthSq())flyMove(mv);flyCam();
  const h=document.querySelector('#navpad .nvhi');if(h){const t='높이 '+camera.position.y.toFixed(1)+'m';if(h.textContent!==t)h.textContent=t}}
addEventListener('DOMContentLoaded',()=>{const map={KeyW:'up',KeyS:'down',KeyA:'sl',KeyD:'sr',KeyE:'rise',KeyQ:'sink',ShiftLeft:'fast',ShiftRight:'fast'},free={ArrowUp:'pu',ArrowDown:'pd',ArrowLeft:'left',ArrowRight:'right',PageUp:'rise',PageDown:'sink'},off=()=>FLY.keys.clear(),cv=renderer.domElement,main=document.querySelector('#main');
  addEventListener('keydown',e=>{if(!flyOn()||flyHush())return;if(e.metaKey||e.ctrlKey||e.altKey)return off();const t=e.target,k=map[e.code]||((VIEW||!selTag)&&free[e.code]);   // 물건을 골라 두었으면 방향키는 전처럼 그 물건을 옮긴다
    if(!k||t&&(/INPUT|SELECT|TEXTAREA/.test(t.tagName)||t.isContentEditable))return;if(k!=='fast'){e.preventDefault();e.stopImmediatePropagation()}FLY.keys.add(k)},true);
  addEventListener('keyup',e=>{const k=map[e.code]||free[e.code];if(k)FLY.keys.delete(k)},true);addEventListener('blur',flyStop);document.addEventListener('visibilitychange',off);
  // 끌기 = 둘러보기(마우스는 끄는 쪽을 보고 손가락은 화면을 잡아 미는 느낌, 「끌기 반대로」는 걷기와 같은 값). 이미 고른 물건을 끌면 전처럼 물건이 움직인다
  let last=null,tap=null;const mine=e=>flyOn()&&!flyHush()&&e.target===cv;
  main.addEventListener('pointerdown',e=>{if(!mine(e)||armed)return;if(!FLY.pt.size&&!e.button&&!VIEW&&selTag&&!(PENM&&e.pointerType==='touch')&&selAll().includes(pickAt(e.clientX,e.clientY)))return;
    e.stopPropagation();flyWake();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(FLY.pt.size>1)return;FLY.pt.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId)}catch(x){}FLY.go=null;tap=FLY.pt.size===1&&!e.button?{x:e.clientX,y:e.clientY,t:performance.now()}:null},true);
  addEventListener('pointermove',e=>{const p=FLY.pt.get(e.pointerId);if(!p||!flyOn())return;e.stopPropagation();const dx=e.clientX-p.x,dy=e.clientY-p.y,H=el.clientHeight,q=camera.fov*Math.PI/180/H;
    const two=FLY.pt.size===2,slide=two||e.buttons&6;if(!slide){const s=q*1.2*((e.pointerType==='mouse')!==WK.flip?1:-1);flyLook(dx*s,-dy*s)}
    else{const A=flyAx(),k=q*10*(two?.5:1);flyMove(A.r.multiplyScalar(-dx*k).addScaledVector(A.u,dy*k));if(two){const o=[...FLY.pt].find(a=>a[0]!==e.pointerId)[1],a=Math.hypot(p.x-o.x,p.y-o.y),b=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(a>10&&b>10)flyMove(flyAx().f.multiplyScalar(Math.log(b/a)*Math.min(20,3+flyV())))}}
    p.x=e.clientX;p.y=e.clientY;if(tap&&Math.hypot(p.x-tap.x,p.y-tap.y)>(e.pointerType==='mouse'?5:12))tap=null},true);
  const end=e=>{if(!FLY.pt.delete(e.pointerId))return;e.stopPropagation();const d=tap;tap=null;if(!d||e.type!=='pointerup'||!flyOn())return;const n=performance.now(),x=e.clientX,y=e.clientY;if(n-d.t>500){last=null;return}
    if(last&&n-last.t<420&&Math.hypot(x-last.x,y-last.y)<28){last=null;const p=hitPoint(x,y)||floorHit(x,y);if(p){const g=p.clone().sub(camera.position),D=g.length();if(D>.5)FLY.go=camera.position.clone().addScaledVector(g.normalize(),Math.max(D*.5,D-4))}return}   // 두 번 누르기 = 그쪽으로 날아가기(4m 앞에서 멈춤)
    last={x,y,t:n};const t=pickAt(x,y);if(!VIEW&&(e.shiftKey||e.metaKey||e.ctrlKey||SELADD)){if(MOVABLE.test(t))selToggle(t)}else selectTag(t)};
  addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
  main.addEventListener('wheel',e=>{if(!mine(e))return;e.preventDefault();e.stopPropagation();flyWake();const px=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1)*(e.ctrlKey?6:1),r=cv.getBoundingClientRect(),v=new THREE.Vector3((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,.5).unproject(camera).sub(camera.position).normalize();FLY.go=null;FLY.rush.addScaledVector(v,-px/100*flyV()*.35);if(FLY.rush.length()>30)FLY.rush.setLength(30)},{capture:true,passive:false});   // 휠 = 마우스가 가리키는 쪽으로
  for(const n of['touchstart','touchmove'])main.addEventListener(n,e=>{if(mine(e)&&FLY.pt.size)e.stopPropagation()},{capture:true,passive:true});
  main.addEventListener('contextmenu',e=>{if(mine(e))e.preventDefault()})});
