// 관리자 정보공개청구: 교육지원청별 회신 내용. 자료 = admin_dash().foi (edu-map-data tools/watch/foi/replies.json → dash.py foi)
// rows: {id 접수번호, sd 시도, n 기관, area 관할, st 상태, dec 결정, due 기한, chk 점검, rep 신고, dis 처분, fine 과태료(만원), note, names}
window.FOI=(()=>{
const Y=[2023,2024,2025,2026],K=[['chk','지도·점검'],['rep','위반 신고'],['dis','행정처분'],['fine','과태료(만원)']];
const FL=[['all','전체',()=>1],['ok','내용 확인',r=>r.st==='ok'],['auth','본인확인 필요',r=>r.st==='auth'],['file','파일 확인 필요',r=>r.st==='todo'||r.st==='nofile'],['wait','미회신',r=>r.st==='wait'],['name','학원 이름 공개',r=>r.names]];
let F=null,fl='all',sd='',q='',OPEN=new Set;
const n0=v=>v==null?'–':v.toLocaleString(),late=r=>r.due&&r.due<dkey(Date.now());
const tag=r=>{const [c,t]=r.st==='auth'?['a','본인확인 필요']:r.st==='todo'?['a','숫자 정리 전']:r.st==='nofile'?['r','파일 없음']:r.st==='wait'?(late(r)?['r','기한 지남']:['','미회신']):r.dec==='공개'?['g','공개']:r.dec==='부분공개'?['b','부분공개']:['',r.dec||'회신'];return `<span class="tag ${c}">${t}</span>`};
const say=r=>r.st==='auth'?'회신은 왔지만 휴대전화 본인확인을 해야 열립니다. 아직 내용을 보지 못했습니다.':r.st==='todo'?'회신은 받았지만 연도별 숫자를 아직 옮기지 못했습니다.':r.st==='wait'?(late(r)?`기한(${md(r.due)})이 지났는데 회신이 없습니다.`:`${md(r.due)}까지 답하기로 기한이 늘어났습니다.`):'';
function detail(r){const has=K.filter(([k])=>r[k]),s=say(r);
  return (s?`<p>${s}</p>`:'')
    +(has.length?`<table class="t d fy"><thead><tr><th></th>${Y.map(y=>`<th class="r">${y}</th>`).join('')}</tr></thead><tbody>${has.map(([k,t])=>`<tr><td>${t}</td>${r[k].map(v=>`<td class="r">${n0(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'')
    +(r.note?`<p>${esc(r.note)}</p>`:'')
    +(r.names?`<table class="t d fn"><thead><tr><th>학원</th><th>위반 내용</th><th class="r">처분일</th></tr></thead><tbody>${r.names.map(([n,k,d,w,m])=>`<tr><td>${esc(n)}</td><td>${esc(w)}${m?` <small class="nw">과태료 ${m}만원</small>`:''}</td><td class="r">${d.slice(2).replace(/-0?/g,'.')}</td></tr>`).join('')}</tbody></table>`:'')
    +(!s&&!has.length&&!r.note?'<p>적힌 내용이 없습니다.</p>':'')
    +`<small>관할 ${esc(r.area)} · 접수번호 ${esc(r.id)}</small>`}
function list(){const R=F.rows,on=r=>(!sd||r.sd===sd)&&(!q||(r.sd+r.n+r.area).includes(q)),f=FL.find(x=>x[0]===fl)[2],L=R.filter(r=>on(r)&&f(r));
  $('foChips').innerHTML=FL.map(([k,t,g])=>`<button class="chip" data-f="${k}" aria-pressed="${k===fl}">${t} <small>${R.filter(r=>on(r)&&g(r)).length}</small></button>`).join('');
  $('foList').innerHTML=L.length?`<table class="t fo"><thead><tr><th>교육지원청</th><th>회신</th>${Y.map((y,i)=>`<th class="r${i<2?' y':''}">${i?'':'<span class="cap">처분 </span>'}${i===2?'<span class="cap2">처분 </span>':''}${y}</th>`).join('')}</tr></thead><tbody>${L.map(r=>{const o=OPEN.has(r.id);
    return `<tr class="go${o?' op':''}" data-id="${r.id}" tabindex="0" aria-expanded="${o}"><td><span class="tri">${UI.ic('next',14)}</span><small>${r.sd}</small> ${esc(r.n)}</td><td>${tag(r)}</td>${Y.map((_,i)=>`<td class="r${i<2?' y':''}">${n0(r.dis&&r.dis[i])}</td>`).join('')}</tr>`+(o?`<tr class="nm"><td colspan="6"><div class="fd">${detail(r)}</div></td></tr>`:'')}).join('')}</tbody></table>`:'<p class="empty">조건에 맞는 곳이 없습니다.</p>'}
const bar=f=>{const pc=f.total?Math.round(f.answered/f.total*100):0;return `<div class="foi"><span><b>${f.answered}</b> <small>/ ${f.total}곳 회신</small></span><span class="bar"><i style="width:${pc}%"></i></span><small>${pc}%</small></div>`};
function draw(f){F=f;const d=f.date?md(f.date)+' 확인':'',box=$('foiBody');$('fDate').textContent=d;
  const c=k=>(f.rows||[]).filter(r=>r.st===k).length;
  $('fBody').innerHTML=`<div class="fh" data-go="foi">${bar(f)}</div>`+(f.rows?`<div class="fq"><button class="txt" data-go="foi/auth">본인확인 필요 ${c('auth')}</button><button class="txt" data-go="foi/wait">미회신 ${c('wait')}</button></div>`:'');
  if(!f.rows){box.innerHTML=`<div class="ch"><h2>회신 현황</h2><div class="g"><small>${d}</small></div></div><div class="cb">${bar(f)}</div>`;return}
  const S=[...new Set(f.rows.map(r=>r.sd))];
  box.innerHTML=`<div class="ch"><h2>회신 현황</h2><div class="g"><small>${d}</small></div></div><div class="cb">${bar(f)}</div>
<div class="fl"><select class="in" id="foSd" aria-label="시도"><option value="">전국</option>${S.map(s=>`<option>${s}</option>`).join('')}</select><input class="in" type="search" id="foQ" placeholder="교육지원청, 시·군·구 찾기" aria-label="교육지원청, 시·군·구 찾기" autocomplete="off"></div>
<div class="fl"><div class="chips" id="foChips" role="group" aria-label="회신 상태 고르기"></div></div><div id="foList"></div>
<div class="cf"><details class="why" style="margin:0"><summary>${UI.ic('info',14)}숫자 읽는 법</summary><p>위반 신고와 행정처분을 물은 청구입니다. 2026년은 11월까지입니다. –는 받지 못했거나 연도별로 나뉘지 않은 값이고, 줄을 누르면 받은 내용이 나옵니다. 지도·점검은 교육지원청에 따라 학원 수이거나 횟수입니다. 관리자만 볼 수 있습니다.</p></details></div>`;
  $('foSd').value=sd;$('foQ').value=q;$('foSd').onchange=e=>{sd=e.target.value;list()};$('foQ').oninput=e=>{q=e.target.value.trim();list()};
  $('foChips').onclick=e=>{const b=e.target.closest('[data-f]');if(b){fl=b.dataset.f;list()}};
  const tg=e=>{const r=e.target.closest('tr[data-id]');if(!r)return;const i=r.dataset.id;OPEN.has(i)?OPEN.delete(i):OPEN.add(i);list();return i};
  $('foList').onclick=tg;$('foList').onkeydown=e=>{if(e.key!=='Enter'&&e.key!==' ')return;const i=tg(e);if(i){e.preventDefault();$('foList').querySelector(`[data-id="${i}"]`).focus()}};
  list()}
function open(k){if(!FL.some(x=>x[0]===k))return;fl=k;sd=q='';if(F&&F.rows)draw(F)}
return {draw,open}})();
