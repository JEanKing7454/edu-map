// 관리자 '은행사거리 자동 점검 세부 보기' (v1.30.0, 12/16). 대시보드 자동 점검 박스를 누르면 열림.
// 데이터: Supabase sync_state k='zonelog' ← edu-map-data admin/zonelog.json (watch.py → zonelog.py). 강사 이름 포함 → 관리자 RPC admin_zonelog()로만 읽음.
(function(){
const KN={staff:'강사 명단',fee:'교습비',rename:'이름 변경',new:'신규',gone:'목록에서 빠짐',back:'재등록',move:'이전',tel:'전화'};
const KO=['staff','fee','rename','new','gone','move','tel','back'];
const st={d:'',k:'',q:'',data:null};
const sec=document.getElementById('vZl');sec.innerHTML=`<div class="pg seg" role="group" aria-label="범위"><button data-go="aca" aria-pressed="false">전국</button><button data-go="aca/zone" aria-pressed="true">은행사거리</button></div><div class="card">
<div class="fl"><input class="in" type="search" id="zlQ" placeholder="학원, 강사 이름 찾기" aria-label="학원, 강사 이름 찾기" autocomplete="off"><select class="in" id="zlD" aria-label="회차"></select><select class="in scs" id="zlS1"></select><select class="in scs" id="zlS2"></select></div>
<div class="fl"><div class="chips" id="zlK" role="group" aria-label="종류"></div></div>
<div class="fl"><small id="zlInfo"></small><div class="g"><button class="btn" id="zlX">${UI.ic('save')}엑셀</button></div></div>
<div id="zlList"><p class="empty">불러오는 중</p></div></div>`;
const man=v=>v==null?'-':(v/10000).toFixed(1)+'만원';
const SO=mkSort('zlSort',[['d','점검일',-1],['n','학원',1],['k','종류',1],['c','전후 비교',-1]],'최근 점검 순',['zlS1','zlS2'],()=>render());
const VAL={d:v=>v[0].d,n:v=>v[1].n||'',k:v=>KN[v[1].k]||v[1].k,c:v=>LG.cnt(v[1])};
const pick=()=>{const q=st.q.toLowerCase(),L=[];((st.data&&st.data.rounds)||[]).filter(r=>!st.d||r.d===st.d).forEach(r=>r.items.forEach(x=>{if((!st.k||x.k===st.k)&&hit(x,q))L.push([r,x])}));return SO.S.length?L.sort(SO.cmp(VAL,()=>0)):L}; // 순위가 같으면 원래 순서(최근 점검 먼저)
async function load(){
  if(st.data)return;
  const {data,error}=await sb.rpc('admin_zonelog');
  if(error){$('zlList').innerHTML=FAIL('zlRe');$('zlRe').onclick=load;return}
  st.data=data||{};const R=st.data.rounds||[];
  if(!R.length){$('zlList').innerHTML='<p class="empty">점검 기록이 아직 들어오지 않았습니다. 30분 안에 들어옵니다.</p>';return}
  $('zlD').innerHTML=`<option value="">모든 회차 (${R.length}회)</option>`+R.map(r=>`<option value="${r.d}">${r.d} 점검 (${r.items.length}건)</option>`).join('');
  $('zlD').value=st.d;render();
}
// 한눈에 표에서 학원을 누르면 그 이름(q)으로 엶
window.zlOpen=q=>{if(q){st.q=q;st.d='';st.k='';$('zlQ').value=q;if(st.data)$('zlD').value=''}if(st.data)render();else load()};
const hit=(x,q)=>!q||(x.n||'').toLowerCase().includes(q)||[...(x.o||[]),...(x.w||[])].some(p=>Array.isArray(p)?String(p[1]).toLowerCase().includes(q):String(p).toLowerCase().includes(q))||(typeof x.o==='string'&&x.o.toLowerCase().includes(q));
const txt=x=>{const n=l=>(l||[]).map(([r,m])=>m+(r==='강사'||r==='교습자'?'':`(${r})`)).join(', ');
  if(x.k==='staff')return [(x.o||[]).length?`빠짐 ${x.o.length}명: ${n(x.o)}`:'-',(x.w||[]).length?`들어옴 ${x.w.length}명: ${n(x.w)}`:'-'];
  if(x.k==='fee'){const t=r=>`${r[0]} ${man(r[1])} (${r[2]}분${r[3]?' · '+r[3]:''}${r[4]?' · 기타 '+man(r[4]):''})`,O=new Map(),W=new Map();(x.o||[]).forEach(r=>O.set(r[0],r));(x.w||[]).forEach(r=>W.set(r[0],r));
    const ks=[...new Set([...O.keys(),...W.keys()])].sort((p,q)=>p.localeCompare(q,'ko',{numeric:true})).filter(k=>JSON.stringify(O.get(k))!==JSON.stringify(W.get(k)));return [ks.map(k=>O.get(k)?t(O.get(k)):k+' (새 과정)').join('\n'),ks.map(k=>W.get(k)?t(W.get(k)):k+' (없어짐)').join('\n')]}
  if(x.k==='gone')return ['공개 목록에 있음','목록에서 빠짐'];if(x.k==='new')return ['-',x.w||''];if(x.k==='back')return ['-','재등록'];return [String(x.o||''),String(x.w||'')]};
function render(){
  const R=(st.data&&st.data.rounds)||[],q=st.q.toLowerCase(),RR=R.filter(r=>!st.d||r.d===st.d);
  const c=k=>RR.reduce((a,r)=>a+r.items.filter(x=>(!k||x.k===k)&&hit(x,q)).length,0);
  $('zlK').innerHTML=['',...KO.filter(k=>RR.some(r=>r.items.some(x=>x.k===k)))].map(k=>`<button data-k="${k}" class="chip" aria-pressed="${st.k===k}">${k?KN[k]:'전체'} <small>${c(k)}</small></button>`).join('');
  $('zlK').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.k=b.dataset.k;render()});
  const cnt=r=>KO.map(k=>[k,r.items.filter(x=>x.k===k).length]).filter(([,n])=>n).map(([k,n])=>`${KN[k]} ${n}`).join(', ')||'변동 없음';
  const rows=pick(),byD=!SO.S.length||SO.S[0][0]==='d';
  $('zlInfo').textContent=`${rows.length.toLocaleString()}건`;
  $('zlList').innerHTML=(rows.length?SO.bar()+`<table class="t lg-t"><thead><tr>${['d','n','k','c'].map(k=>SO.th(k,'h-'+k)).join('')}</tr></thead><tbody>${rows.map(([r,x],i)=>{
    return `<tr class="${byD&&i&&rows[i-1][0]!==r?'r0':''}"><td class="wh nw">${md(r.d)} 점검${r.from?`<small><span class="m2"> · </span>${md(r.from)} 대비</small>`:''}</td>${LG.name(x)}<td class="kd">${LG.tag(x.k,KN)}</td><td class="cp">${LG.cmp(x,txt(x).map(t=>t.split('\n')))}</td></tr>`}).join('')}</tbody></table>`:'<p class="empty">조건에 맞는 변동이 없습니다.</p>')
    +(RR.length?`<div class="cf"><details class="why" style="margin:0"><summary>${UI.ic('info',14)}회차별 요약 ${RR.length}회</summary><p>${RR.map(r=>`${md(r.d)}: ${cnt(r)}`).join('<br>')}</p></details></div>`:'');SO.bind($('zlList'));
}
let XL=null;$('zlX').onclick=async()=>{try{
  if(!XL)XL=await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';sc.onload=()=>ok(window.XLSX);sc.onerror=()=>no(new Error('엑셀 도구를 불러오지 못했습니다'));document.head.appendChild(sc)});
  const aoa=[['점검일','비교 기준','학원','종류','전','후','나이스 번호']];
  pick().forEach(([r,x])=>{const [a,b]=txt(x);aoa.push([r.d,r.from||'',x.n,KN[x.k]||x.k,a,b,x.id])});
  const ws=XL.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:11},{wch:11},{wch:28},{wch:10},{wch:60},{wch:60},{wch:24}];ws['!autofilter']={ref:'A1:G'+aoa.length};
  const wb=XL.utils.book_new();XL.utils.book_append_sheet(wb,ws,'은행사거리');XL.writeFile(wb,`은행사거리변동_${st.d||'전체'}_${new Date().toISOString().slice(0,10).replace(/-/g,'')}.xlsx`)
}catch(e){alert(e.message||e)}};
let tm;$('zlQ').oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>{st.q=e.target.value.trim();render()},250)};
$('zlD').onchange=e=>{st.d=e.target.value;render()};
})();
