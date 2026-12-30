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
function thDraw(t){
  const {w,d,h}=S.venue,W=w/2,zP=thZP(t),zc=zP-t.arc,c=Object.assign({wall:'#7a4526',panel:'#6a4a38',trim:'#c08a3e',arch:'#d9c39a',floor:'#7d1420',upper:'#a4602a',seat:'#a83a22',ceil:'#c9a083',stage:'#c89b62'},t.colors),
    m=(k,o)=>M(new THREE.Color(k).getHex(),o),FS={side:THREE.DoubleSide},wallM=m(c.wall,{roughness:.7}),panM=m(c.panel,{roughness:.75}),trim=m(c.trim,{roughness:.42,metalness:.25}),arch=m(c.arch,{roughness:.8}),dark=m('#120d0c',{roughness:1}),stM=m(c.stage,{roughness:.38}),lamp=new THREE.MeshBasicMaterial({color:0xffe2ae,toneMapped:false});
  const xm=u=>u<t.splay.u?t.splay.x+(W-t.splay.x)*Math.max(0,u)/Math.max(.1,t.splay.u):W;   // 그 깊이에서 옆벽까지
  const mesh=(pos,mt,sh=true)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();const o=new THREE.Mesh(g,mt);o.receiveShadow=sh;dyn.add(o);return o};
  const lim=R=>{let a=Math.asin(Math.min(1,W/R));for(let i=0;i<8;i++){const u=R*Math.cos(a)-t.arc;a=Math.asin(Math.min(1,xm(u)/R))}return a};
  const N=36,at=(R,k)=>{const a=lim(R)*(k/N*2-1);return [R*Math.sin(a),zc+R*Math.cos(a)]};
  // 두 반지름 사이의 띠(평면이든 세운 면이든). 위에서 볼 때 윗면이 앞면
  const strip=(p,Ra,ya,Rb,yb)=>{for(let k=0;k<N;k++){const a=at(Ra,k),b=at(Ra,k+1),e=at(Rb,k),f=at(Rb,k+1);p.push(a[0],ya,a[1],e[0],yb,e[1],b[0],ya,b[1],b[0],ya,b[1],e[0],yb,e[1],f[0],yb,f[1])}};
  const show=Math.max(1,Math.min(t.levels.length,t.show||5)),seats=[];
  const n0=dyn.children.length;t.levels.forEach((l,li)=>{if(li>=show||!l.rows.length)return;const rs=l.rows,A=t.arc,top=[],ris=[],bal=l.rail!==undefined,fst=rs[0],lst=rs[rs.length-1];
    let Ra=A+(bal?l.rail:Math.max(t.stage.front,fst[0]-2)),y0=bal?fst[1]:0;
    rs.forEach((r,i)=>{const Rn=i<rs.length-1?A+rs[i+1][0]-.5:A+l.back,Rs=i?A+r[0]-.5:Ra;if(r[1]>y0)strip(ris,Rs,y0,Rs,r[1]);strip(top,Rs,r[1]+.01,Rn,r[1]+.01);y0=r[1]});
    mesh(top,m(li===2?c.upper:c.floor,Object.assign({roughness:.95},FS)));if(ris.length)mesh(ris,m(li===2?c.floor:c.upper,Object.assign({roughness:.9},FS)));
    if(bal){const R=A+l.rail,p=[],q=[],s=[];strip(p,R,fst[1]-1.1,R,fst[1]+.85);strip(p,R+.18,fst[1],R+.18,fst[1]+.85);mesh(p,m(c.wall,Object.assign({roughness:.55},FS)));
      strip(q,R-.05,fst[1]+.85,R+.25,fst[1]+.85);strip(q,R-.05,fst[1]+.68,R-.05,fst[1]+.86);strip(q,R-.04,fst[1]-1.12,R-.04,fst[1]-.9);mesh(q,m(c.trim,Object.assign({roughness:.35,metalness:.3},FS)));
      const yb=lst[1]-1;strip(s,R,fst[1]-1.1,A+l.back,Math.max(fst[1]-1,yb-.6));mesh(s,m('#a98a78',Object.assign({roughness:1},FS)));   // 발코니 밑면
      const dots=[];for(const f of[.18,.5,.8])for(let k=2;k<N;k+=3){const Rr=R+(A+l.back-R)*f,a=at(Rr,k);dots.push([a[0],fst[1]-1.13+(Math.max(fst[1]-1,yb-.6)-fst[1]+1.1)*f-.02,a[1]])}thDots(dots,.11,lamp)}
    // 뒷벽(부채꼴)
    {const R=A+l.back,p=[],up=t.levels[li+1],ht=up&&li+1<show?Math.min(h,Math.max(lst[1]+2.6,up.rows[0][1]+Math.max(0,l.back-up.rail)*.38-1.4)):Math.min(h,li<t.levels.length-1?lst[1]+4:h);strip(p,R,lst[1],R,ht);mesh(p,m(c.panel,{roughness:.8}));
      for(const k of[8,12,24,28]){const a=at(R-.08,k),an=Math.atan2(a[0],a[1]-zc);const g=new THREE.Group();g.position.set(a[0],lst[1],a[1]);g.rotation.y=an+Math.PI;dyn.add(g);box(1.9,2.3,.08,dark,0,1.15,0,g,false);box(2.1,.12,.12,trim,0,2.36,.02,g,false)}}
    if(l.ctrl){const [u0,u1,cw,ch]=l.ctrl,yb=thRowY(l,u0);box(cw,ch,u1-u0,panM,0,yb+ch/2,zP+(u0+u1)/2);const g=new THREE.Mesh(new THREE.PlaneGeometry(cw*.72,ch*.42),new THREE.MeshBasicMaterial({color:0x9fc4d8,toneMapped:false}));g.position.set(0,yb+ch*.62,zP+u0-.02);g.rotation.y=Math.PI;dyn.add(g)}
    // 좌석: 가운데(C) · 옆(B·D) · 바깥(A·E) 블록 사이에 통로. 'c'·'b' 줄은 출입 계단 자리를 비운다
    let wC=0;rs.forEach(r=>{const [u,y,na,nb,nc,ho]=r,R=A+u,put=s=>{const a=s/R;seats.push([R*Math.sin(a),y,zc+R*Math.cos(a),a])},blk=(s0,n,hole)=>{const len=n*TH_PITCH+(hole?TH_HOLE:0);for(let i=0;i<n;i++)put(s0+(i+.5)*TH_PITCH+(hole&&i>=n/2?TH_HOLE:0));return s0+len};
      const hc=ho.includes('c'),hb=ho.includes('b');if(nc)wC=nc*TH_PITCH+(hc?TH_HOLE:0);if(nc)blk(-wC/2,nc,hc);
      const s1=wC/2+TH_AISLE,e1=s1+nb*TH_PITCH+(hb?TH_HOLE:0),s2=e1+TH_AISLE;   // 오른쪽은 그대로, 왼쪽은 거울
      const from=seats.length;blk(s1,nb,hb);blk(s2,na,false);const to=seats.length;for(let i=from;i<to;i++){const q=seats[i];seats.push([-q[0],q[1],q[2],-q[3]])}});
    const lb=label(`${l.name||'객석 '+(li+1)+'층'} ${thSeats(l).toLocaleString('en-US')}석`,0,lst[1]+3,zP+(fst[0]+lst[0])/2,.9);if(lb)lb.userData.thl=1});
  {const n=seats.length,cu=new THREE.InstancedMesh(new THREE.BoxGeometry(.45,.13,.44),m(c.seat,{roughness:.95}),Math.max(1,n)),bk=new THREE.InstancedMesh(new THREE.BoxGeometry(.45,.56,.1),m(c.seat,{roughness:.95}),Math.max(1,n)),sh=new THREE.InstancedMesh(new THREE.BoxGeometry(.48,.5,.05),dark,Math.max(1,n));
    const mx=new THREE.Matrix4(),lo=new THREE.Matrix4(),tl=new THREE.Matrix4().makeRotationX(.16);seats.forEach((s,i)=>{mx.makeRotationY(s[3]);mx.setPosition(s[0],s[1],s[2]);cu.setMatrixAt(i,lo.makeTranslation(0,.43,-.06).premultiply(mx));bk.setMatrixAt(i,lo.makeTranslation(0,.74,.2).multiply(tl).premultiply(mx));sh.setMatrixAt(i,lo.makeTranslation(0,.62,.27).multiply(tl).premultiply(mx))});
    for(const o of[cu,bk,sh]){o.count=n;o.userData.seats=seats;o.frustumCulled=false;o.receiveShadow=true;dyn.add(o)}}
  UNDER.push(...dyn.children.slice(n0).filter(o=>!o.isSprite));   // 밑에서 올려다볼 때 객석을 통째로 투명하게(underShow)
  // 무대 바닥(앞이 둥근 앞무대까지) · 무대 뒤 벽
  {const q=t.stage,sp=new THREE.Shape(),Z=u=>-(zP+u);sp.moveTo(-W,d/2);sp.lineTo(W,d/2);sp.lineTo(W,Z(0));sp.lineTo(t.splay.x,Z(0));sp.lineTo(q.w/2,Z(q.edge));for(let i=1;i<24;i++){const k=1-i/12;sp.lineTo(k*q.w/2,Z(q.front-(q.front-q.edge)*k*k))}sp.lineTo(-q.w/2,Z(q.edge));sp.lineTo(-t.splay.x,Z(0));sp.lineTo(-W,Z(0));sp.closePath();
    const g=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:Math.max(.05,q.h),bevelEnabled:false}),stM);g.rotation.x=-Math.PI/2;g.receiveShadow=true;dyn.add(g);
    wall(w,h,dark,0,h/2,-d/2+.01,0);for(const s of[-1,1])wall(t.pros.z,h,dark,s*W,h/2,-d/2+t.pros.z/2,-s*Math.PI/2)}
  // 프로시니엄 벽 · 테두리 · 위쪽 반사판
  {const P=t.pros,yT=t.stage.h+P.h,sx=t.splay.x+.6,sw=sx-P.w/2;if(sw>0)for(const s of[-1,1])wall(sw,h,wallM,s*(P.w/2+sw/2),h/2,zP,0);wall(sx*2,h-yT,wallM,0,(h+yT)/2,zP,0);
    for(const s of[-1,1]){box(.7,P.h+.5,.7,trim,s*(P.w/2+.35),t.stage.h+P.h/2,zP+.2,dyn,false);box(.25,P.h,.9,panM,s*(P.w/2-.05),t.stage.h+P.h/2,zP+.1,dyn,false)}
    box(P.w+3.4,1.1,1.6,trim,0,yT+.55,zP+.8,dyn,false);box(P.w+.2,.5,.5,panM,0,yT-.2,zP+.3,dyn,false);
    const rm=m('#9a5a33',{roughness:.45,metalness:.2}),rh=Math.max(1,(h-yT)*.32);for(let i=0;i<2;i++){const o=box(P.w*(.86-.05*i),rh,.25,rm,0,yT+1.9+rh*(.5+i*1.12),zP+1.3+i*.9,dyn,false);o.rotation.x=.42}
    thDots([-.38,-.13,.13,.38].map(k=>[k*P.w,yT-.02,zP+1.2]),.16,lamp)}
  // 옆벽: 무대 쪽 비스듬한 벽 + 곧은 벽. 기둥 사이마다 뾰족 아치 판과 작은 발코니
  for(const s of[-1,1]){const line=(x0,u0,x1,u1)=>{const L=Math.hypot(x1-x0,u1-u0),nx=-(u1-u0)/L*s,nz=(x1-x0)/L,ry=Math.atan2(nx,nz);return {L,put:(a,y,g,mt,off)=>{const o=new THREE.Mesh(g,mt);o.position.set(s*(x0+(x1-x0)*a/L)+nx*off,y,zP+u0+(u1-u0)*a/L+nz*off);o.rotation.y=ry;o.receiveShadow=true;dyn.add(o);return o}}};
    const BG=(a,b,e)=>new THREE.BoxGeometry(a,b,e),PG=(a,b)=>new THREE.PlaneGeometry(a,b),AR=(bw,bh)=>{const g=new THREE.Shape(),k=Math.min(bh,bw*.8);g.moveTo(-bw/2,0);g.lineTo(bw/2,0);g.lineTo(bw/2,bh-k);g.quadraticCurveTo(bw/2*.9,bh-k*.35,0,bh);g.quadraticCurveTo(-bw/2*.9,bh-k*.35,-bw/2,bh-k);return new THREE.ShapeGeometry(g,10)};
    const bay=(l,a0,a1,yb,boxes)=>{const bw=a1-a0,mid=(a0+a1)/2,top=h-.5;l.put(mid,yb,AR(bw-.5,top-yb),arch,.05);for(const q of[-1,1])l.put(mid+q*bw*.215,yb,AR(bw*.36,top-yb-1.6),panM,.09);l.put(mid,yb+(top-yb)*.35,BG(.16,(top-yb)*.7,.16),trim,.12);
      l.put(a1,h/2,BG(.62,h,.62),wallM,.2);l.put(a1,h/2-1.5,BG(.22,h-3,.22),trim,.55);l.put(a1,h-3,BG(1,.9,1),arch,.3);
      boxes.forEach(y=>{l.put(mid,y+1.9,PG(bw-1,1.9),dark,.14);l.put(mid,y+.45,BG(bw-.6,1,1.2),panM,.6);l.put(mid,y+1,BG(bw-.45,.16,1.35),trim,.62);l.put(mid,y-.08,BG(bw-.45,.12,1.35),trim,.62)})};
    const sp=line(t.splay.x,0,W,t.splay.u);sp.put(sp.L/2,h/2,PG(sp.L,h),wallM,0);
    {const ow=Math.min(7,sp.L*.42),oh=t.pros.h*.78,a=ow/2+1.1,y=t.stage.h;sp.put(a,y+oh/2,PG(ow,oh),dark,.06);sp.put(a,y+oh*.4,PG(ow-.6,oh*.8),m('#8f8a88',{roughness:1}),.08);sp.put(a,y+oh-.6,PG(ow,1.2),m('#5a0f18',{roughness:1}),.1);for(const q of[-1,1])sp.put(a+q*(ow/2+.3),y+oh/2,BG(.6,oh+.6,.5),trim,.2);sp.put(a,y+oh+.45,BG(ow+1.4,.9,.7),trim,.3);   // 옆 무대 입구
      bay(sp,.6,.6+ow+1,y+oh+1.2,[]);bay(sp,1.6+ow,sp.L-.3,3.2,[5.4,8.8,12.2].filter(v=>v<h-6))}
    const le=t.levels[t.levels.length-1],uE=t.levels.reduce((a,l)=>Math.max(a,l.back),t.splay.u+1),st=line(W,t.splay.u,W,uE),uR=(le.rail||t.splay.u)-6-t.splay.u;st.put(st.L/2,h/2,PG(st.L,h),wallM,0);
    const nb=Math.max(1,Math.round(st.L/5)),bl=st.L/nb;for(let i=0;i<nb;i++){const u=t.splay.u+bl*(i+.5),yS=Math.max(3.2,...t.levels.map(l=>{const r=l.rows.filter(r=>r[0]<=u+3);return r.length&&(l.rail===undefined||l.rail<u+4)?r[r.length-1][1]+2:0}));if(h-yS>4)bay(st,bl*i+.1,bl*(i+1)-.1,yS,bl*i<uR?[yS+1.6,yS+5].filter(v=>v<h-6):[])}}
  // 천장(아래에서 볼 때만 보임) · 돔 조명 · 매입등
  {const cM=m(c.ceil,{roughness:1}),cl=new THREE.Mesh(new THREE.PlaneGeometry(w,d-t.pros.z),cM);cl.rotation.x=Math.PI/2;cl.position.set(0,h,zP+(d-t.pros.z)/2);dyn.add(cl);const dots=[],D=t.dome;
    const uE=d-t.pros.z;for(let u=3;u<uE-1;u+=3.2)for(let x=-W+3;x<=W-2.9;x+=(w-6)/8){if(D&&Math.hypot(x,u-D.u)<D.r+.8)continue;dots.push([x,h-.04,zP+u])}thDots(dots,.13,lamp);
    if(D){const z=zP+D.u,ring=(a,b,mt,y)=>{const o=new THREE.Mesh(new THREE.RingGeometry(a,b,64),mt);o.rotation.x=Math.PI/2;o.position.set(0,h-y,z);dyn.add(o);return o},R=D.r;
      ring(0,R,m('#e4d3b8',{roughness:1}),.05);ring(R*.96,R*1.04,trim,.08);ring(R*.66,R*.7,trim,.09);ring(R*.42,R*.46,trim,.1);for(let i=0;i<24;i++){const a=i/24*Math.PI*2,b=box(.12,.08,R*.5,trim,Math.sin(a)*R*.7,h-.12,z+Math.cos(a)*R*.7,dyn,false);b.rotation.y=a}
      const gl=new THREE.Mesh(new THREE.SphereGeometry(R*.4,36,12,0,Math.PI*2,Math.PI/2,Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe9c4,toneMapped:false}));gl.scale.y=.42;gl.position.set(0,h-.1,z);dyn.add(gl)}}
  // 객석 조명(따뜻한 빛) — 「공연장 (어둡게)」이면 줄인다
  {const k=lwShow()?.22:1,pl=(x,y,u,i,r)=>{const l=new THREE.PointLight(0xffc98e,i*k,r,1.3);l.position.set(x,y,zP+u);dyn.add(l)};pl(0,h-4,(t.dome?t.dome.u:15),.8,60);for(const s of[-1,1])pl(s*W*.5,h*.45,9,.42,38);pl(0,h-3,t.levels[t.levels.length-1].back*.8,.36,40)}
}
function thSeatBox(t){const rs=t.levels[0].rows,u0=rs[0][0],u1=rs[rs.length-1][0]+.4,zP=thZP(t),x=Math.max(...rs.map(r=>(r[4]/2+r[3]+r[2])*TH_PITCH+2*TH_AISLE));return new THREE.Box3(new THREE.Vector3(-x,0,zP+u0-.3),new THREE.Vector3(x,1,zP+u1))}   // 1층 객석이 차지한 자리(치수선)
function thDots(P,r,mt){if(!P.length)return;const o=new THREE.InstancedMesh(new THREE.CircleGeometry(r,12),mt,P.length),m=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)),s=new THREE.Vector3(1,1,1);P.forEach((p,i)=>o.setMatrixAt(i,m.compose(new THREE.Vector3(p[0],p[1],p[2]),q,s)));o.frustumCulled=false;dyn.add(o)}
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
