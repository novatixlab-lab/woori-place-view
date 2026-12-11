// LED 여러 장 · 곡선 LED · 픽셀 지도 · 어두운 공연장 (2026-12-11, 참고: 대표가 보낸 곡선 LED 설정 영상 — 코드·로고는 쓰지 않고 새로 만듦)
// 자료: S.leds[i] = {name, x, z(무대 앞에서 m), y(바닥에서 m), w, h, rot, cab:'c55'|'c510', col, pair, segs:[{w,a}]}   segs = 왼쪽부터 구간별 폭(m)·휘는 각도(°, + 는 객석 쪽으로 감쌈)
//       S.screen.segs = 가운데(기본) LED 의 휨 · S.ledview = 'title'(행사 화면)|'grid'(격자 무늬) · S.pitch = 픽셀 간격(mm)
// 공유 보기 화면(public/)에서도 그리므로 tools/build_public.py 가 같이 싣는다
const LWCOL=['#1238ff','#e8262e','#16b877','#d42bd0','#6d28e8','#e02a55','#ef7a1a','#0aa5c9'],LWPITCH={'2.6':192,'2.9':168,'3.9':128,'4.8':104};
const lwDens=()=>(LWPITCH[String(S.pitch||3.9)]||128)*2;                    // 1m 가 몇 픽셀인지
const lwNum=(v,d)=>isFinite(+v)?+v:d,lwCell=o=>[.5,o.cab==='c510'?1:.5];
const lwSum=s=>s.reduce((a,q)=>a+Math.max(.1,lwNum(q.w,1)),0);
function lwSegsOf(o){const s=Array.isArray(o.segs)?o.segs.filter(q=>q&&lwNum(q.w,0)>0):[];return s.length?s:[{w:o.w,a:0}]}
// 휜 길: 캐비닛 한 장마다 조금씩 꺾는다. 길 한가운데가 (0,0)·정면, +z 가 객석
function lwPath(w,segs){const k=w/lwSum(segs),P=[];segs.forEach((q,s)=>{const ww=Math.max(.1,lwNum(q.w,1))*k,n=Math.max(1,Math.round(ww/.5)),a=Math.max(-180,Math.min(180,lwNum(q.a,0)))*Math.PI/180/n;for(let i=0;i<n;i++)P.push({w:ww/n,a,s})});
  let th=0,d=0,mid=0;for(const p of P){if(d+p.w>=w/2-1e-9){mid=th+p.a*Math.max(0,Math.min(1,(w/2-d)/p.w));break}th+=p.a;d+=p.w}
  th=-mid;let x=0,z=0,u=0,mx=0,mz=0,done=false;for(const p of P){th+=p.a/2;p.x0=x;p.z0=z;p.th=th;p.u0=u/w;const c=Math.cos(th),s=Math.sin(th);
    if(!done&&u+p.w>=w/2-1e-9){const t=w/2-u;mx=x+c*t;mz=z+s*t;done=true}x+=c*p.w;z+=s*p.w;u+=p.w;p.x1=x;p.z1=z;p.u1=u/w;th+=p.a/2}
  P.forEach(p=>{p.x0-=mx;p.x1-=mx;p.z0-=mz;p.z1-=mz});return P}
function lwInfo(w,segs){const P=lwPath(w,segs),xs=P.flatMap(p=>[p.x0,p.x1]),zs=P.flatMap(p=>[p.z0,p.z1]),k=w/lwSum(segs);
  return {P,W:Math.max(...xs)-Math.min(...xs),D:Math.max(...zs)-Math.min(...zs),segs:segs.map(q=>{const ww=q.w*k,n=Math.max(1,Math.round(ww/.5)),a=lwNum(q.a,0);return {w:ww,a,n,joint:a/n,R:Math.abs(a)>.1?ww/(Math.abs(a)*Math.PI/180):0}})}}
// ── 격자 무늬 (캐비닛 번호 · 원 · 이름 · 픽셀 · ㎡)
const lwShade=(c,k)=>{const n=parseInt(String(c||'#1238ff').slice(1),16)||0;return `rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.round(Math.min(255,v*k))).join(',')})`};
function lwPattern(g,X,Y,W,H,o){const [cw,ch]=lwCell(o),nx=Math.max(1,Math.round(o.w/cw)),ny=Math.max(1,Math.round(o.h/ch)),a=W/nx,b=H/ny,F='Pretendard,sans-serif',pw=Math.round(o.w*lwDens()),ph=Math.round(o.h*lwDens());
  g.save();g.beginPath();g.rect(X,Y,W,H);g.clip();
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){g.fillStyle=lwShade(o.col,(i+j)%2?.62:1);g.fillRect(X+i*a,Y+j*b,a+1,b+1)}
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(255,255,255,.72)';g.font=`600 ${Math.round(Math.min(a,b)*.27)}px ${F}`;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)g.fillText(String(j*nx+i+1).padStart(2,'0'),X+(i+.5)*a,Y+(j+.5)*b);
  const lw=Math.max(1.5,Math.min(W,H)/260),cx=X+W/2,cy=Y+H/2;g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=lw;
  for(const [r,ds] of[[Math.max(W,H)*.49,[]],[Math.min(W,H)*.49,[lw*6,lw*5]],[Math.min(W,H)*.28,[]]]){g.setLineDash(ds);g.beginPath();g.arc(cx,cy,r,0,7);g.stroke()}
  g.setLineDash([lw*4,lw*4]);g.globalAlpha=.6;g.beginPath();g.moveTo(X,cy);g.lineTo(X+W,cy);g.moveTo(cx,Y);g.lineTo(cx,Y+H);g.stroke();g.setLineDash([]);g.globalAlpha=.35;g.beginPath();g.moveTo(X,Y);g.lineTo(X+W,Y+H);g.moveTo(X+W,Y);g.lineTo(X,Y+H);g.stroke();g.globalAlpha=1;
  g.lineWidth=lw*2;g.setLineDash([lw*6,lw*4]);g.strokeStyle='#fff';g.strokeRect(X+lw,Y+lw,W-2*lw,H-2*lw);g.setLineDash([]);
  const wide=H/W<.34,name=String(o.name||'LED'),px=`${pw.toLocaleString('en-US')} × ${ph.toLocaleString('en-US')} px`;
  let fs=Math.min(wide?H*.5:H*.2,W*.13);g.font=`800 ${fs}px ${F}`;const pf=fs*(wide?.42:.4);let nw=g.measureText(name).width;const lim=W*(wide?.34:.8);if(nw>lim){fs*=lim/nw;g.font=`800 ${fs}px ${F}`;nw=lim}
  const pill=(t,x,y,s,bg,fg,al='center')=>{g.font=`700 ${s}px ${F}`;const w=g.measureText(t).width+s*1.1,h=s*1.6,l=al==='left'?x:al==='right'?x-w:x-w/2;g.fillStyle=bg;g.beginPath();if(g.roundRect)g.roundRect(l,y-h/2,w,h,s*.35);else g.rect(l,y-h/2,w,h);g.fill();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(t,l+w/2,y+s*.04);return w};
  const big=(x,y)=>{g.font=`800 ${fs}px ${F}`;g.textAlign='center';g.lineJoin='round';g.lineWidth=fs*.16;g.strokeStyle='rgba(5,7,18,.9)';g.strokeText(name,x,y);g.fillStyle='#fff';g.fillText(name,x,y)};
  if(wide){g.font=`700 ${pf}px ${F}`;const tw=nw+pf*1.2+g.measureText(px).width+pf,x0=cx-tw/2;big(x0+nw/2,cy);pill(px,x0+nw+pf*.8,cy,pf,'rgba(5,7,18,.88)','#fff','left')}
  else{big(cx,cy-fs*.35);pill(px,cx,cy+fs*.62,pf,'rgba(5,7,18,.88)','#fff')}
  const ts=Math.min(H*(wide?.16:.052),W*.032),tg=(t,l,bg,fg)=>{g.font=`700 ${ts}px ${F}`;const w=g.measureText(t).width+ts,h=ts*1.7;g.fillStyle=bg;g.fillRect(l?X:X+W-w,Y,w,h);g.fillStyle=fg;g.textAlign='center';g.fillText(t,(l?X:X+W-w)+w/2,Y+h/2)};
  tg(`${r2(o.w*o.h)}㎡  ${r2(o.w)} × ${r2(o.h)}m`,true,'#05060c','#D4F53C');tg(`P${S.pitch||3.9}  ${o.cab==='c510'?'500 × 1000':'500 × 500'}`,false,'#D4F53C','#0B0D1E');
  g.restore()}
const LWT=new Map();
function lwTex(o){const key=[o.name,o.w,o.h,o.cab,o.col,S.pitch].join('|');let t=LWT.get(key);if(t)return t;
  const nx=Math.max(1,Math.round(o.w/.5)),px=Math.max(24,Math.min(128,Math.floor(1920/nx))),c=document.createElement('canvas');c.width=Math.max(64,Math.round(o.w/.5*px));c.height=Math.max(64,Math.round(o.h/.5*px));lwPattern(c.getContext('2d'),0,0,c.width,c.height,o);
  t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;LWT.set(key,t);if(LWT.size>60){const k=LWT.keys().next().value;LWT.get(k).dispose();LWT.delete(k)}return t}
// ── 행사 화면(가운데 = 행사 제목, 나머지 = 이어지는 무늬)
let LWLIVE=null;                                                              // 올려 본 영상·이미지(저장 안 함): {tex,name}
// LED 한 장 그리기. uv=[u0,v0,u1,v1] 은 올려 본 영상에서 이 LED 가 차지하는 칸
function lwFace(o,x,y,z,rot,map,uv){const grp=new THREE.Group();grp.position.set(x,y,z);grp.rotation.y=-(rot||0)*Math.PI/180;
  const P=lwPath(o.w,lwSegsOf(o)),h=o.h,[u0,v0,u1,v1]=uv||[0,0,1,1],pos=[],uvs=[],idx=[],bp=[],bi=[],T=.09;
  P.forEach((p,k)=>{const nx=-Math.sin(p.th),nz=Math.cos(p.th),f=.004,b=k*4;pos.push(p.x0+nx*f,0,p.z0+nz*f,p.x1+nx*f,0,p.z1+nz*f,p.x1+nx*f,h,p.z1+nz*f,p.x0+nx*f,h,p.z0+nz*f);const a=u0+(u1-u0)*p.u0,c=u0+(u1-u0)*p.u1;uvs.push(a,v0,c,v0,c,v1,a,v1);idx.push(b,b+1,b+2,b,b+2,b+3);
    const q=k*8;for(const t of[0,-T])for(const [px,pz,py] of[[p.x0,p.z0,-.02],[p.x1,p.z1,-.02],[p.x1,p.z1,h+.02],[p.x0,p.z0,h+.02]])bp.push(px+nx*t,py,pz+nz*t);
    bi.push(q,q+1,q+2,q,q+2,q+3,q+5,q+4,q+7,q+5,q+7,q+6,q+3,q+2,q+6,q+3,q+6,q+7,q+1,q,q+4,q+1,q+4,q+5,q,q+3,q+7,q,q+7,q+4,q+2,q+1,q+5,q+2,q+5,q+6)});
  const mk=(v,i,t)=>{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(v,3));if(t)ge.setAttribute('uv',new THREE.Float32BufferAttribute(t,2));ge.setIndex(i);ge.computeVertexNormals();return ge};
  const body=new THREE.Mesh(mk(bp,bi),LWBODY||(LWBODY=M(0x0c0d12,{roughness:.7,envMapIntensity:.1})));body.castShadow=true;grp.add(body);
  {const fm=new THREE.MeshBasicMaterial({map,toneMapped:false,fog:false});fxLed.push(fm);grp.add(new THREE.Mesh(mk(pos,idx,uvs),fm))}dyn.add(grp);return grp}
let LWBODY=null;
// 바닥에 비친 LED 빛(더하기 섞기)
const LWG={};function lwGlowTex(col){if(LWG[col])return LWG[col];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256),n=parseInt(col.slice(1),16);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const v=Math.pow(1-y/255,2.1)*Math.pow(Math.sin(Math.PI*(x+.5)/256),.8)*(.72+.28*Math.random()),i=(y*256+x)*4;im.data[i]=(n>>16)*v;im.data[i+1]=(n>>8&255)*v;im.data[i+2]=(n&255)*v;im.data[i+3]=255}
  g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return LWG[col]=t}
function lwGlow(x,y,z,w,dep,rot,col,op){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,dep),new THREE.MeshBasicMaterial({map:lwGlowTex(col),transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=-(rot||0)*Math.PI/180;m.rotation.x=-Math.PI/2;m.position.z=dep/2;g.add(m);dyn.add(g)}
// ── 전체 LED 목록(가운데 LED 포함)
function lwMain(){const L=G.lw;return L&&L.w>0&&L.h>0?{main:true,name:S.screen.name||'CENTER',w:L.w,h:L.h,cab:S.screen.kind==='c510'&&S.screen.orient!=='h'?'c510':'c55',col:S.screen.col||LWCOL[0],segs:S.screen.segs,x:L.x,y:L.y}:null}
const lwAll=()=>[lwMain(),...(S.leds||[]).map((o,i)=>Object.assign({},o,{i}))].filter(o=>o&&+o.w>0&&+o.h>0);
const lwShow=()=>S.venue.style==='show';
// 왼쪽·오른쪽 짝(pair)은 하나를 고치면 다른 쪽이 따라온다 — build() 처음에 한 번
let LWPREV={};
const lwFlip=(o,keep)=>Object.assign(JSON.parse(JSON.stringify(o)),{x:-(+o.x||0)||0,rot:-(+o.rot||0)||0,segs:lwSegsOf(o).slice().reverse().map(q=>({w:q.w,a:q.a})),name:keep.name,col:keep.col});
function lwSync(){const now={};(S.leds||[]).forEach((o,i)=>{if(o.pair)(now[o.pair]=now[o.pair]||[]).push(i)});
  for(const k in now){const q=now[k];if(q.length!==2)continue;const js=i=>JSON.stringify(Object.assign({},S.leds[i],{name:'',col:''})),[a,b]=q,p=LWPREV[k];if(js(b)!==JSON.stringify(Object.assign({},lwFlip(S.leds[a],S.leds[b]),{name:'',col:''}))){if(p&&p[0]===js(a)&&p[1]!==js(b))S.leds[a]=lwFlip(S.leds[b],S.leds[a]);else S.leds[b]=lwFlip(S.leds[a],S.leds[b])}now[k]=[js(a),js(b)]}
  LWPREV=now}
// ── 그리기 (build 에서 부른다)
function lwMap(o,ti){if(LWLIVE)return LWLIVE.tex;if(S.ledview==='grid')return lwTex(o);const key='t|'+ti+'|'+(o.main?1:0)+'|'+r2(o.h/o.w);let t=LWT.get(key);if(!t){const keep=tmpTex;tmpTex=[];t=ledTex(o.main?ti:'',o.h/o.w);tmpTex=keep;LWT.set(key,t)}return t}
function lwDrawMain(x,y,z,w,h){G.lw={x,y,z,w,h};if(!(w>0&&h>0))return false;const o=lwMain();if(!LWLIVE&&S.ledview!=='grid'&&!(S.screen.segs||[]).length)return false;
  lwFace(o,x,y,z,0,lwMap(o,S.screen.text||''),LWLIVE?lwUV(-1):null);return true}
function lwDrawAll(frontZ,floorY){(S.leds||[]).forEach((o,i)=>{tagTo('lw:'+i);if(!(+o.w>0&&+o.h>0))return;const x=+o.x||0,z=frontZ+(+o.z||0),y=Math.max(0,+o.y||0);lwFace(o,x,y,z,+o.rot||0,lwMap(Object.assign({},o),S.screen.text||''),LWLIVE?lwUV(i):null);label(`${o.name||'LED'} · ${r2(o.w)}×${r2(o.h)}m`,x,y+(+o.h)+.45,z,.5)});tagTo('')}
// 어두운 공연장 빛: LED 앞바닥 빛 번짐, 배경·안개
const LWENV={};function lwScene(){const on=lwShow();if(!('e' in LWENV))LWENV.e=scene.environment;scene.environment=on?null:LWENV.e;scene.background.set(on?0x05060b:0x0B0D1E);LWENV.fog=LWENV.fog||new THREE.FogExp2(0x05060b,.014)}
function lwLights(frontZ,floorY){if(!lwShow())return;const gridMode=S.ledview==='grid',c0=gridMode?null:'#8a46ff',m=lwMain();
  if(m&&G.led){const y=floorY(G.lw.x,G.lw.z+.2)+.012,c=c0||m.col;lwGlow(G.lw.x,y,G.lw.z+.08,m.w*1.1,5,0,c,.48);const l=new THREE.PointLight(new THREE.Color(c),1.1,m.w*3.2,1.4);l.position.set(G.lw.x,y+m.h*.5,G.lw.z+2);dyn.add(l)}
  (S.leds||[]).forEach(o=>{const x=+o.x||0,z=frontZ+(+o.z||0),fy=floorY(x,z+.2);if((+o.y||0)-fy<2.2)lwGlow(x,fy+.014,z+.1,o.w*1.05,3.2,+o.rot||0,c0||o.col||LWCOL[1],.34)})}
// 음향(라인어레이 · 서브우퍼): S.pa={n:한쪽 통 수, sub:한쪽 대 수}
function lwPa(a,frontZ){const p=S.pa||{},n=Math.max(0,Math.min(16,Math.round(+p.n||0))),sb=Math.max(0,Math.min(8,Math.round(+p.sub||0)));if(!n&&!sb)return;const X=Math.min(S.venue.w/2-1,Math.max(3,(a&&a.w||0)/2)+1.1),bm=M(0x2a2c38,{roughness:.5,envMapIntensity:.15});
  for(const sd of[-1,1]){const top=Math.min(S.venue.h-.6,7);let y=top,z=frontZ-.3,t=0;if(n)box(1.3,.12,.7,mat.frame,sd*X,top+.2,z,dyn,false);
    for(let k=0;k<n;k++){const g=box(1.15,.36,.62,bm,sd*X,y-.2,z);g.rotation.x=t;y-=.37*Math.cos(t);z-=.37*Math.sin(t);t+=.012*k;const f=box(1.05,.3,.02,mat.dark,0,0,.315,g,false)}
    for(let k=0;k<sb;k++){const g=box(1.1,.58,.75,bm,sd*(X+(k%2)*1.15),.29+Math.floor(k/2)*.6,frontZ+.7);box(.95,.46,.02,mat.dark,0,0,.38,g,false)}}}
// ── 픽셀 지도: 실제 자리(앞에서 본 모습)를 펼친 길이로 늘어놓고, 겹치면 가운데에서 바깥으로 민다
function lwLayout(){const A=lwAll().map(o=>({o,l:(+o.x||0)-o.w/2,b:+o.y||0})).sort((p,q)=>(q.o.main?1:0)-(p.o.main?1:0)||Math.abs(p.l+p.o.w/2)-Math.abs(q.l+q.o.w/2)),R=[],cx=A.length?A[0].l+A[0].o.w/2:0;
  A.forEach(q=>{const side=q.l+q.o.w/2>=cx?1:-1;for(let n=0;n<80;n++){const hit=R.find(r=>q.l<r.l+r.o.w-.01&&q.l+q.o.w>r.l+.01&&q.b<r.b+r.o.h-.01&&q.b+q.o.h>r.b+.01);if(!hit)break;q.l=side>0?hit.l+hit.o.w:hit.l-q.o.w}R.push(q)});
  if(!R.length)return {W:0,H:0,list:[]};const l=Math.min(...R.map(r=>r.l)),t=Math.max(...R.map(r=>r.b+r.o.h)),D=lwDens(),px=v=>Math.round(v*D);
  const list=R.map(r=>({o:r.o,x:px(r.l-l),y:px(t-r.b-r.o.h),w:px(r.o.w),h:px(r.o.h),n:Math.round(r.o.w/lwCell(r.o)[0])*Math.round(r.o.h/lwCell(r.o)[1])}));
  return {W:Math.max(...list.map(r=>r.x+r.w)),H:Math.max(...list.map(r=>r.y+r.h)),list}}
function lwUV(i){const m=lwLayout(),r=m.list.find(q=>i<0?q.o.main:q.o.i===i);return r?[r.x/m.W,1-(r.y+r.h)/m.H,(r.x+r.w)/m.W,1-r.y/m.H]:null}
const lwTotal=()=>{const A=lwAll();return {n:A.length,area:r2(A.reduce((t,o)=>t+o.w*o.h,0))}};
function lwBom(B){(S.leds||[]).forEach(o=>{if(!(+o.w>0&&+o.h>0))return;const [cw,ch]=lwCell(o);B.push(['LED',`LED 캐비닛 · ${o.name||'LED'}`,`${o.cab==='c510'?'500×1000mm':'500×500mm'} · 화면 ${r2(o.w)}×${r2(o.h)}m${lwSegsOf(o).some(q=>+q.a)?' · 곡선':''}`,Math.round(o.w/cw)*Math.round(o.h/ch),'장',{w:cw*1000,h:ch*1000,area:r2(o.w*o.h)}])});
  const p=S.pa||{};if(+p.n>0)B.push(['음향','라인어레이','한쪽 '+Math.round(p.n)+'통 × 좌우',Math.round(p.n)*2,'통',{}]);if(+p.sub>0)B.push(['음향','서브우퍼','한쪽 '+Math.round(p.sub)+'대 × 좌우',Math.round(p.sub)*2,'대',{}])}
// ── 더하기
function lwNew(o){if(!Array.isArray(S.leds))S.leds=[];const n=S.leds.length;S.leds.push(Object.assign({name:'LED '+(n+1),x:0,z:0,y:0,w:3,h:2,rot:0,cab:'c55',col:LWCOL[(n+1)%LWCOL.length],pair:'',segs:[{w:3,a:0}]},o));return n}
function lwWings(s){const W=+s.w||6,H=+s.h||4.5,n=3,hh=1,gap=Math.max(.15,(H-hh*n)/(n-1)),id='p'+Date.now().toString(36);for(let k=0;k<n;k++){const y=r2(s.y+k*(hh+gap)),x=r2(W/2+3),a={y,z:s.z,w:6,h:hh,pair:id+k};
  lwNew(Object.assign({name:'L-'+(k+1),x:r2(s.x-x),segs:[{w:3,a:30},{w:3,a:0}],col:LWCOL[[1,3,5][k]]},a));lwNew(Object.assign({name:'R-'+(k+1),x:r2(s.x+x),segs:[{w:3,a:0},{w:3,a:30}],col:LWCOL[[2,4,6][k]]},a))}}
// ── 왼쪽 「LED」 칸
const lwMini=(w,segs,col)=>{const P=lwPath(w,segs),xs=P.flatMap(p=>[p.x0,p.x1]),zs=P.flatMap(p=>[p.z0,p.z1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),k=56/Math.max(.1,x1-x0);return `<svg width="60" height="22" viewBox="-2 0 60 22"><polyline fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${[[P[0].x0,P[0].z0],...P.map(p=>[p.x1,p.z1])].map(p=>((p[0]-x0)*k).toFixed(1)+','+(11+(p[1]-(z0+z1)/2)*Math.min(k,18/Math.max(.01,z1-z0))).toFixed(1)).join(' ')}"/></svg>`};
function lwCard(o){const t=o.main?'led':'lw:'+o.i,k=o.main?-1:o.i,D=lwDens(),n=Math.round(o.w/lwCell(o)[0])*Math.round(o.h/lwCell(o)[1]),open=selTag===t;
  return `<div class="lwcard${open?' on':''}" ${o.main?'':`data-sec="lw:${o.i}"`} style="--c:${o.col}"><div class="lwhead" data-lwsel="${t}"><i></i><b>${esc(o.name)}</b>${o.pair?'<em title="좌우 짝 — 하나를 고치면 다른 쪽도 따라옵니다">⇄</em>':''}<span class="lwdim">${r2(o.w)} × ${r2(o.h)}m</span></div>
  <div class="lwsub"><span>${Math.round(o.w*D)}×${Math.round(o.h*D)}px · ${o.main&&S.screen.kind==='fold'?'폴딩':n+'장'} · ${r2(o.w*o.h)}㎡</span>${lwMini(o.w,lwSegsOf(o),o.col)}</div>
  ${open?`${o.main?'':`<div class="row two"><label>이름<input data-p="leds.${k}.name" data-str value="${esc(o.name)}"></label><label>캐비닛<select data-p="leds.${k}.cab" data-str><option value="c55" ${o.cab!=='c510'?'selected':''}>500 × 500</option><option value="c510" ${o.cab==='c510'?'selected':''}>500 × 1000</option></select></label></div>
  <div class="row">${num(`leds.${k}.w`,'가로 m',.5)}${num(`leds.${k}.h`,'세로 m',.5)}${num(`leds.${k}.y`,'바닥에서 m',.1)}</div><div class="row">${num(`leds.${k}.x`,'좌우 m',.1)}${num(`leds.${k}.z`,'무대 앞에서 m',.1)}${num(`leds.${k}.rot`,'돌리기 °',5)}</div>`}
  <div class="lwacts"><button data-lwedit="${k}" class="on">휨 조정</button>${o.main?'':o.pair?`<button data-lwunpair="${k}">짝 풀기</button>`:`<button data-lwpair="${k}">반대편에 짝</button>`}${o.main?'':`<button data-lwdel="${k}">빼기</button>`}</div>`:''}</div>`}
function lwPanelHtml(){if(VIEW)return '';const A=lwAll(),T=lwTotal();return `<div class="seg lwview"><button data-lwview="grid" class="${S.ledview==='grid'?'on':''}">격자 무늬</button><button data-lwview="title" class="${S.ledview!=='grid'?'on':''}">행사 화면</button></div>
  <div class="lwtot"><span>LED <b>${T.n}</b>면</span><span><b>${T.area}</b>㎡</span><label>픽셀 간격<select data-p="pitch">${Object.keys(LWPITCH).map(p=>`<option value="${p}" ${+p===(+S.pitch||3.9)?'selected':''}>P${p}</option>`).join('')}</select></label></div>
  <div id="lwlist">${A.map(lwCard).join('')}</div>
  <div class="row two"><button id="lwadd">+ LED 더하기</button><button id="lwwings">+ 좌우 날개 3단</button></div><button class="wide" id="lwmap" style="margin:0 0 10px">픽셀 지도 보기 · 받기</button><div class="sub" style="margin:4px 0 8px">아래는 가운데(CENTER) LED 설정입니다.</div>`}
// ── 휨 조정 창
let LWE=null;
const lwTarget=()=>LWE&&(LWE.t<0?lwMain():Object.assign({},S.leds[LWE.t]));
function lwSegsEdit(){const o=lwTarget(),src=LWE.t<0?S.screen:S.leds[LWE.t];if(!Array.isArray(src.segs)||!src.segs.length||Math.abs(lwSum(src.segs)-o.w)>.02){const s=lwSegsOf(o),k=o.w/lwSum(s);src.segs=s.map(q=>({w:r2(q.w*k),a:+q.a||0}))}return src.segs}
function lwEdit(t){if(VIEW)return;LWE={t,i:0,sym:true};{const s=lwSegsEdit(),n=s.length;LWE.sym=s.every((q,i)=>q.w===s[n-1-i].w&&q.a===s[n-1-i].a)}const e=document.createElement('div');e.id='lwbox';e.className='wmodal';document.body.append(e);lwEditDraw()}
function lwClose(){const e=document.querySelector('#lwbox,#pmbox');if(e)e.remove();LWE=null}
function lwSvg(){const o=lwTarget(),segs=lwSegsEdit(),I=lwInfo(o.w,segs),P=I.P,xs=P.flatMap(p=>[p.x0,p.x1]),zs=P.flatMap(p=>[p.z0,p.z1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),W=720,H=300,k=Math.min((W-150)/(x1-x0||1),170/Math.max(1.4,z1-z0)),X=x=>W/2+(x-(x0+x1)/2)*k,Z=z=>H/2+10+(z-(z0+z1)/2)*k;
  let s='';segs.forEach((q,i)=>{const g=P.filter(p=>p.s===i),on=i===LWE.i,m=g[Math.floor(g.length/2)],nx=Math.sin(m.th),nz=-Math.cos(m.th),cx=X((g[0].x0+g[g.length-1].x1)/2),cz=Z((m.z0+m.z1)/2);
    s+=`<g data-lwseg="${i}" style="cursor:ns-resize">${g.map(p=>`<line x1="${X(p.x0)}" y1="${Z(p.z0)}" x2="${X(p.x1)}" y2="${Z(p.z1)}" stroke="${on?'#D4F53C':'#7F8AE8'}" stroke-width="13" stroke-dasharray="${Math.max(2,Math.hypot(X(p.x1)-X(p.x0),Z(p.z1)-Z(p.z0))-2)} 2"/>`).join('')}<text x="${cx+nx*30}" y="${cz+nz*30+5}" text-anchor="middle" font-size="13" font-weight="700" fill="${on?'#D4F53C':'#E9EBF5'}">${r2(I.segs[i].w)}m · ${q.a}°</text><text x="${cx-nx*34}" y="${cz-nz*34+9}" text-anchor="middle" font-size="24" font-weight="800" fill="${on?'#fff':'#8D92B5'}">${String.fromCharCode(65+i)}</text></g>`});
  return {svg:`<svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block;touch-action:none"><line x1="${W/2}" y1="14" x2="${W/2}" y2="${H-30}" stroke="#262A4A" stroke-dasharray="4 5"/>${s}<text x="${W/2}" y="${H-10}" text-anchor="middle" font-size="12" fill="#8D92B5">▼ 객석 쪽</text></svg>`,I,o,segs}}
function lwEditDraw(part){const e=document.querySelector('#lwbox');if(!e||!LWE)return;const {svg,I,o,segs}=lwSvg(),q=segs[LWE.i],g=I.segs[LWE.i];
  const info=`전체 <b>${r2(o.w)}m</b> · 캐비닛 ${Math.round(o.w/.5)}열 · 실제 차지하는 폭 <b>${r2(I.W)}m</b> × 깊이 <b>${r2(I.D)}m</b><br>구간 ${String.fromCharCode(65+LWE.i)}: 캐비닛 사이 <b>${Math.round(g.joint*10)/10}°</b> × ${g.n}장${g.R?` · 반지름 <b>${r2(g.R)}m</b>`:' · 평면'}${Math.abs(g.joint)>15?' <span style="color:#ffb347">— 캐비닛 사이가 15°를 넘습니다. 곡면용 캐비닛인지 확인하세요.</span>':''}`;
  if(part){e.querySelector('#lwsvg').innerHTML=svg;e.querySelector('#lwinfo').innerHTML=info;e.querySelectorAll('[data-lwv=a]').forEach(x=>{if(x!==document.activeElement)x.value=q.a});const w=e.querySelector('[data-lwv=w]');if(w&&w!==document.activeElement)w.value=q.w;return}
  e.innerHTML=`<div class="in"><div class="top"><div><h1>LED 휨 조정</h1><div class="sub" style="margin:2px 0 0">${esc(o.name)} — 위에서 내려다본 모습입니다. 구간을 눌러 위아래로 끌면 휩니다.</div></div><button id="lwclose">닫기</button></div>
  <div class="lwchips">${[['flat','평면'],['soft','살짝 감싸기'],['deep','깊게 감싸기'],['ends','양 끝만'],['wave','물결'],['out','볼록하게']].map(c=>`<button data-lwpre="${c[0]}">${c[1]}</button>`).join('')}</div>
  <div id="lwsvg" class="lwsvg">${svg}</div>
  <div class="lwctl"><div class="seg">${segs.map((x,i)=>`<button data-lwpick="${i}" class="${i===LWE.i?'on':''}">${String.fromCharCode(65+i)}</button>`).join('')}</div><button id="lwsplit">+ 구간 나누기</button>${segs.length>1?'<button id="lwjoin">구간 빼기</button>':''}<button id="lwsym" class="${LWE.sym?'on':''}">좌우 대칭</button></div>
  <div class="row two"><label>휘는 각도 ° <input type="range" id="lwrange" data-lwv="a" min="-90" max="90" step="1" value="${q.a}"></label><div class="row two" style="margin:0"><label>각도<input type="number" id="lwang" data-lwv="a" min="-180" max="180" step="1" value="${q.a}"></label><label>구간 폭 m<input type="number" id="lwsegw" data-lwv="w" min="0.5" step="0.5" value="${q.w}"></label></div></div>
  <div class="note" id="lwinfo">${info}</div></div>`}
function lwPut(i,k,v){const s=lwSegsEdit(),n=s.length,src=LWE.t<0?S.screen:S.leds[LWE.t];s[i][k]=v;if(LWE.sym&&n-1-i!==i)s[n-1-i][k]=v;if(k==='w'){const w=r2(lwSum(s));if(LWE.t<0)S.screen.cw=w;else src.w=w}}
function lwPreset(p){const o=lwTarget(),w=o.w,src=LWE.t<0?S.screen:S.leds[LWE.t],th=r2(w/3),E=r2(w-2*th);src.segs=p==='flat'?(LWE.t<0?[]:[{w,a:0}]):p==='soft'?[{w,a:20}]:p==='deep'?[{w,a:60}]:p==='out'?[{w,a:-25}]:p==='ends'?[{w:th,a:30},{w:E,a:0},{w:th,a:30}]:[{w:th,a:30},{w:E,a:-60},{w:th,a:30}];LWE.i=0}
const lwRedo=()=>{panel();build()};
// ── 픽셀 지도 창
function lwPaint(c,scale){const m=lwLayout();c.width=Math.max(1,Math.round(m.W*scale));c.height=Math.max(1,Math.round(m.H*scale));const g=c.getContext('2d');m.list.forEach(r=>lwPattern(g,Math.round(r.x*scale),Math.round(r.y*scale),Math.round(r.w*scale),Math.round(r.h*scale),r.o));return m}
function lwMapBox(){const m=lwLayout();if(!m.list.length)return say('LED가 없습니다. 먼저 LED 크기를 넣어 주세요.');const e=document.createElement('div');e.id='pmbox';e.className='wmodal';
  e.innerHTML=`<div class="in wide"><div class="top"><div><h1>픽셀 지도</h1><div class="sub" style="margin:2px 0 0">곡선 LED도 펼친 길이 그대로라 영상이 늘어나지 않습니다. 이 크기로 영상을 만들면 모든 LED에 맞습니다.</div></div><button id="pmclose">닫기</button></div>
  <div class="pmtot"><div><span>전체 픽셀</span><b>${m.W.toLocaleString('en-US')} × ${m.H.toLocaleString('en-US')} px</b></div><div><span>LED 넓이</span><b>${lwTotal().area}㎡</b></div><div><span>LED</span><b>${m.list.length}면</b></div></div>
  <div class="pmview"><canvas id="pmcv"></canvas></div>
  <div class="lwctl"><button id="pmpng" class="on">지도 그림 받기 (PNG 1:1)</button><button id="pmcsv">규격표 받기 (CSV)</button><button id="pmlive">영상·이미지 올려 보기</button>${LWLIVE?'<button id="pmoff">올린 것 내리기</button>':''}<input type="file" id="pmfile" accept="video/*,image/*" hidden></div><div class="sub" id="pmmsg" style="margin:6px 0"></div>
  <table><tr><th>이름</th><th>화면</th><th>픽셀</th><th>지도 안 자리 (x, y)</th><th>캐비닛</th></tr>${m.list.map(r=>`<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${r.o.col};margin-right:6px"></i>${esc(r.o.name)}</td><td>${r2(r.o.w)} × ${r2(r.o.h)}m</td><td>${r.w} × ${r.h}</td><td>${r.x}, ${r.y}</td><td>${r.n}장</td></tr>`).join('')}</table></div>`;
  document.body.append(e);lwPaint(e.querySelector('#pmcv'),Math.min(1,1600/m.W))}
function lwSave(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function lwCsv(){const m=lwLayout(),q=v=>/^[=+\-@]/.test(String(v))&&isNaN(+v)?`"'${String(v).replace(/"/g,'""')}"`:`"${String(v).replace(/"/g,'""')}"`;return '﻿'+[['이름','가로 m','세로 m','가로 px','세로 px','지도 x','지도 y','캐비닛 장 수','바닥에서 m','휨(구간 폭 m:각도)'],...m.list.map(r=>[r.o.name,r2(r.o.w),r2(r.o.h),r.w,r.h,r.x,r.y,r.n,r2(r.o.y||0),lwSegsOf(r.o).map(s=>`${s.w}:${s.a}`).join(' / ')]),['전체','','',m.W,m.H,'','','','','']].map(r=>r.map(q).join(',')).join('\r\n')}
function lwLive(f){const u=URL.createObjectURL(f),done=tex=>{tex.encoding=THREE.sRGBEncoding;tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;lwLiveOff();LWLIVE={tex,url:u};lwClose();build();say('올린 것을 LED에 띄웠습니다. 이 화면에서만 보이고 저장되지 않습니다.')};
  if(/^video/.test(f.type)){const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=u;v.onloadeddata=()=>{v.play();done(new THREE.VideoTexture(v))};v.onerror=()=>say('이 영상은 열 수 없습니다. mp4 파일로 해 보세요.')}
  else{const im=new Image();im.onload=()=>{const t=new THREE.Texture(im);t.needsUpdate=true;done(t)};im.onerror=()=>say('이 이미지는 열 수 없습니다.');im.src=u}}
function lwLiveOff(){if(!LWLIVE)return;LWLIVE.tex.dispose();URL.revokeObjectURL(LWLIVE.url);LWLIVE=null}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button,[data-lwsel],[data-lwseg]');if(!t){if(e.target.classList&&e.target.classList.contains('wmodal'))lwClose();return}const d=t.dataset;
  if(d.lwsel){selectTag(selTag===d.lwsel?'':d.lwsel);panel();selShow();return}
  if(d.lwview){S.ledview=d.lwview;lwRedo();return}
  if(d.lwedit!==undefined)return lwEdit(+d.lwedit);
  if(d.lwdel!==undefined){const i=+d.lwdel,p=S.leds[i].pair;S.leds.splice(i,1);S.leds.forEach(o=>{if(p&&o.pair===p)o.pair=''});selectTag('');lwRedo();return}
  if(d.lwunpair!==undefined){const p=S.leds[+d.lwunpair].pair;S.leds.forEach(o=>{if(o.pair===p)o.pair=''});lwRedo();return}
  if(d.lwpair!==undefined){const o=S.leds[+d.lwpair];o.pair='p'+Date.now().toString(36);lwNew(lwFlip(o,{name:o.name+' (반대편)',col:LWCOL[(S.leds.length+1)%LWCOL.length]}));lwRedo();return}
  if(t.id==='lwadd'){const m=lwMain(),i=lwNew({w:3,h:2,x:r2(((m&&m.w)||0)/2+2),z:r2(G.lw?G.lw.z-(G.frontZ||0):0),y:r2(G.lw?G.lw.y:0)});lwRedo();selectTag('lw:'+i);panel();selShow();return}
  if(t.id==='lwwings'){if(!lwMain())return say('가운데 LED 크기를 먼저 넣어 주세요.');lwWings({w:G.lw.w,h:G.lw.h,x:G.lw.x,y:G.lw.y,z:r2(G.lw.z-G.frontZ)});lwRedo();say('좌우 날개 LED 6면을 더했습니다 — ⌘Z 로 되돌리기');return}
  if(t.id==='lwmap')return lwMapBox();
  if(t.id==='lwclose'||t.id==='pmclose')return lwClose();
  if(LWE){if(d.lwpick!==undefined){LWE.i=+d.lwpick;return lwEditDraw()}if(d.lwpre){lwPreset(d.lwpre);lwRedo();return lwEditDraw()}
    const s=LWE&&t.closest('#lwbox')?lwSegsEdit():null;if(s){if(t.id==='lwsplit'){if(s.length>=9)return;const q=s[LWE.i],w=q.w;s.splice(LWE.i,1,{w:r2(w/2),a:q.a/2},{w:r2(w-r2(w/2)),a:q.a/2});lwRedo();return lwEditDraw()}
      if(t.id==='lwjoin'){const j=LWE.i?LWE.i-1:1;s[j].w=r2(+s[j].w+ +s[LWE.i].w);s[j].a=+s[j].a+ +s[LWE.i].a;s.splice(LWE.i,1);LWE.i=0;lwRedo();return lwEditDraw()}
      if(t.id==='lwsym'){LWE.sym=!LWE.sym;return lwEditDraw()}}}
  if(t.id==='pmpng'){const c=document.createElement('canvas'),m=lwLayout();if(m.W*m.H>1.2e8||Math.max(m.W,m.H)>16000){document.querySelector('#pmmsg').textContent='지도가 너무 커서 그림으로 만들 수 없습니다. 픽셀 간격을 넓혀 보세요.';return}lwPaint(c,1);c.toBlob(b=>b&&lwSave(b,`W플레이스_픽셀지도_${m.W}x${m.H}.png`));return}
  if(t.id==='pmcsv')return lwSave(new Blob([lwCsv()],{type:'text/csv'}),'W플레이스_LED규격표.csv');
  if(t.id==='pmlive')return document.querySelector('#pmfile').click();
  if(t.id==='pmoff'){lwLiveOff();lwClose();build();return}});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.lwv;if(!k||!LWE)return;const v=+e.target.value;if(!isFinite(v)||(k==='w'&&!(v>=.5)))return;lwPut(LWE.i,k,k==='a'?Math.max(-180,Math.min(180,v)):v);build();lwEditDraw(true)});
document.addEventListener('change',e=>{if(e.target.id==='pmfile'&&e.target.files[0])lwLive(e.target.files[0]);if(e.target.dataset&&e.target.dataset.lwv&&LWE)panel()});
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('[data-lwseg]');if(!g||!LWE)return;const i=+g.dataset.lwseg,y=e.clientY,a0=+lwSegsEdit()[i].a||0;LWE.i=i;hHold=true;let mv=false;
  const move=q=>{const a=Math.max(-120,Math.min(120,Math.round(a0+(q.clientY-y)*.6)));if(!mv&&Math.abs(q.clientY-y)<3)return;mv=true;lwPut(i,'a',a);build();lwEditDraw(true)},up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);hHold=false;if(mv){panel();build()}lwEditDraw()};
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('#lwbox,#pmbox'))lwClose()});
// 저장·공유 링크에서 온 LED 자료 다듬기(이상한 값 버리기)
function lwClean(o){const n=(v,d,a,b)=>Math.max(a,Math.min(b,lwNum(v,d))),segs=s=>(Array.isArray(s)?s:[]).filter(q=>q&&typeof q==='object'&&lwNum(q.w,0)>0).slice(0,12).map(q=>({w:n(q.w,1,.1,100),a:n(q.a,0,-180,180)})),col=(c,d)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:d;
  o.leds=(Array.isArray(o.leds)?o.leds:[]).filter(q=>q&&typeof q==='object').slice(0,40).map((q,i)=>({name:String(q.name||'LED '+(i+1)).slice(0,30),x:n(q.x,0,-200,200),z:n(q.z,0,-200,200),y:n(q.y,0,0,50),w:n(q.w,3,.5,100),h:n(q.h,2,.5,50),rot:n(q.rot,0,-360,360),cab:q.cab==='c510'?'c510':'c55',col:col(q.col,LWCOL[(i+1)%LWCOL.length]),pair:String(q.pair||'').slice(0,30),segs:segs(q.segs)}));
  if(o.screen){o.screen.segs=segs(o.screen.segs);if(o.screen.col)o.screen.col=col(o.screen.col,LWCOL[0])}
  o.ledview=o.ledview==='grid'?'grid':'title';o.pitch=LWPITCH[String(o.pitch)]?+o.pitch:3.9;const p=o.pa||{};o.pa={n:n(p.n,0,0,16),sub:n(p.sub,0,0,8)};return o}
// 더한 LED 의 전력·무게(통상값: 500×500 150W·7.5kg, 500×1000 300W·12kg)와 점검 글
function lwLoad(){let w=0,kg=0,n=0;(S.leds||[]).forEach(o=>{const [cw,ch]=lwCell(o),k=Math.round(o.w/cw)*Math.round(o.h/ch)||0;n+=k;w+=k*(ch===1?300:150);kg+=k*(ch===1?12:7.5)});return {w,kg,n}}
function lwNotes(note,frontZ,floorY){const A=(S.leds||[]).filter(o=>+o.w>0&&+o.h>0);if(!A.length)return;const L=lwLoad();note('info',`더한 LED ${A.length}면 · 캐비닛 ${L.n}장 약 <b>${Math.round(L.kg)}kg</b>.`);
  const up=A.filter(o=>(+o.y||0)-floorY(+o.x||0,frontZ+(+o.z||0))>.3);if(up.length)note('warn',`공중에 뜬 LED ${up.length}면(${up.map(o=>esc(o.name)).join('·')}) — 트러스나 구조물에 매달 자리를 정하세요. 이 도면은 매달 구조물의 하중까지는 계산하지 않습니다.`);
  const lo=A.filter(o=>(+o.y||0)+ +o.h>S.venue.h);if(lo.length)note('stop',`천장(${S.venue.h}m)보다 높은 LED: ${lo.map(o=>esc(o.name)).join('·')}`)}
