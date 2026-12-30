// 화면 배치(2026-12-11): 길던 왼쪽 칸을 주제별 탭 8개로, 위쪽 단추는 「보기 · 카메라 · 놓기/AI/더보기 · 공유」로 묶는다. 모양은 ui.css
// 왼쪽 칸은 index.html 의 panel() 이 다시 그릴 때마다 uiPanel() 이 h2 단위로 접어 넣는다 — 새 h2 를 만들면 아래 표에 data-sec(또는 제목 글자)을 더한다(없으면 「행사」)
const UITABS=[['event','행사 · 공간','M7 3v3M17 3v3M4 8h16M5 5h14v15H5z'],['stage','무대 · 음향','M3 17l9 4 9-4M3 13l9 4 9-4-9-4z'],['led','LED 화면','M3 5h18v11H3zM8 20h8M12 16v4'],['seat','객석 · 비품','M7 4v9h10M7 13v7M17 13v7M7 16h10'],['cam','카메라 · 운영','M3 7h11v10H3zM14 11l6-3v8l-6-3'],['light','조명 · 트러스','M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11z'],['show','쇼 · 특수효과','M12 3l2.4 5.6 6 .5-4.6 4 1.4 6L12 16l-5.2 3.1 1.4-6-4.6-4 6-.5z'],['check','점검 · 수량','M4 12l5 5L20 6']];
const UIORDER=[['event','event'],['venue','event'],['openings','event'],['stage','stage'],['presenter','stage'],['drape','stage'],['pa','stage'],['led','led'],['beams','led'],['seats','seat'],['items','seat'],['cams','cam'],['consoles','cam'],['power','cam'],['rigs','light'],['lights','light'],['show','show'],['fx','show'],['safety','check'],['bom','check']];
const UISEC=Object.fromEntries(UIORDER);
// 놓을 수 있는 것: [어느 제목 아래, 이름, 어느 탭, [[종류, 이름, 색]…]] — 왼쪽 칸의 「+」 단추와 「+ 놓기」 목록이 같이 쓴다
const UIADD=[['cams','카메라','cam',[['cam:xa20','스탠다드 20배','#D4F53C'],['cam:xa55','박스 렌즈 55배','#D4F53C'],['cam:x30','대포 렌즈 30배','#D4F53C'],['cam:mft14','광각 · 스튜디오','#D4F53C']]],
  ['consoles','콘솔 (팀 테이블)','cam',[]],
  ['power','전기 · 동선','cam',[['board:main','배전반','#ffd23d'],['line:power','전원 간선',''],['line:signal','신호 · 영상 라인',''],['line:path','입·퇴장 동선',''],['line:staff','스탭 동선','']]],
  ['rigs','구조물','light',[['rig:truss','트러스 290각','#b9bcc2'],['rig:batten','바턴 (파이프)','#b9bcc2'],['rig:layher','레이어 타워','#b9bcc2'],['rig:frame','레이어 · 아시바 벽','#b9bcc2'],['rig:tbar','T바 스탠드','#b9bcc2']]],
  ['lights','조명','light',[['light:mspot','무빙 스팟','#5a8cff'],['light:mwash','무빙 워시','#ff5fb4'],['light:par','LED 파','#fff'],['light:profile','프로파일','#fff'],['light:fresnel','프레넬','#fff'],['light:blinder','블라인더','#fff'],['light:bar','LED 바','#fff']]],
  ['','특수효과','show',Object.entries(FXT).map(([k,f])=>['fx:'+k,f.n,f.c])]];
let uiTab='event';try{uiTab=sessionStorage.getItem('wplace-tab')||'event'}catch(e){}
// 펼친 카드(uiFold) · 펼친 접힘 칸(uiMore) — 왼쪽 칸을 다시 그려도 그대로
const uiFold=new Set(),uiMore=new Set();
const uiAdd=()=>{UIADD[1][3]=Object.keys(TEAMC).map(k=>['con:'+k,k==='진행'?'진행(PD)':k,TEAMC[k]]);UIADD[2][3].forEach(q=>{const l=LINES[q[0].split(':')[1]];if(l)q[2]=l.c});return UIADD};   // 팀 이름·선 색은 index.html 의 표를 따른다
function uiPanel(){const p=document.querySelector('#panel');if(!p)return;
  uiAdd();
  const secs={},bl={},head=[];let cur=null;
  [...p.children].forEach(c=>{if(c.tagName==='H2'){const k=UISEC[c.dataset.sec]?c.dataset.sec:'event';cur=bl[k]=bl[k]||[]}(cur||head).push(c)});
  UIORDER.forEach(([k,tab])=>{if(!bl[k])return;let s=secs[tab];if(!s){s=secs[tab]=document.createElement('section');s.className='psec';s.dataset.tab=tab}s.append(...bl[k]);
    const h=bl[k][0],n=bl[k].filter(e=>e.classList.contains('cam')).length;if(n)h.insertAdjacentHTML('beforeend',` <em class="cnt">${n}</em>`);
    const A=VIEW?null:UIADD.find(q=>q[0]===k);if(A)h.insertAdjacentHTML('afterend',`<div class="addrow">${A[3].map(([v,t,c])=>`<button class="pi" data-new="${v}" data-quick title="누르면 바로 놓이고, 끌면 원하는 자리에 놓입니다">${t}</button>`).join('')}</div>`)});
  {const q=document.querySelector('#panel #addcam')||[...(bl.cams||[])].find(e=>e.id==='addcam'),w=q&&bl.cams[0].nextElementSibling;if(w&&w.classList.contains('addrow')){const f=w.querySelector('[data-new="cam:xa20"]');q.className='pi';q.textContent='스탠다드 20배';q.title='카메라 한 대 더하기';if(f)f.remove();w.prepend(q)}}
  const nav=document.createElement('nav');nav.id='ptabs';nav.innerHTML=UITABS.map(([k,n,d])=>`<button data-ptab="${k}" title="${n}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${n}</span></button>`).join('');
  p.append(nav,...UITABS.map(t=>secs[t[0]]).filter(Boolean));uiCards(p);
  p.querySelectorAll('details.more').forEach(d=>{if(uiMore.has(d.dataset.more)||d.dataset.more==='led0'&&!(S.leds||[]).length)d.open=true});uiShow(uiTab)}
// 놓인 것 하나 = 한 줄. 누르면 펼쳐진다
function uiCards(p){const c={};p.querySelectorAll('.psec .cam').forEach(e=>{const top=e.querySelector('.top');if(!top)return;const s=e.dataset.sec||'cue',k=s.includes(':')?s:s+':'+(c[s]=c[s]===undefined?0:c[s]+1),on=uiFold.has(k),b=top.querySelector('b');e.dataset.card=k;e.classList.toggle('shut',!on);
    top.insertAdjacentHTML('afterbegin',`<button class="fold" data-fold="${k}" aria-expanded="${on}" aria-label="펼치기 · 접기"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>`);const x=document.createElement('span');x.className='sum';x.textContent=uiSum(k);s==='cue'?top.after(x):b.after(x)})}
function uiSum(k){const [t,i]=k.split(':'),m=v=>r1(+v||0)+'m',o=({cam:S.cams,light:S.lights,rig:S.rigs,item:S.items,line:S.lines,con:S.consoles,ppl:S.people,fx:S.fx,openings:S.venue.openings,beams:S.beams,cue:S.show&&S.show.cues,board:S.boards}[t]||[])[+i];if(!o)return '';
  if(t==='cam')return `${(LENSES[o.lens]||{}).n||''} · 무대에서 ${m(o.dist)}`;if(t==='light'){const r=S.rigs[o.rig];return r?`${RIGS[r.kind].n} ${o.rig+1}에 걸림`:'바닥 · 스탠드'}
  if(t==='rig'){if(o.kind==='frame'){const q=frDim(o);return `${q.W} × ${q.D} × 높이 ${q.Hh}m`}return (o.kind==='truss'||o.kind==='batten'?`길이 ${m(o.len)} · `:'')+`높이 ${m(o.h)}`}
  if(t==='item')return (Math.max(1,Math.round(o.nx)||1)*Math.max(1,Math.round(o.nz)||1))+'개';if(t==='line')return r1(lineLen(o))+'m';if(t==='con')return o.team||'';if(t==='ppl')return (PMODES.find(q=>q[0]===o.mode)||[])[1]||'';if(t==='fx')return `높이 ${m(o.h)}`;
  if(t==='openings')return `${(OPW.find(q=>q[0]===o.wall)||[])[1]||''} · 폭 ${m(o.w)}`;if(t==='beams')return o.text||'';if(t==='board')return `좌우 ${m(o.x)}`;
  if(t==='cue')return [FXLOOK[o.look],FXPAL[o.pal][0],o.dur+'초',...(o.led?[]:['LED 끔']),...o.fx.map(q=>FXT[q].n)].join(' · ');return ''}
function uiOpen(k,on){on?uiFold.add(k):uiFold.delete(k);const e=document.querySelector(`#panel .cam[data-card="${k}"]`);if(!e)return;e.classList.toggle('shut',!on);const b=e.querySelector('[data-fold]');if(b)b.setAttribute('aria-expanded',on)}
// 하나만 펼치기
function uiOnly(k){[...uiFold].forEach(q=>{if(q!==k)uiOpen(q,false)});uiOpen(k,true)}
// 왼쪽 칸의 「+」 단추: 종류에 맞는 자리에 바로 놓는다(여러 번 누르면 옆으로 벌려 놓음)
function uiQuick(spec){const k=spec.split(':')[0],fz=G.frontZ||0,n=({cam:S.cams,light:S.lights,rig:S.rigs,con:S.consoles,board:S.boards,line:S.lines,fx:S.fx}[k]||[]).length,W=S.venue.w/2-1,D=S.venue.d/2-1,side=(n%2?-1:1)*Math.ceil((n%7)/2)*1.4,cl=(v,a)=>Math.max(-a,Math.min(a,v));
  const p={cam:[side,fz+6],light:[side,fz-.8],rig:[spec==='rig:truss'||spec==='rig:batten'?0:side*1.5,fz+.5+(n%4)*.8],con:[W-1.5-(n%4)*2.4,D],board:[-W,fz-1],line:[0,fz+2+(n%5)*.8],fx:[side,fz-.5]}[k]||[0,fz];addNew(spec,{x:cl(p[0],W),z:cl(p[1],D)});say('놓았습니다 — 화면에서 끌어 옮기세요 (⌘Z 되돌리기)')}
// 「+ 놓기」 목록: 지금 보는 탭의 묶음만 펼친다
function uiPalette(){const d=[...document.querySelectorAll('#palette details')];if(!d.length)return;const hit=d.filter(e=>e.dataset.tab===uiTab);d.forEach(e=>{e.open=hit.includes(e)})}
let uiToastT=0;function uiToast(m){if(VIEW||!m)return;let e=document.querySelector('#toast');const main=document.querySelector('#main');if(!main)return;if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');main.append(e)}e.textContent=m;e.classList.add('on');clearTimeout(uiToastT);uiToastT=setTimeout(()=>e.classList.remove('on'),3500)}
function uiSave(){const n=sceneName.trim();if(!n||n===TESTNAME){uiShow('event');const e=document.querySelector('#sname');if(e){e.focus();e.select()}return say('행사 이름을 적고 「저장」을 눌러 주세요.')}sceneAction('savescene').then(()=>{if(/저장했/.test(smsg))uiToast(smsg)})}
function uiShow(k){if(!UITABS.some(t=>t[0]===k))k='event';uiTab=k;try{sessionStorage.setItem('wplace-tab',k)}catch(e){}
  document.querySelectorAll('#panel .psec').forEach(s=>{s.hidden=s.dataset.tab!==k});document.querySelectorAll('#ptabs [data-ptab]').forEach(b=>b.classList.toggle('on',b.dataset.ptab===k));if(document.querySelector('#showbar'))fxBar()}
// 숨은 탭·더보기 안에 있는 것을 보이게 (고르기·바로 가기·시험에서 쓴다)
function uiReveal(e){if(!e||!e.closest)return;const s=e.closest('.psec');if(s&&s.hidden)uiShow(s.dataset.tab);const c=e.closest('.cam[data-card]');if(c&&!e.closest('[data-fold]')&&c.classList.contains('shut'))uiOnly(c.dataset.card);const d=e.closest('details');if(d&&!d.open&&e.tagName!=='SUMMARY'){d.open=true;if(d.dataset.more)uiMore.add(d.dataset.more)}if(e.dataset&&e.dataset.sec==='led'){const q=document.querySelector('[data-more=led0]');if(q){q.open=true;uiMore.add('led0')}}const m=e.closest('#moremenu');if(m)m.hidden=false}
// 이름표·카메라 촬영 범위: 어두운 공연장의 「입체」에서는 감춰 두고 단추로 켠다
let uiLab=null;try{uiLab=localStorage.getItem('wplace-labels')}catch(e){}
const uiLabels=()=>uiLab===null||uiLab===undefined?!lwShow():uiLab==='1';
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button'),m=document.querySelector('#moremenu');
  {const h=!t&&e.target.closest&&!e.target.closest('input,select')&&e.target.closest('#panel .cam[data-card] .top, #panel .cam.shut[data-card] .sum'),f=t&&t.dataset.fold||h&&h.closest('.cam').dataset.card;if(f){const on=uiFold.has(f);if(on)uiOpen(f,false);else{uiOnly(f);if(selOk(f))selectTag(f)}return}}
  {const q=e.target.closest&&e.target.closest('summary');if(q&&q.parentNode.dataset.more){const k=q.parentNode.dataset.more;q.parentNode.open?uiMore.delete(k):uiMore.add(k)}}
  if(t&&t.id==='topsave'){uiSave();return}
  if(t&&t.dataset.ptab){uiShow(t.dataset.ptab);const p=document.querySelector('#panel');if(p)p.scrollTop=0;return}
  if(t&&t.id==='morebtn'){if(m)m.hidden=!m.hidden;return}
  if(t&&t.id==='lblbtn'){uiLab=uiLabels()?'0':'1';try{localStorage.setItem('wplace-labels',uiLab)}catch(e){}uiStat();uiShowLabels();return}
  if(m&&!m.hidden&&!(e.target.closest&&e.target.closest('#morebtn')))m.hidden=true});
function uiShowLabels(){const on=view!=='walk'&&(view!=='3d'||uiLabels());helpers.children.forEach(o=>{if(o.userData.tag)o.visible=on;o.children.forEach(q=>{if(q.userData.fru)q.visible=on})})}
// 장비 요약 (화면 왼쪽 아래)
function uiStat(){if(VIEW)return;let e=document.querySelector('#stat');if(!e){e=document.createElement('div');e.id='stat';document.querySelector('#main').append(e)}
  const T=lwTotal(),n=(G.bom||[]).filter(r=>/^객석 의자/.test(r[1])).reduce((a,r)=>a+r[3],0);e.innerHTML=`<span>LED <b>${T.n}</b>면 <b>${T.area}</b>㎡</span><span>의자 <b>${n}</b></span><span>카메라 <b>${S.cams.length}</b></span>`;
  let b=document.querySelector('#lblbtn');const hb=document.querySelector('#histbar');if(!b&&hb){b=document.createElement('button');b.id='lblbtn';b.textContent='이름표';b.title='이름표 · 카메라 촬영 범위 보이기';hb.append(b)}if(b)b.classList.toggle('on',uiLabels())}

document.addEventListener('keydown',e=>{if(!VIEW&&(e.metaKey||e.ctrlKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='s'){e.preventDefault();uiSave()}});
document.addEventListener('input',e=>{if(e.target.id==='sname'){const b=document.querySelector('#evname');if(b)b.textContent=e.target.value.trim()||'이름 없는 행사'}});
