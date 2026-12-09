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
#vNat .tb{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0}#vNat .tb .sp{flex:1}#vNat .tb button{padding:5px 10px;font-size:13px}
#vNat .tw{overflow-x:auto;border:1px solid var(--line);border-radius:8px}
#vNat table.nt{border-collapse:collapse;width:100%;min-width:760px;font-size:12.5px}#vNat .nt th{position:sticky;top:0;background:var(--navy);color:#fff;font-weight:600;text-align:left;padding:6px;white-space:nowrap}
#vNat .nt td{border-top:1px solid var(--line);padding:5px 6px;vertical-align:top}#vNat .nt tr.on td{background:#e8772e14}#vNat .nt .nw{white-space:nowrap}#vNat .nt .an{font-weight:600;min-width:120px}#vNat .nt .an a{text-decoration:none;font-weight:400}
#vNat .nt .b4{color:var(--muted);min-width:180px}#vNat .nt .af{min-width:180px}#vNat .nt details summary{cursor:pointer;color:var(--muted);font-size:11.5px}#vNat .nt input{width:16px;height:16px}
#natPrint{display:none}
@media print{body>*:not(#natPrint){display:none!important}#natPrint{display:block;font:10pt/1.4 "Malgun Gothic","Apple SD Gothic Neo",sans-serif;color:#000}#natPrint h1{font-size:14pt;margin:0}#natPrint p{margin:2px 0 8px;color:#555;font-size:9pt}
#natPrint table{border-collapse:collapse;width:100%}#natPrint th,#natPrint td{border:1px solid #999;padding:3px 5px;vertical-align:top;font-size:9pt;text-align:left}#natPrint th{background:#eee}#natPrint tr{break-inside:avoid}@page{size:A4 landscape;margin:10mm}}
@media(prefers-color-scheme:dark){#vNat .kb{color:#cfd8e6}}`;document.head.appendChild(css);
const sec=document.createElement('section');sec.id='vNat';sec.hidden=true;sec.innerHTML=`
<div class="card"><div class="ch"><button id="natBack">← 대시보드</button><h2 style="margin-left:6px">전국 학원 변동 누적</h2></div>
<input type="text" id="natQ" placeholder="학원 이름 · 지역 · 강사 이름 검색" autocomplete="off" style="margin-bottom:8px">
<div class="bar2"><select id="natD"></select><select id="natS"></select></div>
<div class="tabs" id="natK"></div><div class="tb"><span class="muted" id="natInfo"></span><span class="sp"></span><span class="muted" id="natSel"></span><button id="natClr" hidden>선택 해제</button><button id="natPr" disabled>선택 인쇄</button><button id="natXs" class="pri" disabled>선택 엑셀</button><button id="natXa">전체 엑셀</button></div><div id="natList"></div>
<div class="row" style="justify-content:center;margin-top:8px"><button id="natMore" hidden>더 보기</button></div></div>`;
document.querySelector('main').appendChild(sec);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const man=v=>v==null?'-':(v/10000).toFixed(1)+'만원';
const md=d=>{const x=String(d).split('-');return `${+x[1]}/${+x[2]}`};
async function rpc(fn,a){const {data,error}=await sb.rpc(fn,a||{});if(error)throw error;return data}
function open(){
  document.querySelector('main').classList.add('wide');['vLogin','vWait','vList','vEdit'].forEach(x=>{const e=$(x);if(e)e.hidden=true});sec.hidden=false;scrollTo(0,0);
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
  render();
}
const SEL=new Set();const key=x=>x.d+'|'+x.k+'|'+x.id;
const nm=l=>(l||[]).map(([r,n])=>n+(r==='강사'?'':`(${r})`)).join(', ');
// 전·후를 줄 단위 글자로 (화면·인쇄·엑셀 공통)
function ba(x){
  if(x.k==='fee'){const O=new Map(),W=new Map();(x.o||[]).forEach(r=>O.set(r[0],r));(x.w||[]).forEach(r=>W.set(r[0],r));
    const t=r=>`${r[0]} ${man(r[1])} (${r[2]}분${r[3]?' · '+r[3]:''}${r[4]?' · 기타 '+man(r[4]):''})`,B=[],A=[];
    [...new Set([...O.keys(),...W.keys()])].sort().forEach(k=>{const a=O.get(k),b=W.get(k);B.push(a?t(a):'(새 과정)');A.push(b?t(b):'(없어짐)')});return [B,A]}
  if(x.k==='staff')return [(x.o||[]).length?[`빠짐 ${x.o.length}명: ${nm(x.o)}`]:['-'],(x.w||[]).length?[`새로 ${x.w.length}명: ${nm(x.w)}`]:['-']];
  if(x.k==='rename'||x.k==='move')return [[String(x.o||'')],[String(x.w||'')]];
  if(x.k==='new'||x.k==='new_nogeo')return [['-'],[(x.w||'')+(x.k==='new_nogeo'?' (지도 좌표 없음)':'')]];
  if(x.k==='gone')return [['공개 목록에 있음'],['목록에서 빠짐 (폐원·휴원 가능)']];
  if(x.k==='tel')return [['-'],['전화번호 바뀜']];return [[''],['']]}
function cell(L,cls){const h=L.map(esc);return `<td class="${cls}">${h.length<=4?h.join('<br>'):h.slice(0,3).join('<br>')+`<details><summary>${h.length-3}줄 더</summary>${h.slice(3).join('<br>')}</details>`}</td>`}
function render(){
  $('natList').innerHTML=st.rows.length?`<div class="tw"><table class="nt"><thead><tr><th><input type="checkbox" id="natAll" aria-label="모두 선택"></th><th>회차</th><th>지역</th><th>학원</th><th>종류</th><th>전</th><th>후</th></tr></thead><tbody>${st.rows.map((x,i)=>{const [B,A]=ba(x);
    return `<tr class="${SEL.has(key(x))?'on':''}"><td><input type="checkbox" data-i="${i}" ${SEL.has(key(x))?'checked':''}></td><td class="nw">${md(x.d)}</td><td class="nw">${esc(x.sd)}<br><small>${esc(x.reg)}</small></td><td class="an">${esc(x.n)}${x.k==='gone'?'':` <a href="./#rq=${encodeURIComponent(x.n||'')}" title="지도에서 보기">↗</a>`}</td><td class="nw"><span class="kb ${x.k}">${KN[x.k]||x.k}</span></td>${cell(B,'b4')}${cell(A,'af')}</tr>`}).join('')}</tbody></table></div>`:'';
  $('natMore').hidden=st.rows.length>=st.total;
  $('natList').querySelectorAll('tbody input').forEach(c=>c.onchange=()=>{const x=st.rows[+c.dataset.i];c.checked?SEL.add(key(x)):SEL.delete(key(x));c.closest('tr').classList.toggle('on',c.checked);selInfo()});
  const all=$('natAll');if(all)all.onchange=()=>{st.rows.forEach(x=>all.checked?SEL.add(key(x)):SEL.delete(key(x)));render()};selInfo();
}
const PICK=new Map();
function selInfo(){st.rows.forEach(x=>{if(SEL.has(key(x)))PICK.set(key(x),x)});for(const k of [...PICK.keys()])if(!SEL.has(k))PICK.delete(k);
  $('natSel').textContent=SEL.size?`${SEL.size}건 선택`:'선택 없음';$('natPr').disabled=$('natXs').disabled=!SEL.size;$('natClr').hidden=!SEL.size}
const picked=()=>[...PICK.values()].sort((a,b)=>b.d.localeCompare(a.d)||a.sd.localeCompare(b.sd)||(a.reg||'').localeCompare(b.reg||'')||(a.n||'').localeCompare(b.n||''));
async function allRows(){const out=[];let off=0;$('natInfo').textContent='전체를 모으는 중…';
  for(;;){const r=await rpc('admin_natlog',{p_q:st.q||null,p_kind:st.k,p_d:st.d,p_sido:st.sd,p_off:off});out.push(...r.rows);off+=r.rows.length;if(!r.rows.length||off>=r.total||off>=20000)break}
  $('natInfo').textContent=`${st.total.toLocaleString()}건`;return out}
function doPrint(L){
  let pv=document.getElementById('natPrint');if(!pv){pv=document.createElement('div');pv.id='natPrint';document.body.appendChild(pv)}
  pv.innerHTML=`<h1>전국 학원 변동 누적 · ${L.length}건</h1><p>나이스 공개 자료 비교 · 관리자 전용 · 출력 ${new Date().toLocaleDateString('ko-KR')}</p><table><thead><tr><th style="width:9%">회차</th><th style="width:10%">지역</th><th style="width:15%">학원</th><th style="width:7%">종류</th><th style="width:29.5%">전</th><th style="width:29.5%">후</th></tr></thead><tbody>${L.map(x=>{const [B,A]=ba(x);return `<tr><td>${x.d}</td><td>${esc(x.sd)} ${esc(x.reg)}</td><td>${esc(x.n)}</td><td>${KN[x.k]||x.k}</td><td>${B.map(esc).join('<br>')}</td><td>${A.map(esc).join('<br>')}</td></tr>`}).join('')}</tbody></table>`;
  setTimeout(()=>print(),50)}
let XL=null;
async function xlsx(L,label){
  if(!XL)XL=await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';sc.onload=()=>ok(window.XLSX);sc.onerror=()=>no(new Error('엑셀 도구를 불러오지 못했습니다'));document.head.appendChild(sc)});
  const aoa=[['회차','시도','지역','학원','종류','전','후','나이스 번호']].concat(L.map(x=>{const [B,A]=ba(x);return [x.d,x.sd,x.reg,x.n,KN[x.k]||x.k,B.join('\n'),A.join('\n'),x.id]}));
  const ws=XL.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:11},{wch:6},{wch:10},{wch:28},{wch:10},{wch:60},{wch:60},{wch:24}];ws['!autofilter']={ref:'A1:H'+aoa.length};
  const wb=XL.utils.book_new();XL.utils.book_append_sheet(wb,ws,'변동');XL.writeFile(wb,`전국학원변동_${label}_${new Date().toISOString().slice(0,10).replace(/-/g,'')}.xlsx`)}
const err=e=>{$('natInfo').textContent=e.message||String(e)};
let tm;$('natQ').oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>{st.q=e.target.value.trim();go()},350)};
$('natQ').onkeydown=e=>{if(e.key==='Enter'){clearTimeout(tm);st.q=e.target.value.trim();go()}};
$('natD').onchange=e=>{st.d=e.target.value||null;tabs();go()};
$('natS').onchange=e=>{st.sd=e.target.value||null;go()};
$('natMore').onclick=()=>go(true);
$('natPr').onclick=()=>doPrint(picked());$('natXs').onclick=()=>xlsx(picked(),'선택').catch(err);
$('natXa').onclick=async()=>{try{await xlsx(await allRows(),st.d||'전체')}catch(e){err(e)}};
$('natClr').onclick=()=>{SEL.clear();PICK.clear();render()};$('natBack').onclick=close;
const btn=document.createElement('button');btn.textContent='누적 명단 보기';btn.className='pri';btn.style.cssText='padding:5px 10px;font-size:13px';btn.onclick=open;
const nd=document.getElementById('nDate');if(nd)nd.parentNode.appendChild(btn);
})();
