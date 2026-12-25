// A-Atlas EduMap 공통: 버전, 메뉴 목록, 아이콘 한 벌. 메뉴를 넣고 뺄 때는 아래 MAP·ADMIN 목록만 고칩니다.
window.UI=(()=>{
const VER='v2.2.0',DAY='12/25'; // 버전과 반영한 날(시작 화면에 나옴)
// 지도 앱 메뉴 [id, 이름, 아이콘]
const MAP=[['reg','지역','region'],['zone','학원가','zone'],['find','찾기','find'],['layer','레이어','layer']];
// 관리자 메뉴 [id, 이름, 아이콘, 접은 화면 이름]. id는 주소 뒤 #에 붙고, 접은 화면은 앞 4개와 '전체'
const ADMIN=[['home','한눈에','home','한눈에'],['link','개인 링크','link','링크'],['aca','학원 변동','check','학원'],['staff','강사 변동','staff','강사'],['cmp','학원 비교','cmp','비교'],['foi','정보공개청구','doc','청구']];
const I={
home:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
region:'<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
zone:'<path d="M4 20V9l6-3v14M10 20V4l10 4v12M3 20h18M14 11h2M14 15h2"/>',
find:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
layer:'<path d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path d="M3.5 12.5L12 17l8.5-4.5M3.5 16.3L12 20.8l8.5-4.5"/>',
// 관리자 전용 아이콘은 12/20에 정한 07-E(icons/admin-07-E.svg, 사람+열쇠구멍 방패). 다른 그림으로 바꾸지 않음
admin:'<path fill="#ed701c" stroke="none" fill-rule="evenodd" d="M9.13 .72 A4.77 4.77 0 1 1 9.13 10.26 A4.77 4.77 0 1 1 9.13 .72 Z M.85 19.5 V18.39 C.85 14.76 3.43 11.97 6.74 11.49 Q8.25 11.78 9.69 11.68 C10.06 11.65 10.12 11.8 9.88 12.05 Q9.27 12.72 9.27 13.82 V16.68 Q9.27 18.8 10.38 20.73 H2.1 Q.85 20.73 .85 19.5 Z M17.05 9.52 Q17.35 9.26 17.65 9.52 C19.27 10.77 21.01 11.29 23.1 11.6 Q23.95 11.72 23.95 12.56 V14.94 C23.95 19.11 21.72 21.95 17.71 23.63 Q17.35 23.79 16.99 23.63 C12.98 21.95 10.75 19.11 10.75 14.94 V12.56 Q10.75 11.72 11.6 11.6 C13.69 11.29 15.43 10.77 17.05 9.52 Z M16.23 16.38 A2.35 2.35 0 1 1 18.47 16.38 L19.42 20.08 H15.28 Z"/>',
// 패널 위 고르는 단추용(옅은 바탕색이 들어간 그림)
aca:'<path fill="currentColor" fill-opacity=".16" d="M12 6.5C10 5 7 4.5 3.5 4.7v13.1c3.5-.2 6.5 .3 8.5 1.8 2-1.5 5-2 8.5-1.8V4.7C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13.1M6.5 8.8c1.1 0 2 .2 2.9 .5M6.5 12.3c1.1 0 2 .2 2.9 .5M17.5 8.8c-1.1 0-2 .2-2.9 .5M17.5 12.3c-1.1 0-2 .2-2.9 .5"/>',
teach:'<path fill="currentColor" fill-opacity=".16" d="M8.5 4h11a1 1 0 0 1 1 1v8.5a1 1 0 0 1-1 1h-6"/><circle fill="currentColor" fill-opacity=".16" cx="7" cy="9.5" r="2.7"/><path fill="currentColor" fill-opacity=".16" d="M2.5 20c.2-3.5 1.9-5.3 4.5-5.3s4.3 1.8 4.5 5.3z"/><path d="M13 8h4.5M13 11h3"/>',
gone:'<path fill="currentColor" fill-opacity=".16" d="M5 20V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v6.2M5 20h6.5"/><path d="M3 20h8.5M8.5 8h1M12 8h.5M8.5 11.5h1M8.5 15h1"/><circle fill="currentColor" fill-opacity=".16" cx="17" cy="17" r="4.2"/><path d="M15.4 15.4l3.2 3.2M18.6 15.4l-3.2 3.2"/>',
fam:'<rect fill="currentColor" fill-opacity=".16" x="8.5" y="3.5" width="7" height="5.5" rx="1.3"/><rect fill="currentColor" fill-opacity=".16" x="2.8" y="15" width="7" height="5.5" rx="1.3"/><rect fill="currentColor" fill-opacity=".16" x="14.2" y="15" width="7" height="5.5" rx="1.3"/><path d="M12 9v3M6.3 15v-2a1 1 0 0 1 1-1h9.4a1 1 0 0 1 1 1v2"/>',
sum:'<rect fill="currentColor" fill-opacity=".16" x="3.5" y="12" width="4.2" height="8" rx="1"/><rect fill="currentColor" fill-opacity=".16" x="9.9" y="4" width="4.2" height="16" rx="1"/><rect fill="currentColor" fill-opacity=".16" x="16.3" y="8.5" width="4.2" height="11.5" rx="1"/>',
cap:'<path fill="currentColor" fill-opacity=".16" d="M12 4.5l9.5 4.6-9.5 4.6-9.5-4.6z"/><path fill="currentColor" fill-opacity=".16" d="M6.5 11.3v4.7c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7v-4.7"/><path d="M21.5 9.1v5.4"/>',
bld:'<path fill="currentColor" fill-opacity=".16" d="M4.5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15"/><path fill="currentColor" fill-opacity=".16" d="M13.5 9.5h5a1 1 0 0 1 1 1V20"/><path d="M2.8 20h18.4M7.5 8h3M7.5 11.5h3M7.5 15h3M16.5 13v.1M16.5 16.3v.1"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
staff:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.4-3.2 2.6-5 5.5-5s5.1 1.8 5.5 5M16 5.7a3.2 3.2 0 0 1 0 5.6M17 14.3c2 .6 3.2 2.2 3.5 4.7"/>',
check:'<path d="M9 4.5h6v3H9zM15 6h3v14H6V6h3M9 14l2.2 2.2L15.5 12"/>',
cmp:'<path d="M12 4v16M5 7h4v10H5zM15 7h4v10h-4z"/>',
doc:'<path d="M7 3.5h7l4 4v13H7zM14 3.5v4h4M10 12h5M10 16h5"/>',
back:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',next:'<path d="M9.5 5.5L16 12l-6.5 6.5"/>',down:'<path d="M6 9.5l6 6 6-6"/>',up:'<path d="M6 14.5l6-6 6 6"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
route:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3.5 3.5 0 0 0 0-7h-4a3 3 0 0 1 0-5h6"/>',
eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
me:'<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
fold:'<path d="M5 4.5v15M19 12H9M13 8l-4 4 4 4"/>',out:'<path d="M14 4.5H5.5v15H14M10 12h10M16.5 8.5L20 12l-3.5 3.5"/>',
map:'<path d="M9 4.5L3.5 7v12.5L9 17l6 2.5 5.5-2.5V4.5L15 7zM9 4.5V17M15 7v12.5"/>',
info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/>',phone:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
grid:'<rect x="4.5" y="4.5" width="6" height="6" rx="1"/><rect x="13.5" y="4.5" width="6" height="6" rx="1"/><rect x="4.5" y="13.5" width="6" height="6" rx="1"/><rect x="13.5" y="13.5" width="6" height="6" rx="1"/>',
save:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',print:'<path d="M7 8V4h10v4M7 17H4.5V8h15v9H17M7 14h10v6H7z"/>'};
const ic=(n,s=16)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]||''}</svg>`;
// 마크업의 <i data-ic="이름" data-s="크기"></i> 자리에 아이콘을 넣음
const icons=(root=document)=>root.querySelectorAll('i[data-ic]').forEach(e=>{e.outerHTML=ic(e.dataset.ic,+e.dataset.s||16)});
// 설명 접기: 13px 한 줄보다 긴 안내는 이 안에 넣음
const why=(t,h)=>`<details class="why"><summary>${ic('info',14)}${t}</summary><p>${h}</p></details>`;
// 시작 화면: 첫 화면이 준비되면 open()으로 걷음. 15초 넘게 걸리면 다시 열기를 보임
let sp=null,late=0;
function splash(name){sp=document.createElement('div');sp.className='splash';sp.setAttribute('role','status');
  sp.innerHTML=`<div class="card"><img src="icons/icon-192.png" width="48" height="48" alt=""><h1>A-Atlas Edu<b>M</b>ap${name?' '+name:''}</h1><p><span class="spin"></span>EduMap을 열고 있습니다.</p><small>EduMap ${VER} · ${DAY} 반영</small></div>`;
  document.body.appendChild(sp);late=setTimeout(()=>{if(!sp)return;const p=sp.querySelector('p');p.innerHTML='오래 걸리고 있습니다. <button class="txt">다시 열기</button>';p.lastChild.onclick=()=>location.reload()},15000)}
function open(){if(!sp)return;clearTimeout(late);const e=sp;sp=null;e.classList.add('off');setTimeout(()=>e.remove(),200)}
return {splash,open,VER,MAP,ADMIN,ic,icons,why}})();
