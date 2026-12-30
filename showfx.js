// 조명 연출 · 특수효과 · 쇼 시작 (2026-12-11)
// 자료: S.fx[i] = {type, x, z(무대 앞에서 m), h(효과 높이 m)} — 종류는 FXT · S.show = {bpm, cues:[{name, look, pal, dur(초), led, fx:[종류…]}]} (비어 있으면 「공연」 순서로 돈다)
// 빛줄기·입자는 dyn 밖의 묶음(FXG)에 두고 다시 쓴다 — build() 마다 새로 만들지 않고, 물건 고르기(pickAt)에도 안 걸린다. 움직임은 fxTick() 이 화면을 그리기 직전에 계산한다
// 공유 보기 화면(public/)에서도 「쇼 시작」이 되므로 tools/build_public.py 가 같이 싣는다
const FXT={spark:{n:'콜드 스파크',h:3.5,c:'#ffd27a',w:600,safe:2,every:0},flame:{n:'불기둥',h:4,c:'#ff7a1a',w:400,safe:5,every:1.2},co2:{n:'CO₂ 제트',h:6,c:'#dfeaff',w:50,safe:3,every:2.2},confetti:{n:'꽃가루',h:6,c:'#ff5fa2',w:100,safe:2,every:-1},
  fog:{n:'바닥 안개',h:.6,c:'#b9c6e8',w:2500,safe:0,every:0},laser:{n:'레이저',h:5,c:'#3dff7a',w:500,safe:0,every:0},bubble:{n:'비눗방울',h:4,c:'#9fe3ff',w:300,safe:0,every:0},snow:{n:'눈',h:6,c:'#ffffff',w:1500,safe:0,every:0}};   // w 전력·safe 떨어질 거리(m)는 어림값 — 실제 장비 설명서가 먼저
const FXLOOK={base:'고정(비추는 곳)',fan:'부채꼴 펼치기',sweep:'좌우로 훑기',cross:'X자 교차',circle:'빙글빙글',aud:'객석으로',center:'무대 가운데로',up:'빛기둥',chase:'차례로 켜기',pulse:'박자에 맞춰',strobe:'번쩍번쩍',black:'암전'};
const FXPAL={orig:['조명 원래 색'],bluepink:['파랑 · 분홍','#3d6bff','#ff3fb4'],purple:['보라 · 자홍','#7a3cff','#ff4fd8'],gold:['금색','#ffc04d','#ffe6b0'],red:['빨강 · 주황','#ff2d3a','#ff8a3d'],cyan:['청록 · 초록','#19d7ff','#3dffa2'],white:['흰색','#ffffff','#dbe6ff'],rainbow:['무지개']};
const fxC=(name,look,pal,dur,fx,led=1)=>({name,look,pal,dur,led,fx:fx||[]});
const FXSET={
  concert:['공연',()=>[fxC('암전','black','white',2,['fog'],0),fxC('오프닝','up','bluepink',5,['fog','laser']),fxC('1절','fan','purple',7,['fog']),fxC('비트','cross','cyan',6,['co2']),fxC('후렴','sweep','rainbow',7,['flame','laser']),fxC('번쩍','strobe','white',3,['co2'],1),fxC('피날레','aud','gold',8,['spark','confetti'])]],
  award:['시상식',()=>[fxC('입장','center','gold',5,['fog']),fxC('후보 소개','sweep','bluepink',6),fxC('발표 직전','chase','purple',5),fxC('수상','up','gold',7,['spark','confetti']),fxC('박수','aud','white',5)]],
  open:['개막식',()=>[fxC('암전','black','white',2,['fog'],0),fxC('영상','base','bluepink',5,['fog']),fxC('카운트다운','pulse','cyan',5),fxC('점화','strobe','white',2,['co2']),fxC('개막','fan','gold',8,['spark','confetti'])]],
  ballad:['발라드',()=>[fxC('시작','center','white',6,['fog']),fxC('1절','base','purple',8,['fog','bubble']),fxC('후렴','up','bluepink',8,['fog','snow']),fxC('마무리','center','gold',6,['bubble'])]]};
const fxS={on:false,list:[],i:0,t:0,T:0,bpm:120,look:'base',pal:'orig',led:1,em:[],next:{},amb:1,flash:0};
const FXCALM=(()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}})();
const fxCues=()=>S.show&&Array.isArray(S.show.cues)&&S.show.cues.length?S.show.cues:FXSET.concert[1]();
const fxHas=()=>!!((S.lights||[]).length||(S.fx||[]).length);
function fxClean(o){const n=(v,d,a,b)=>{v=+v;return Math.max(a,Math.min(b,isFinite(v)?v:d))};
  o.fx=(Array.isArray(o.fx)?o.fx:[]).filter(q=>q&&Object.prototype.hasOwnProperty.call(FXT,q.type)).slice(0,80).map(q=>(Object.assign({type:q.type,x:n(q.x,0,-200,200),z:n(q.z,0,-200,200),h:n(q.h,FXT[q.type].h,.2,30)},+q.up>0?{up:n(q.up,0,0,30)}:{})));
  const s=o.show&&typeof o.show==='object'?o.show:{};o.show={bpm:n(s.bpm,120,40,200),cues:(Array.isArray(s.cues)?s.cues:[]).filter(q=>q&&typeof q==='object').slice(0,40).map((q,i)=>({name:String(q.name||'장면 '+(i+1)).slice(0,30),look:Object.prototype.hasOwnProperty.call(FXLOOK,q.look)?q.look:'base',pal:Object.prototype.hasOwnProperty.call(FXPAL,q.pal)?q.pal:'orig',dur:n(q.dur,5,.5,120),led:+q.led===0?0:1,fx:(Array.isArray(q.fx)?q.fx:[]).filter((k,j,a)=>Object.prototype.hasOwnProperty.call(FXT,k)&&a.indexOf(k)===j)}))};return o}
// ── 빛줄기
const FXG=new THREE.Group(),FXB=[],FXZ=[];let FXI=[],FXR={w:10,d:10,h:5,fz:0,top:0,sw:3,mz:0},fxBase=[],fxLed=[];
const FXGEO=(()=>{const g=new THREE.CylinderGeometry(1,.045,1,40,1,true);g.translate(0,.5,0);return g})(),FXTHIN=(()=>{const g=new THREE.CylinderGeometry(1,1,1,6,1,true);g.translate(0,.5,0);return g})(),FXDISC=new THREE.PlaneGeometry(2,2);
const fxMat=thin=>new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color('#fff')},uI:{value:0},uT:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  vertexShader:'varying float vY;varying vec3 vN,vV,vW;void main(){vY=position.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 m=viewMatrix*w;vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader:`uniform vec3 uC;uniform float uI,uT;varying float vY;varying vec3 vN,vV,vW;void main(){float l=pow(max(0.,1.-vY),1.35);${thin?'float f=.5+.5*l;l=1.;':'float f=pow(abs(dot(normalize(vN),normalize(vV))),2.);'}float n=.8+.2*sin(vW.x*1.6+uT*.7+sin(vW.y*1.4-uT*.5)*1.6)*sin(vW.z*1.2+vW.y*.8);gl_FragColor=vec4(uC*uI*f*l*n,1.);}`});
const fxSoft=(()=>{let t=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.35,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return t=new THREE.CanvasTexture(c)}})();
const fxAdd=o=>new THREE.MeshBasicMaterial(Object.assign({map:fxSoft(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false},o));
function fxBeam(i){if(FXB[i])return FXB[i];const cone=new THREE.Mesh(FXGEO,fxMat()),pool=new THREE.Mesh(FXDISC,fxAdd()),flare=new THREE.Sprite(new THREE.SpriteMaterial({map:fxSoft(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));
  cone.frustumCulled=false;pool.rotation.order='YXZ';pool.rotation.x=-Math.PI/2;FXG.add(cone,pool,flare);return FXB[i]={cone,pool,flare,T:new THREE.Vector3(),I:0,C:new THREE.Color(),set:false}}
function fxLaser(i){if(FXZ[i])return FXZ[i];const m=new THREE.Mesh(FXTHIN,fxMat(true));m.frustumCulled=false;FXG.add(m);return FXZ[i]=m}
// 빛이 닿는 곳까지의 거리(방 안쪽·무대 윗면)
function fxHit(p,d){const R=FXR;let t=26,floor=false;const ax=(o,v,lo,hi,f)=>{if(Math.abs(v)<1e-5)return;const k=((v>0?hi:lo)-o)/v;if(k>0&&k<t){t=k;floor=!!f&&v<0}};ax(p.x,d.x,-R.w/2,R.w/2);ax(p.z,d.z,-R.d/2,R.d/2);ax(p.y,d.y,0,R.h,true);
  let y=0;if(d.y<0&&R.top>0){const k=(R.top-p.y)/d.y,x=p.x+d.x*k,z=p.z+d.z*k;if(k>0&&k<t&&Math.abs(x)<R.sw&&z<R.fz&&z>R.back){t=k;floor=true;y=R.top}}return {t,floor,y}}
const fxUp=new THREE.Vector3(0,1,0),fxD=new THREE.Vector3(),fxV=new THREE.Vector3();
// 장면마다 어디를 비추나 — o: 조명 하나(P 자리·T0 원래 비추는 곳·u 좌우 -1~1·k 몇 번째), b: 박자
function fxAim(o,look,b,out){const up=o.P.y<Math.max(1.2,FXR.top+.8),s=up?1:-1,to=(x,y,z)=>out.set(o.P.x+x*14,o.P.y+y*14,o.P.z+z*14);
  if(!o.mv||look==='base'||look==='chase'||look==='pulse')return out.copy(o.T0);
  if(look==='fan')return to(Math.sin(o.u*(.35+.6*(.5+.5*Math.sin(b*.4)))),s*.8,up?.12:.5);
  if(look==='sweep')return to(.75*Math.sin(b*.55+o.u*.9),s*.75,up?.15:.55);
  if(look==='cross')return to(-o.u*.95+(o.k%2?.16:-.16)*Math.sin(b*.8),s*.8,up?.1:.35);
  if(look==='circle')return to(.55*Math.cos(b*.8+o.u*2.4),s*.85,.3+.5*Math.sin(b*.8+o.u*2.4));
  if(look==='aud')return to(.4*Math.sin(b*.5+o.u*1.5)+o.u*.2,up?.45:-.5+.12*Math.sin(b*.7+o.k),1);
  if(look==='center')return out.set(0,FXR.top+1.2,FXR.mz);
  if(look==='up')return to(o.u*.06,s,up?0:.04);
  return to(o.u*.8,s*.8,up?.1:.5)}
function fxInt(o,look,b,t){if(look==='black')return 0;const hz=Math.min(3,fxS.bpm/60),f=b-Math.floor(b);   // 화면 번쩍임은 1초에 3번까지(광과민성 안전)
  if(o.lt==='blinder')return look==='strobe'&&!FXCALM?((t*hz)%1<.45?1:.05):look==='aud'?.6:.06;
  if(look==='strobe'&&!FXCALM)return (t*hz+(o.k%2)*.5)%1<.45?1.25:.04;
  if(look==='chase')return (Math.floor(b)+o.k)%4===0?1.1:.1;
  if(look==='pulse')return .22+.9*Math.pow(1-f,2);return 1}
function fxCol(o,pal,b,out){const p=FXPAL[pal]||FXPAL.orig;if(pal==='rainbow')return out.setHSL((o.k/Math.max(6,FXI.length)+b*.03)%1,1,.58);return out.set(p[1]?p[1+o.k%2]:o.col)}
// build() 에서: 조명 하나하나의 자리를 적어 둔다
function fxBuild(a){Object.assign(FXR,a,{w:S.venue.w,d:S.venue.d,h:S.venue.h});if(!FXG.parent)scene.add(FXG);FXI=[];
  const order=S.lights.map((l,i)=>i).sort((p,q)=>lightPos(S.lights[p]).x-lightPos(S.lights[q]).x);
  S.lights.forEach((l,i)=>{const P=lightPos(l).v,lt=LIGHTS[l.type];if(!lt)return;FXI.push({i,lt:l.type,beam:(typeof gbBeam==='function'&&gbBeam(l))||lt.beam,gb:typeof gbOk==='function'&&!!gbOk(l),mv:l.type==='mspot'||l.type==='mwash',P,T0:a.aim(l,P),col:l.color||'#ffffff',u:Math.max(-1,Math.min(1,P.x/Math.max(2,a.sw))),k:order.indexOf(i)})});
  fxBase=[[hemi,hemi.intensity],[sun,sun.intensity]];dyn.children.forEach(o=>{if(o.isLight)fxBase.push([o,o.intensity])});if(fxS.on&&fxS.ev!==sceneName)fxStop();if(fxS.on)fxDark();fxLights(0,true);fxBar()}
function fxDark(){scene.environment=null;scene.background.set(0x05060b)}
const fxWash=[];function fxWashOn(on){if(!fxWash.length)for(const q of[-1,1]){const l=new THREE.SpotLight(0xffffff,0,0,Math.PI/5,.8,1);l.userData.q=q;fxWash.push(l)}fxWash.forEach(l=>{if(on){l.position.set(l.userData.q*FXR.sw*.9,Math.max(4,FXR.h-.6),FXR.fz+3);l.target.position.set(-l.userData.q*FXR.sw*.2,FXR.top,FXR.mz);scene.add(l,l.target)}else scene.remove(l,l.target)})}
const fxTmp=new THREE.Color(),fxTo=new THREE.Vector3();
function fxLights(dt,snap){const on=fxS.on,t=fxS.T,b=t*fxS.bpm/60,look=on?fxS.look:'base',pal=on?fxS.pal:'orig',dark=on||lwShow()||(typeof SFX!=='undefined'&&SFX.dim),top=view==='top',gain=dark?(top?.16:1):.28;
  FXG.visible=dark||helpers.visible||FXI.some(o=>o.gb);
  FXI.forEach((o,n)=>{const q=fxBeam(n);fxAim(o,look,b,fxTo);const I=fxInt(o,look,b,t);if(snap&&!on||!q.set){q.T.copy(fxTo);q.I=I;q.set=true}else{q.T.lerp(fxTo,1-Math.exp(-dt*4.5));q.I+=(I-q.I)*(look==='strobe'?1:1-Math.exp(-dt*9))}
    fxCol(o,pal,b,fxTmp);if(snap&&!on)q.C.copy(fxTmp);else q.C.lerp(fxTmp,1-Math.exp(-dt*6)+(dt?0:1));
    fxD.copy(q.T).sub(o.P).normalize();const H=fxHit(o.P,fxD),rad=Math.max(.05,Math.tan(o.beam*Math.PI/360)*H.t),lit=q.I>.005,k=o.lt==='blinder'?.16:o.beam>26?.24:.62;
    q.cone.visible=q.flare.visible=lit;q.pool.visible=lit&&H.floor&&!o.gb;if(!lit)return;
    q.cone.position.copy(o.P);q.cone.quaternion.setFromUnitVectors(fxUp,fxD);q.cone.scale.set(rad,H.t,rad);const u=q.cone.material.uniforms;u.uC.value.copy(q.C);const lum=.3*q.C.r+.59*q.C.g+.11*q.C.b;u.uI.value=q.I*k*gain*.8/(.35+lum);u.uT.value=t;
    q.pool.position.copy(o.P).addScaledVector(fxD,H.t);q.pool.position.y=H.y+.02+n*.0006;q.pool.rotation.y=Math.atan2(fxD.x,fxD.z);const pr=Math.min(rad*1.1,5);q.pool.scale.set(pr,Math.min(9,pr/Math.max(.3,-fxD.y)),1);q.pool.material.color.copy(q.C);q.pool.material.opacity=Math.min(1,q.I)*.3*(dark?(top?.4:1):.3);
    fxV.copy(camera.position).sub(o.P).normalize();const fc=Math.max(0,fxD.dot(fxV));q.flare.position.copy(o.P).addScaledVector(fxD,.2);q.flare.scale.setScalar(.4+1.2*Math.pow(fc,12)+.25*fc);q.flare.material.color.copy(q.C);q.flare.material.opacity=Math.min(1,q.I*(.35+.65*Math.pow(fc,3)))*(dark?.9:.4)});
  for(let n=FXI.length;n<FXB.length;n++)FXB[n].cone.visible=FXB[n].pool.visible=FXB[n].flare.visible=false;
  // 레이저
  let z=0;if(fxS.em.some(e=>e.type==='laser'))(S.fx||[]).forEach((f,i)=>{if(f.type!=='laser'||!fxS.em.some(e=>e.i===i))return;const y0=fxY(f)+.35;for(let k=0;k<9;k++){const m=fxLaser(z++),a=(k-4)/4*.85+.28*Math.sin(t*.9+i),el=.42+.16*Math.sin(t*1.3+k*.35+i*2);fxD.set(Math.sin(a),el,Math.cos(a)).normalize();fxV.set(f.x,y0,FXR.fz+(+f.z||0));const H=fxHit(fxV,fxD);m.visible=true;m.position.copy(fxV);m.quaternion.setFromUnitVectors(fxUp,fxD);m.scale.set(.016,H.t,.016);const u=m.material.uniforms;u.uC.value.set(FXT.laser.c);u.uI.value=.95;u.uT.value=t*3}});
  for(;z<FXZ.length;z++)FXZ[z].visible=false}
// ── 입자(불꽃·연기·꽃가루)
const fxPool=(()=>{const mk=(N,add)=>{const g=new THREE.BufferGeometry(),pos=new Float32Array(N*3),col=new Float32Array(N*4),siz=new Float32Array(N*3);g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aC',new THREE.BufferAttribute(col,4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aS',new THREE.BufferAttribute(siz,3).setUsage(THREE.DynamicDrawUsage));g.setDrawRange(0,0);
    const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uH:{value:500}},transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,
      vertexShader:'attribute vec4 aC;attribute vec3 aS;varying vec4 vC;varying vec2 vS;uniform float uH;void main(){vC=aC;vS=aS.yz;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(aS.x*uH*.5*projectionMatrix[1][1]/max(.1,gl_Position.w),1.,420.);}',
      fragmentShader:'varying vec4 vC;varying vec2 vS;void main(){vec2 c=gl_PointCoord-.5;float a=1.;if(vS.x<.5){float d=length(c);a=smoothstep(.5,0.,d);}else if(vS.x<1.5){float k=cos(vS.y),s=sin(vS.y);c=vec2(c.x*k-c.y*s,c.x*s+c.y*k);if(abs(c.x)>.42||abs(c.y)>.42*abs(cos(vS.y*1.7))+.06)discard;}else{float d=length(c);a=smoothstep(.5,.46,d)*smoothstep(.34,.46,d)+.08*step(d,.5);}gl_FragColor=vec4(vC.rgb,vC.a*a);}'}));
    m.frustumCulled=false;m.renderOrder=5;FXG.add(m);return {N,g,m,pos,col,siz,a:[]}};return {hot:mk(4200,true),air:mk(3200,false)}})();
const fxRnd=(a,b)=>a+Math.random()*(b-a);
const fxPut=(p,o)=>{if(p.a.length<p.N)p.a.push(Object.assign({age:0,g:0,dr:0,k:0,r:Math.random()*6.3,s1:0},o))};
const fxY=f=>{const z=(+f.z||0);return Math.max(0,+f.up||0)+(Math.abs(+f.x||0)<=FXR.sw+.05&&z<=.02&&FXR.fz+z>=FXR.back-.05?FXR.top:0)};
const FXCONF=['#ff4f7b','#ffd23d','#3dd6ff','#7dff6b','#b388ff','#ffffff'].map(c=>new THREE.Color(c));
// 장비 하나가 dt 동안 뿜는 것
function fxEmit(e,f,dt){const x=+f.x||0,z=FXR.fz+(+f.z||0),y=fxY(f)+.3,h=Math.max(.3,+f.h||FXT[f.type].h),n=(rate,fn)=>{e.q=(e.q||0)+rate*dt;while(e.q>=1){e.q--;fn()}},H=fxPool.hot,A=fxPool.air,c=Math.sqrt(19.6*h);
  if(f.type==='spark')n(330,()=>{const w=Math.random();fxPut(H,{x:x+fxRnd(-.04,.04),y,z:z+fxRnd(-.04,.04),vx:fxRnd(-.5,.5),vy:c*fxRnd(.55,1.02),vz:fxRnd(-.5,.5),g:9.8,life:fxRnd(.5,1.05),s:fxRnd(.05,.12),cr:1,cg:.72+.25*w,cb:.3+.45*w,al:.95})});
  else if(f.type==='flame')n(210,()=>fxPut(H,{x:x+fxRnd(-.1,.1),y,z:z+fxRnd(-.1,.1),vx:fxRnd(-.35,.35),vy:h/.62*fxRnd(.7,1.1),vz:fxRnd(-.35,.35),g:-1,dr:.9,life:fxRnd(.35,.66),s:.7,s1:1.9,fire:1,cr:1,cg:.6,cb:.2,al:.34}));
  else if(f.type==='co2')n(190,()=>fxPut(A,{x:x+fxRnd(-.06,.06),y,z:z+fxRnd(-.06,.06),vx:fxRnd(-.7,.7),vy:h*2.3*fxRnd(.6,1),vz:fxRnd(-.7,.7),dr:2.3,life:fxRnd(.7,1.5),s:.4,s1:3,cr:.86,cg:.91,cb:1,al:.2}));
  else if(f.type==='confetti')n(900,()=>{const k=FXCONF[Math.floor(Math.random()*FXCONF.length)];fxPut(A,{x,y:y+.4,z,vx:fxRnd(-3.4,3.4),vy:h*fxRnd(1.1,2.3),vz:fxRnd(-.6,4.8),g:2.4,dr:1.5,life:fxRnd(5,8),s:fxRnd(.09,.16),k:1,flut:1,cr:k.r,cg:k.g,cb:k.b,al:1})});
  else if(f.type==='fog')n(26,()=>{const a=Math.random()*6.3,v=fxRnd(.4,1.7);fxPut(A,{x,y:y-.1+Math.random()*h*.5,z,vx:Math.cos(a)*v*1.6,vy:.02,vz:Math.sin(a)*v,dr:.35,life:fxRnd(4,7),s:1.4,s1:5,soft:1,cr:.62,cg:.68,cb:.86,al:.085})});
  else if(f.type==='bubble')n(16,()=>fxPut(A,{x,y:y+.2,z,vx:fxRnd(-.8,.8),vy:fxRnd(.7,1.5),vz:fxRnd(-.2,1),dr:.25,life:fxRnd(3,6),s:fxRnd(.08,.2),k:2,flut:1,cr:.75,cg:.92,cb:1,al:.75}));
  else if(f.type==='snow')n(60,()=>fxPut(A,{x:x+fxRnd(-3.5,3.5),y:Math.min(FXR.h-.3,y+h),z:z+fxRnd(-2,3),vx:fxRnd(-.3,.3),vy:-fxRnd(.7,1.2),vz:fxRnd(-.2,.3),life:fxRnd(5,8),s:fxRnd(.05,.1),flut:1,cr:1,cg:1,cb:1,al:.9}))}
function fxMove(dt){const H=innerHeight*Math.min(devicePixelRatio,2);for(const p of[fxPool.hot,fxPool.air]){const a=p.a;let n=0;
    for(let i=a.length-1;i>=0;i--){const o=a[i];o.age+=dt;if(o.age>=o.life){a[i]=a[a.length-1];a.pop();continue}
      if(o.down)continue;const k=Math.exp(-o.dr*dt);o.vy-=o.g*dt;o.vx*=k;o.vy*=k;o.vz*=k;const fl=o.flut?Math.sin(o.age*3+o.r)*.5:0;o.x+=(o.vx+fl)*dt;o.y+=o.vy*dt;o.z+=(o.vz+fl*.4)*dt;o.r+=dt*(o.k===1?5:0);
      const fy=Math.abs(o.x)<FXR.sw&&o.z<FXR.fz&&o.z>FXR.back?FXR.top:0;if(o.y<fy+.02){if(o.k===1){o.y=fy+.02;o.down=1;o.life=Math.min(o.life,o.age+3)}else if(o.soft){o.y=fy+.1;o.vy=0}else{o.y=fy+.02;o.vy=0}}}
    for(const o of a){const u=o.age/o.life,j=n*3,q=n*4;p.pos[j]=o.x;p.pos[j+1]=o.y;p.pos[j+2]=o.z;let r=o.cr,g=o.cg,b=o.cb,al=o.al*(o.soft?Math.sin(Math.PI*u):o.k===1?Math.min(1,(1-u)*6):1-u*u);if(o.fire){g=.85-.65*u;b=.45*Math.max(0,1-u*2.2)}p.col[q]=r;p.col[q+1]=g;p.col[q+2]=b;p.col[q+3]=al;p.siz[j]=o.s1?o.s+(o.s1-o.s)*u:o.s;p.siz[j+1]=o.k;p.siz[j+2]=o.r;n++}
    p.g.setDrawRange(0,n);p.m.visible=n>0;if(n)for(const k of['position','aC','aS'])p.g.attributes[k].needsUpdate=true;p.m.material.uniforms.uH.value=H}}
// 종류별로 터뜨리기 — 놓인 장비만. sec 초 동안(꽃가루는 한 번에)
function fxFire(type,sec){let n=0;(S.fx||[]).forEach((f,i)=>{if(f.type!==type)return;const t=type==='confetti'?.28:sec||({spark:3,flame:.55,co2:.8,fog:8,laser:6,bubble:8,snow:8})[type];fxS.em.push({type,i,t,wait:type==='flame'||type==='co2'?n*.09:0});n++});return n}
const fxBurst={flame:.5,co2:.8};
function fxEnter(){const c=fxS.list[fxS.i];fxS.look=c.look;fxS.pal=c.pal;fxS.led=c.led;fxS.em=[];fxS.next={};(c.fx||[]).forEach(k=>{const ev=FXT[k].every;fxFire(k,ev>0?fxBurst[k]:ev<0?0:c.dur);if(ev>0)fxS.next[k]=ev});fxBar()}
function fxStart(list){fxS.list=(list||fxCues()).slice();if(!fxS.list.length)return;fxS.on=true;fxS.ev=sceneName;fxS.i=0;fxS.t=0;fxS.bpm=(S.show&&+S.show.bpm)||120;fxDark();fxWashOn(true);fxEnter()}
function fxStop(){if(!fxS.on)return;fxS.on=false;fxS.em=[];fxS.look='base';fxS.pal='orig';fxS.led=1;fxWashOn(false);fxLed.forEach(m=>m.color.setScalar(1));fxBase.forEach(([l,v])=>{l.intensity=v});scene.environment=lwShow()?null:LWENV.e;scene.background.set(lwShow()?0x05060b:0x0B0D1E);FXB.forEach(q=>{q.set=false});fxLights(0,true);fxBar()}
let fxLast=0;
function fxTick(now){const dt=Math.min(.05,Math.max(0,(now-fxLast)/1000));fxLast=now;fxStep(dt)}
function fxStep(dt){if(!fxS.on&&!fxS.em.length&&!fxPool.hot.a.length&&!fxPool.air.a.length){if(FXI.length&&FXG.visible)fxLights(0,true);return}fxS.T+=dt;
  if(fxS.on){const c=fxS.list[fxS.i];fxS.t+=dt;for(const k in fxS.next){fxS.next[k]-=dt;if(fxS.next[k]<=0){fxS.next[k]+=FXT[k].every;fxFire(k,fxBurst[k])}}
    if(fxS.t>=c.dur){fxS.t-=c.dur;if(++fxS.i>=fxS.list.length)fxStop();else fxEnter()}}
  fxS.em=fxS.em.filter(e=>{if(e.wait>0){e.wait-=dt;return true}const f=(S.fx||[])[e.i];if(!f||f.type!==e.type)return false;fxEmit(e,f,dt);return (e.t-=dt)>0});
  fxMove(dt);fxLights(dt);
  if(fxS.on){const hz=Math.min(3,fxS.bpm/60),fl=fxS.look==='strobe'&&!FXCALM&&(fxS.T*hz)%1<.25?1:0,bk=fxS.look==='black',to=bk?.12:.5;fxS.amb+=(to-fxS.amb)*(1-Math.exp(-dt*6));fxBase.forEach(([l,v])=>{l.intensity=v*(fxS.amb+fl*.9)});
    const led=fxS.led?1:.02;fxLed.forEach(m=>{const v=m.color.r+(led-m.color.r)*(1-Math.exp(-dt*8));m.color.setScalar(v)});
    fxWash.forEach((l,i)=>{fxCol({k:i,col:i?'#5aa8ff':'#ff4fd8'},fxS.pal,fxS.T*fxS.bpm/60,l.color);l.intensity=bk?0:.8});
    const p=document.querySelector('#showprog');if(p){const all=fxS.list.reduce((a,q)=>a+q.dur,0),dn=fxS.list.slice(0,fxS.i).reduce((a,q)=>a+q.dur,0)+fxS.t;p.style.width=Math.min(100,dn/all*100)+'%'}}
  else if(!fxS.em.length)fxBar()}
// ── 아래쪽 「쇼 시작」 막대
let fxBarKey='';
function fxBar(){let e=document.querySelector('#showbar');const host=document.querySelector('#main');if(!host)return;if(!e){e=document.createElement('div');e.id='showbar';host.append(e)}
  const has=fxHas(),types=VIEW||fxS.on||uiTab==='show'?Object.keys(FXT).filter(k=>(S.fx||[]).some(f=>f.type===k)):[],c=fxS.on?fxS.list[fxS.i]:null,key=[has,types,c&&fxS.i+c.name,fxS.on&&fxS.list.length].join('|');e.style.display=fxS.on||has&&view!=='top'?'':'none';if(key===fxBarKey)return;fxBarKey=key;
  e.innerHTML=`<button id="showbtn" class="${fxS.on?'':'go'}">${fxS.on?'■ 멈춤':'▶ 쇼 시작'}</button>${fxS.on?`<span class="now"><b>${fxEsc(c.name)}</b> ${fxS.list.length>1?`${fxS.i+1}/${fxS.list.length}`:''}</span>`:''}${types.length?`<span class="fx">${types.map(k=>`<button data-fxfire="${k}" title="${FXT[k].n} 터뜨려 보기"><i style="background:${FXT[k].c}"></i>${FXT[k].n}</button>`).join('')}</span>`:''}${fxS.on?'<em><u id="showprog"></u></em>':''}`}
const fxEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ── 왼쪽 「연출」 칸
function fxPanelHtml(){if(VIEW)return '';const cs=(S.show&&S.show.cues)||[],opt=(o,v,f)=>Object.entries(o).map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${f?f(n):n}</option>`).join(''),cnt=k=>(S.fx||[]).filter(f=>f.type===k).length;
  return `<h2 data-sec="show">쇼 순서</h2>
  <div class="sub" style="margin:0 0 8px">${cs.length?'위에서부터 차례로 재생됩니다. 줄을 누르면 고칠 수 있습니다.':'아직 정하지 않아 「공연」 순서로 재생됩니다. 아래에서 하나를 고르면 내 순서로 고칠 수 있습니다.'}</div>
  <div class="lwchips" style="margin:0 0 10px">${Object.entries(FXSET).map(([k,v])=>`<button data-fxset="${k}">${v[0]}</button>`).join('')}</div>
  ${(S.lights||[]).length?'':'<button class="wide on" id="fxrig" style="margin-bottom:8px">조명 세트 놓기 (트러스 2줄 + 무빙)</button>'}${(S.fx||[]).length?'':'<button class="wide on" id="fxkit" style="margin-bottom:8px">특수효과 세트 놓기</button>'}
  ${cs.map((c,i)=>`<div class="cam fxcue" data-sec="cue"><div class="top"><b>${i+1}</b><input data-p="show.cues.${i}.name" data-str value="${fxEsc(c.name)}" aria-label="장면 이름"><button class="x" data-fxplay="${i}" title="이 장면만 보기">▶</button><button class="x" data-fxup="${i}" title="위로" ${i?'':'disabled'}>↑</button><button class="x" data-fxdel="${i}">빼기</button></div>
  <div class="row"><label>조명 움직임<select data-p="show.cues.${i}.look" data-str>${opt(FXLOOK,c.look)}</select></label><label>색<select data-p="show.cues.${i}.pal" data-str>${opt(FXPAL,c.pal,n=>n[0])}</select></label></div>
  <div class="row"><label>길이(초)<input type="number" min="0.5" step="0.5" data-p="show.cues.${i}.dur" value="${c.dur}"></label><label>LED 화면<select data-p="show.cues.${i}.led"><option value="1" ${c.led?'selected':''}>켬</option><option value="0" ${c.led?'':'selected'}>끔</option></select></label></div>
  <div class="fxchips">${Object.entries(FXT).map(([k,v])=>`<button data-fxcue="${i},${k}" class="${c.fx.includes(k)?'on':''}" ${c.fx.includes(k)&&!cnt(k)?'style="opacity:.55" title="무대에 놓인 장비가 없습니다"':''}>${v.n}</button>`).join('')}</div></div>`).join('')}
  ${cs.length?`<div class="row two"><button id="fxadd">+ 장면 더하기</button><label>빠르기(BPM)<input type="number" min="40" max="200" step="1" data-p="show.bpm" value="${S.show.bpm}"></label></div>`:''}
  <h2 data-sec="fx">특수효과 장비</h2>
  <div class="sub" style="margin:0 0 8px">누르면 무대에 놓입니다. 화면에서 끌어 옮기세요.</div>
  <div class="fxchips">${Object.entries(FXT).map(([k,v])=>`<button data-fxnew="${k}"><i style="background:${v.c}"></i>${v.n}${cnt(k)?` <b>${cnt(k)}</b>`:''}</button>`).join('')}</div>
  ${(S.fx||[]).map((f,i)=>`<div class="cam" data-sec="fx:${i}" style="border-left:3px solid ${FXT[f.type].c}"><div class="top"><b>${FXT[f.type].n} ${i+1}</b><span><button class="x" data-fxtry="${i}">▶</button> <button class="x" data-delfx="${i}">빼기</button></span></div><div class="row">${num(`fx.${i}.x`,'좌우 m',.1)}${num(`fx.${i}.z`,'무대에서 m',.1)}${num(`fx.${i}.h`,'효과 높이 m',.5)}</div></div>`).join('')}`}
// ── 3D 안의 장비 모양 (build 에서 — 고를 수 있게 tagTo 로 이름을 단다)
function fxDevices(){(S.fx||[]).forEach((f,i)=>{const T=FXT[f.type];if(!T)return;tagTo('fx:'+i);const x=+f.x||0,z=FXR.fz+(+f.z||0),y=fxY(f),g=new THREE.Group();g.position.set(x,y,z);dyn.add(g);const cm=M(0x23252e,{roughness:.5}),gl=new THREE.MeshBasicMaterial({color:new THREE.Color(T.c),toneMapped:false});
    if(f.type==='confetti'||f.type==='co2'){box(.3,.1,.3,cm,0,.05,0,g);const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,.38,14),cm);p.position.y=.28;p.castShadow=true;g.add(p);const t=new THREE.Mesh(new THREE.CircleGeometry(.055,16),gl);t.rotation.x=-Math.PI/2;t.position.y=.475;g.add(t)}
    else{box(.36,.24,.32,cm,0,.12,0,g);box(.16,.012,.16,gl,0,.246,0,g,false)}
    hitBox(g,.5,.5,.5,0,.25,0);label(`${T.n} · ${r1(+f.h||T.h)}m`,x,y+.85,z,.42,T.c);
    if(T.safe){const q=new THREE.Group(),r=new THREE.Mesh(new THREE.RingGeometry(T.safe-.05,T.safe,48),new THREE.MeshBasicMaterial({color:new THREE.Color(T.c),transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));r.rotation.x=-Math.PI/2;r.userData.fru=1;q.add(r);q.position.set(x,y+.03,z);helpers.add(q)}});tagTo('')}
const fxWatt=()=>(S.fx||[]).reduce((t,f)=>t+((FXT[f.type]||{}).w||0),0);
function fxBom(B){(S.fx||[]).forEach(f=>{const T=FXT[f.type];if(T)B.push(['특수효과',T.n,'',1,'대',{}])})}
function fxNotes(note){const F=(S.fx||[]).filter(f=>FXT[f.type]);if(!F.length)return;const by=k=>F.filter(f=>f.type===k),names=a=>[...new Set(a.map(f=>FXT[f.type].n))].join('·');
  const hi=F.filter(f=>['spark','flame'].includes(f.type)&&fxY(f)+ +f.h>S.venue.h-1);if(hi.length)note('stop',`${names(hi)} 높이가 천장(${S.venue.h}m)에 닿거나 1m 안입니다. 효과 높이를 낮추거나 자리를 옮기세요.`);
  const hot=F.filter(f=>['spark','flame'].includes(f.type)),B=G.sb||(G.sb=seatBox()),near=B?F.filter(f=>{const s=FXT[f.type].safe;if(!s)return false;const x=+f.x||0,z=FXR.fz+(+f.z||0),dx=Math.max(B.min.x-x,0,x-B.max.x),dz=Math.max(B.min.z-z,0,z-B.max.z);return Math.hypot(dx,dz)<s}):[];
  if(near.length)note('warn',`${names(near)} — 객석과 가깝습니다(어림 기준 ${[...new Set(near.map(f=>FXT[f.type].n+' '+FXT[f.type].safe+'m'))].join(', ')}). 실제 거리는 장비 설명서와 특수효과 업체 기준을 따르세요.`);
  const pp=hot.filter(f=>(G.people||[]).some(p=>Math.hypot(p.x-(+f.x||0),p.z-FXR.fz-(+f.z||0))<1.5));if(pp.length)note('stop',`${names(pp)} 1.5m 안에 무대 위 사람이 있습니다. 자리를 옮기세요.`);
  const ov=hot.filter(f=>FXI.some(o=>Math.hypot(o.P.x-(+f.x||0),o.P.z-FXR.fz-(+f.z||0))<1.2&&o.P.y>fxY(f)&&o.P.y<fxY(f)+ +f.h+1));if(ov.length)note('warn',`${names(ov)} 바로 위에 조명이 있습니다. 열이 닿지 않는지 확인하세요.`);
  if(by('flame').length)note('warn','불기둥은 행사장과 관할 소방서에 사용할 수 있는지 먼저 확인하고, 전문 업체가 소화기를 두고 운영해야 합니다.');else if(by('spark').length)note('info','콜드 스파크도 행사장에 따라 못 쓰는 곳이 있습니다. 행사장에 먼저 확인하세요.');
  if(by('co2').length||by('fog').length)note('info','CO₂·안개는 실내 환기와 연기 감지기(오작동)를 행사장과 확인하세요.');if(by('laser').length)note('warn','레이저가 관객 눈이나 카메라 렌즈에 직접 닿지 않게 높이를 확인하세요.');if(by('confetti').length)note('info','꽃가루는 불꽃 옆에 두지 말고, 치우는 시간·청소비를 행사장과 확인하세요.')}
// ── 더하기
function fxRigSet(o,R){o=o||S;R=R||FXR;const h=r1(Math.max(3.5,R.h-2)),all=Math.max(4,Math.min(R.w-2,R.sw*1.7)),pcs=Math.max(1,Math.ceil(all/9)),len=Math.floor(all/pcs*2)/2,mk=(z,list)=>{const i0=o.rigs.length;for(let k=0;k<pcs;k++)o.rigs.push({kind:'truss',x:r2((k-(pcs-1)/2)*len),z:r1(z),len,h,rot:0});const L=len*pcs;list.forEach((ty,n)=>{const x=-L/2+L*(n+.5)/list.length,k=Math.max(0,Math.min(pcs-1,Math.floor((x+L/2)/len))),t=r1(x-(k-(pcs-1)/2)*len);o.lights.push({type:ty,x:r1(x),z:r1(z),h:.3,color:n%2?'#ff5fb4':'#5a8cff',rig:i0+k,t,aim:'stage'})})};
  mk(Math.max(R.back-R.fz+.4,-R.dep*.55),['mspot','mwash','mspot','mspot','mspot','mspot','mwash','mspot']);mk(1.4,['mwash','mspot','mwash','mwash','mspot','mwash']);
  for(const q of[-1,-.55,.55,1]){o.lights.push({type:'mspot',x:r1(q*(R.sw-.6)),z:-.7,h:r1(R.top+.3),color:q<0?'#7a5cff':'#3dd6ff',rig:-1,t:0,aim:'up'})}}
function fxKitSet(o,R){o=o||S;R=R||FXR;if(!Array.isArray(o.fx))o.fx=[];const s=R.sw;[['spark',-.8],['spark',-.3],['spark',.3],['spark',.8]].forEach(([k,q])=>o.fx.push({type:k,x:r1(q*s),z:-.5,h:Math.min(3.5,Math.max(1,Math.floor((R.h-R.top-1.1)*2)/2))}));[['co2',-.92],['co2',.92],['flame',-.4],['flame',.4]].forEach(([k,q])=>o.fx.push({type:k,x:r1(q*s),z:k==='flame'?-2.4:-.9,h:FXT[k].h>R.h-3?Math.max(2,r1(R.h-3.5)):FXT[k].h}));for(const q of[-1,1])o.fx.push({type:'confetti',x:r1(q*(s-.4)),z:-1.4,h:6},{type:'fog',x:r1(q*s*.5),z:-2.5,h:.6},{type:'laser',x:r1(q*s*.7),z:-2.2,h:5})}
function fxNew(type,x,z){if(!Array.isArray(S.fx))S.fx=[];S.fx.push({type,x,z,h:FXT[type].h});return S.fx.length-1}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;const d=t.dataset,redo=()=>{panel();build()};
  if(t.id==='showbtn')return fxS.on?fxStop():fxStart();
  if(d.fxfire){fxFire(d.fxfire);return}
  if(VIEW)return;
  if(d.fxset){if(!S.show)S.show={bpm:120,cues:[]};S.show.cues=FXSET[d.fxset][1]();redo();say(`「${FXSET[d.fxset][0]}」 순서를 넣었습니다 — ⌘Z 로 되돌리기`);return}
  if(d.fxplay!==undefined)return fxStart([S.show.cues[+d.fxplay]]);
  if(d.fxup!==undefined){const i=+d.fxup,a=S.show.cues;if(i>0){[a[i-1],a[i]]=[a[i],a[i-1]];redo()}return}
  if(d.fxdel!==undefined){S.show.cues.splice(+d.fxdel,1);redo();return}
  if(d.fxcue){const [i,k]=d.fxcue.split(','),c=S.show.cues[+i],n=c.fx.indexOf(k);n<0?c.fx.push(k):c.fx.splice(n,1);redo();return}
  if(t.id==='fxadd'){S.show.cues.push(fxC('장면 '+(S.show.cues.length+1),'sweep','bluepink',5));redo();return}
  if(t.id==='fxrig'){fxRigSet();redo();say('조명 세트를 놓았습니다 — ⌘Z 로 되돌리기');return}
  if(t.id==='fxkit'){fxKitSet();redo();say('특수효과 세트를 놓았습니다 — ⌘Z 로 되돌리기');return}
  if(d.fxnew){const n=(S.fx||[]).filter(f=>f.type===d.fxnew).length,i=fxNew(d.fxnew,r1((n%2?-1:1)*Math.min(FXR.sw-.5,1+Math.floor(n/2)*1.5)),-.5);redo();selectTag('fx:'+i);return}
  if(d.fxtry!==undefined){const f=S.fx[+d.fxtry];fxS.em.push({type:f.type,i:+d.fxtry,t:({confetti:.28,flame:.8,co2:1})[f.type]||4,wait:0});return}
  if(d.delfx!==undefined){S.fx.splice(+d.delfx,1);selectTag('');redo();return}});
