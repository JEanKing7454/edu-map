// 관리자 '은행사거리 3일 점검 세부 보기' (v1.30.0, 12/16). 대시보드 3일 점검 박스를 누르면 열림.
// 데이터: Supabase sync_state k='zonelog' ← edu-map-data admin/zonelog.json (watch.py → zonelog.py). 강사 이름 포함 → 관리자 RPC admin_zonelog()로만 읽음.
(function(){
const KN={staff:'강사 명단',fee:'교습비',rename:'이름 변경',new:'신규',gone:'목록에서 빠짐',back:'재등록',move:'이전',tel:'전화'};
const KO=['staff','fee','rename','new','gone','move','tel','back'];
const st={d:'',k:'',q:'',data:null};
const css=document.createElement('style');css.textContent=`
#vZl .bar2{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}#vZl .bar2 select{flex:1;min-width:150px;width:auto}#vZl .bar2 input{flex:2;min-width:180px}
#vZl .rd{margin-top:14px}#vZl .rd>h3{font-size:17.5px;margin:0 0 4px;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}#vZl .rd>h3 small{font-weight:400;color:var(--muted);font-size:15px}
#vZl .it{border-top:1px solid var(--line);padding:9px 2px}#vZl .it .t{font-weight:600;font-size:17.5px}#vZl .it .t a{text-decoration:none;font-weight:400;margin-left:4px}
#vZl .kb{display:inline-block;font-size:13.5px;padding:0 7px;border-radius:99px;margin-left:6px;vertical-align:1px;background:#12263c14;color:var(--navy);font-weight:400}
#vZl .kb.staff{background:#7a4ce018;color:#6a3fd0}#vZl .kb.fee{background:#e8772e1f;color:#b35514}#vZl .kb.gone{background:#b4231818;color:var(--bad)}#vZl .kb.new,#vZl .kb.back{background:#1f7a4d1c;color:var(--ok)}
#vZl .b{font-size:16.5px;line-height:1.6;margin-top:3px}#vZl .pl{color:var(--ok)}#vZl .mi{color:var(--bad)}#vZl .ar{color:var(--muted);padding:0 4px}
#vZl .fg{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr);gap:0;font-size:15.5px;margin-top:4px}
#vZl .fg>span{padding:4px 4px;border-bottom:1px dashed var(--line);min-width:0;overflow-wrap:anywhere}#vZl .fg .h{font-weight:600;color:var(--muted);font-size:14.5px;border-bottom:1px solid var(--line)}
#vZl .fg .v.a{font-weight:600}#vZl .fg small{color:var(--muted);font-weight:400}#vZl .empty{color:var(--muted);padding:6px 2px;font-size:16.5px}
#vZl .tw{overflow-x:auto;border:1px solid var(--line);border-radius:8px;margin-top:6px}
#vZl table.zt{border-collapse:collapse;width:100%;min-width:720px;font-size:15px}#vZl .zt th{position:sticky;top:0;background:var(--navy);color:#fff;font-weight:600;text-align:left;padding:6px;white-space:nowrap}
#vZl .zt td{border-top:1px solid var(--line);padding:5px 6px;vertical-align:top;line-height:1.5}#vZl .zt .nw{white-space:nowrap}#vZl .zt .an{font-weight:600;min-width:240px}#vZl .zt .an a{text-decoration:none;font-weight:400}
#vZl .zt .b4{color:var(--muted);min-width:200px}#vZl .zt .af{min-width:200px}#vZl .zt details summary{cursor:pointer;color:var(--muted);font-size:14px}#vZl .zt tr.r0 td{border-top:2px solid var(--navy)}
@media(prefers-color-scheme:dark){#vZl .kb{color:#cfd8e6}}`;document.head.appendChild(css);
const sec=document.createElement('section');sec.id='vZl';sec.hidden=true;sec.innerHTML=`
<div class="card"><div class="ch"><button id="zlBack">← 대시보드</button><h2 style="margin-left:6px">은행사거리 변동 누적 명단</h2></div>
<div class="row" style="align-items:center;gap:8px;margin:0 0 8px"><p class="muted" style="margin:0;flex:1">은행사거리 학원가 경계 안만 · 3일 점검 회차별 들어옴·빠짐·변경 · 강사 이름은 관리자 전용 (전국 목록과 별도)</p><button id="zlX" class="pri" style="padding:5px 10px;font-size:15.5px">엑셀 다운로드</button></div>
<div class="bar2"><select id="zlD"></select><input type="text" id="zlQ" placeholder="학원 이름 · 강사 이름 검색" autocomplete="off"></div>
<div class="tabs" id="zlK"></div><div id="zlList" style="margin-top:4px"><p class="muted">불러오는 중…</p></div></div>`;
document.querySelector('main').appendChild(sec);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const man=v=>v==null?'-':(v/10000).toFixed(1)+'만원';
const md=d=>{const x=String(d).split('-');return `${+x[1]}/${+x[2]}`};
async function load(){
  if(st.data)return;
  const {data,error}=await sb.rpc('admin_zonelog');
  if(error){$('zlList').innerHTML=`<p class="muted">${/admin_zonelog/.test(error.message||'')?'서버 준비 전입니다 (SQL 한 번 실행 필요).':esc(error.message)}</p>`;return}
  st.data=data||{};const R=st.data.rounds||[];
  if(!R.length){$('zlList').innerHTML='<p class="muted">점검 기록이 아직 동기화되지 않았습니다 (30분 안에 들어옵니다).</p>';return}
  $('zlD').innerHTML=`<option value="">모든 회차 (${R.length}회)</option>`+R.map(r=>`<option value="${r.d}">${r.d} 점검 (${r.items.length}건)</option>`).join('');
  $('zlD').value=st.d;render();
}
function open(d){
  document.querySelector('main').classList.add('wide');['vLogin','vWait','vList','vEdit','vNat'].forEach(x=>{const e=$(x);if(e)e.hidden=true});sec.hidden=false;scrollTo(0,0);
  if(d){st.d=d;if($('zlD').options.length)$('zlD').value=d}
  location.hash='zl';load().then(()=>{if(st.data)render()});
}
function close(){sec.hidden=true;if(location.hash==='#zl')history.replaceState(null,'',location.pathname);show('vList')}
window.zlOpen=open;
const nm=l=>(l||[]).map(([r,n])=>esc(n)+(r==='강사'||r==='교습자'?'':` <small>(${esc(r)})</small>`)).join(', ');
const crs=r=>`${man(r[1])} <small>${r[2]}분${r[3]?' · '+esc(r[3]):''}${r[4]?' · 기타 '+man(r[4]):''}</small>`;
function body(x){
  if(x.k==='staff'){const a=x.w||[],b=x.o||[];return (a.length?`<div><span class="pl">＋ 들어옴 ${a.length}명</span>: ${nm(a)}</div>`:'')+(b.length?`<div><span class="mi">－ 빠짐 ${b.length}명</span>: ${nm(b)}</div>`:'')+(x.tag?`<div class="muted" style="font-size:14.5px">${esc(x.tag)}</div>`:'')}
  if(x.k==='fee'){const O=new Map(),W=new Map();(x.o||[]).forEach(r=>O.set(r[0],r));(x.w||[]).forEach(r=>W.set(r[0],r));
    const ks=[...new Set([...O.keys(),...W.keys()])].sort((p,q)=>p.localeCompare(q,'ko',{numeric:true}));
    const ch=ks.filter(k=>JSON.stringify(O.get(k))!==JSON.stringify(W.get(k))),same=ks.length-ch.length;
    const row=k=>{const a=O.get(k),b=W.get(k);return `<span class="c">${esc(k)}</span><span class="v">${a?crs(a):'<span class="pl">새 과정</span>'}</span><span class="v a">${b?crs(b):'<span class="mi">없어짐</span>'}</span>`};
    const hd='<span class="h">과정</span><span class="h">전</span><span class="h">후</span>',cut=ch.length>5?4:ch.length;
    return `<div class="fg">${hd}${ch.slice(0,cut).map(row).join('')}</div>${ch.length>cut?`<details><summary class="muted" style="font-size:15px;cursor:pointer;padding:4px">바뀐 과정 ${ch.length-cut}개 더 보기</summary><div class="fg">${ch.slice(cut).map(row).join('')}</div></details>`:''}${same?`<div class="muted" style="font-size:14.5px">그대로인 과정 ${same}개는 생략</div>`:''}`}
  if(x.k==='rename'||x.k==='move'||x.k==='tel')return `<div>${esc(x.o)}<span class="ar">→</span><b>${esc(x.w)}</b></div>`;
  if(x.k==='new')return `<div>${esc(x.w||'')}</div>`;
  if(x.k==='gone')return '<div class="mi">나이스 공개 목록에서 빠짐 (폐원·휴원 가능)</div>';
  if(x.k==='back')return '<div class="pl">공개 목록에 다시 나타남</div>';return ''}
const hit=(x,q)=>!q||(x.n||'').toLowerCase().includes(q)||[...(x.o||[]),...(x.w||[])].some(p=>Array.isArray(p)?String(p[1]).toLowerCase().includes(q):String(p).toLowerCase().includes(q))||(typeof x.o==='string'&&x.o.toLowerCase().includes(q));
const txt=x=>{const n=l=>(l||[]).map(([r,m])=>m+(r==='강사'||r==='교습자'?'':`(${r})`)).join(', ');
  if(x.k==='staff')return [(x.o||[]).length?`빠짐 ${x.o.length}명: ${n(x.o)}`:'-',(x.w||[]).length?`들어옴 ${x.w.length}명: ${n(x.w)}`:'-'];
  if(x.k==='fee'){const t=r=>`${r[0]} ${man(r[1])} (${r[2]}분${r[3]?' · '+r[3]:''}${r[4]?' · 기타 '+man(r[4]):''})`,O=new Map(),W=new Map();(x.o||[]).forEach(r=>O.set(r[0],r));(x.w||[]).forEach(r=>W.set(r[0],r));
    const ks=[...new Set([...O.keys(),...W.keys()])].sort((p,q)=>p.localeCompare(q,'ko',{numeric:true})).filter(k=>JSON.stringify(O.get(k))!==JSON.stringify(W.get(k)));return [ks.map(k=>O.get(k)?t(O.get(k)):k+' (새 과정)').join('\n'),ks.map(k=>W.get(k)?t(W.get(k)):k+' (없어짐)').join('\n')]}
  if(x.k==='gone')return ['공개 목록에 있음','목록에서 빠짐'];if(x.k==='new')return ['-',x.w||''];if(x.k==='back')return ['-','재등록'];return [String(x.o||''),String(x.w||'')]};
function cell(L,cls){const h=L.map(esc);return `<td class="${cls}">${h.length<=4?h.join('<br>'):h.slice(0,3).join('<br>')+`<details><summary>${h.length-3}줄 더</summary>${h.slice(3).join('<br>')}</details>`}</td>`}
function render(){
  const R=(st.data&&st.data.rounds)||[],q=st.q.toLowerCase(),RR=R.filter(r=>!st.d||r.d===st.d);
  const c=k=>RR.reduce((a,r)=>a+r.items.filter(x=>(!k||x.k===k)&&hit(x,q)).length,0);
  $('zlK').innerHTML=['',...KO.filter(k=>RR.some(r=>r.items.some(x=>x.k===k)))].map(k=>`<button data-k="${k}" aria-pressed="${st.k===k}">${k?KN[k]:'전체'}<span class="n">${c(k)}</span></button>`).join('');
  $('zlK').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.k=b.dataset.k;render()});
  const sum=RR.map(r=>{const n=KO.map(k=>[k,r.items.filter(x=>x.k===k).length]).filter(([,n])=>n).map(([k,n])=>`${KN[k]} ${n}`).join(' · ')||'학원가 안 변동 없음';return `<li><b>${md(r.d)} 점검</b>${r.from?` <small>(${md(r.from)} 대비)</small>`:''} · ${n}</li>`}).join('');
  const rows=[];RR.forEach(r=>{r.items.filter(x=>(!st.k||x.k===st.k)&&hit(x,q)).forEach((x,i)=>rows.push([r,x,i===0]))});
  $('zlList').innerHTML=`<ul class="feed" style="margin:4px 0 6px;font-size:15.5px">${sum}</ul><p class="muted" style="margin:0">${rows.length}건 · 표가 넓으면 옆으로 밀어 보세요</p>`+(rows.length?`<div class="tw"><table class="zt"><thead><tr><th>점검일</th><th>학원</th><th>종류</th><th>전</th><th>후</th></tr></thead><tbody>${rows.map(([r,x,f])=>{const [B,A]=txt(x);
    return `<tr class="${f?'r0':''}"><td class="nw">${md(r.d)}${r.from?`<br><small class="muted">${md(r.from)} 대비</small>`:''}</td><td class="an">${esc(x.n)}${x.k==='gone'?'':` <a href="./#rq=${encodeURIComponent(x.n||'')}" title="지도에서 보기">↗</a>`}</td><td class="nw"><span class="kb ${x.k}">${KN[x.k]||x.k}</span></td>${cell(B.split('\n'),'b4')}${cell(A.split('\n'),'af')}</tr>`}).join('')}</tbody></table></div>`:'<p class="muted">조건에 맞는 변동이 없습니다.</p>');
}
let XL=null;$('zlX').onclick=async()=>{try{
  if(!XL)XL=await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';sc.onload=()=>ok(window.XLSX);sc.onerror=()=>no(new Error('엑셀 도구를 불러오지 못했습니다'));document.head.appendChild(sc)});
  const q=st.q.toLowerCase(),aoa=[['점검일','비교 기준','학원','종류','전','후','나이스 번호']];
  ((st.data&&st.data.rounds)||[]).filter(r=>!st.d||r.d===st.d).forEach(r=>r.items.filter(x=>(!st.k||x.k===st.k)&&hit(x,q)).forEach(x=>{const [a,b]=txt(x);aoa.push([r.d,r.from||'',x.n,KN[x.k]||x.k,a,b,x.id])}));
  const ws=XL.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:11},{wch:11},{wch:28},{wch:10},{wch:60},{wch:60},{wch:24}];ws['!autofilter']={ref:'A1:G'+aoa.length};
  const wb=XL.utils.book_new();XL.utils.book_append_sheet(wb,ws,'은행사거리');XL.writeFile(wb,`은행사거리변동_${st.d||'전체'}_${new Date().toISOString().slice(0,10).replace(/-/g,'')}.xlsx`)
}catch(e){alert(e.message||e)}};
let tm;$('zlQ').oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>{st.q=e.target.value.trim();render()},250)};
$('zlD').onchange=e=>{st.d=e.target.value;render()};$('zlBack').onclick=close;
// 대시보드 박스: 제목 옆 '세부 보기' 버튼 + 박스 내용 누르면 최근 회차로 열림
const wd=$('wDate');if(wd){const btn=document.createElement('button');btn.textContent='누적 명단 보기';btn.className='pri';btn.style.cssText='padding:5px 10px;font-size:15.5px';btn.onclick=()=>open('');wd.parentNode.appendChild(btn)}
const wb=$('wBody');if(wb){wb.style.cursor='pointer';wb.title='눌러서 세부 변동 보기';wb.onclick=()=>open('')}
})();
