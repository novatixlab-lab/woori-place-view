// 화면 조작기(2026-12-30, 대표 요청) — 입체·무대·위에서 볼 때 오른쪽의 조이스틱: 회전 · 중심 이동 · 중심 높이 · 확대/축소, 그리고 줌 속도.
// 카메라와 중심축(controls.target)만 움직이고 배치 S 는 건드리지 않는다. 공유 보기 화면에도 싣는다.
addEventListener('DOMContentLoaded',()=>{
const main=document.querySelector('#main'),cv=renderer.domElement,get=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const clampSpd=v=>Math.max(1,Math.min(10,Math.round(+v)||4));let spd=clampSpd(get('wplace-zoomspd','4')),open=get('wplace-navpad',innerWidth>1100?'1':'0')==='1',last=0,sel0='',wid=innerWidth;
const el=document.createElement('div');el.id='navpad';el.innerHTML=`<button class="nvfold" data-nvfold title="화면 조작기 접기·펴기" aria-label="화면 조작기 접기·펴기"></button><div class="nvin">
<div class="nvst"><div><div class="stick" data-stick="rot" title="끌어서 돌려 보기 — 오른쪽으로 밀면 오른쪽에서, 위로 밀면 위에서 봅니다"><i></i></div><span>회전</span></div><div><div class="stick" data-stick="pan" title="끌어서 중심축 옮기기 — 미는 쪽으로 갑니다"><i></i></div><span>이동</span></div>
<div class="nvcol"><button data-hold="zoom,1" title="확대" aria-label="확대">＋</button><button data-hold="up,1" title="중심 올리기" aria-label="중심 올리기">↑</button><button data-hold="zoom,-1" title="축소" aria-label="축소">−</button><button data-hold="up,-1" title="중심 내리기" aria-label="중심 내리기">↓</button><span>확대</span><span>높이</span></div></div>
<label class="nvrow"><span>줌 속도</span><input type="range" min="1" max="10" step="1" data-nvspd aria-label="줌 속도"><b></b></label><div class="nvhi"></div></div>`;
const dot=document.createElement('div');dot.id='navdot';dot.style.display='none';main.append(el,dot);
const v={rot:[0,0],pan:[0,0],zoom:0,up:0},rng=el.querySelector('[data-nvspd]');
// 줌 속도 1~10, 4가 기본(예전의 절반쯤). 휠은 굴린 양만큼만 — 예전에는 아주 조금 굴려도 한 번에 5%씩이라 트랙패드에서 너무 빨랐다
const mul=()=>spd/8;window.NAVSPD=mul;
const setSpd=x=>{spd=clampSpd(x);rng.value=spd;el.querySelector('.nvrow b').textContent=spd;put('wplace-zoomspd',spd);controls.zoomSpeed=mul()+.3};
cv.addEventListener('wheel',e=>{const px=Math.abs(e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?400:1)*(e.ctrlKey?8:1);controls.zoomSpeed=Math.min(1.5,px/60)*mul()},{capture:true,passive:true});
cv.addEventListener('pointerdown',()=>{controls.zoomSpeed=mul()+.3},true);   // 두 손가락 벌리기는 손가락 속도에 가깝게
const fold=()=>{el.classList.toggle('open',open);document.body.classList.toggle('navopen',open);el.querySelector('.nvfold').innerHTML=open?'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/></svg>'};
el.addEventListener('click',e=>{if(e.target.closest('[data-nvfold]')){open=!open;put('wplace-navpad',open?'1':'0');fold()}});
rng.addEventListener('input',e=>{e.stopPropagation();if(FLY.on){flySpd(rng.value);el.querySelector('.nvrow b').textContent=FLY.spd}else setSpd(rng.value)});rng.addEventListener('change',e=>e.stopPropagation());
const stop=()=>{v.rot=[0,0];v.pan=[0,0];v.zoom=v.up=0;el.querySelectorAll('.stick i').forEach(i=>i.style.transform='');el.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))};
el.querySelectorAll('.stick').forEach(s=>{const k=s.dataset.stick,nub=s.firstElementChild;let id=null;
  const mv=e=>{const r=s.getBoundingClientRect(),R=r.width/2-14;let x=(e.clientX-r.left-r.width/2)/R,y=(e.clientY-r.top-r.height/2)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}nub.style.transform=`translate(${x*R}px,${y*R}px)`;const m=Math.min(1,l),g=m<.12?0:m;v[k]=[x*g,y*g]};   // 살짝 밀면 천천히, 끝까지 밀면 빠르게
  const off=e=>{if(e.pointerId!==id)return;id=null;v[k]=[0,0];nub.style.transform='';s.classList.remove('on')};
  s.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;s.setPointerCapture(id);s.classList.add('on');WALK=null;mv(e)});
  s.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const t of ['pointerup','pointercancel','lostpointercapture'])s.addEventListener(t,off)});
el.querySelectorAll('[data-hold]').forEach(b=>{const [k,d]=b.dataset.hold.split(',');let id=null;const off=e=>{if(e.pointerId===id){id=null;v[k]=0;b.classList.remove('on')}};
  b.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;b.setPointerCapture(id);b.classList.add('on');WALK=null;v[k]=+d;step(.05)});
  b.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();e.stopPropagation();v[k]=+d;step(.15);v[k]=0});
  for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,off)});
el.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',stop);
const O=new THREE.Vector3(),SPH=new THREE.Spherical(),RT_=new THREE.Vector3(),FW=new THREE.Vector3(),cl=(x,a)=>Math.max(-a,Math.min(a,x));
const busy=()=>v.rot[0]||v.rot[1]||v.pan[0]||v.pan[1]||v.zoom||v.up;
// 날기(fly.js)일 때는 같은 조이스틱이 「둘러보기 · 이동(보는 쪽으로) · 위아래」가 된다. 날기에 들어가면 펴고, 나오면 앞 모습으로
FLY.pad=v;let was=null;window.NAVFLY=f=>{stop();const T=(q,t)=>{el.querySelector(q).textContent=t};T('.nvst>div:first-child span',f?'둘러보기':'회전');T('.nvrow span',f?'나는 속도':'줌 속도');rng.setAttribute('aria-label',f?'나는 속도':'줌 속도');
  for(const [d,t] of[['up,1',f?'위로':'중심 올리기'],['up,-1',f?'아래로':'중심 내리기']]){const b=el.querySelector(`[data-hold="${d}"]`);b.title=t;b.setAttribute('aria-label',t)}
  if(f){if(was===null)was=open;open=true;rng.value=FLY.spd;T('.nvrow b',FLY.spd)}else{if(was!==null)open=was;was=null;setSpd(spd)}fold()};
function step(dt){if(FLY.on||!controls.enabled||!busy())return;const t=controls.target;O.copy(camera.position).sub(t);SPH.setFromVector3(O);
  SPH.theta+=v.rot[0]*1.5*dt;SPH.phi=Math.max(.01,Math.min(controls.maxPolarAngle,SPH.phi+v.rot[1]*1.1*dt));
  if(v.zoom)SPH.radius=Math.max(.5,Math.min(300,SPH.radius*Math.exp(-v.zoom*mul()*2*dt)));
  if(v.pan[0]||v.pan[1]||v.up){const {w,d,h}=S.venue,k=Math.max(1.5,Math.min(20,SPH.radius*.6))*dt;RT_.setFromMatrixColumn(camera.matrix,0).setY(0).normalize();FW.set(0,1,0).cross(RT_);
    t.addScaledVector(RT_,v.pan[0]*k).addScaledVector(FW,-v.pan[1]*k);t.x=cl(t.x,w/2);t.z=cl(t.z,d/2);if(v.up)t.y=Math.max(0,Math.min(h,t.y+v.up*k*.4))}
  camera.position.setFromSpherical(SPH).add(t);camera.lookAt(t);camera.updateMatrixWorld()}
window.NAVTICK=now=>{const dt=Math.min(.05,(now-last)/1000||0);last=now;if(innerWidth!==wid){if(innerWidth<=1100&&wid>1100&&open){open=false;fold()}wid=innerWidth}if(selTag!==sel0){sel0=selTag;if(sel0&&open&&innerWidth<=1100){open=false;fold()}}   // 휴대폰: 물건을 고르면 접어서 선택 칸을 보여 준다
  const on=controls.enabled||CDRAG,b=on&&busy()&&!FLY.on;if((el.style.display==='none')===on){el.style.display=on?'':'none';if(!on)stop()}
  if(b){step(dt);O.copy(controls.target).project(camera);dot.style.left=(O.x+1)/2*cv.clientWidth+'px';dot.style.top=(1-O.y)/2*cv.clientHeight+'px'}if((dot.style.display==='none')===!!b)dot.style.display=b?'':'none'};
setSpd(spd);fold();
});
