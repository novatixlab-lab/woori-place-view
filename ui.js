// 화면 배치(2026-12-11): 길던 왼쪽 칸을 주제별 탭 8개로, 위쪽 단추는 「보기 · 카메라 · 놓기/AI/더보기 · 공유」로 묶는다. 모양은 ui.css
// 왼쪽 칸은 index.html 의 panel() 이 다시 그릴 때마다 uiPanel() 이 h2 단위로 접어 넣는다 — 새 h2 를 만들면 아래 표에 data-sec(또는 제목 글자)을 더한다(없으면 「행사」)
const UITABS=[['event','행사','M7 3v3M17 3v3M4 8h16M5 5h14v15H5z'],['stage','무대','M3 17l9 4 9-4M3 13l9 4 9-4-9-4z'],['led','LED','M3 5h18v11H3zM8 20h8M12 16v4'],['seat','객석','M7 4v9h10M7 13v7M17 13v7M7 16h10'],['cam','카메라','M3 7h11v10H3zM14 11l6-3v8l-6-3'],['light','조명','M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11z'],['show','연출','M12 3l2.4 5.6 6 .5-4.6 4 1.4 6L12 16l-5.2 3.1 1.4-6-4.6-4 6-.5z'],['check','점검','M4 12l5 5L20 6']];
const UISEC={openings:'event',stage:'stage',presenter:'stage',led:'led',beams:'led',seats:'seat',items:'seat',cams:'cam',consoles:'cam',lights:'light',power:'light',show:'show',fx:'show',safety:'check'};
let uiTab='event';try{uiTab=sessionStorage.getItem('wplace-tab')||'event'}catch(e){}
function uiPanel(){const p=document.querySelector('#panel');if(!p)return;const secs={},head=[];let cur=null;
  [...p.children].forEach(c=>{if(c.tagName==='H2'){const k=UISEC[c.dataset.sec]||(/수량/.test(c.textContent)?'check':'event');cur=secs[k];if(!cur){cur=secs[k]=document.createElement('section');cur.className='psec';cur.dataset.tab=k}}if(cur)cur.append(c);else head.push(c)});
  const nav=document.createElement('nav');nav.id='ptabs';nav.innerHTML=UITABS.map(([k,n,d])=>`<button data-ptab="${k}" title="${n}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${n}</span></button>`).join('');
  p.append(nav,...UITABS.map(t=>secs[t[0]]).filter(Boolean));uiShow(uiTab)}
function uiShow(k){if(!UITABS.some(t=>t[0]===k))k='event';uiTab=k;try{sessionStorage.setItem('wplace-tab',k)}catch(e){}
  document.querySelectorAll('#panel .psec').forEach(s=>{s.hidden=s.dataset.tab!==k});document.querySelectorAll('[data-ptab]').forEach(b=>b.classList.toggle('on',b.dataset.ptab===k))}
// 숨은 탭·더보기 안에 있는 것을 보이게 (고르기·바로 가기·시험에서 쓴다)
function uiReveal(e){if(!e||!e.closest)return;const s=e.closest('.psec');if(s&&s.hidden)uiShow(s.dataset.tab);const m=e.closest('#moremenu');if(m)m.hidden=false}
// 이름표·카메라 촬영 범위: 어두운 공연장의 「입체」에서는 감춰 두고 단추로 켠다
let uiLab=null;try{uiLab=localStorage.getItem('wplace-labels')}catch(e){}
const uiLabels=()=>uiLab===null||uiLab===undefined?!lwShow():uiLab==='1';
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button'),m=document.querySelector('#moremenu');
  if(t&&t.dataset.ptab){uiShow(t.dataset.ptab);const p=document.querySelector('#panel');if(p)p.scrollTop=0;return}
  if(t&&t.id==='morebtn'){if(m)m.hidden=!m.hidden;return}
  if(t&&t.id==='lblbtn'){uiLab=uiLabels()?'0':'1';try{localStorage.setItem('wplace-labels',uiLab)}catch(e){}uiStat();uiShowLabels();return}
  if(m&&!m.hidden&&!(e.target.closest&&e.target.closest('#morebtn')))m.hidden=true});
function uiShowLabels(){const on=view!=='3d'||uiLabels();helpers.children.forEach(o=>{if(o.userData.tag)o.visible=on;o.children.forEach(q=>{if(q.userData.fru)q.visible=on})})}
// 장비 요약 (화면 왼쪽 아래)
function uiStat(){if(VIEW)return;let e=document.querySelector('#stat');if(!e){e=document.createElement('div');e.id='stat';document.querySelector('#main').append(e)}
  const T=lwTotal(),n=(G.bom||[]).filter(r=>/^객석 의자/.test(r[1])).reduce((a,r)=>a+r[3],0);e.innerHTML=`<span>LED <b>${T.n}</b>면 <b>${T.area}</b>㎡</span><span>의자 <b>${n}</b></span><span>카메라 <b>${S.cams.length}</b></span>`;
  let b=document.querySelector('#lblbtn');const hb=document.querySelector('#histbar');if(!b&&hb){b=document.createElement('button');b.id='lblbtn';b.textContent='이름표';b.title='이름표 · 카메라 촬영 범위 보이기';hb.append(b)}if(b)b.classList.toggle('on',uiLabels())}
