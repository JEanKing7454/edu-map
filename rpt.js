// A-Atlas EduMap 관리자용 학원 A4 리포트 (v1.13.0, 과목 전문 비교 v1.19.0)
// - 관리자 로그인한 사람에게만 정보창에 "A4 리포트" 버튼이 보임
// - 새 창에 A4 한 장 크기로 만들고, 인쇄(또는 PDF 저장) 버튼 제공
// - 관리자 권한 링크에서 '리포트 인쇄·PDF 저장'(rptprint)이 꺼져 있으면: 버튼 숨김, 인쇄하면 안내만 있는 빈 쪽, 설립자·강사 칸에 '링크 이름 · 연 날짜·시각' 워터마크 (v1.38.0)
// - 강사 이름은 관리자 RPC(admin_staff)로만 받음. 리포트 창은 저장·공유되지 않음
// - 홈페이지·블로그 화면은 워드프레스 mShots(무료, 키 없음)로 그때그때 캡처한 이미지를 보여 줌
(window.EDU?f=>f(window.EDU):f=>(window.__eduQ=window.__eduQ||[]).push(f))(H=>{
const {admTok,admRpc,admFresh,STC,REPSEL,repOf}=H;const admView=H.admCan?()=>H.admCan('rpt'):(H.admView||admTok);const canSt=()=>!H.admCan||H.admCan('staff');const canPr=()=>!H.admCan||H.admCan('rptprint');const pa=H.getPop();let RREC=null;
const RL=[];const btn=r=>{let i=RL.indexOf(r);if(i<0){RL.push(r);i=RL.length-1}return '<div class="rptw"><button type="button" class="rptgo" data-ri="'+i+'">A4 리포트</button></div>'};
 H.setPop(r=>{const h=pa(r);if(!admView()||!r||!r.n)return h;RREC=r;return h+btn(r)});
 if(H.setDetX)H.setDetX(r=>(!admView()||!r||!r.n)?'':btn(r));
const st=document.createElement('style');st.textContent='.rptw{margin:8px 0 2px;padding-top:6px;border-top:1px dashed #f2b48a}.pop button.rptgo,.pop .gl button.rptgo{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:5px;width:auto;cursor:pointer;font-size:12px;font-weight:700;color:#fff;background:#e8772e;border:1px solid #e8772e;border-radius:999px;padding:3px 12px}.pop button.rptgo:hover,.pop .gl button.rptgo:hover{background:#c95f1c}.pop button.rptgo::before{content:"";width:9px;height:11px;border:1.5px solid #fff;border-radius:1px;box-sizing:border-box}';document.head.appendChild(st);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.rptgo');if(!b)return;const rr=RL[+b.dataset.ri]||RREC;if(!rr)return;e.preventDefault();e.stopPropagation();openReport(rr)},true);

const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const man=x=>x?(x/10000).toFixed(1)+'만원':'-';
const med=a=>{a=a.filter(x=>x>0).sort((x,y)=>x-y);if(!a.length)return 0;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
function inRing(p,rg){let c=false;for(let i=0,j=rg.length-1;i<rg.length;j=i++){const [yi,xi]=rg[i],[yj,xj]=rg[j];if(((yi>p[0])!==(yj>p[0]))&&(p[1]<(xj-xi)*(p[0]-yi)/(yj-yi)+xi))c=!c}return c}
function zoneOf(r){if(!r.ll||!Array.isArray(H.zones()))return null;return H.zones().find(z=>(z.bnd||[]).some(rg=>inRing(r.ll,rg)))||null}
function thumU(u){return 'https://image.thum.io/get/width/1200/crop/900/noanimate/'+u.replace(/^https?:\/\/blog\.naver\.com\//,'https://m.blog.naver.com/')}
function shotU(u){let v=u.replace(/^https?:\/\/blog\.naver\.com\//,'https://m.blog.naver.com/');return 'https://s.wordpress.com/mshots/v1/'+encodeURIComponent(v)+'?w=1200&h=900'}
const LKT={home:'홈페이지',hq:'본사 홈페이지',blog:'블로그',cafe:'카페',insta:'인스타그램',youtube:'유튜브',band:'밴드'};
const pos=(v,q1,q3)=>!v||!q1||!q3?'':v<q1?'<span class="lo">가운데 절반보다 낮음</span>':v>q3?'<span class="hi">가운데 절반보다 높음</span>':'<span class="mid">가운데 절반 안</span>';

// 한 과목 전문 판정: 정규(25일 이상) 과정 중 한 과목만 든 과정이 80% 이상이면 'OO 전문'
// (과목을 알 수 없는 '중등A'·'심화' 같은 과정이 섞이면: 과목이 보이는 과정의 80% 이상 + 그런 과정이 절반 이상, 또는 학원 이름에 그 과목이 있고 60% 이상)
// '(국,영,수)'처럼 쉼표·점으로 나열한 과목도 여러 과목으로 읽음 (12/16)
const SJK=[['수학',/수학|연산|산수|미적|기하|확통|확률/],['영어',/영어|파닉스|토익|토플|텝스|회화|영문/],['국어',/국어|독서|논술|문학|글쓰기|화법|언매/],['과학',/과학|물리|화학|생명|생물|지구|과탐/],['사회',/사회|사탐|역사|한국사|지리|윤리/]],SAB={국:'국어',영:'영어',수:'수학',과:'과학',사:'사회'};
const sjOf=n=>{n=String(n||'').replace(/\s+/g,'').replace(/([국영수과사])[,.·\/]+(?=[국영수과사])/g,'$1');const s=new Set;SJK.forEach(([k,re])=>{if(re.test(n))s.add(k)});if(!/단과/.test(n)){const m=n.match(/[국영수과사]{2,5}/g);if(m)m.forEach(t=>{if(new Set(t).size>=2)[...t].forEach(ch=>s.add(SAB[ch]))})}if(s.size>1&&s.has('국어')&&!/국어|독서|문학|국/.test(n.replace(/[영수과사]/g,'')))s.delete('국어');return s};
const dys0=p=>{if(!p)return 30;const m=String(p).match(/^(?:(\d+)개월)?(?:(\d+)일)?$/);return m&&(m[1]||m[2])?(+(m[1]||0))*30+(+(m[2]||0)):0};
function spOf(c,nm){const rg=(c||[]).filter(x=>x&&x[0]!=null&&dys0(x[3])>=25);if(!rg.length)return null;const cnt={};let idn=0;rg.forEach(x=>{const s=sjOf(x[0]);if(s.size)idn++;if(s.size===1){const k=[...s][0];cnt[k]=(cnt[k]||0)+1}});const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0]||['',0];
 const [k,v]=top,ns=sjOf(String(nm||'').replace(/학원|교습소/g,'')),inN=!!k&&ns.has(k);if(k&&(!ns.size||inN)&&(v/rg.length>=0.8||(v/idn>=0.8&&idn/rg.length>=0.5)||(inN&&v/rg.length>=0.6)))return k;
 // 과정 이름에 과목이 거의 없으면('고등방학특강반' 등) 학원 이름의 한 과목을 따름: 다른 과목이 든 과정이 20% 이하일 때
 if(ns.size===1){const N=[...ns][0],oth=rg.filter(x=>{const t=sjOf(x[0]);return t.size&&!(t.size===1&&t.has(N))}).length;if(oth/rg.length<=0.2)return N}
 // 학원 이름과 상관없이, 과목이 적힌 과정이 모두 같은 한 과목뿐이면(학년만 적힌 과정은 같은 과목 반으로 봄) 그 과목 전문 (사용자 12/16, 예: 팀로지컬)
 // 조건: 그 과목 과정 2개 이상·정규 과정의 3분의 1 이상, 여러 과목이 든 과정·종합·연합·전과목 과정 없음, 학원 이름에 다른 과목 없음
 if(k&&v===idn&&v>=2&&v/rg.length>=1/3&&ns.size<=1&&(!ns.size||inN)&&!rg.some(x=>/종합|전과목|연합|전과/.test(String(x[0]))))return k;
 return null}

async function openReport(r){
 // 새 창(팝업)은 휴대폰·설치 앱에서 막히거나 안 보여서, 같은 페이지 위 전체 화면으로 띄움
 const old=document.getElementById('rptov');if(old)old.remove();
 const ov=document.createElement('div');ov.id='rptov';ov.style.cssText='position:fixed;inset:0;z-index:100000;background:#1e2a3a;display:flex;flex-direction:column;overflow:hidden';
 ov.innerHTML='<div style="flex:none;display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#12263c;color:#fff;font:700 14px sans-serif"><span>A4 리포트</span><button type="button" id="rptx" style="all:unset;cursor:pointer;padding:6px 14px;border:1px solid #fff;border-radius:999px;font-size:13px">닫기 ✕</button></div><iframe title="A4 리포트" style="flex:1;border:0;width:1px;min-width:100%;background:#fff"></iframe>';
 const np=!canPr();document.documentElement.classList.toggle('rptnp',np);
 document.body.appendChild(ov);const fr=ov.querySelector('iframe');const close=()=>{ov.remove();document.documentElement.classList.remove('rptnp');removeEventListener('keydown',esc)};const esc=e=>{if(e.key==='Escape')close()};addEventListener('keydown',esc);ov.querySelector('#rptx').onclick=close;
 const w=fr.contentWindow;
 w.document.write('<meta charset="utf-8"><title>리포트 준비 중</title><p style="font-family:sans-serif;padding:20px">리포트를 만드는 중…</p>');
 const o=r.of||{},c=(o.c||[]).filter(x=>x&&x[0]!=null);
 // 강사 명단 (관리자 전용)
 let staff=null,stErr='';
 if(o.id&&r.__r&&!canSt())stErr='이 링크는 강사 명단 권한이 없어 이름은 빼고 보여 줍니다';
 else if(o.id&&r.__r){try{if(STC){if(!STC[r.__r])STC[r.__r]=await admRpc('admin_staff',{p_reg:r.__r})||{};const it=STC[r.__r][o.id];staff=it&&it.s||[]}}catch(err){stErr=err.message==='login'?'관리자 화면에서 다시 로그인해 주세요':'명단을 불러오지 못했습니다'}}
 const z=zoneOf(r);
 // 같은 강사 명단이 여러 지점에 등록된 계열 찾기 (같은 지역 안, 이름 10명 이상·작은 쪽 명단의 절반 이상 겹침)
 let grp=null,area={};
 try{const all=STC[r.__r]||{},me=new Set((staff||[]).filter(x=>x[0]==='강사').map(x=>x[1]));
  if(me.size>=10){const mem=[];for(const [id,it] of Object.entries(all)){if(id===o.id)continue;const ns=new Set((it.s||[]).filter(x=>x[0]==='강사').map(x=>x[1]));let k=0;ns.forEach(n=>{if(me.has(n))k++});if(k>=10&&k>=Math.min(me.size,ns.size)*0.5)mem.push({id,n:it.n,ns,k})}
   if(mem.length){const u=new Set(me);mem.forEach(m=>m.ns.forEach(n=>u.add(n)));grp={mem,uniq:u.size}}}
  if(o.id)area=await admRpc('admin_area',{p_ids:[o.id,...(grp?grp.mem.map(m=>m.id):[])]})||{}}catch(_){}
 // 계열 학원(같은 강사 명단)은 한 학원으로 보고, 이 지점에 없는 홈페이지·블로그를 다른 지점 것으로 채움
 try{if(grp&&H.acaAll){const own=(r.lk||[]).filter(l=>/^https?:\/\//.test(l.u||'')),seen=new Set(own.map(l=>l.u)),add=[];const byId={};H.acaAll().forEach(x=>{if(x.of&&x.of.id)byId[x.of.id]=x});
  grp.mem.forEach(m=>{const x=byId[m.id];(x&&x.lk||[]).forEach(l=>{if(/^https?:\/\//.test(l.u||'')&&!seen.has(l.u)){seen.add(l.u);add.push(Object.assign({},l,{via:x.n}))}})});
  if(add.length)r=Object.assign({},r,{lk:own.concat(add)})}}catch(_){}
 let repSel=null;try{if(o.id){repSel=await admRpc('admin_rep_get',{p_id:o.id});if(repSel)REPSEL[o.id]=repSel;else delete REPSEL[o.id]}}catch(_){}
 let fit=()=>{};w.addEventListener('beforeprint',()=>fit());
 const render=()=>{
 w.document.open();w.document.write(build(r,o,c,staff,stErr,z,grp,area,repSel));w.document.close();
 const D=w.document;fit=()=>{const el=D.querySelector('.in');if(!el)return;el.className='in';const ov=q=>{const x=D.querySelector(q);return x&&x.scrollHeight>x.clientHeight+1};for(const c of ['c5','c7']){if(!ov('.b1'))break;el.classList.add(c)}const ovA=()=>ov('.in')||ov('.b3')||[...D.querySelectorAll('.shots figure')].some(x=>x.scrollHeight>x.clientHeight+1);for(const c of ['c4','c8','t1','t2','t3','t4']){if(!ovA())break;el.classList.add(c);if(c==='t2')el.classList.add('c5','c7')}if(ovA()){el.classList.remove('c4','c5','c7','c8','t1','t2','t3','t4');el.classList.add('p2')}};
 const pb=D.getElementById('prt');if(pb)pb.onclick=()=>{fit();w.print()};try{new w.ResizeObserver(()=>fit()).observe(D.querySelector('.in'))}catch(_){}fit();
 // 휴대폰 등 좁은 화면: A4 쪽을 화면 폭에 맞게 줄여 보여 줌(인쇄에는 영향 없음)
 const sc=()=>{const pg=D.querySelector('.pg');if(!pg)return;const vw=Math.min(D.documentElement.clientWidth,window.innerWidth),pw=pg.offsetWidth+24;D.documentElement.style.setProperty('--fz',vw<pw?(vw/pw).toFixed(3):'1')};sc();w.addEventListener('resize',sc);window.addEventListener('resize',sc);
 // 대표 과정 직접 고르기: 교습과정 줄을 누르면 대표 과정으로 저장 (관리자 전용 aca_rep)
 if(admTok())D.querySelectorAll('tr[data-key]').forEach(tr=>tr.onclick=async()=>{const k=tr.dataset.key;const nk=k===repSel?'':k;try{await admRpc('admin_rep_set',{p_id:o.id,p_course:nk});repSel=nk||null;if(nk)REPSEL[o.id]=nk;else delete REPSEL[o.id];render()}catch(err){w.alert('저장하지 못했습니다: '+(err.message==='login'?'관리자 다시 로그인 필요':err.message))}});
 loadNotices(w,r);
 // 캡처 이미지: mShots는 처음에 '만드는 중' 그림(400x300)을 주므로 몇 번 다시 받음
 // 캡처가 안 나오면(실패·대기 끝) 캡처 칸을 숨김: 주소 줄은 그대로, 최신 글 목록이 있으면 그 칸만 남김 (사용자 12/9)
 const sv=()=>{const S=D.querySelector('.shots');if(!S)return;const fs=[...S.querySelectorAll('figure')];fs.forEach(f=>{const bad=f.classList.contains('fail')||f.classList.contains('pend');f.classList.toggle('noimg',bad);f.style.display=bad&&!f.querySelector('.nt')?'none':''});const vis=fs.filter(f=>f.style.display!=='none');S.style.display=vis.length?'':'none';S.classList.toggle('one',vis.length===1);const b3=D.querySelector('.b3');if(b3)b3.classList.toggle('nos',!vis.length);fit()};
 D.querySelectorAll('img.shot').forEach(img=>{let n=0,alt=0;const src=img.src,fg=img.closest('figure'),u=img.dataset.u;
  const done=()=>{fg.classList.remove('wait');fg.classList.add('ok')};
  const next=()=>{if(n<14){n++;fg.classList.add('wait');setTimeout(()=>{img.src=alt?thumU(u)+'?_='+Date.now():src+'&_='+Date.now()},n<4?4000:7000)}else if(!alt){alt=1;n=8;img.src=thumU(u)}else{fg.classList.remove('wait');fg.classList.add('pend');sv()}};
  const chk=()=>{if(img.naturalWidth>400)done();else next()};
  img.onload=chk;img.onerror=()=>{if(!alt){alt=1;n=8;img.src=thumU(u)}else{fg.classList.remove('wait');fg.classList.add('fail');sv()}};
  if(img.complete&&img.naturalWidth)chk()});
 };render();
}

const picks=r=>{const lk=(r.lk||[]).filter(l=>/^https?:\/\//.test(l.u||''));const p=[...lk.filter(l=>l.t==='home'||l.t==='hq').slice(0,1),...lk.filter(l=>l.t==='blog').slice(0,1)];if(p.length<2)lk.filter(l=>!p.includes(l)&&/^(cafe|band|home|hq|blog)$/.test(l.t)).slice(0,2-p.length).forEach(l=>p.push(l));return p};const NT=l=>/^(home|hq|blog)$/.test(l.t);
async function loadNotices(w,r){const P=picks(r),ix=P.map((l,i)=>NT(l)?i:-1).filter(i=>i>=0);if(!ix.length)return;
 const box=i=>w.document.querySelector('figure[data-i="'+i+'"] .ntl');
 try{const t=await admFresh();if(!t)throw new Error('login');const res=await fetch('https://enruijclegpmjamwmqym.supabase.co/functions/v1/notices',{method:'POST',headers:{apikey:'sb_publishable_oaCsqN8CoNJh0d7ZSxh9TQ_vzB9mBpV',Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({urls:ix.map(i=>P[i].u)})}).then(x=>x.json());
  (res.res||[]).forEach((x,k)=>{const b=box(ix[k]);if(!b)return;b.innerHTML=x.items&&x.items.length?x.items.map(it=>`<div><span>${E(it.t)}</span><i>${E(it.d||'')}</i></div>`).join(''):E(x.why||'읽지 못했습니다')})}
 catch(err){ix.forEach(i=>{const b=box(i);if(b)b.textContent=err.message==='login'?(admTok()?'관리자 다시 로그인 필요':'로그인 관리자만 볼 수 있습니다'):'불러오지 못했습니다'})}}

function build(r,o,c,staff,stErr,z,grp,area,repSel){
 // 인쇄 권한 없는 링크: 설립자·강사 칸에 '링크 이름 · 연 날짜·시각' 워터마크 (캡처가 돌면 어느 링크인지 드러나게)
 const NP=!canPr();let WM='';if(NP){const d=new Date(),p2=x=>String(x).padStart(2,'0'),lb=((window.ACC&&ACC.lbl&&ACC.lbl())||'관리자 권한 링크').slice(0,40);
  const t=E(lb)+' · '+d.getFullYear()+'.'+p2(d.getMonth()+1)+'.'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes());
  WM='<div class="wm" aria-hidden="true"><div>'+Array.from({length:18},(_,k)=>'<span'+(k%2?' class="o"':'')+'>'+Array(6).fill('<i>'+t+'</i>').join('')+'</span>').join('')+'</div></div>'}
 const ck=x=>[x[0],x[1],x[3]||''].join('|');
 // 주당 수업시간 = 총 교습시간 ÷ (기간 일수/7). 중고생 등원 16~22시, 하루 최대 6시간 → 주당 6시간 넘으면 최소 등원 일수 표시
 const wk=(mi,p)=>{const d=dys(p)||30;const h=mi/60/(d/7);return h};const wkS=(mi,p)=>{if(!mi)return '-';const h=wk(mi,p);const r=Math.round(h*10)/10;return `주 ${r}h`};const minD=(mi,p)=>{const h=wk(mi,p);return h>6?Math.ceil(h/6-1e-9):0};const estD=h=>h>6?Math.ceil(h/6-1e-9):Math.max(1,Math.round(h/2));
 const py=m=>`${(+m).toLocaleString(undefined,{maximumFractionDigits:1})}㎡ (약 ${(m/3.3058).toFixed(1)}평)`;const ma=area&&o.id&&area[o.id];
 const gArea=grp?[o.id,...grp.mem.map(x=>x.id)].map(i=>area&&area[i]&&+area[i].m2||0):[];const gSum=gArea.reduce((a,b)=>a+b,0),gMiss=gArea.filter(v=>!v).length;
 const areaH=ma||gSum?`<dt>실면적</dt><dd style="grid-column:span 3">${ma?`<b>${py(ma.m2)}</b>${ma.place?` · ${E(ma.place)}`:''}${ma.conf&&ma.conf!=='높음'?` <span class="mu">(신뢰도 ${E(ma.conf)})</span>`:''}`:'-'}${grp&&gSum?` · 계열 합계 <b>${py(gSum)}</b>${gMiss?` <span class="mu">(${gMiss}곳 면적 없음)</span>`:''}`:''}</dd>`:'';
 const grpH=grp?`<div class="grp"><b>계열 추정: 같은 강사 명단이 ${grp.mem.length+1}곳에 나뉘어 등록</b><div>중복을 뺀 실제 강사 <b>약 ${grp.uniq}명</b> · <span class="gx">함께 등록된 곳: ${grp.mem.sort((a,b)=>b.k-a.k).map(m=>`${E(m.n)}(${m.k}명 겹침)`).join(', ')}</span><span class="gy">함께 등록: ${grp.mem.map(m=>E(m.n.replace(/학원$/,''))).join(', ')}</span></div></div>`:'';
 const today=new Date(),td=`${today.getFullYear()}.${today.getMonth()+1}.${today.getDate()}`;
 const [y,m]=String(o.d||'').split('.');
 const kyo=r.k==='교습소';
 // 교습비 표
 // 학원가 통계(zone_stats.py)와 같은 방식: 과정별 교습비를 30일로 환산, 25일 미만 단기 과정 제외
 const dys=p=>{if(!p)return 30;const m=String(p).match(/^(?:(\d+)개월)?(?:(\d+)일)?$/);return m&&(m[1]||m[2])?(+(m[1]||0))*30+(+(m[2]||0)):0};
 // 대표 과정(자동): 정규(25일 이상) 과정을 '한 달 총 시간'으로 묶어 가장 많이 개설된 수업 형태를 주력으로 봄
 // (단과: 주2회·4주 같은 형태가 과목만 바뀌어 여러 개 / 종합: 같은 시간의 학년별 반) → 그 묶음에서 교습비 가운데 과정. 같으면 시간이 긴 묶음
 const RO=repOf({c,id:o.id}),reg=RO.reg,gl=RO.gl,gb=gl[0],rep=RO.rep,repMan=RO.man;
 const cs=c.slice().sort((a,b)=>(+b[1]||0)-(+a[1]||0)),MAXR=16,sh=cs.slice(0,MAXR),two=sh.length>8;
 const row=([s,f,mi,p,x],k)=>`<tr data-key="${E(ck([s,f,mi,p]))}" title="눌러서 대표 과정으로 지정" class="${two&&k>=6?'k12 k8':two&&k>=4?'k8':''}${rep&&ck([s,f,mi,p])===ck(rep)?' rep':''}"><td class="cn">${E(s)}</td><td class="n"><b>${f>0?man(+f):'-'}</b></td><td class="n">${p?E(p):'월'} · ${wkS(mi,p)}${minD(mi,p)?`<small class="md"> ${minD(mi,p)}일+</small>`:''}</td><td class="n ppm">${f>0&&mi?Math.round(f/mi).toLocaleString()+'원':'-'}</td>${two?'':`<td class="n">${x?(+x).toLocaleString()+'원':''}</td>`}</tr>`;
 const tb=(rs,o0=0)=>`<table class="t"><tr><th>교습과정·과목</th><th class="n">교습비</th><th class="n">기간 · 주당 시간</th><th class="n">분당</th>${two?'':'<th class="n">기타경비</th>'}</tr>${rs.map((x,i)=>row(x,i)).join('')}</table>`;
 const feeT=c.length?`${two?`<div class="two2">${tb(sh.slice(0,Math.ceil(sh.length/2)))}${tb(sh.slice(Math.ceil(sh.length/2)),Math.ceil(sh.length/2))}</div>`:tb(sh)}<p class="note">${gb?`수업 형태(정규 ${reg.length}개): ${gl.slice(0,3).map((g,i)=>`${i?'':'<b>'}주 ${g[0]}시간·약 ${estD(+g[0])}일 ${g[1].length}개${i?'':'</b>'}`).join(', ')}${gl.length>3?' 외':''} · `:''}★ 대표 과정${repMan?'(직접 지정)':'(자동: 교습비 합이 가장 큰 형태의 가운데)'}<span class="scr"> · 줄을 누르면 대표 과정 변경</span> · 교습비 높은 순${cs.length>sh.length?` · 전체 과목 ${cs.length}개 중 일부`:''}</p>`:`<p class="note">${r.fee?E(r.fee):'공개된 교습비 자료가 없습니다'}</p>`;

 const repF=rep?(dys(rep[3])<=35?+rep[1]:rep[1]*30/dys(rep[3])):0;
 const fm=med(c.map(x=>{const d=dys(x[3]),f=+x[1];if(!d||d<25||!f)return 0;const v=d<=35?f:f*30/d;return v>=10000&&v<=5000000?v:0})),pm=med(c.map(x=>{const d=dys(x[3]);if(!d||d<25||!+x[1]||!+x[2])return 0;const u=x[1]/x[2];return u>=20&&u<=3000?u:0}));
 // 강사
 const nis=o.src==='나이스';
 let tchN='';if(kyo){tchN=(o.tc!=null||o.ta)?`${+(o.tc!=null?o.tc+(o.fd||0):o.ta)}명 (교습자 본인)`:''}else if(o.tc!=null&&(nis?o.fd!=null:true)){tchN=`강사 ${+o.tc}명`+(nis&&o.fd?` · 설립자 ${+o.fd}명 ${o.fi?'(설립자 포함)':'(설립자 별도)'}`:'')}else if(o.ta)tchN=`${+o.ta}명 (설립자 포함)`;
 let stH='';if(staff&&staff.length){const g={};staff.forEach(([k,n])=>(g[k]=g[k]||[]).push(n));stH=Object.keys(g).sort((a,b)=>(a==='강사')-(b==='강사')).map(k=>`<div class="sg"><b>${E(k)} ${g[k].length}명</b><div class="nm">${g[k].map(E).join(' · ')}</div>${k==='강사'&&g[k].length>30?'<span class="more">명단 일부 생략 (전체 명단은 앱 정보창에서)</span>':''}</div>`).join('')}else stH=`<p class="note">${stErr||'명단 자료 없음'}</p>`;
 // 주변 비교: 반경 ${RAD}m 안 같은 분야 + 학원가
 const gC=x=>{const c=H.catR?H.catR(x):H.cat?H.cat(x.f):'';return c==='미기재'?'보습·입시':c},myCat=gC(r),dM=(a,b)=>{const R=6371000,t=Math.PI/180,x=(b[1]-a[1])*t*Math.cos((a[0]+b[0])/2*t),y=(b[0]-a[0])*t;return Math.sqrt(x*x+y*y)*R};
 const sumOf=x=>{const oo=x.of||{},cc=(oo.c||[]).filter(v=>v&&v[0]!=null),R=repOf({c:cc,id:oo.id}),rp=R.rep;const t=oo.tc!=null?oo.tc+(oo.fd||0):oo.ta;return{rf:rp?(dys(rp[3])<=35?+rp[1]:rp[1]*30/dys(rp[3])):0,rp:rp&&+rp[2]?rp[1]/rp[2]:0,t:t!=null?+t:null}};
 const sumT=x=>{const oo=x.of||{};return +(oo.tc!=null?oo.tc+(oo.fd||0):oo.ta)||0};
 const GI=new Set(grp?grp.mem.map(m=>m.id):[]);
 let all=[];try{if(r.ll&&H.acaAll&&myCat)all=H.acaAll().filter(x=>x!==r&&x.ll&&!(x.of&&(x.of.id===o.id&&o.id||GI.has(x.of.id)))&&gC(x)===myCat).map(x=>({x,d:dM(r.ll,x.ll)})).filter(v=>v.d<=300).sort((a,b)=>Math.round(a.d/5)-Math.round(b.d/5)||(sumT(b.x)-sumT(a.x)))}catch(_){}
 const me=sumOf(r),NBM=8;all.forEach(v=>Object.assign(v,sumOf(v.x)));
 // 한 과목 전문 학원(SP)이면 같은 과목 전문끼리 비교: 전문 5곳이 될 때까지 반경 넓힘, 모자라면 그 과목 과정이 있는 단과·종합으로 채움(그 과목 과정 교습비로 비교)
 const SP=spOf(c,r.n);
 if(SP)all.forEach(v=>{const oc=((v.x.of||{}).c||[]).filter(y=>y&&y[0]!=null);v.sp=spOf(oc,v.x.n)===SP;if(!v.sp){const sc=oc.filter(y=>dys(y[3])>=25&&+y[1]&&(t=>t.size===1&&t.has(SP))(sjOf(y[0])));v.has=sc.length>0;if(v.has){v.rf=med(sc.map(y=>dys(y[3])<=35?+y[1]:y[1]*30/dys(y[3])));v.rp=med(sc.map(y=>+y[2]?y[1]/y[2]:0))}}});
 // 반경: 100m에서 비교 대상이 모자라면 200m, 300m로 넓힘 (전문 학원은 같은 과목 전문 5곳, 강사 10명 이상이면 10명 이상 5곳, 아니면 같은 분야 10곳 기준)
 const big0=me.t!=null&&me.t>=10;let RAD=100;for(const R of [100,200,300]){RAD=R;const c=all.filter(v=>v.d<=R&&(SP?v.sp:(!big0||v.t>=10))).length;if(c>=(SP||big0?5:10))break}
 const nb=all.filter(v=>v.d<=RAD),nbS=nb;
 const BIG=10,big=!SP&&me.t!=null&&me.t>=BIG,byT=(a,b)=>(b.t||0)-(a.t||0)||a.d-b.d,spL=SP?nbS.filter(v=>v.sp).sort(byT):[],fiL=SP?nbS.filter(v=>v.has).sort(byT):[];
 const shw=SP?spL.concat(fiL.slice(0,Math.max(0,NBM-spL.length))):big?nbS.filter(v=>v.t>=BIG).sort(byT):nbS,bgF=med((SP?spL:shw).map(v=>v.rf)),bgP=med((SP?spL:shw).map(v=>v.rp));
 const nbR=(nm,k,v,d,cls)=>`<tr${cls?` class="${cls}"`:''}><td class="cn">${E(nm)}${k==='교습소'?' <span class="md">교습소</span>':''}${SP&&v.has?` <span class="md">${E(SP)}반</span>`:''}</td><td class="n">${v.t!=null?v.t+'명':'-'}</td><td class="n">${v.rf?man(v.rf):'-'}</td><td class="n ppm">${v.rp?Math.round(v.rp).toLocaleString()+'원':'-'}</td><td class="n md">${d}</td></tr>`;
 const nmF=med(nbS.map(v=>v.rf)),nmP=med(nbS.map(v=>v.rp)),nmT=med(nbS.map(v=>v.t||0));
 let zH=(SP?`<p><b>반경 ${RAD}m · ${E(SP)} 전문끼리</b>${RAD>100?' <span class="md">(100m 안 전문 학원이 적어 넓힘)</span>':''} <span class="mu">${E(SP)} 전문 ${spL.length}곳${spL.length<NBM&&fiL.length?` + ${E(SP)} 과정 있는 단과·종합 ${Math.min(fiL.length,NBM-spL.length)}곳(그 과정 교습비)`:''} · 강사 많은 순</span></p>`:`<p><b>반경 ${RAD}m · ${E(myCat||'같은 분야')}</b>${RAD>100?' <span class="md">(100m 안 비교 대상이 적어 넓힘)</span>':''} <span class="mu">${nb.length?`${nb.length}곳 (학원 ${nb.filter(v=>v.x.k==='학원').length}·교습소 ${nb.filter(v=>v.x.k!=='학원').length})`:'같은 분야 없음'}${myCat==='보습·입시'?' · 미기재 포함':''}${nb.length?(big?` · <b>강사 ${BIG}명 이상 ${shw.length}곳</b>, 강사 많은 순${GI.size?' · 같은 계열 제외':''}`:' · 가까운 순'):''}</span></p>`)+`
<table class="t nb"><tr><th>이름</th><th class="n">강사</th><th class="n">대표(월)</th><th class="n">분당</th><th class="n">거리</th></tr>${nbR(r.n,r.k,me,'-','me')}${big&&!shw.length?`<tr><td colspan="5" class="md">강사 ${BIG}명 이상인 곳 없음</td></tr>`:''}${SP&&!shw.length?`<tr><td colspan="5" class="md">반경 300m 안에 ${E(SP)} 전문·${E(SP)} 과정 있는 곳 없음</td></tr>`:''}${shw.slice(0,NBM).map((v,i)=>nbR(v.x.n,v.x.k,v,v.d<5?'같은건물':Math.round(v.d)+'m',i>=3?'nbm':i>=2?'nbx':'')).join('')}${SP&&spL.length>1?`<tr class="sm"><td>${E(SP)} 전문 ${spL.length}곳 가운데</td><td class="n">${med(spL.map(v=>v.t||0))?Math.round(med(spL.map(v=>v.t||0)))+'명':'-'}</td><td class="n">${bgF?man(bgF):'-'}</td><td class="n ppm">${bgP?Math.round(bgP).toLocaleString()+'원':'-'}</td><td></td></tr>`:''}${big&&shw.length>1?`<tr class="sm"><td>${BIG}명 이상 ${shw.length}곳 가운데</td><td></td><td class="n">${bgF?man(bgF):'-'}</td><td class="n ppm">${bgP?Math.round(bgP).toLocaleString()+'원':'-'}</td><td></td></tr>`:''}${nb.length>1?`<tr class="sm"><td>주변 ${nb.length}곳 가운데</td><td class="n">${nmT?Math.round(nmT)+'명':'-'}</td><td class="n">${nmF?man(nmF):'-'}</td><td class="n ppm">${nmP?Math.round(nmP).toLocaleString()+'원':'-'}</td><td></td></tr>`:''}</table>`;
 if(z&&z.st){const s=z.st,f=s.fee||{},sc=z.sch||{};const lvR=R=>sc[R]?['초','중','고'].map(l=>sc[R][l]?`${l} ${sc[R][l][1].toLocaleString()}명`:'').filter(Boolean).join(' · '):'';
  zH=zH.replace('</table>',`<tr class="sm"><td colspan="2">학원가 가운데 <span class="md">보습</span></td><td class="n">${man(f.med_bs)}</td><td class="n ppm">${f.ppm_bs?(+f.ppm_bs).toLocaleString()+'원':'-'}</td><td></td></tr></table>`)+`<p class="mu">학원가: <b>${E(z.name)}</b> · 학원 ${(+s.aca).toLocaleString()} · 교습소 ${(+s.kyo).toLocaleString()}</p>${['1','2','4'].map(R=>lvR(R)?`<p class="mu zst">${R}km 학생: ${lvR(R)}</p>`:'').join('')}`}else zH+='<p class="note">학원가 경계 밖에 있는 곳입니다.</p>';
 // 링크·캡처
 const lk=(r.lk||[]).filter(l=>/^https?:\/\//.test(l.u||''));
 const lkH=lk.length?lk.map(l=>`<div class="lk${l.via?' via':''}"><b>${E(LKT[l.t]||'링크')}</b> ${E(l.u)}${l.via?` <span class="mu">(계열 ${E(l.via)})</span>`:''}</div>`).join(''):'<p class="note">확인된 홈페이지·블로그가 없습니다.</p>';
 const pickS=picks(r);
 const shH=!pickS.length?'':`<div class="shots${pickS.length===1?' one':''}">${pickS.map((l,i)=>`<figure data-i="${i}"><img class="shot" data-u="${E(l.u)}" referrerpolicy="no-referrer" src="${E(shotU(l.u))}" alt=""><figcaption>${E(LKT[l.t]||'링크')} 화면${l.via?` <span class="mu">· 계열 ${E(l.via)}</span>`:''} <span class="mu">(${td} 캡처)</span></figcaption><div class="fl">캡처하지 못했습니다</div><div class="wt">캡처를 만드는 중입니다<br><span>1~2분 뒤 리포트를 다시 열면 보입니다</span></div>${NT(l)?`<div class="nt"><b>${l.t==='blog'?'최신 글':'최신 공지'}</b><div class="ntl mu">불러오는 중…</div></div>`:''}</figure>`).join('')}</div>`;
 const rb=(r.rb||[]).length;
 const AC=kyo?'#6D3FB0':'#D9531E',INK='#171A1F';
 const SH=(n,t,en)=>`<div class="sh"><h2>${n}. ${t}</h2><span class="en">${en}</span></div>`;
 const zpos=z&&z.st&&z.st.fee?pos(fm,z.st.fee.q1_bs,z.st.fee.q3_bs).replace(/<[^>]+>/g,'').replace('가운데 절반','중간 50%'):'';
 const spec=[[repMan?'대표 과정 교습비 (월, 지정)':'대표 과정 교습비 (월)',rep?`${man(repF)}<small class="sub">${E(rep[0])} · ${E(rep[3]||'월')} ${Math.round(rep[2]/60*10)/10}시간 = ${wkS(rep[2],rep[3])}${minD(rep[2],rep[3])?` (최소 주 ${minD(rep[2],rep[3])}일 등원)`:''}</small>`:'-'],['대표 과정 분당 단가',rep?Math.round(rep[1]/rep[2]).toLocaleString()+'원':'-'],[grp?'강사 (계열 중복 제외)':'설립자·강사',grp?`약 ${grp.uniq}명 · ${grp.mem.length+1}곳`:(o.tc!=null?`강사 ${+o.tc}`+(o.fd?` · 설립자 ${+o.fd}`:''):o.ta?`${+o.ta}명`:'-')],['학원가 위치 (정규 가운데)',z?(zpos||'-'):'학원가 밖']];
 return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${E(r.n)} 리포트</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet"><style>
@page{size:A4;margin:10mm}*{box-sizing:border-box}body{margin:0;background:#181E27;font-family:'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:${INK};font-size:11pt;line-height:1.45;letter-spacing:-.02em;word-break:keep-all;-webkit-font-smoothing:antialiased}
.num,.en{font-family:'Montserrat','Noto Sans KR',sans-serif}
.bar{position:sticky;top:0;background:#0F172A;color:#fff;padding:9px 14px;display:flex;gap:10px;align-items:center;z-index:5;border-bottom:1px solid #334155}.bar button{font:inherit;font-weight:800;padding:6px 14px;border:0;border-radius:8px;background:#10B981;color:#fff;cursor:pointer}.bar small{opacity:.8}
.pg{width:210mm;min-height:297mm;margin:16px auto;background:#fff;padding:10mm;box-shadow:0 24px 55px -12px rgba(0,0,0,.6)}
.hd{display:grid;grid-template-columns:52mm minmax(0,1fr) 38mm;align-items:stretch;border-top:3px solid ${INK};border-bottom:1px solid ${INK};padding:10px 0}
.hd>div{padding:0 12px}.hd>div:first-child{padding-left:0;border-right:1px solid #D8DCE2;display:flex;flex-direction:column;justify-content:space-between;gap:8px}.hd>div:nth-child(2){display:flex;flex-direction:column;justify-content:center}.hd>div:last-child{padding-right:0;border-left:1px solid #D8DCE2;text-align:right;display:flex;flex-direction:column;justify-content:center;align-items:flex-end}
.logo{display:flex;align-items:center;gap:8px;white-space:nowrap}.logo b{font-size:13pt;font-weight:900;line-height:1}.logo small{display:block;font-size:9pt;font-weight:800;letter-spacing:.08em;color:#64748B;margin-top:3px}
.lab{font-size:9pt;font-weight:800;letter-spacing:.08em;color:#64748B;white-space:nowrap;overflow:hidden}.lab.k,.lab.en.k{font-size:7.5pt!important;letter-spacing:.02em!important}.sh{gap:8px}.sh h2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.sh .en{white-space:nowrap;flex:none}.hd>div,.spec>div,.two>div,.two2>*{min-width:0;overflow:hidden}.spec b,.spec span,.spec .sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.adm{color:#B00020}
.eyb{font-size:9pt;font-weight:700;color:${AC};margin-bottom:3px}h1{font-size:22pt;font-weight:900;line-height:1.2;margin:0;letter-spacing:-.03em}.al{font-size:9pt;color:#64748B;margin-top:2px}
.hero{font-weight:900;line-height:1;letter-spacing:-.04em;color:${AC};font-size:26pt;margin-top:4px}.hero small{font-size:11pt;letter-spacing:0}
.spec{display:grid;grid-template-columns:62mm 38mm 45mm 45mm;border-bottom:1px solid ${INK}}.spec>div{padding:7px 10px;border-right:1px solid #D8DCE2;display:flex;flex-direction:column;justify-content:center;gap:2px}.spec>div:first-child{padding-left:0}.spec>div:last-child{border-right:0}.spec .sub{display:block;font-size:8pt;font-weight:500;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.spec span{display:block;font-size:9pt;font-weight:700;color:#64748B}.spec b{font-size:12pt;font-weight:900;white-space:nowrap}.spec span{white-space:nowrap}
.kv{display:grid;grid-template-columns:18mm calc(50% - 18mm) calc(18mm + 10px) minmax(0,1fr);gap:3px 0;margin:8px 0 0;align-items:baseline}.kv dt{white-space:nowrap}.kv dt:nth-of-type(n){padding-right:6px}.kv .r{padding-left:10px}.kv dt{color:#64748B;font-weight:700}.kv dd{margin:0}
.sh{display:flex;justify-content:space-between;align-items:baseline;margin:11px 0 4px;padding-bottom:3px;border-bottom:2px solid ${INK}}.sh h2{font-size:13pt;font-weight:900;margin:0}.sh .en{font-size:9pt;font-weight:700;letter-spacing:.12em;color:#64748B}
.t{width:100%;border-collapse:collapse;font-size:9.5pt}.t th,.t td{border-bottom:1px solid #E2E8F0;padding:2.5px 5px;text-align:left}.t th{background:#F8FAFC;font-size:9pt;font-weight:800;color:#334155}.n{text-align:right!important;white-space:nowrap;font-family:'Montserrat','Noto Sans KR',sans-serif}.ppm{color:${AC};font-weight:700}
.in.c1 .nm{max-height:4.5em;overflow:hidden}.in.c1 .more{display:block}.more{display:none;font-size:9pt;color:#64748B}.in.c2 .rbn{display:none}.in.c4 .zst{display:none}.in.c5 tr.k12{display:none}.in.c6 .nm{max-height:3em}.in.c7 tr.k8{display:none}.in{display:flex;flex-direction:column;height:275mm}.bx{overflow:hidden;flex:none}.b1{height:74mm}.b2{height:auto;min-height:60mm;overflow:visible}.b3{flex:1;min-height:49mm;display:flex;flex-direction:column}.lks{flex:none}.shots{flex:1;min-height:25mm}.shots figure{display:flex;flex-direction:column}.shots figure img{flex:1;min-height:20mm;aspect-ratio:auto!important;height:100%}.shots .fl{bottom:auto}.emp{flex:1;display:flex;align-items:center;justify-content:center;color:#94A3B8;background:#F8FAFC;font-size:9pt}.in.p2{height:auto}.in.p2 .b1{height:auto}.in.p2 .b3{break-before:page;page-break-before:always;flex:none;height:252mm;margin-top:0}.in.p2 .shots{flex:1;height:auto}.in.p2 .ft{margin-top:6px}.ft{margin-top:auto!important}.in>.ft{flex:none}tr[data-key]{cursor:pointer}tr[data-key]:hover td{background:#FFF7ED}tr.rep td{background:#FFF1E8;font-weight:700}tr.rep td.cn::before{content:'★ ';color:${AC}}@media print{.scr{display:none}tr.rep td{background:#FFF1E8!important}}.md{color:#64748B;font-size:8pt}.in.c8 tr.nbx,tr.nbm{display:none}.in.p2 tr.nbm{display:table-row}.nb{table-layout:fixed;font-size:9pt}.nb th,.nb td{padding:1.5px 4px}.nb th:nth-child(1){width:37%}.nb th:nth-child(2){width:11%}.nb th:nth-child(3){width:21%}.nb th:nth-child(4){width:15%}.nb .cn{max-width:none;width:auto}.nb td:last-child{font-size:8pt;color:#64748B}.nb tr.sm td:first-child{white-space:nowrap;overflow:visible}tr.me td{background:#FFF1E8;font-weight:700}tr.sm td{border-top:1px solid ${INK};font-weight:700}@media print{tr.me td{background:#FFF1E8!important}}.two2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px}.two2 .t{font-size:9pt}.cn{max-width:0;width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 14px}.note,.mu{color:#64748B;font-size:8pt}.zst{font-size:8pt}.note{margin:2px 0}.cmp{margin:4px 0}.lo{color:#1D4ED8;font-weight:800}.hi{color:#B91C1C;font-weight:800}.mid{color:#15803D;font-weight:800}
.grp{border-left:3px solid ${AC};background:#F8FAFC;padding:3px 7px;margin:3px 0 5px;font-size:9pt}.grp b{font-size:9pt}.sg{margin-bottom:3px}.sg b{font-size:9pt}.nm{line-height:1.45;font-size:9pt;color:#334155}p{margin:3px 0}.lk{word-break:break-all}.lk b{display:inline-block;min-width:44px;color:${AC}}
.shots{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:5px}figure{margin:0;border:1px solid #D8DCE2;border-top:3px solid ${INK};overflow:hidden;position:relative}figure:nth-child(2){border-top-color:${AC}}figure img{display:block;width:100%;aspect-ratio:2/1;object-fit:cover;object-position:top;background:#F8FAFC}figcaption{font-size:9pt;font-weight:700;padding:3px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-top:1px solid #E2E8F0}.fl{display:none;position:absolute;top:0;left:0;right:0;aspect-ratio:2/1;align-items:center;justify-content:center;color:#64748B;background:#F8FAFC}figure.fail .fl{display:flex}figure.fail img.shot,figure.wait img.shot,figure.pend img.shot{display:none!important}.shots figure .fl,.shots figure .wt{position:static;aspect-ratio:auto;flex:1;min-height:20mm}.in.t3 .shots figure .fl,.in.t3 .shots figure .wt{min-height:13mm}.gy{display:none}.in.t3 .rbn{display:none}.in.t4 .lks .lk{display:inline;margin-right:10px}.in.t4 .shots{min-height:15mm}.in.t4 .shots figure .fl,.in.t4 .shots figure .wt,.in.t4 .shots figure img{min-height:10mm}.in.t3 .lk.via{display:none}.in.t4 .gx{display:none}.in.t4 .gy{display:inline}.in.t4 .nm{line-height:1.3}.in.t4 .grp{padding:2px 6px;margin:2px 0 3px}.in.t1 .ft{font-size:8pt;padding:3px 8px;line-height:1.35;margin-top:5px}.in.t2 .b1{height:auto}.in.t3 .nt{display:none}.in.t3 .shots{min-height:18mm}.in.t3 .shots figure img{min-height:13mm}.in.t3 .b3{min-height:34mm}.wt{display:none;position:absolute;top:0;left:0;right:0;aspect-ratio:2/1;align-items:center;justify-content:center;flex-direction:column;text-align:center;color:#334155;background:#F8FAFC;font-size:9pt;font-weight:700}.wt span{font-weight:500;font-size:8pt;color:#64748B}.shots.one{grid-template-columns:1fr}figure.noimg img.shot,figure.noimg .fl,figure.noimg .wt{display:none!important}figure.noimg .nt{position:static}.b3.nos{flex:none;min-height:0}figure.wait .wt,figure.pend .wt{display:flex}
.nt{padding:3px 6px 4px;border-top:1px solid #E2E8F0}.nt b{font-size:9pt;color:${AC}}.ntl{font-size:9pt}.ntl div{display:flex;gap:6px;border-bottom:1px solid #E2E8F0;padding:1.5px 0;color:#171A1F}.ntl span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ntl i{font-style:normal;color:#64748B;font-family:Montserrat,sans-serif;white-space:nowrap}
.ft{margin-top:9px;background:${INK};color:#E2E8F0;font-size:9pt;padding:6px 10px;line-height:1.5}
.stc{display:flex;flex-direction:column}.stw{position:relative;flex:1;min-height:24mm}.wm{position:absolute;inset:0;overflow:hidden;pointer-events:none;user-select:none;-webkit-user-select:none}.wm>div{position:absolute;left:-60%;top:-120%;width:220%;height:340%;transform:rotate(-30deg);display:flex;flex-direction:column;justify-content:space-around}.wm span{white-space:nowrap;font-size:7pt;font-weight:700;color:rgba(15,23,42,.13)}.wm span.o{margin-left:22mm}.wm i{font-style:normal;margin:0 5mm}.npm{display:none}@media print{body.np>*{display:none!important}body.np>.npm{display:flex!important;height:250mm;align-items:center;justify-content:center;text-align:center;color:#64748B;font-size:14pt;line-height:1.7}}@media screen{.pg{zoom:var(--fz,1)}.bar{flex-wrap:wrap}}@media print{body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bar{display:none}.pg{margin:0;box-shadow:none;width:190mm;min-height:0;padding:0}}
</style></head><body${NP?' class="np"':''}>${NP?'<div class="bar"><small>A4 한 장 · 보기 전용 (인쇄·PDF 저장이 허용되지 않은 링크) · 강사 이름 포함, 외부 공유 금지</small></div><div class="npm">이 리포트는 인쇄·PDF 저장이 허용되지 않은 링크로 열었습니다.<br>화면에서만 볼 수 있습니다.</div>':'<div class="bar"><button type="button" id="prt">인쇄 / PDF 저장</button><small>A4 한 장 · 관리자 전용 (강사 이름 포함, 외부 공유 금지)</small></div>'}
<div class="pg"><div class="in"><div class="hd">
<div><div class="logo"><svg width="24" height="24" viewBox="0 0 32 32"><rect x="1" y="1" width="13" height="13" fill="${INK}"/><rect x="18" y="1" width="13" height="13" fill="${AC}"/><rect x="1" y="18" width="13" height="13" fill="#CBD5E1"/><rect x="18" y="18" width="13" height="13" fill="${INK}"/></svg><div><b>A-Atlas EduMap</b><small class="en">ACADEMY REPORT</small></div></div><div class="lab en${kyo?' k':''}">${kyo?'TUTORING CENTER':'ACADEMY'} · <span class="adm">ADMIN ONLY</span></div></div>
<div><div class="eyb">${E(r.k)} · ${r.f?E(r.f):r.fe?E(r.fe)+' (추정)':'분야 미기재'}${SP?` · ${E(SP)} 전문`:''}${z?` · ${E(z.name)}`:''}</div><h1>${E(r.n)}</h1>${r.al?`<div class="al">간판명 ${E(r.al)}</div>`:''}</div>
<div><div class="lab en">PRINTED</div><div class="num" style="font-size:12pt;font-weight:800;margin-top:2px">${td}</div><div class="lab en" style="margin-top:6px">NEIS ${y?E(y)+"."+(+m):""}</div></div>
</div>
<div class="spec">${spec.map(([a,b],i)=>`<div><span>${a}</span><b>${i===0?b:E(b)}</b></div>`).join('')}</div>
<dl class="kv"><dt>주소</dt><dd style="grid-column:span 3">${E(r.a)}</dd><dt>전화</dt><dd class="num">${E(r.tel||'-')}</dd><dt class="r">지정번호</dt><dd class="num">${E(o.id?String(o.id).split(':').pop():'-')}</dd><dt>자료 기준</dt><dd style="grid-column:span 3">${y?`${E(y)}년 ${+m}월 `:''}${nis?'나이스 공개 자료':'교육지원청 자료'}</dd>${areaH}${r.gone?'<dt>상태</dt><dd style="grid-column:span 3;color:#B00020">현재 나이스 공개 목록에 없음</dd>':''}</dl>
<div class="bx b1">${SH('01','교습과정별 교습비','TUITION BY COURSE')}${feeT}</div>
<div class="bx b2 two"><div class="stc">${SH('02','설립자·강사','FOUNDER &amp; STAFF')}<p><b>${E(tchN||'-')}</b> <span class="mu">교육지원청 등록</span></p><div class="stw">${grpH}${stH}${NP?WM:''}</div></div><div>${SH('03',SP?`주변 비교 · ${E(SP)} 전문`:'주변 비교','NEARBY BENCHMARK')}${zH}</div></div>
<div class="bx b3${pickS.length?'':' nos'}">${SH('04','홈페이지·블로그','ONLINE PRESENCE')}<div class="lks">${lkH}</div>${rb?`<p class="note rbn">관련 블로그 글 ${rb}건 (다른 사람·업체 글 포함 가능)</p>`:''}${shH}</div>
<div class="ft">출처: 나이스 학원·교습소정보조회(교습비·설립자·강사), 학교알리미 2026(학생 수), 학원가 통계는 A-Atlas 자체 집계. 분당 단가 = 교습비 ÷ 총 교습분. 주당 시간 = 총 교습시간 ÷ 기간(주), 'N일+'는 하루 최대 6시간(16~22시) 기준 최소 등원 일수. 실면적은 건축물대장 전유부(공용면적 제외). 화면 캡처는 출력 시점의 모습(워드프레스 mShots). 강사 이름이 들어 있으니 외부에 공유하지 마세요.</div>
</div></div></body></html>`}
});
