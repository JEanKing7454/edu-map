// 관리자 '전국 변동 누적' 보기 (v1.17.0, 12/9). 데이터: Supabase nat_change ← edu-map-data admin/natlog/latest.json (매주 수요일 national.py).
// 강사 이름이 들어 있어 관리자 RPC(admin_natlog*)로만 읽음.
// 전국·은행사거리 명단이 함께 쓰는 표 칸
const LG={
  // 바뀐 개수(전후 비교 칸 정렬): 교습비는 바뀐 과정 수, 강사는 빠짐+들어옴 인원, 나머지는 1. 서버 admin_natlog_s 의 계산과 같아야 함
  cnt:x=>{if(x.k==='staff')return (x.o||[]).length+(x.w||[]).length;if(x.k!=='fee')return 1;const O=new Map((x.o||[]).map(r=>[r[0],JSON.stringify(r)])),W=new Map((x.w||[]).map(r=>[r[0],JSON.stringify(r)]));return [...new Set([...O.keys(),...W.keys()])].filter(k=>O.get(k)!==W.get(k)).length},
  tag:(k,KN)=>`<span class="tag ${({staff:'b',fee:'a',gone:'r',new:'g',new_nogeo:'g',back:'g'})[k]||''}">${KN[k]||esc(k)}</span>`,
  name:x=>`<td class="n">${esc(x.n)}${x.k==='gone'?'':`<a href="./#rq=${encodeURIComponent(x.n||'')}">지도</a>`}</td>`,
  // 전후 비교표. 교습비는 과정마다 한 줄(바뀐 과정만, 많으면 접음), 강사는 빠짐·들어옴, 나머지는 전·후. ba=[전 줄들, 후 줄들]
  cmp:(x,ba)=>{const T=(h,R)=>`<table class="cmp${h.length>2?' c3':''}">${h[1]?`<tr>${h.map(t=>`<th>${t}</th>`).join('')}</tr>`:''}${R.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
    if(x.k==='fee'){const m=v=>v==null?'-':(v/10000).toFixed(1)+'만원',O=new Map((x.o||[]).map(r=>[r[0],r])),W=new Map((x.w||[]).map(r=>[r[0],r]));
      const c=r=>`<b>${m(r[1])}</b> <small>${[r[2]+'분',r[3]&&esc(r[3]),r[4]&&'기타 '+m(r[4])].filter(Boolean).map((t,i,l)=>`<span class="nw">${t}${i<l.length-1?' ·':''}</span>`).join(' ')}</small>`;
      const all=[...new Set([...O.keys(),...W.keys()])].sort((p,q)=>p.localeCompare(q,'ko',{numeric:true})),ch=all.filter(k=>JSON.stringify(O.get(k))!==JSON.stringify(W.get(k)));
      const R=(ch.length?ch:all).map(k=>[esc(k),O.has(k)?c(O.get(k)):'<span class="in-c">새 과정</span>',W.has(k)?c(W.get(k)):'<span class="out-c">없어짐</span>']),n=R.length>6?5:R.length;
      return T(['과정','전','후'],R.slice(0,n))+(R.length>n?`<details><summary>과정 ${R.length-n}개 더 보기</summary>${T(['','',''],R.slice(n))}</details>`:'')}
    if(x.k==='staff'){const o=x.o||[],w=x.w||[],n=l=>l.map(([r,m])=>`<span class="nw">${esc(m)}${r==='강사'||r==='교습자'?'':`(${esc(r)})`}</span>`).join(', ')||'-';
      return T([`<span${o.length?' class="out-c"':''}>빠짐 ${o.length}명</span>`,`<span${w.length?' class="in-c"':''}>들어옴 ${w.length}명</span>`],[[n(o),n(w)]])}
    return T(['전','후'],[ba.map(l=>l.map(esc).join('<br>'))])}};
(function(){
const KN={fee:'교습비',staff:'강사 명단',new:'신규',gone:'목록에서 빠짐',rename:'이름 변경',move:'이전',tel:'전화',new_nogeo:'신규'};
const KO=['fee','staff','new','gone','rename','move','tel'];
const SDO=['서울','부산','대구','인천','광주','대전','울산','세종','경기','강원','충북','충남','전북','전남','경북','경남','제주'];
const st={q:'',k:null,d:null,sd:null,of:null,rg:null,zn:null,off:0,rows:[],total:0,ds:[]}; // sd 시·도 이름, of 교육지원청(예 sb:북부), rg 시·군·구('?'=미확인), zn 학원가 이름
const sec=document.getElementById('vNat');sec.innerHTML=`<div class="pg seg" role="group" aria-label="범위"><button data-go="aca" aria-pressed="true">전국</button><button data-go="aca/zone" aria-pressed="false">은행사거리</button></div><div class="card">
<div class="fl reg3"><select class="in" id="natS" aria-label="시·도"></select><select class="in" id="natO" aria-label="교육지원청"></select><select class="in" id="natR" aria-label="시·군·구"></select><select class="in" id="natZ" aria-label="학원가"></select></div>
<div class="fl"><input class="in" type="search" id="natQ" placeholder="학원, 강사 이름 찾기" aria-label="학원, 강사 이름 찾기" autocomplete="off"><select class="in" id="natD" aria-label="회차"></select><select class="in scs" id="natS1"></select><select class="in scs" id="natS2"></select></div>
<div class="fl"><div class="chips" id="natK" role="group" aria-label="종류"></div></div>
<div class="fl"><small id="natInfo"></small><div class="g"><small id="natSel"></small><button class="btn" id="natClr" hidden>선택 해제</button><button class="btn" id="natPr" hidden>선택 인쇄</button><button class="btn" id="natXs" hidden>선택 엑셀</button><button class="btn" id="natXa">${UI.ic('save')}전체 엑셀</button></div></div>
<div id="natList"></div><div class="cf" id="natMoreW" hidden><button class="btn wide" id="natMore">더 보기</button></div></div>`;
const man=v=>v==null?'-':(v/10000).toFixed(1)+'만원';
// 한눈에 표의 숫자를 누르면 그 회차(d)·종류(k)로 엶
let ON=false;window.natOpen=(d,k)=>{if(ON&&!d&&!k)return;if(d||k){st.d=d||null;st.k=k||null;st.sd=st.of=st.rg=st.zn=null;st.q='';$('natQ').value=''}ON=true;loadMeta()};
async function loadMeta(){
  let m;try{m=await rpc('admin_natlog_meta')}catch(e){ON=false;$('natList').innerHTML=FAIL('natRe');$('natRe').onclick=()=>natOpen();return}
  st.ds=[...new Set(m.map(x=>x.d))];st.cnt=null;menus();go();
}
// 지역 풀다운: 시·도 → 교육지원청 → 시·군·구 (목록은 관리자 지역표 BY). 숫자는 서버가 센 값으로, 자기 조건만 빼고 나머지 조건을 모두 적용한 건수. 고른 칸에는 숫자를 뺌(건수는 아래에 나옴, 휴대폰에서 잘림)
const CODE=Object.fromEntries(Object.entries(SHORT).map(([c,n])=>[n,c]));
const EH='중계동 은행사거리 학원가',zs=z=>z.replace(/ 학원가/,'');
const offs=()=>Object.entries((st.sd&&BY[CODE[st.sd]])||{});
const regsOf=()=>st.rg?[st.rg]:st.of?(offs().find(o=>o[0]===st.of)||[,[]])[1]:null;
const args=off=>({p_q:st.q||null,p_kind:st.k,p_d:st.d,p_sido:st.sd,p_regs:regsOf(),p_off:off,p_zone:st.zn,p_sort:SO.S.map(([k,d])=>k+(d<0?'-':'+')).join(',')||null});
// 정렬은 서버가 전체 결과에 적용(화면에는 100건씩). r 지역(시·도, 시·군·구), c 바뀐 개수
const SO=mkSort('natSort',[['d','회차',-1],['r','지역',1],['n','학원',1],['k','종류',1],['c','전후 비교',-1]],'최근 회차, 지역 순',['natS1','natS2'],()=>go());
function menus(){
  const C=st.cnt,n=c=>C?` (${(c||0).toLocaleString()})`:'',rc=(sd,rs)=>C?C.rc.reduce((a,[s,r,c])=>a+((!sd||s===sd)&&(!rs||rs.includes(r))?c:0),0):0,sum=o=>Object.values(o||{}).reduce((a,c)=>a+c,0);
  const op=(v,t,on)=>`<option value="${esc(v)}"${on?' selected':''}>${esc(t)}</option>`,rp=(v,t,c,on)=>op(v,t+(on?'':n(c)),on),O=offs(),nm=(a,b)=>a.localeCompare(b,'ko');
  $('natS').innerHTML=rp('','전국',rc(),!st.sd)+SDO.map(s=>rp(s,s,rc(s),st.sd===s)).join('');
  $('natO').innerHTML=op('',st.sd?'교육지원청 전체':'교육지원청',!st.of)+O.slice().sort((a,b)=>nm(a[0],b[0])).map(([o,rs])=>rp(o,oname(o),rc(st.sd,rs),st.of===o)).join('');
  const L=O.filter(o=>!st.of||o[0]===st.of).flatMap(o=>o[1]).sort((a,b)=>nm(sh(a),sh(b))),un=rc(st.sd,['?']);
  $('natR').innerHTML=op('',st.sd?'시·군·구 전체':'시·군·구',!st.rg)+L.map(r=>rp(r,sh(r),rc(st.sd,[r]),st.rg===r)).join('')+(st.sd&&!st.of&&(un||st.rg==='?')?rp('?','주소 미확인',un,st.rg==='?'):'');
  // 학원가: 고른 지역 안의 것만(학원가를 고른 동안은 전국을 보여 다른 학원가로 바로 옮김). 은행사거리는 매일 따로 점검해 이 목록에 다 없으므로 은행사거리 탭으로 보냄
  const Z=(C?C.zc:[]).filter(([,s,r])=>st.zn||(!st.sd||s===st.sd)&&(st.rg?r===st.rg:!st.of||regsOf().includes(r))),zo=([z,,,c])=>z===EH?op(z,zs(z)+' (매일 점검)',false):rp(z,zs(z),c,st.zn===z),by=(a,b)=>b[3]-a[3]||nm(a[0],b[0]);
  $('natZ').innerHTML=op('',Z.length?'학원가':'학원가 없음',!st.zn)+(st.sd&&!st.zn?Z.sort(by).map(zo).join(''):SDO.map(s=>[s,Z.filter(z=>z[1]===s).sort(by)]).filter(x=>x[1].length).map(([s,l])=>`<optgroup label="${s}">${l.map(zo).join('')}</optgroup>`).join(''));
  $('natZ').disabled=!Z.length;
  $('natO').disabled=$('natR').disabled=!st.sd;
  $('natD').innerHTML=op('',`전체 회차 (${st.ds.length}회${C?` · ${sum(C.dc).toLocaleString()}건`:''})`,!st.d)+st.ds.map(d=>op(d,d+(C?` (${(C.dc[d]||0).toLocaleString()}건)`:''),st.d===d)).join('');
  $('natK').innerHTML=[null,...KO].map(k=>`<button data-k="${k||''}" class="chip" aria-pressed="${(st.k||null)===k}">${k?KN[k]:'전체'}${C?` <small>${(k?C.kc[k]||0:sum(C.kc)).toLocaleString()}</small>`:''}</button>`).join('');
  $('natK').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.k=b.dataset.k||null;menus();go()});
}
let seq=0;
async function go(more){
  if(!more){st.off=0;st.rows=[]}
  const my=++seq;$('natInfo').textContent='불러오는 중';
  let r;try{r=await rpc('admin_natlog_s',args(st.off))}catch(e){$('natInfo').textContent='';$('natList').innerHTML=FAIL('natRe');$('natRe').onclick=()=>go(more);return}
  if(my!==seq)return;
  st.cnt=r;menus();st.total=r.total;st.rows=st.rows.concat(r.rows);st.off=st.rows.length;
  $('natInfo').textContent=st.total?`${st.total.toLocaleString()}건${st.total>st.rows.length?` 중 ${st.rows.length.toLocaleString()}건 표시`:''}`:'';
  if(st.zn&&r.ng)$('natInfo').textContent+=`${st.total?' · ':''}${sh(st.rg)} 신규 중 위치를 모르는 ${r.ng}건은 학원가에 못 넣음`;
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
function render(){
  $('natList').innerHTML=st.rows.length?SO.bar()+`<table class="t lg-t"><thead><tr><th class="s"><input type="checkbox" class="ck" id="natAll" aria-label="보이는 줄 모두 선택"><span>보이는 줄 모두 선택</span></th>${['d','r','n','k','c'].map(k=>SO.th(k,'h-'+k)).join('')}</tr></thead><tbody>${st.rows.map((x,i)=>{
    return `<tr class="${SEL.has(key(x))?'on':''}"><td class="s"><input type="checkbox" class="ck" data-i="${i}" aria-label="${esc(x.n)} 선택" ${SEL.has(key(x))?'checked':''}></td><td class="wh nw">${md(x.d)}<span class="m2"> · ${esc(x.sd)} ${esc(x.reg)}</span></td><td class="wh r2 nw">${esc(x.sd)}<br><small>${esc(x.reg)}</small></td>${LG.name(x)}<td class="kd">${LG.tag(x.k,KN)}</td><td class="cp">${LG.cmp(x,ba(x))}</td></tr>`}).join('')}</tbody></table>`:'<p class="empty">해당하는 변동이 없습니다.</p>';
  SO.bind($('natList'));$('natMoreW').hidden=st.rows.length>=st.total;
  $('natList').querySelectorAll('tbody input').forEach(c=>c.onchange=()=>{const x=st.rows[+c.dataset.i];c.checked?SEL.add(key(x)):SEL.delete(key(x));c.closest('tr').classList.toggle('on',c.checked);selInfo()});
  const all=$('natAll');if(all)all.onchange=()=>{st.rows.forEach(x=>all.checked?SEL.add(key(x)):SEL.delete(key(x)));render()};selInfo();
}
const PICK=new Map();
function selInfo(){st.rows.forEach(x=>{if(SEL.has(key(x)))PICK.set(key(x),x)});for(const k of [...PICK.keys()])if(!SEL.has(k))PICK.delete(k);
  $('natSel').textContent=SEL.size?`${SEL.size}건 선택`:'';$('natPr').hidden=$('natXs').hidden=$('natClr').hidden=!SEL.size}
const picked=()=>[...PICK.values()].sort((a,b)=>b.d.localeCompare(a.d)||a.sd.localeCompare(b.sd)||(a.reg||'').localeCompare(b.reg||'')||(a.n||'').localeCompare(b.n||''));
const where=()=>st.zn||st.rg==='?'?st.sd+' 주소 미확인':st.rg?st.sd+' '+sh(st.rg):st.of?st.sd+' '+oname(st.of):st.sd||'';
async function allRows(){const out=[];let off=0;$('natInfo').textContent='전체를 모으는 중…';
  for(;;){const r=await rpc('admin_natlog_s',args(off));out.push(...r.rows);off+=r.rows.length;if(!r.rows.length||off>=r.total||off>=20000)break}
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
$('natD').onchange=e=>{st.d=e.target.value||null;menus();go()};
$('natS').onchange=e=>{st.sd=e.target.value||null;st.of=st.rg=st.zn=null;menus();go()};
$('natO').onchange=e=>{st.of=e.target.value||null;st.rg=st.zn=null;const o=offs().find(x=>x[0]===st.of);if(o&&o[1].length===1)st.rg=o[1][0];menus();go()};
// 시·군·구를 바로 골라도 그 교육지원청이 함께 골라짐
$('natR').onchange=e=>{st.zn=null;st.rg=e.target.value||null;const o=st.rg&&offs().find(x=>x[1].includes(st.rg));if(o)st.of=o[0];else if(st.of&&offs().find(x=>x[0]===st.of)[1].length===1)st.of=null;menus();go()};
// 학원가를 고르면 그 학원가가 있는 시·군·구까지 함께 맞춤(목록은 학원가 경계 기준)
$('natZ').onchange=e=>{const z=e.target.value;if(z===EH){menus();location.hash='#aca/zone';return}
  st.zn=z||null;const x=z&&st.cnt.zc.find(x=>x[0]===z);if(x){st.sd=x[1];st.rg=x[2];const o=offs().find(o=>o[1].includes(x[2]));st.of=o?o[0]:null}menus();go()};
$('natMore').onclick=()=>go(true);
$('natPr').onclick=()=>doPrint(picked());$('natXs').onclick=()=>xlsx(picked(),'선택').catch(err);
$('natXa').onclick=async()=>{try{await xlsx(await allRows(),[where(),st.d||'전체'].filter(Boolean).join('_'))}catch(e){err(e)}};
$('natClr').onclick=()=>{SEL.clear();PICK.clear();render()};
})();
