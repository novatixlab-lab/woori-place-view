// 공연장 구조(2026-12-28): 부채꼴 고정석 여러 층 · 프로시니엄 · 비스듬한 옆벽 · 돔 천장. S.venue.theater 가 있으면 네모 홀 대신 이것을 그린다. 공유 보기 화면에도 싣는다
// 자료(단위 m, venues/*.json 의 theater 칸): u = 프로시니엄(무대 액자 벽)에서 객석 쪽으로 잰 거리
//  {arc: 부채꼴 중심이 프로시니엄 뒤로 몇 m, pros:{z 뒷벽에서, w, h}, stage:{h 바닥에서, w, front 가운데 u, edge 양 끝 u}, splay:{x, u} 옆벽이 꺾여 넓어지는 끝,
//   dome:{u, r}, colors:{…}, levels:[{name, seats, back 뒷벽 u, rail 난간 u(발코니만), ctrl:[u0,u1,폭,높이] 조정실, rows:[[u, y, 바깥 블록, 옆 블록, 가운데 블록, 출입 계단 'b'|'c'|'bc'|'']]}], show: 몇 층까지 보기}
const TH_PITCH=.5,TH_AISLE=1.1,TH_HOLE=2.6;
function thGet(){const t=S.venue&&S.venue.theater;return t&&typeof t==='object'&&t.pros&&t.stage&&Array.isArray(t.levels)?t:null}
// 밖에서 온 값(공유 링크·저장 파일) 거르기: 숫자 범위 · 층 5개 · 층마다 60줄 · 블록마다 60석
function thClean(t){if(!t||typeof t!=='object')return null;const n=(v,a,b,d)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.max(a,Math.min(b,+v)):d,o=v=>v&&typeof v==='object'?v:{},P=o(t.pros),G0=o(t.stage),Y=o(t.splay),C=o(t.colors),cl={};
  if(!Array.isArray(t.levels)||!t.levels.length)return null;
  for(const k of['wall','panel','trim','arch','floor','upper','seat','ceil','stage'])if(/^#[0-9a-fA-F]{6}$/.test(C[k]))cl[k]=C[k];
  const r={arc:n(t.arc,5,200,33),pros:{z:n(P.z,2,60,12),w:n(P.w,4,60,18),h:n(P.h,3,40,9)},stage:{h:n(G0.h,0,3,1),w:n(G0.w,4,80,20),front:n(G0.front,0,20,3),edge:n(G0.edge,0,20,2)},splay:{x:n(Y.x,2,60,12),u:n(Y.u,0,60,10)},colors:cl,show:Math.round(n(t.show,1,5,5)),
    levels:t.levels.slice(0,5).map(l=>{l=o(l);const q={name:String(l.name||'').slice(0,30),back:n(l.back,1,200,40),rows:(Array.isArray(l.rows)?l.rows:[]).slice(0,60).map(a=>{a=Array.isArray(a)?a:[];return [n(a[0],0,200,1),n(a[1],0,60,0),Math.round(n(a[2],0,60,0)),Math.round(n(a[3],0,60,0)),Math.round(n(a[4],0,60,0)),['b','c','bc'].includes(a[5])?a[5]:'']}).sort((a,b)=>a[0]-b[0])};
      if(l.rail!==undefined&&l.rail!==null)q.rail=n(l.rail,0,200,1);if(Array.isArray(l.ctrl))q.ctrl=[n(l.ctrl[0],0,200,1),n(l.ctrl[1],0,200,2),n(l.ctrl[2],1,60,8),n(l.ctrl[3],1,10,2.8)];return q})};
  if(t.dome)r.dome={u:n(o(t.dome).u,0,200,15),r:n(o(t.dome).r,1,40,6)};return r}
const thRowN=r=>2*(r[2]+r[3])+r[4],thSeats=l=>l.rows.reduce((a,r)=>a+thRowN(r),0),thTotal=t=>t.levels.reduce((a,l)=>a+thSeats(l),0);
const thZP=t=>-S.venue.d/2+t.pros.z;   // 프로시니엄이 놓인 z
// 그 자리의 바닥 높이: 무대 위면 무대 높이, 객석이면 1층 경사 바닥
function thFloor(t,x,z){const u=z-thZP(t),q=t.stage,k=Math.min(1,Math.abs(x)/(q.w/2));if(u<=0||(Math.abs(x)<=q.w/2&&u<=q.front-(q.front-q.edge)*k*k))return q.h;
  const R=Math.hypot(x,u+t.arc)-t.arc,rs=t.levels[0].rows;let y=0;for(const r of rs)if(R>=r[0]-.5)y=r[1];return y}
// 실사 재질(2026-12-30, 경희대 평화의전당 실내 사진을 보고 맞춤): 무늬는 모두 여기서 그린다 — 실제 사진은 저작권·용량 때문에 싣지 않는다
const THTX={},TH_G=[];let TH_K=1;
function thTx(k){if(THTX[k])return THTX[k];let q=7;const R=()=>(q=(q*16807)%2147483647)/2147483647,sp=(g,s,n,a,r=1.4)=>{for(let i=0;i<n;i++){g.fillStyle=a[Math.floor(R()*a.length)];g.fillRect(R()*s,R()*s,R()*r+.6,R()*r+.6)}};
  const D={
    carpet:[256,(g,s)=>{g.fillStyle='#851a24';g.fillRect(0,0,s,s);sp(g,s,9000,['#70131c','#99242e','#7b1922','#620f17'])}],
    cork:[256,(g,s)=>{g.fillStyle='#b9742f';g.fillRect(0,0,s,s);sp(g,s,7000,['#a5622a','#cd8a3e','#8f5322','#c27d36'],3)}],
    fab:[512,(g,s)=>{const c=['#7d5c4e','#644639','#775547','#5b3e33'];for(let i=0;i<4;i++){g.fillStyle=c[i];g.fillRect(i*s/4,0,s/4,s)}for(let x=0;x<4;x++)for(let y=0;y<3;y++){g.fillStyle=`rgba(${R()>.5?'255,225,200':'30,10,5'},${R()*.04})`;g.fillRect(x*s/4,y*s/3,s/4,s/3)}
      sp(g,s,14000,['rgba(255,230,210,.05)','rgba(20,8,4,.09)']);g.strokeStyle='rgba(35,16,10,.32)';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(i*s/4+1,0);g.lineTo(i*s/4+1,s);g.stroke()}for(let i=0;i<3;i++){g.beginPath();g.moveTo(0,i*s/3+1);g.lineTo(s,i*s/3+1);g.stroke()}}],
    oak:[256,(g,s)=>{g.fillStyle='#b27a38';g.fillRect(0,0,s,s);for(let i=0;i<170;i++){g.fillStyle=`rgba(${R()>.5?'120,66,22':'236,186,112'},${.05+R()*.12})`;g.fillRect(0,R()*s,s,.6+R()*2.4)}}],
    walnut:[256,(g,s)=>{g.fillStyle='#7c421f';g.fillRect(0,0,s,s);for(let i=0;i<170;i++){g.fillStyle=`rgba(${R()>.5?'50,20,8':'170,98,52'},${.05+R()*.13})`;g.fillRect(R()*s,0,.6+R()*2.4,s)}}],
    maple:[512,(g,s)=>{const n=16;for(let y=0;y<n;y++){let x=-R()*120;while(x<s){const w=90+R()*150;g.fillStyle=['#c9a672','#bf9a64','#d1b07e','#b8925c'][Math.floor(R()*4)];g.fillRect(x,y*s/n,w,s/n);g.fillStyle='rgba(90,55,20,.35)';g.fillRect(x,y*s/n,1,s/n);x+=w}g.fillStyle='rgba(90,55,20,.28)';g.fillRect(0,y*s/n,s,1)}for(let i=0;i<260;i++){g.fillStyle=`rgba(120,80,35,${R()*.1})`;g.fillRect(R()*s,R()*s,40+R()*120,1)}}],
    seat:[128,(g,s)=>{g.fillStyle='#9c3a20';g.fillRect(0,0,s,s);sp(g,s,4200,['#86301a','#b04a2c','#742714','#a64226'])}],
    fan:[256,(g,s)=>{const a=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach((v,i)=>g[i?'lineTo':'moveTo'](v[0]*s,v[1]*s));g.closePath();g.fill()};g.fillStyle='#b08a5c';g.fillRect(0,0,s,s);a([[0,0],[.5,.3],[0,1]],'#8c6840');a([[1,0],[.5,.3],[1,1]],'#a07a4c');a([[0,0],[1,0],[.5,.3]],'#d9b784');   // 조명 받은 부채꼴 면
      const r=g.createRadialGradient(s*.5,s*.22,2,s*.5,s*.3,s*.62);r.addColorStop(0,'rgba(255,240,200,.95)');r.addColorStop(.35,'rgba(255,220,160,.5)');r.addColorStop(1,'rgba(60,30,12,.45)');g.fillStyle=r;g.fillRect(0,0,s,s)}],
    cap:[128,(g,s)=>{g.fillStyle='#d8bd8e';g.fillRect(0,0,s,s);for(let y=0;y<4;y++)for(let x=0;x<8;x++){const X=(x+(y%2)/2)*s/8,Y=y*s/4;g.fillStyle='#7c5a34';g.beginPath();g.ellipse(X+8,Y+20,6,13,0,0,7);g.fill();g.fillStyle='#f0dcb4';g.beginPath();g.ellipse(X+8,Y+14,4,10,0,0,7);g.fill()}}],
    bronze:[256,(g,s)=>{g.fillStyle='#8a4a28';g.fillRect(0,0,s,s);for(let i=0;i<120;i++){g.fillStyle=`rgba(${R()>.5?'60,26,12':'190,110,66'},${R()*.08})`;g.fillRect(0,R()*s,s,1+R()*3)}const r=g.createRadialGradient(s*.5,s*.3,3,s*.5,s*.38,s*.55);r.addColorStop(0,'rgba(255,206,150,.6)');r.addColorStop(.4,'rgba(226,140,80,.28)');r.addColorStop(1,'rgba(50,20,8,.4)');g.fillStyle=r;g.fillRect(0,0,s,s);g.strokeStyle='#3a1b0d';g.lineWidth=3;g.strokeRect(0,0,s,s)}],
    back:[256,(g,s)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#565c66':'#474c55';g.fillRect(i*s/16,0,s/16,s);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(i*s/16,0,1.5,s)}sp(g,s,3000,['rgba(255,255,255,.05)','rgba(0,0,0,.1)'])}],
    plaster:[256,(g,s)=>{g.fillStyle='#a57862';g.fillRect(0,0,s,s);sp(g,s,5000,['rgba(255,235,215,.025)','rgba(60,25,10,.025)'],2)}],
    glow:[128,(g,s)=>{const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,'rgba(255,240,205,1)');r.addColorStop(.12,'rgba(255,226,170,.55)');r.addColorStop(.4,'rgba(255,200,130,.13)');r.addColorStop(1,'rgba(255,190,120,0)');g.clearRect(0,0,s,s);g.fillStyle=r;g.fillRect(0,0,s,s)}],
    // 천장 돔: 크림색 고리 + 우물 반자 두 줄 + 가운데 빛, 객석 뒤쪽에 검은 송풍구
    dome:[1024,(g,s)=>{const c=s/2,ar=(r,f)=>{g.fillStyle=f;g.beginPath();g.arc(c,c,r*c,0,7);g.fill()},seg=(r0,r1,a0,a1,f)=>{g.fillStyle=f;g.beginPath();g.arc(c,c,r1*c,a0,a1);g.arc(c,c,r0*c,a1,a0,true);g.closePath();g.fill()};
      ar(1,'#c9b8a0');ar(.985,'#8c7d6b');ar(.97,'#ddd0ba');ar(.9,'#a3947f');ar(.89,'#e8dcc7');
      for(const [r0,r1,n] of [[.72,.86,48],[.5,.64,36],[.36,.46,24]]){seg(r0-.025,r1+.02,0,7,'#d8ccb6');for(let i=0;i<n;i++){const w=Math.PI*2/n,a=i*w,gp=i%(n/12)===0?.24:.1;seg(r0,r1,a+w*gp,a+w*(1-.1),'#7f745f');seg(r0+.012,r1,a+w*(gp+.06),a+w*.88,r0<.5?'#cfc79f':'#b5ac8c')}seg(r1+.02,r1+.032,0,7,'#8f826c');seg(r0-.037,r0-.025,0,7,'#fff6e2')}
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2;seg(.34,.88,a-.018,a+.03,'#f1e7d3')}
      seg(.895,.965,Math.PI*.28,Math.PI*.72,'#15120f');for(let i=0;i<=22;i++){const a=Math.PI*(.28+.44*i/22);seg(.895,.965,a-.004,a+.004,'#6e6354')}
      const r=g.createRadialGradient(c,c,c*.1,c,c,c);r.addColorStop(0,'rgba(255,250,225,.95)');r.addColorStop(.38,'rgba(255,240,205,.5)');r.addColorStop(.7,'rgba(255,225,180,.05)');r.addColorStop(1,'rgba(70,40,22,.42)');g.fillStyle=r;g.beginPath();g.arc(c,c,c,0,7);g.fill()}],
    bowl:[512,(g,s)=>{const r=g.createLinearGradient(0,0,0,s);r.addColorStop(0,'#a88f6c');r.addColorStop(.35,'#d9c39c');r.addColorStop(.75,'#fff0cf');r.addColorStop(1,'#fffdf4');g.fillStyle=r;g.fillRect(0,0,s,s);for(let i=0;i<24;i++){g.fillStyle='rgba(120,90,50,.5)';g.fillRect(i*s/24,0,2,s);g.fillStyle='rgba(255,250,230,.35)';g.fillRect(i*s/24+3,0,5,s)}}]};
  return THTX[k]=tex(...D[k])}
// 객석등: 쇼가 시작되면 돔·매입등·아치 조명도 같이 어두워진다
function thHouse(k){if(k===TH_K)return;TH_K=k;TH_G.forEach(([m,p,b])=>m[p].copy(b).multiplyScalar(k))}
// 좌석 하나: 접힌 방석 · 둥근 등받이 · 검은 등판과 팔걸이 (줄마다 수천 개라 면을 아낀다)
let THSEAT=null;function thSeatGeo(){if(THSEAT)return THSEAT;const rr=(w,h,r,d,b)=>{const s=new THREE.Shape(),x=w/2;s.moveTo(-x,0);s.lineTo(x,0);s.lineTo(x,h-r);s.quadraticCurveTo(x,h,x-r,h);s.lineTo(-x+r,h);s.quadraticCurveTo(-x,h,-x,h-r);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:2})};
  const cu=rr(.39,.38,.12,.07,.03);cu.rotateX(-.32);cu.translate(0,.4,-.2);const bk=rr(.4,.55,.13,.05,.03);bk.rotateX(.2);bk.translate(0,.43,.06);
  const P=[rr(.45,.5,.08,.03,0)];P[0].rotateX(.2);P[0].translate(0,.36,.16);for(const s of[-1,1]){const a=new THREE.BoxGeometry(.05,.05,.4);a.translate(s*.245,.62,-.06);const l=new THREE.BoxGeometry(.045,.6,.24);l.translate(s*.245,.3,.03);P.push(a,l)}
  return THSEAT=[cu,bk,thMerge(P)]}
function thMerge(L){const a={position:[],normal:[],uv:[]};L.forEach(g=>{g=g.index?g.toNonIndexed():g;for(const k in a){const v=g.attributes[k].array;for(let i=0;i<v.length;i++)a[k].push(v[i])}});const o=new THREE.BufferGeometry();for(const k in a)o.setAttribute(k,new THREE.Float32BufferAttribute(a[k],k==='uv'?2:3));return o}
const thUv=(g,x,y)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*x,u.getY(i)*y);return g};   // 무늬를 실제 크기(m)로
function thDraw(t){TH_G.length=0;const nH=dyn.children.length;
  const {w,d,h}=S.venue,W=w/2,zP=thZP(t),zc=zP-t.arc,c=Object.assign({wall:'#7a4526',panel:'#6a4a38',trim:'#c08a3e',arch:'#d9c39a',floor:'#7d1420',upper:'#a4602a',seat:'#a83a22',ceil:'#c9a083',stage:'#c89b62'},t.colors),
    m=(k,o)=>M(new THREE.Color(k).getHex(),Object.assign({envMapIntensity:.14},o)),tm=(k,o)=>M(0xffffff,Object.assign({map:thTx(k),roughness:.85,envMapIntensity:.14},o)),dim=lwShow()?.3:1,lit=(mt,p)=>{mt[p].multiplyScalar(dim);TH_G.push([mt,p,mt[p].clone()]);if(TH_K!==1)mt[p].multiplyScalar(TH_K);return mt},FS={side:THREE.DoubleSide},wallM=tm('walnut',{roughness:.6}),panM=tm('fab'),trim=tm('oak',{roughness:.4,envMapIntensity:.3}),arch=tm('cap'),fanM=lit(tm('fan',{emissive:new THREE.Color(0xffffff),emissiveMap:thTx('fan'),roughness:1}),'emissive'),pil=m('#4a2015',{roughness:.8}),dark=m('#120d0c',{roughness:1}),stM=tm('maple',{roughness:.36,envMapIntensity:.3}),grp=(n,k)=>dyn.children.slice(n).forEach(o=>{if(o.isMesh)o.userData.thg=k}),balls=[],bulbs=()=>{if(!balls.length)return;const o=new THREE.InstancedMesh(new THREE.SphereGeometry(.11,8,6),lamp,balls.length),q=new THREE.Matrix4();balls.forEach((p,i)=>o.setMatrixAt(i,q.makeTranslation(p[0],p[1],p[2])));o.frustumCulled=false;dyn.add(o);balls.length=0},   // grp: 「입체」에서 무대를 가리면 묶음째 옅어진다(walk.js)
    lamp=lit(new THREE.MeshBasicMaterial({color:0xffe9c4,toneMapped:false}),'color'),halo=lit(new THREE.MeshBasicMaterial({map:thTx('glow'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55,toneMapped:false}),'color');
  const xm=u=>u<t.splay.u?t.splay.x+(W-t.splay.x)*Math.max(0,u)/Math.max(.1,t.splay.u):W;   // 그 깊이에서 옆벽까지
  const mesh=(pos,mt,sh=true,up=0)=>{const g=new THREE.BufferGeometry(),uv=[];for(let i=0;i<pos.length;i+=3){const x=pos[i],y=pos[i+1],z=pos[i+2];if(up)uv.push(Math.atan2(x,z-zc)*Math.hypot(x,z-zc)/up,y/up);else uv.push(x/2,z/2)}g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const o=new THREE.Mesh(g,mt);o.receiveShadow=sh;dyn.add(o);return o};
  const lim=R=>{let a=Math.asin(Math.min(1,W/R));for(let i=0;i<8;i++){const u=R*Math.cos(a)-t.arc;a=Math.asin(Math.min(1,xm(u)/R))}return a};
  const N=36,at=(R,k)=>{const a=lim(R)*(k/N*2-1);return [R*Math.sin(a),zc+R*Math.cos(a)]};
  // 두 반지름 사이의 띠(평면이든 세운 면이든). 위에서 볼 때 윗면이 앞면
  const strip=(p,Ra,ya,Rb,yb)=>{for(let k=0;k<N;k++){const a=at(Ra,k),b=at(Ra,k+1),e=at(Rb,k),f=at(Rb,k+1);p.push(a[0],ya,a[1],e[0],yb,e[1],b[0],ya,b[1],b[0],ya,b[1],e[0],yb,e[1],f[0],yb,f[1])}};
  const show=Math.max(1,Math.min(t.levels.length,t.show||5)),seats=[];
  const n0=dyn.children.length;t.levels.forEach((l,li)=>{if(li>=show||!l.rows.length)return;let n1=dyn.children.length;const rs=l.rows,A=t.arc,top=[],ris=[],bal=l.rail!==undefined,fst=rs[0],lst=rs[rs.length-1];
    let Ra=A+(bal?l.rail:Math.max(t.stage.front,fst[0]-2)),y0=bal?fst[1]:0;
    rs.forEach((r,i)=>{const Rn=i<rs.length-1?A+rs[i+1][0]-.5:A+l.back,Rs=i?A+r[0]-.5:Ra;if(r[1]>y0)strip(ris,Rs,y0,Rs,r[1]);strip(top,Rs,r[1]+.01,Rn,r[1]+.01);y0=r[1]});
    mesh(top,tm(li===2?'cork':'carpet',Object.assign({roughness:1},FS)));if(ris.length)mesh(ris,tm(li===2?'carpet':'walnut',Object.assign({roughness:1},FS)),true,2);
    {const ao=[];rs.forEach(r=>{const a=Math.asin(Math.min(.98,((r[4]/2+r[3]+r[2])*TH_PITCH+2*TH_AISLE)/(A+r[0]))),y=r[1]+.02;for(let k=0;k<N;k++){const p=q=>[Math.sin(q),Math.cos(q)],u=p(a*(k/N*2-1)),v=p(a*((k+1)/N*2-1)),R0=A+r[0]-.34,R1=A+r[0]+.42;ao.push(u[0]*R0,y,zc+u[1]*R0,u[0]*R1,y,zc+u[1]*R1,v[0]*R0,y,zc+v[1]*R0,v[0]*R0,y,zc+v[1]*R0,u[0]*R1,y,zc+u[1]*R1,v[0]*R1,y,zc+v[1]*R1)}});   // 의자 밑 그늘
      const o=mesh(ao,new THREE.MeshBasicMaterial({color:0x0a0303,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}),false);o.renderOrder=1}
    if(bal){const R=A+l.rail,p=[],q=[],s=[];strip(p,R,fst[1]-1.1,R,fst[1]+.4);strip(p,R+.18,fst[1],R+.18,fst[1]+.4);mesh(p,tm('oak',Object.assign({roughness:.45},FS)),true,1.6);for(let k=2;k<N-1;k+=2){const a=at(R-.1,k);balls.push([a[0],fst[1]-.1,a[1]])}
      {const pt=[];for(let k=0;k<=N;k++){const a=at(R+.06,k);pt.push(new THREE.Vector3(a[0],fst[1]+.8,a[1]))}dyn.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt),72,.035,6),m('#c79a4a',{metalness:.7,roughness:.3,envMapIntensity:.7})))}
      strip(q,R-.05,fst[1]+.4,R+.25,fst[1]+.4);strip(q,R-.05,fst[1]+.23,R-.05,fst[1]+.41);strip(q,R-.04,fst[1]-1.12,R-.04,fst[1]-.9);mesh(q,tm('oak',Object.assign({roughness:.35},FS)));
      const pv=t.levels[li-1],yb=Math.min(lst[1]-1,pv?pv.rows[pv.rows.length-1][1]+2.9:99);strip(s,R,fst[1]-1.1,A+l.back,Math.max(fst[1]-1,yb-.6));mesh(s,tm('plaster',Object.assign({roughness:1},FS)));   // 발코니 밑면
      const dots=[];for(const f of[.18,.5,.8])for(let k=2;k<N;k+=3){const Rr=R+(A+l.back-R)*f,a=at(Rr,k);dots.push([a[0],fst[1]-1.13+(Math.max(fst[1]-1,yb-.6)-fst[1]+1.1)*f-.02,a[1]])}thDots(dots,.11,lamp)}
    if(!bal)n1=dyn.children.length;   // 1층 바닥은 늘 그대로
    // 뒷벽(부채꼴)
    {const R=A+l.back,p=[],up=t.levels[li+1],ht=up&&li+1<show?lst[1]+2.4:li<t.levels.length-1?Math.min(h,lst[1]+4):Math.max(h,lst[1]+3);strip(p,R,lst[1],R,ht);mesh(p,tm('fab',{roughness:.9}),true,5);
      for(const k of[8,12,24,28]){const a=at(R-.08,k),an=Math.atan2(a[0],a[1]-zc);const g=new THREE.Group();g.position.set(a[0],lst[1],a[1]);g.rotation.y=an+Math.PI;dyn.add(g);box(1.9,2.3,.08,dark,0,1.15,0,g,false);box(2.1,.12,.12,trim,0,2.36,.02,g,false)}}
    if(l.ctrl){const [u0,u1,cw,ch]=l.ctrl,yb=thRowY(l,u0);box(cw,ch,u1-u0,panM,0,yb+ch/2,zP+(u0+u1)/2);const g=new THREE.Mesh(new THREE.PlaneGeometry(cw*.72,ch*.42),new THREE.MeshBasicMaterial({color:0x9fc4d8,toneMapped:false}));g.position.set(0,yb+ch*.62,zP+u0-.02);g.rotation.y=Math.PI;dyn.add(g)}
    bulbs();grp(n1,'lv'+li);
    // 좌석: 가운데(C) · 옆(B·D) · 바깥(A·E) 블록 사이에 통로. 'c'·'b' 줄은 출입 계단 자리를 비운다
    let wC=0;rs.forEach(r=>{const [u,y,na,nb,nc,ho]=r,R=A+u,put=s=>{const a=s/R;seats.push([R*Math.sin(a),y,zc+R*Math.cos(a),a,li])},blk=(s0,n,hole)=>{const len=n*TH_PITCH+(hole?TH_HOLE:0);for(let i=0;i<n;i++)put(s0+(i+.5)*TH_PITCH+(hole&&i>=n/2?TH_HOLE:0));return s0+len};
      const hc=ho.includes('c'),hb=ho.includes('b');if(nc)wC=nc*TH_PITCH+(hc?TH_HOLE:0);if(nc)blk(-wC/2,nc,hc);
      const s1=wC/2+TH_AISLE,e1=s1+nb*TH_PITCH+(hb?TH_HOLE:0),s2=e1+TH_AISLE;   // 오른쪽은 그대로, 왼쪽은 거울
      const from=seats.length;blk(s1,nb,hb);blk(s2,na,false);const to=seats.length;for(let i=from;i<to;i++){const q=seats[i];seats.push([-q[0],q[1],q[2],-q[3],li])}});
    const lb=label(`${l.name||'객석 '+(li+1)+'층'} ${thSeats(l).toLocaleString('en-US')}석`,0,lst[1]+3,zP+(fst[0]+lst[0])/2,.9);if(lb)lb.userData.thl=1});
  {const n=seats.length,[g0,g1,g2]=thSeatGeo(),sM=tm('seat',{roughness:1,envMapIntensity:.08}),cu=new THREE.InstancedMesh(g0.clone(),sM,Math.max(1,n)),bk=new THREE.InstancedMesh(g1.clone(),sM,Math.max(1,n)),sh=new THREE.InstancedMesh(g2.clone(),m('#17120f',{roughness:.55,envMapIntensity:.25}),Math.max(1,n));
    const mx=new THREE.Matrix4();seats.forEach((s,i)=>{mx.makeRotationY(s[3]);mx.setPosition(s[0],s[1],s[2]);cu.setMatrixAt(i,mx);bk.setMatrixAt(i,mx);sh.setMatrixAt(i,mx)});
    for(const o of[cu,bk,sh]){o.count=n;o.userData.seats=seats;o.frustumCulled=false;o.receiveShadow=true;dyn.add(o)}}
  UNDER.push(...dyn.children.slice(n0).filter(o=>!o.isSprite));   // 밑에서 올려다볼 때 객석을 통째로 투명하게(underShow)
  // 무대 바닥(앞이 둥근 앞무대까지) · 무대 뒤 벽
  const nT=dyn.children.length;{const q=t.stage,sp=new THREE.Shape(),Z=u=>-(zP+u);sp.moveTo(-W,d/2);sp.lineTo(W,d/2);sp.lineTo(W,Z(0));sp.lineTo(t.splay.x,Z(0));sp.lineTo(q.w/2,Z(q.edge));for(let i=1;i<24;i++){const k=1-i/12;sp.lineTo(k*q.w/2,Z(q.front-(q.front-q.edge)*k*k))}sp.lineTo(-q.w/2,Z(q.edge));sp.lineTo(-t.splay.x,Z(0));sp.lineTo(-W,Z(0));sp.closePath();
    const g=new THREE.Mesh(thUv(new THREE.ExtrudeGeometry(sp,{depth:Math.max(.05,q.h),bevelEnabled:false}),.22,.22),[stM,trim]);g.rotation.x=-Math.PI/2;g.receiveShadow=true;dyn.add(g);
    {const g=new THREE.Mesh(thUv(new THREE.PlaneGeometry(w,h),w/8,1),tm('back',{roughness:.9}));g.position.set(0,h/2,-d/2+.01);dyn.add(g);for(let i=0;i<5;i++)box(t.pros.w*1.05,.09,.09,m('#23262c',{roughness:.5}),0,q.h+t.pros.h*(.62+.09*i),-d/2+.8+i*1.7,dyn,false);
      const cM=tm('carpet',{roughness:1});for(const s of[-1,1]){const x=s*q.w*.2,k=x/(q.w/2),u=q.front-(q.front-q.edge)*k*k;for(let i=0;i<4;i++){const y=q.h*(4-i)/5,o=new THREE.Mesh(new THREE.CylinderGeometry(1.1+i*.34,1.1+i*.34,y,28,1,false,-Math.PI/2,Math.PI),cM);o.position.set(x,y/2,zP+u-.12);dyn.add(o)}}}   // 무대 뒤 회색 벽·장치봉 · 앞무대 반원 계단
    for(const s of[-1,1])wall(t.pros.z,h,dark,s*W,h/2,-d/2+t.pros.z/2,-s*Math.PI/2)}
  // 프로시니엄 벽 · 테두리 · 위쪽 반사판
  grp(nT,'stage');dyn.children.slice(nT).forEach(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry')o.userData.thx=1});
  const nP=dyn.children.length;{const P=t.pros,b0=t.stage.h,yT=b0+P.h,sx=t.splay.x+.6,sw=sx-P.w/2,pl=(a,b,mt,x,y,z)=>{const o=new THREE.Mesh(thUv(new THREE.PlaneGeometry(a,b),a/5,b/5),mt);o.position.set(x,y,z);o.receiveShadow=true;dyn.add(o)},bx=(a,b,e,mt,x,y,z)=>{const o=new THREE.Mesh(thUv(new THREE.BoxGeometry(a,b,e),Math.max(1,a/2),Math.max(1,b/2)),mt);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;dyn.add(o);return o};
    if(sw>0)for(const s of[-1,1]){pl(sw,h,panM,s*(P.w/2+sw/2),h/2,zP);if(sw>3.2){const x=s*(P.w/2+1.5+(sw-1.5)/2),gw=Math.min(1.9,sw-2);bx(gw+.3,3.9,.1,trim,x,b0+2.7,zP+.06).userData.thx=1;bx(gw,3.6,.12,m('#24211f',{roughness:.6}),x,b0+2.7,zP+.08).userData.thx=1;for(let i=0;i<4;i++)bx(gw,.07,.16,m('#6b5a4c'),x,b0+1.2+i*1,zP+.09).userData.thx=1}}
    pl(sx*2,h-yT,panM,0,(h+yT)/2,zP);
    for(let i=0;i<3;i++){const o=.22+i*.44,e=.35+i*.3;for(const s of[-1,1])bx(.44,P.h+o+.22,e,i===1?trim:wallM,s*(P.w/2+o),b0+(P.h+o+.22)/2,zP+e/2);bx(P.w+o*2+.44,.44,e,i===1?trim:wallM,0,yT+o,zP+e/2)}   // 세 겹 액자
    {const dy=h-yT,y0=yT+Math.max(1.2,dy*.118),hh=Math.max(1.2,Math.min(2.6,dy*.16)),a=P.w/2+2.7,z0=zP+1.3,z1=zP+2,q=[-a,y0,z0, a,y0,z0, a+1.25,y0+hh,z1, -a-1.25,y0+hh,z1],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,9,0,9,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();dyn.add(new THREE.Mesh(g,trim));bx(a*2,.12,.9,wallM,0,y0,zP+.45);bx(a*2+2.5,.12,2,trim,0,y0+hh,zP+1);
      for(let i=0;i<9;i++){const o=bx(.14,hh*.62,.1,dark,(i-4)*a*.235,y0+hh*.5,zP+1.68);o.rotation.x=Math.atan2(.7,hh);o.userData.thx=1}
      // 청동빛 반사판 2줄 × 3칸(위가 넓고 앞으로 기욺)
      const bM=lit(tm('bronze',{roughness:.42,metalness:.15,envMapIntensity:.4,emissive:new THREE.Color(0x5a4030),emissiveMap:thTx('bronze')}),'emissive'),yb=y0+hh+.25,rh=Math.max(1,Math.min(3.2,(h-yb-1.2)/2));for(let r=0;r<2;r++)for(let i=0;i<3;i++){const wb=(P.w*1.01+r*1.1)/3,wt=wb+.37,y=yb+r*rh,z=zP+1.5+r*.75,g=new THREE.BufferGeometry(),X=(k,v)=>(i-1.5+k)*v;g.setAttribute('position',new THREE.Float32BufferAttribute([X(0,wb),y,z,X(1,wb),y,z,X(1,wt),y+rh,z+.75,X(0,wt),y+rh,z+.75],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();dyn.add(new THREE.Mesh(g,bM))}
      bx(3.6,3.8,2,tm('walnut',{roughness:.7}),0,Math.min(h-2.2,yb+rh*2.1),zP+3);for(const s of[-1,1])bx(.04,2.4,.04,dark,s*.8,h-1.2,zP+3.3).userData.thx=1}
    thDots([-.38,-.13,.13,.38].map(k=>[k*P.w,yT+1.36,zP+.7]),.16,lamp)}
  // 옆벽: 무대 쪽 비스듬한 벽 + 곧은 벽. 기둥 사이마다 뾰족 아치 판과 작은 발코니
  grp(nP,'pros');for(const s of[-1,1]){const nS=dyn.children.length,line=(x0,u0,x1,u1)=>{const L=Math.hypot(x1-x0,u1-u0),nx=-(u1-u0)/L*s,nz=(x1-x0)/L,ry=Math.atan2(nx,nz);return {L,put:(a,y,g,mt,off)=>{const o=new THREE.Mesh(g,mt);o.position.set(s*(x0+(x1-x0)*a/L)+nx*off,y,zP+u0+(u1-u0)*a/L+nz*off);o.rotation.y=ry;o.receiveShadow=true;dyn.add(o);return o}}};
    const BG=(a,b,e)=>new THREE.BoxGeometry(a,b,e),PG=(a,b)=>new THREE.PlaneGeometry(a,b),AR=(bw,bh)=>{const g=new THREE.Shape(),k=Math.min(bh,bw*.8);g.moveTo(-bw/2,0);g.lineTo(bw/2,0);g.lineTo(bw/2,bh-k);g.quadraticCurveTo(bw/2*.9,bh-k*.35,0,bh);g.quadraticCurveTo(-bw/2*.9,bh-k*.35,-bw/2,bh-k);return new THREE.ShapeGeometry(g,10)};
    const bk=new Map(),add=(l,a,y,g,mt,off)=>{const o=l.put(a,y,g,mt,off);dyn.remove(o);o.updateMatrix();const q=g.index?g.toNonIndexed():g;q.applyMatrix4(o.matrix);if(!bk.has(mt))bk.set(mt,[]);bk.get(mt).push(q)},UB=(a,b,e,k=1.5)=>thUv(BG(a,b,e),Math.max(.4,a/k),Math.max(.4,b/k));
    const fan=(fw,fh)=>{const g=new THREE.Shape(),x=fw/2,i=x-.12;g.moveTo(-x,fh);g.lineTo(-x,0);g.lineTo(-i,0);g.quadraticCurveTo(-i*.92,fh*.52,0,fh*.74);g.quadraticCurveTo(i*.92,fh*.52,i,0);g.lineTo(x,0);g.lineTo(x,fh);g.closePath();const o=new THREE.ShapeGeometry(g,8),u=o.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)/fw+.5,u.getY(k)/fh);return o};
    const wedge=(ww,wh)=>{const g=new THREE.ConeGeometry(Math.SQRT1_2,1,4,1,true);g.rotateY(Math.PI/4);g.rotateX(Math.PI/2);g.scale(ww,wh,.7);return g};
    const bay=(l,a0,a1,yb,boxes)=>{const bw=a1-a0,mid=(a0+a1)/2,top=h-.6,fh=Math.max(1.4,Math.min(4.4,(top-yb)*.3)),ys=top-fh,hw=bw/2-.3;
      add(l,mid,(yb+top)/2,thUv(PG(bw,top-yb),bw/4.6,(top-yb)/8),panM,.05);add(l,mid,h-.3,BG(bw,.6,.5),dark,.25);
      for(const q of[-1,1]){const x=mid+q*bw/4;add(l,x,ys,fan(hw,fh),fanM,.5);if(!boxes.length&&ys-yb>4){const y=yb+(ys-yb)*.45;add(l,x,y,wedge(hw,1.5),trim,.4);add(l,x,y+.85,UB(hw,.14,.5),trim,.25);add(l,x,y-.85,UB(hw,.14,.5),trim,.25)}}
      for(const a of[a0+.18,mid,a1-.18]){const g=Math.min(1.8,h/15);add(l,a,(yb+ys)/2,UB(.3*g,ys-yb,.42),wallM,.3);for(const q of[-1,1])add(l,a+q*.19*g,(yb+ys)/2,UB(.08*g,ys-yb,.5),trim,.3);add(l,a,ys-.35*g,new THREE.CylinderGeometry(.46*g,.27*g,.95*g,8),arch,.42);add(l,a,ys+.16*g,UB(.95*g,.14*g,.8),arch,.4)}   // 가는 기둥과 조각 기둥머리
      add(l,a1,h/2,BG(.5,h,.5),pil,.16);
      boxes.forEach(y=>{add(l,mid,y+1.75,PG(bw-.7,1.7),dark,.14);add(l,mid,y+.42,UB(bw-.7,.8,1.1),wallM,.6);for(const [yy,r] of[[.9,.2],[-.02,.15]]){const g=new THREE.CylinderGeometry(r,r,bw-.6,10);g.rotateZ(Math.PI/2);add(l,mid,y+yy,g,trim,1.15)}   // 둥근 나무 난간의 박스석
        for(const q of[-.28,0,.28]){const o=l.put(mid+q*bw,y+.42,PG(.1,.1),dark,1.24);dyn.remove(o);balls.push([o.position.x,o.position.y,o.position.z])}})};
    const sp=line(t.splay.x,0,W,t.splay.u);sp.put(sp.L/2,h/2,thUv(PG(sp.L,h),sp.L/5,h/5),panM,0).userData.thk=1;
    {const ow=Math.min(7,sp.L*.42),oh=t.pros.h*.78,a=ow/2+1.1,y=t.stage.h;sp.put(a,y+oh/2,PG(ow,oh),dark,.06);sp.put(a-ow*.2,y+oh*.42,PG(ow*.6,oh*.84),m('#8d8f92',{roughness:1}),.08);sp.put(a+ow*.3,y+oh*.42,PG(ow*.4,oh*.84),m('#6d4a34',{roughness:1}),.08);for(let i=0;i<6;i++){const g=new THREE.CylinderGeometry(ow/11,ow/11,1.3,8);sp.put(a+(i-2.5)*ow/6,y+oh-.65+(i%2)*.12,g,m('#4a0d16',{roughness:1}),.2)}for(const q of[-1,1])sp.put(a+q*(ow/2+.3),y+oh/2,UB(.6,oh+.6,.5),trim,.2);sp.put(a,y+oh+.45,UB(ow+1.4,.9,.7),trim,.3);   // 옆 무대 입구
      bay(sp,.6,.6+ow+1,y+oh+1.2,[]);bay(sp,1.6+ow,sp.L-.3,3.2,[5.4,8.8,12.2].filter(v=>v<h-6))}
    const le=t.levels[t.levels.length-1],uE=t.levels.reduce((a,l)=>Math.max(a,l.back),t.splay.u+1),st=line(W,t.splay.u,W,uE),uR=(le.rail||t.splay.u)-6-t.splay.u;st.put(st.L/2,h/2,thUv(PG(st.L,h),st.L/5,h/5),panM,0).userData.thk=1;
    const nb=Math.max(1,Math.round(st.L/5)),bl=st.L/nb;for(let i=0;i<nb;i++){const u=t.splay.u+bl*(i+.5),yS=Math.max(3.2,...t.levels.map(l=>{const r=l.rows.filter(r=>r[0]<=u+3);return r.length&&(l.rail===undefined||l.rail<u+4)?r[r.length-1][1]+2:0}));if(h-yS>4)bay(st,bl*i+.1,bl*(i+1)-.1,yS,bl*i<uR?[yS+1.6,yS+5].filter(v=>v<h-6):[])}
    bk.forEach((L,mt)=>{const o=new THREE.Mesh(thMerge(L),mt);o.receiveShadow=true;dyn.add(o)});bulbs();grp(nS,'side'+s);dyn.children.slice(nS).forEach(o=>{if(!o.userData.thk)o.userData.thx=1})}   // thx = 실사(photo3d.js)에서 숨기는 잔 장식 — 사진에 이미 있어 겹치면 조각나 보인다
  const nC=dyn.children.length;
  // 천장(아래에서 볼 때만 보임) · 돔 조명 · 매입등
  {const D=t.dome,uE=d-t.pros.z,cs=new THREE.Shape(),dots=[],R=D?D.r*1.12:0;const lr=t.levels[t.levels.length-1],yR=lr.rows.length?Math.max(h,lr.rows[lr.rows.length-1][1]+3):h,uF=yR>h+.1&&lr.rail?Math.min(uE-1,lr.rail+1.2):uE;cs.moveTo(-W,-uF);cs.lineTo(W,-uF);cs.lineTo(W,0);cs.lineTo(-W,0);cs.closePath();if(D){const o=new THREE.Path();o.absarc(0,-D.u,R,0,Math.PI*2,true);cs.holes.push(o)}
    const cg=new THREE.ShapeGeometry(cs,64);thUv(cg,.12,.12);const cl=new THREE.Mesh(cg,tm('plaster',{roughness:1,side:THREE.BackSide}));cl.rotation.x=-Math.PI/2;cl.position.set(0,h,zP);dyn.add(cl);
    const yC=u=>u<=uF?h:h+(yR-h)*(u-uF)/(lr.back-uF);if(uF<uE){const a=zP+uF,b=zP+uE,y=yC(uE);mesh([-W,h,a,W,h,a,-W,y,b,W,h,a,W,y,b,-W,y,b],tm('plaster',{roughness:1,side:THREE.DoubleSide}));for(const s of[-1,1])mesh([s*W,h-.1,a,s*W,h-.1,b,s*W,y,b],tm('fab',{side:THREE.DoubleSide}),true,5)}   // 맨 위층 객석을 따라 뒤로 높아지는 천장

    for(let u=3;u<uE-1;u+=4)for(let x=-W+3.4;x<=W-3.3;x+=(w-6.8)/6){if(D&&Math.hypot(x,u-D.u)<R+1)continue;const y=yC(u)-.05;dots.push([x-.22,y,zP+u],[x+.22,y,zP+u+.16])}
    const le=t.levels[t.levels.length-1];for(const f of[.45,.62,.8])for(let k=2;k<N-1;k++){const a=at(t.arc+(le.rail||10)+(le.back-(le.rail||10))*f,k);dots.push([a[0],yC(a[1]-zP)-.06,a[1]])}   // 짝지은 매입등 · 뒤쪽 줄 조명
    thDots(dots,.1,lamp);thDots(dots.map(p=>[p[0],p[1]-.03,p[2]]),.85,halo,true);dyn.children[dyn.children.length-1].userData.thx=1;
    if(D){const z=zP+D.u,up=.9,add=(g,mt,y)=>{const o=new THREE.Mesh(g,mt);o.position.set(0,y,z);dyn.add(o);return o},dM=lit(new THREE.MeshBasicMaterial({map:thTx('dome'),color:new THREE.Color(.92,.86,.76),toneMapped:false}),'color');
      const f=add(new THREE.CircleGeometry(R,72),dM,h+up);f.rotation.x=Math.PI/2;f.rotation.z=Math.PI;add(new THREE.CylinderGeometry(R,R,up,72,1,true),m('#d8c8ae',{side:THREE.BackSide,roughness:1}),h+up/2);
      const ring=add(new THREE.TorusGeometry(R+.12,.24,8,80),m('#d6c3a4',{roughness:.8}),h-.02);ring.rotation.x=Math.PI/2;
      const bw=lit(new THREE.MeshBasicMaterial({map:thTx('bowl'),color:new THREE.Color(1,.96,.88),toneMapped:false}),'color'),r=D.r*.41,gl=add(new THREE.SphereGeometry(r,48,12,0,Math.PI*2,Math.PI/2,Math.PI/2),bw,h-.35);gl.scale.y=.5;
      const rim=add(new THREE.TorusGeometry(r,.07,6,60),m('#b48a4a',{metalness:.6,roughness:.35,envMapIntensity:.6}),h-.35);rim.rotation.x=Math.PI/2;
      const L=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2,b=(i+.5)/16*Math.PI*2,q=(i+1)/16*Math.PI*2;for(const e of[a,q])L.push(Math.sin(e)*r,h-.35,z+Math.cos(e)*r,Math.sin(b)*r*1.28,h+.25,z+Math.cos(b)*r*1.28)}
      const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(L,3));dyn.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x6e5a38})))}}
  grp(nC,'ceil');
  // 객석 조명(따뜻한 빛) — 「공연장 (어둡게)」이면 줄인다
  {const k=lwShow()?.22:1,le=t.levels[t.levels.length-1],pl=(x,y,u,i,r,q=0xffc58a)=>{const l=new THREE.PointLight(q,i*k,r,1.5);l.position.set(x,y,zP+u);dyn.add(l)};pl(0,h-5,t.dome?t.dome.u:15,.82,62,0xffcf9c);for(const s of[-1,1]){pl(s*(W-6),h*.66,t.splay.u*.7,.62,24);pl(s*(W-6),h*.6,t.splay.u+14,.46,26)}pl(0,t.stage.h+t.pros.h*.8,1.5,.42,22,0xffe6c8);pl(0,h-2,(le.rail||le.back*.7)*.9,.42,36)}
  for(const o of dyn.children.slice(nH)){o.userData.thh=1;if(o.material===lamp)o.userData.thx=1}if(window.PHOTO3D)PHOTO3D.built(t);
}
function thSeatBox(t){const rs=t.levels[0].rows,u0=rs[0][0],u1=rs[rs.length-1][0]+.4,zP=thZP(t),x=Math.max(...rs.map(r=>(r[4]/2+r[3]+r[2])*TH_PITCH+2*TH_AISLE));return new THREE.Box3(new THREE.Vector3(-x,0,zP+u0-.3),new THREE.Vector3(x,1,zP+u1))}   // 1층 객석이 차지한 자리(치수선)
function thDots(P,r,mt,pl){if(!P.length)return;const o=new THREE.InstancedMesh(pl?new THREE.PlaneGeometry(r*2,r*2):new THREE.CircleGeometry(r,12),mt,P.length),m=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)),s=new THREE.Vector3(1,1,1);P.forEach((p,i)=>o.setMatrixAt(i,m.compose(new THREE.Vector3(p[0],p[1],p[2]),q,s)));o.frustumCulled=false;dyn.add(o)}
function thRowY(l,u){let y=l.rows[0][1];for(const r of l.rows)if(u>=r[0]-.5)y=r[1];return y}
// 「입체」: 맨 위층 객석에서 무대를 내려다보는 자리
function thView(t,asp){const l=t.levels[Math.min(t.levels.length,t.show||5)-1],r=l.rows[Math.min(l.rows.length-1,Math.floor(l.rows.length*.55))],zP=thZP(t);camera.fov=asp<1?72:58;camera.position.set(0,Math.min(S.venue.h-1.2,r[1]+2.6),zP+r[0]);controls.target.set(0,t.stage.h+t.pros.h*.42,zP)}
function thStageView(t,asp){camera.fov=46;const q=Math.max(1,1.5/asp);camera.position.set(0,thFloor(t,0,G.frontZ+12*q)+3.2,G.frontZ+12*q);controls.target.set(0,t.stage.h+3,thZP(t)-2)}
function thPanelHtml(){const t=thGet();if(!t)return '';return `<div class="note" style="margin-top:8px"><b>공연장 구조</b> · 고정석 ${thTotal(t).toLocaleString('en-US')}석<br>${t.levels.map(l=>`${esc(l.name)} ${thSeats(l).toLocaleString('en-US')}석`).join(' · ')}<br>프로시니엄 ${t.pros.w} × ${t.pros.h}m · 무대 높이 ${t.stage.h}m</div>${t.levels.length>1?`<label style="margin-top:6px">객석 몇 층까지 보기<select data-p="venue.theater.show">${t.levels.map((l,i)=>`<option value="${i+1}" ${Math.min(t.levels.length,t.show||5)===i+1?'selected':''}>${i?`${i+1}층까지`:'1층만'}</option>`).join('')}</select></label>`:''}`}
// 공연장을 새로 골랐을 때: 네모 홀용 무대·의자를 걷고 공연장 무대에 맞는 기본 배치
function thLayout(){const t=thGet();if(!t)return;const w=r2(Math.min(14,Math.floor(t.pros.w*.58)));S.tiers.forEach(q=>{q.cols=0});S.leds=[];S.rigs=[];S.items=[];S.lights=[];S.fx=[];S.consoles=[];S.people=[{role:'사회자',mode:'podw',x:r2(-t.pros.w*.36),tw:1800},{role:'발표자',mode:'stand',x:0,tw:1800}];
  S.presenter=Object.assign(S.presenter||{},{mode:'stand',dist:r2(t.pros.z-5+t.stage.edge)});Object.assign(S.screen,{kind:'c55',cw:w,h:Math.min(6,Math.round(t.pros.h*.55*2)/2),off:5,x:0,z:0,lift:1,sup:'none'});S.seats.rows=0;S.pa={n:0,sub:0};S.ledview='title';
  const fr=newFrame('layher',0,0);S.rigs.push(Object.assign(fr,{x:0,rot:0,bays:Math.max(1,Math.ceil(w/fr.bay)),lifts:Math.ceil((S.screen.h+1)/(+fr.lift||2)),deps:2,stuck:1,z:r2(-S.venue.d/2+S.screen.off-.1-(+fr.dep||1.09)-thZP(t)-t.stage.front)}));
  const rs=t.levels[0].rows,md=rs[Math.floor(rs.length/2)][0]-t.stage.front-1.6;S.cams=[['CAM 1',0,md,11.5],['CAM 2',-r2(t.splay.x*.75),4,11.5],['CAM 3',r2(t.splay.x*.75),4,11.5]].map(([name,x,dist,f])=>({name,x,dist:r2(dist),h:1.7,lens:'xa20',f,ext:0,shot:''}));S.cams[0].who=1}
