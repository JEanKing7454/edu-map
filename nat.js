// 관리자 '전국 변동 누적' 보기 (v1.17.0, 12/9). 데이터: Supabase nat_change ← edu-map-data admin/natlog/latest.json (매주 수요일 national.py).
// 강사 이름이 들어 있어 관리자 RPC(admin_natlog*)로만 읽음.
(function(){
const KN={fee:'교습비',staff:'강사 명단',new:'신규',gone:'목록에서 빠짐',rename:'이름 변경',move:'이전',tel:'전화',new_nogeo:'신규'};
const KO=['fee','staff','new','gone','rename','move','tel'];
const SDO=['서울','부산','대구','인천','광주','대전','울산','세종','경기','강원','충북','충남','전북','전남','경북','경남','제주'];
const st={q:'',k:null,d:null,sd:null,off:0,rows:[],total:0,meta:[]};
const css=document.createElement('style');css.textContent=`
#vNat .bar2{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}#vNat .bar2 select{flex:1;min-width:130px;width:auto}
#vNat .nc{border-top:1px solid var(--line);padding:10px 2px}#vNat .nc .t{font-weight:600;font-size:15px}
#vNat .nc .m{font-size:12px;color:var(--muted);margin:1px 0 4px}#vNat .nc .b{font-size:14px;line-height:1.55}
#vNat .kb{display:inline-block;font-size:11px;padding:0 7px;border-radius:99px;margin-left:6px;vertical-align:1px;background:#12263c14;color:var(--navy)}
#vNat .kb.staff{background:#7a4ce018;color:#6a3fd0}#vNat .kb.fee{background:#e8772e1f;color:#b35514}#vNat .kb.gone{background:#b4231818;color:var(--bad)}#vNat .kb.new,#vNat .kb.new_nogeo{background:#1f7a4d1c;color:var(--ok)}
#vNat .pl{color:var(--ok)}#vNat .mi{color:var(--bad)}#vNat .ar{color:var(--muted);padding:0 4px}
#vNat .fr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 10px;padding:2px 0;border-bottom:1px dashed var(--line)}#vNat .fr:last-child{border-bottom:none}
#vNat .fr .c{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#vNat .fr .v{white-space:nowrap;text-align:right}#vNat .fr .s{grid-column:1/-1;font-size:12px;color:var(--muted)}
@media(prefers-color-scheme:dark){#vNat .kb{color:#cfd8e6}}`;document.head.appendChild(css);
const sec=document.createElement('section');sec.id='vNat';sec.hidden=true;sec.innerHTML=`
<div class="card"><div class="ch"><button id="natBack">← 대시보드</button><h2 style="margin-left:6px">전국 학원 변동 누적</h2></div>
<input type="text" id="natQ" placeholder="학원 이름 · 지역 · 강사 이름 검색" autocomplete="off" style="margin-bottom:8px">
<div class="bar2"><select id="natD"></select><select id="natS"></select></div>
<div class="tabs" id="natK"></div><div class="muted" id="natInfo"></div><div id="natList"></div>
<div class="row" style="justify-content:center;margin-top:8px"><button id="natMore" hidden>더 보기</button></div></div>`;
document.querySelector('main').appendChild(sec);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const man=v=>v==null?'-':(v/10000).toFixed(1)+'만원';
const md=d=>{const x=String(d).split('-');return `${+x[1]}/${+x[2]}`};
async function rpc(fn,a){const {data,error}=await sb.rpc(fn,a||{});if(error)throw error;return data}
function open(){
  document.querySelector('main').classList.remove('wide');['vLogin','vWait','vList','vEdit'].forEach(x=>{const e=$(x);if(e)e.hidden=true});sec.hidden=false;scrollTo(0,0);
  location.hash='nat';loadMeta();
}
function close(){sec.hidden=true;if(location.hash==='#nat')history.replaceState(null,'',location.pathname);show('vList')}
window.natOpen=open;
async function loadMeta(){
  try{st.meta=await rpc('admin_natlog_meta')}catch(e){$('natInfo').textContent=/admin_natlog/.test(e.message||'')?'서버 준비 전입니다 (SQL 한 번 실행 필요).':(e.message||e);return}
  const ds=[...new Set(st.meta.map(m=>m.d))],tot=d=>st.meta.filter(m=>!d||m.d===d).reduce((a,m)=>a+m.c,0);
  $('natD').innerHTML=`<option value="">전체 회차 (${ds.length}회 · ${tot().toLocaleString()}건)</option>`+ds.map(d=>`<option value="${d}">${d} (${tot(d).toLocaleString()}건)</option>`).join('');
  $('natS').innerHTML='<option value="">전국</option>'+SDO.map(s=>`<option>${s}</option>`).join('');
  $('natD').value=st.d||'';$('natS').value=st.sd||'';tabs();go();
}
function tabs(){
  const c=k=>st.meta.filter(m=>(!st.d||m.d===st.d)&&(!k||m.kind===k||(k==='new'&&m.kind==='new_nogeo'))).reduce((a,m)=>a+m.c,0);
  $('natK').innerHTML=[null,...KO].map(k=>`<button data-k="${k||''}" aria-pressed="${(st.k||null)===k}">${k?KN[k]:'전체'}<span class="n">${c(k).toLocaleString()}</span></button>`).join('');
  $('natK').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.k=b.dataset.k||null;tabs();go()});
}
let seq=0;
async function go(more){
  if(!more){st.off=0;st.rows=[]}
  const my=++seq;$('natInfo').textContent='불러오는 중…';
  let r;try{r=await rpc('admin_natlog',{p_q:st.q||null,p_kind:st.k,p_d:st.d,p_sido:st.sd,p_off:st.off})}catch(e){$('natInfo').textContent=e.message||String(e);return}
  if(my!==seq)return;
  st.total=r.total;st.rows=st.rows.concat(r.rows);st.off=st.rows.length;
  $('natInfo').textContent=st.total?`${st.total.toLocaleString()}건${st.total>st.rows.length?` 중 ${st.rows.length.toLocaleString()}건 표시`:''}`:'해당하는 변동이 없습니다.';
  $('natList').innerHTML=st.rows.map(card).join('');$('natMore').hidden=st.rows.length>=st.total;
}
function names(l){return (l||[]).map(([r,n])=>esc(n)+(r==='강사'?'':`<small>(${esc(r)})</small>`)).join(', ')}
function feeBody(o,w){
  o=o||[];w=w||[];const key=r=>r[0],O=new Map(),W=new Map();o.forEach(r=>O.set(key(r),r));w.forEach(r=>W.set(key(r),r));
  const ks=[...new Set([...O.keys(),...W.keys()])].sort();
  let ch=0,ad=0,rm=0;
  const L=ks.map(k=>{const a=O.get(k),b=W.get(k);let v,s=[];
    if(a&&b){ch++;v=`${man(a[1])}<span class="ar">→</span><b>${man(b[1])}</b>`;
      if(a[2]!==b[2])s.push(`총 ${a[2]}분→${b[2]}분`);if((a[3]||'')!==(b[3]||''))s.push(`기간 ${a[3]||'-'}→${b[3]||'-'}`);if((a[4]||0)!==(b[4]||0))s.push(`기타경비 ${man(a[4])}→${man(b[4])}`);}
    else if(a){rm++;v=`<span class="mi">${man(a[1])} → 없어짐</span>`;s.push(`총 ${a[2]}분`)}
    else{ad++;v=`<span class="pl">새 과정 ${man(b[1])}</span>`;s.push(`총 ${b[2]}분${b[3]?' · '+esc(b[3]):''}`)}
    return `<div class="fr"><span class="c">${esc(k)}</span><span class="v">${v}</span>${s.length?`<span class="s">${esc(s.join(' · '))}</span>`:''}</div>`});
  const sum=`<div class="muted" style="margin-bottom:2px">${[ch&&`금액·시간 바뀜 ${ch}`,ad&&`새 과정 ${ad}`,rm&&`없어진 과정 ${rm}`].filter(Boolean).join(' · ')}</div>`;
  return sum+(L.length<=5?L.join(''):L.slice(0,4).join('')+`<details><summary class="muted" style="cursor:pointer">과정 ${L.length-4}개 더 보기</summary>${L.slice(4).join('')}</details>`);
}
function card(x){
  let b='';
  if(x.k==='fee')b=feeBody(x.o,x.w);
  else if(x.k==='staff'){const o=x.o||[],w=x.w||[];b=(o.length?`<div class="mi">빠짐 −${o.length}: ${names(o)}</div>`:'')+(w.length?`<div class="pl">새로 +${w.length}: ${names(w)}</div>`:'')}
  else if(x.k==='rename')b=`${esc(x.o)}<span class="ar">→</span><b>${esc(x.w)}</b>`;
  else if(x.k==='move')b=`<div class="mi" style="color:var(--muted)">전) ${esc(x.o)}</div><div>후) <b>${esc(x.w)}</b></div>`;
  else if(x.k==='new'||x.k==='new_nogeo')b=`${esc(x.w||'')}${x.k==='new_nogeo'?' <span class="muted">(지도 좌표 없음)</span>':''}`;
  else if(x.k==='gone')b='<span class="mi">나이스 공개 목록에서 빠짐 (폐원·휴원 가능)</span>';
  else if(x.k==='tel')b='전화번호 바뀜';
  const map=x.k==='gone'?'':` · <a href="./#rq=${encodeURIComponent(x.n||'')}">지도</a>`;
  return `<div class="nc"><div class="t">${esc(x.n)}<span class="kb ${x.k}">${KN[x.k]||x.k}</span></div><div class="m">${md(x.d)} · ${esc(x.sd)} ${esc(x.reg)}${map}</div><div class="b">${b}</div></div>`;
}
let tm;$('natQ').oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>{st.q=e.target.value.trim();go()},350)};
$('natQ').onkeydown=e=>{if(e.key==='Enter'){clearTimeout(tm);st.q=e.target.value.trim();go()}};
$('natD').onchange=e=>{st.d=e.target.value||null;tabs();go()};
$('natS').onchange=e=>{st.sd=e.target.value||null;go()};
$('natMore').onclick=()=>go(true);$('natBack').onclick=close;
const btn=document.createElement('button');btn.textContent='누적 명단 보기';btn.className='pri';btn.style.cssText='padding:5px 10px;font-size:13px';btn.onclick=open;
const nd=document.getElementById('nDate');if(nd)nd.parentNode.appendChild(btn);
})();
