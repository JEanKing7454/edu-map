// A-Atlas EduMap 관리자 학원 비교 리포트 (v1.16.0)
// - 관리자 페이지 '학원 비교' 칸: 이름·전화 뒷자리로 2~3곳을 담아 A4 비교표를 새 창으로 엶 (지도 앱을 거치지 않음)
// - 1단계 범위: 중계동 은행사거리 학원가 (실면적 조사가 된 곳). 나중에 다른 학원가로 넓힘
// - 강사 이름은 관리자 RPC(admin_staff)로만 받음. 비교 창은 저장·공유되지 않음
// - 홈페이지 전략: 최근 글 제목·과정명에서 무료 키워드 태그 + Claude가 요청받아 써 넣은 요약(aca_note)
(()=>{
const REG='노원구',ZN='중계동 은행사거리 학원가',MAX=3;
const SB='https://enruijclegpmjamwmqym.supabase.co',KEY='sb_publishable_oaCsqN8CoNJh0d7ZSxh9TQ_vzB9mBpV';
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const man=x=>x?(x/10000).toFixed(1)+'만원':'-';
const med=a=>{a=a.filter(x=>x>0).sort((x,y)=>x-y);if(!a.length)return 0;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const dys=p=>{if(!p)return 30;const m=String(p).match(/^(?:(\d+)개월)?(?:(\d+)일)?$/);return m&&(m[1]||m[2])?(+(m[1]||0))*30+(+(m[2]||0)):0};
const rk=x=>[x[0],x[1],x[3]||''].join('|');
// 대표 과정: 지도 앱(index.html repOf)과 같은 규칙
function repOf(c,sel){const reg=c.filter(x=>{const d=dys(x[3]);return d>=25&&+x[1]>0&&+x[2]>0});const gq={};reg.forEach(x=>{const h=Math.round(x[2]/60/(dys(x[3])/7));(gq[h]=gq[h]||[]).push(x)});
 const gw=g=>g.reduce((a,x)=>a+x[1]*30/dys(x[3]),0);const gl=Object.entries(gq).sort((a,b)=>gw(b[1])-gw(a[1])||(+b[0])-(+a[0]));const gs=gl[0]?gl[0][1].slice().sort((a,b)=>a[1]-b[1]):[];const auto=gs.length?gs[(gs.length-1)>>1]:null;
 const m=sel?c.find(x=>rk(x)===sel&&+x[1]>0&&+x[2]>0):null;return {rep:m||auto,man:!!m,reg}}
const cat=f=>{f=f||'';if(!f.trim())return '미기재';if(/독서실/.test(f))return '독서실';if(/보습|입시|보통교과|진학|종합/.test(f))return '보습·입시';if(/외국어|국제화/.test(f))return '외국어';if(/음악/.test(f))return '음악';if(/미술|만화|공예|서예/.test(f))return '미술';return '기타'};
function inRing(p,rg){let c=false;for(let i=0,j=rg.length-1;i<rg.length;j=i++){const [yi,xi]=rg[i],[yj,xj]=rg[j];if(((yi>p[0])!==(yj>p[0]))&&(p[1]<(xj-xi)*(p[0]-yi)/(yj-yi)+xi))c=!c}return c}

// 주력 학년: 교습과정 이름으로 판단
const LV=[['초',/초등|초[1-6]|초저|초고|유아|유치|키즈|예비초/],['중',/중등|중[1-3]|중학|예비중/],['고',/고등|고[1-3]|고교|예비고|수능|모의|재수|N수|입시|수시|정시|학종/]];
// 과목
const SUBJ=[['수학',/수학|math|연산|산수/i],['영어',/영어|english|영문|토익|토플|텝스|회화|파닉스/i],['국어',/국어|독서|논술|문학|글쓰기|한자|속독/],['과학',/과학|물리|화학|생명|생물|지구|과탐/],['사회',/사회|역사|한국사|지리|윤리|사탐|경제|정치/],['코딩',/코딩|정보|컴퓨터|로봇/],['예체능',/피아노|미술|음악|체육|발레|댄스|바이올린|드럼|성악/],['종합',/종합|전과목|보습/]];
// 홈페이지·블로그 전략 키워드 (무료 태그)
const TAGS=[['내신',/내신|중간고사|기말고사|시험\s?대비/],['수능',/수능|모의고사|모의평가/],['특목·자사',/특목|자사고|외고|과학고|영재고|국제고/],['의대',/의대|의치한|메디컬/],['영재·경시',/영재|경시|올림피아드|KMO/i],['선행',/선행/],['레벨테스트',/레벨\s?테스트|입학\s?테스트|진단\s?평가/],['소수정예',/소수\s?정예|소그룹|정원\s?\d+\s?명/],['1:1·개별',/1\s?:\s?1|개별|맞춤|클리닉/],['관리형',/관리형|자기\s?주도|자습/],['설명회',/설명회|세미나/],['합격·실적',/합격|명문대|SKY|성적\s?향상|만점|1등급|우수\s?사례/i],['방학특강',/특강|방학|윈터|썸머|겨울|여름/],['이벤트·할인',/이벤트|할인|무료|체험|추천\s?인/],['원어민',/원어민|native/i],['서술형·수행',/서술형|수행\s?평가/],['독해·문법',/독해|문법|구문/]];
// 과정 이름 정리: 끝 번호·회차·(1)·-4주 등 떼기
const normC=n=>String(n||'').replace(/\s+/g,'').replace(/\(\d+회\)|\(\d+\)|-?\d+주(\(\d+\))?|-\d+$|\d+$/g,'').replace(/\d+$/,'');
// 한 과정에 든 과목 수 (이름에 '단과'가 있으면 괄호 안 과목은 고를 수 있는 목록으로 보고 1과목): '국어·영어…' 낱말 + '국영수과사' 같은 줄임말
const SBW=/국어|영어|수학|과학|사회|사탐|과탐|한국사|통합사회|통합과학|논술|물리|화학|생명|지구/g;
const nSub=n=>{if(/단과/.test(n))return 1;const w=new Set((n.match(SBW)||[]).map(x=>x.replace(/^통합/,'')));const m=n.match(/[국영수과사]{2,5}/g);if(m)m.forEach(t=>[...t].forEach(ch=>w.add(ch)));return w.size};
const SUBK=[['수학',/수학/],['영어',/영어|파닉스|토익|토플|회화/],['국어',/국어|독서|논술|문학/],['과학',/과학|물리|화학|생명|지구|과탐/],['사회',/사회|사탐|역사|한국사/]];
// 운영 형태: 정규 과정 종류 중 3과목 이상 묶음이 절반 이상 = 종합반, 2과목 묶음 = 연합 단과, 그 밖은 단과(과목이 하나면 'OO 단과 전문')
function tyOf(KS){if(!KS.length)return {t:'',why:''};const n3=KS.filter(k=>nSub(k)>=3).length,n2=KS.filter(k=>nSub(k)===2).length;
 if(n3/KS.length>=0.5)return {t:'종합반',why:`정규 ${KS.length}종류 중 3과목 이상 묶음 ${n3}`};
 if((n2+n3)/KS.length>=0.5)return {t:'연합 단과',why:`정규 ${KS.length}종류 중 2과목 이상 묶음 ${n2+n3}`};
 const sb=new Set();KS.forEach(k=>{const h=SUBK.find(([,re])=>re.test(k));if(h)sb.add(h[0])});
 return sb.size===1?{t:[...sb][0]+' 단과 전문',why:`정규 ${KS.length}종류 모두 ${[...sb][0]}`}:{t:'단과',why:`과목별 과정 · ${sb.size}과목(${[...sb].join('·')})`}}
const tagsOf=t=>TAGS.filter(([,re])=>re.test(t)).map(([k])=>k);
const LKT={home:'홈페이지',hq:'본사 홈페이지',blog:'블로그',cafe:'카페',insta:'인스타그램',youtube:'유튜브',band:'밴드'};

let P=null;
function load(){if(P)return P;P=(async()=>{
  const [rg,z,st]=await Promise.all([rpc('admin_region',{p_reg:REG}),rpc('admin_zone',{p_name:ZN}),rpc('admin_staff',{p_reg:REG}).catch(()=>({}))]);
  if(!rg)throw new Error('지역 자료 없음');
  const d=rg.data||{},aca=d.aca||[],m=new Map(aca.map(x=>[x.n+'|'+x.a,x]));
  for(const e of (rg.links&&rg.links.items)||[]){const x=m.get(e.n+'|'+e.a);if(x){x.lk=e.lk;x.rb=e.rb;x.al=e.alias}}
  const bnd=(z&&z.bnd)||[];const ins=aca.filter(x=>x.ll&&bnd.some(r=>inRing(x.ll,r)));
  return {aca:ins,z,staff:st||{}}})();P.catch(()=>{P=null});return P}

// ---- 관리자 페이지 칸 ----
const cq=document.getElementById('cq');if(!cq)return;
const cres=document.getElementById('cres'),csel=document.getElementById('csel'),cgo=document.getElementById('cgo'),cmsg=document.getElementById('cmsg');
let SEL=[],HITS=[];
const nrm=s=>String(s||'').replace(/\s+/g,'').toLowerCase();
const tcount=x=>{const o=x.of||{};return o.tc!=null?+o.tc+(o.fi?0:+(o.fd||0)):+(o.ta||0)};
function drawSel(){csel.innerHTML=SEL.map((x,i)=>`<span class="badge ok" style="font-size:13px;padding:3px 10px;margin:4px 6px 0 0">${E(x.n)} <a href="#" data-i="${i}" style="color:inherit;text-decoration:none;margin-left:4px">✕</a></span>`).join('');cgo.disabled=SEL.length<2;cmsg.textContent=SEL.length<2?'2~3곳을 담아 주세요':`${SEL.length}곳 비교`}
csel.onclick=e=>{const a=e.target.closest('a[data-i]');if(!a)return;e.preventDefault();SEL.splice(+a.dataset.i,1);drawSel()};
async function search(){const v=cq.value.trim();if(!v){cres.innerHTML='';return}
  let D;try{cres.innerHTML='<div class="muted">자료 받는 중…</div>';D=await load()}catch(e){cres.innerHTML='<div class="err">자료를 받지 못했습니다: '+E(e.message||e)+'</div>';return}
  const dg=v.replace(/[\s\-().]/g,''),ph=/^\d{4,}$/.test(dg)?dg:null,q=nrm(v);
  HITS=D.aca.filter(x=>ph?String(x.tel||'').replace(/\D/g,'').endsWith(ph):(nrm(x.n).includes(q)||nrm(x.al).includes(q))).slice(0,12);
  cres.innerHTML=HITS.length?HITS.map((x,i)=>`<div class="lrow cr" data-i="${i}"><div class="t">${E(x.n)}</div><div class="muted">${E(x.k)}${tcount(x)?' · '+tcount(x)+'명':''}</div><div class="m">${E(x.f||(x.fe?x.fe+' (추정)':'분야 미기재'))} · ${E(x.a)}</div></div>`).join(''):'<div class="muted">은행사거리 학원가 안에서 찾지 못했습니다</div>'}
let qt=0;cq.oninput=()=>{clearTimeout(qt);qt=setTimeout(search,250)};cq.onfocus=()=>{load().catch(()=>{})};
cres.onclick=e=>{const r=e.target.closest('.lrow');if(!r)return;const x=HITS[+r.dataset.i];if(!x||SEL.includes(x))return;if(SEL.length>=MAX){cmsg.textContent=`최대 ${MAX}곳까지 비교합니다`;return}SEL.push(x);drawSel();cq.value='';cres.innerHTML='';cq.focus()};
cgo.onclick=()=>openCmp(SEL.slice());
drawSel();

// ---- 비교 리포트 ----
// 새 창(팝업) 대신 관리자 페이지 위에 전체 화면 층을 띄우고 그 안에 A4 비교표를 그림 (팝업 차단·무반응 방지)
function overlay(){let ov=document.getElementById('cmpOv');if(ov)ov.remove();ov=document.createElement('div');ov.id='cmpOv';
 ov.innerHTML='<style>#cmpOv{position:fixed;inset:0;z-index:9999;background:#181E27;display:flex;flex-direction:column}#cmpOv .cb{display:flex;gap:8px;align-items:center;padding:8px 12px;background:#0F172A;color:#fff}#cmpOv .cb b{flex:1;font-size:14px}#cmpOv .cb button{font:inherit;font-weight:700;padding:6px 14px;border-radius:8px;border:0;cursor:pointer}#cmpOv .pr{background:#10B981;color:#fff}#cmpOv .cl{background:#334155;color:#fff}#cmpOv iframe{flex:1;border:0;width:100%;background:#181E27}#cmpOv .ld{position:absolute;inset:48px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#E2E8F0;font-size:15px}#cmpOv .sp{width:42px;height:42px;border:4px solid #334155;border-top-color:#10B981;border-radius:50%;animation:cmpsp 1s linear infinite}@keyframes cmpsp{to{transform:rotate(360deg)}}#cmpOv .er{color:#FCA5A5;max-width:520px;text-align:center}</style><div class="cb"><b>학원 비교 리포트</b><button type="button" class="pr" disabled>인쇄 / PDF 저장</button><button type="button" class="cl">닫기</button></div><iframe title="비교 리포트"></iframe><div class="ld"><div class="sp"></div><div class="st">비교 리포트를 만드는 중…</div></div>';
 document.body.appendChild(ov);ov.querySelector('.cl').onclick=()=>ov.remove();
 const st=t=>{const e=ov.querySelector('.st');if(e)e.textContent=t};const done=()=>{const l=ov.querySelector('.ld');if(l)l.remove();ov.querySelector('.pr').disabled=false};
 const fail=m=>{const l=ov.querySelector('.ld');if(l)l.innerHTML='<div class="er">비교 리포트를 만들지 못했습니다.<br>'+E(m)+'</div>'};
 return {ov,ifr:ov.querySelector('iframe'),st,done,fail}}
async function openCmp(L){
 const U=overlay();cgo.disabled=true;cmsg.textContent='만드는 중…';
 try{await makeCmp(L,U)}catch(err){console.error(err);U.fail(err&&err.message||String(err))}finally{drawSel()}}
async function makeCmp(L,U){
 U.st('학원 자료 받는 중… (1/3)');
 const D=await load();const ST=D.staff||{};U.st('면적·대표 과정·메모 받는 중… (2/3)');
 const A=L.map(r=>{const o=r.of||{},c=(o.c||[]).filter(x=>x&&x[0]!=null);const staff=o.id&&ST[o.id]?ST[o.id].s||[]:null;
  // 계열: 같은 지역 강사 명단이 10명 이상·작은 쪽 절반 이상 겹침 (A4 리포트와 같은 규칙)
  let grp=null;const me=new Set((staff||[]).filter(x=>x[0]==='강사').map(x=>x[1]));
  if(me.size>=10){const mem=[];for(const [id,it] of Object.entries(ST)){if(id===o.id)continue;const ns=new Set((it.s||[]).filter(x=>x[0]==='강사').map(x=>x[1]));let k=0;ns.forEach(n=>{if(me.has(n))k++});if(k>=10&&k>=Math.min(me.size,ns.size)*0.5)mem.push({id,n:it.n,ns,k})}
   if(mem.length){const u=new Set(me);mem.forEach(m=>m.ns.forEach(n=>u.add(n)));grp={mem,uniq:u.size}}}
  return {r,o,c,staff,grp}});
 const ids=A.flatMap(a=>[a.o.id,...(a.grp?a.grp.mem.map(m=>m.id):[])]).filter(Boolean);
 const [area,note,reps]=await Promise.all([rpc('admin_area',{p_ids:ids}).catch(()=>({})),rpc('admin_note',{p_ids:A.map(a=>a.o.id).filter(Boolean)}).catch(()=>({})),Promise.all(A.map(a=>a.o.id?rpc('admin_rep_get',{p_id:a.o.id}).catch(()=>null):null))]);
 A.forEach((a,i)=>{a.area=area||{};a.note=(note||{})[a.o.id]||null;a.sel=reps[i]});
 U.st('비교표 그리는 중… (3/3)');
 const w=U.ifr.contentWindow;
 const render=()=>{w.document.open();w.document.write(build(A,D.z));w.document.close();
  const pb=w.document.getElementById('prt');if(pb)pb.closest('.bar').style.display='none';
  U.ov.querySelector('.pr').onclick=()=>{w.focus();w.print()};
  // 운영 형태·주력 학년 직접 지정 (관리자 전용 aca_note.ty / .lv)
  w.document.querySelectorAll('.lvp button').forEach(b=>b.onclick=async()=>{const id=b.parentNode.dataset.id,k=b.parentNode.dataset.k;if(!id)return;const v=b.dataset.v;try{await rpc(k==='ty'?'admin_ty_set':'admin_lv_set',k==='ty'?{p_id:id,p_ty:v}:{p_id:id,p_lv:v});const a=A.find(x=>x.o.id===id);a.note=Object.assign({},a.note||{},{[k]:v||null});render()}catch(err){b.textContent='저장 실패'}});
  loadPosts(w,A)};render();U.done();
}

const picks=r=>{const lk=(r.lk||[]).filter(l=>/^https?:\/\//.test(l.u||''));return [...lk.filter(l=>l.t==='home'||l.t==='hq').slice(0,1),...lk.filter(l=>l.t==='blog').slice(0,1)]};
async function loadPosts(w,A){const jobs=[];A.forEach((a,i)=>picks(a.r).forEach(l=>jobs.push({i,l})));
 const put=(i,h,t)=>{const b=w.document.querySelector('[data-post="'+i+'"]');if(b)b.innerHTML=h;const g=w.document.querySelector('[data-tag="'+i+'"]');if(g)g.innerHTML=t};
 const base=a=>[a.r.n,a.r.al,...a.c.map(x=>x[0])].join(' ');
 if(!jobs.length){A.forEach((a,i)=>put(i,'<span class="mu">확인된 홈페이지·블로그 없음</span>',tagH(tagsOf(base(a)))));return}
 let res=[];try{const {data:{session}}=await sb.auth.getSession();const t=session&&session.access_token;if(!t)throw new Error('login');
  res=(await fetch(SB+'/functions/v1/notices',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({urls:jobs.map(j=>j.l.u)})}).then(x=>x.json())).res||[]}catch(_){}
 A.forEach((a,i)=>{const its=[];jobs.forEach((j,k)=>{if(j.i===i&&res[k]&&res[k].items)res[k].items.forEach(it=>its.push(Object.assign({k:j.l.t},it)))});
  const h=its.length?its.slice(0,4).map(it=>`<div class="po"><span>${E(it.t)}</span><i>${E(it.d||'')}</i></div>`).join(''):picks(a.r).length?'<span class="mu">최근 글을 읽지 못했습니다</span>':'<span class="mu">확인된 홈페이지·블로그 없음</span>';
  put(i,h,tagH(tagsOf(base(a)+' '+its.map(x=>x.t).join(' '))))})}
const tagH=t=>t.length?t.map(x=>`<span class="tg">${E(x)}</span>`).join(''):'<span class="mu">해당 키워드 없음</span>';

function build(A,z){
 const N=A.length,fs=z&&z.st&&z.st.fee||{};
 const td=new Date(),tds=`${td.getFullYear()}.${td.getMonth()+1}.${td.getDate()}`;
 const py=m=>`${Math.round(m).toLocaleString()}㎡ <small>(약 ${(m/3.3058).toFixed(0)}평)</small>`;
 const X=A.map(a=>{const {r,o,c,grp}=a;const R=repOf(c,a.sel),rep=R.rep;
  const t=o.tc!=null?+o.tc:null,fd=+(o.fd||0),tot=o.tc!=null?+o.tc+(o.fi?0:fd):+(o.ta||0);
  const ar=o.id&&a.area[o.id],gIds=grp?[o.id,...grp.mem.map(m=>m.id)]:[],gA=gIds.map(i=>a.area[i]&&+a.area[i].m2||0),gSum=gA.reduce((x,y)=>x+y,0);
  const m2=grp&&gSum?gSum:ar?+ar.m2:0,low=grp?gIds.some(i=>a.area[i]&&a.area[i].conf==='낮음'):ar&&ar.conf==='낮음';
  const ppl=grp?grp.uniq:tot;
  const repF=rep?(dys(rep[3])<=35?+rep[1]:rep[1]*30/dys(rep[3])):0,ppm=rep&&+rep[2]?rep[1]/rep[2]:0;
  const wk=rep?rep[2]/60/(dys(rep[3])/7):0;
  const fm=med(c.map(x=>{const d=dys(x[3]),f=+x[1];if(!d||d<25||!f)return 0;const v=d<=35?f:f*30/d;return v>=10000&&v<=5000000?v:0}));
  // 학년 비중·운영 형태: 정규 과정(25일 이상, 특강·파이널·방학 제외)을 번호·회차를 뗀 이름으로 묶어 '종류' 단위로 셈
  // (정원·과정 개수는 같은 과정을 01·02… 반복 신고한 만큼 부풀어서 쓰지 않음, 사용자 12/8)
  const kinds=new Map();c.forEach(x=>{const d=dys(x[3]);if(d&&d<25)return;if(/특강|파이널|방학|윈터|썸머|설명회|컨설팅/.test(x[0]))return;const k=normC(x[0]);if(!kinds.has(k))kinds.set(k,x)});
  const KS=[...kinds.keys()];
  // 학년 비중은 정규 '반' 개수로 (번호 붙은 01·02…는 실제 따로 도는 반이라 규모를 보여 줌, 사용자 12/8 세일 예)
  const RG=c.filter(x=>{const d=dys(x[3]);return !(d&&d<25)&&!/특강|파이널|방학|윈터|썸머|설명회|컨설팅/.test(x[0])});
  const lv={초:0,중:0,고:0};let lvw=0,xn=0;RG.forEach(x=>{const hit=LV.filter(([,re])=>re.test(x[0]));if(hit.length){lvw++;hit.forEach(([g])=>lv[g]+=1/hit.length)}else xn++});
  const lvx=RG.length?Math.round(xn/RG.length*100):0,lvs=`나이스 신고 반 수 기준, 실제 학생·매출 비중과 다를 수 있음`;
  const ty=tyOf(KS);
  const lvm=a.note&&a.note.lv||'';
  const sj={};(RG.length?RG:c).forEach(x=>{const n=x[0].replace(/\s+/g,'');const cm=!/단과/.test(n)&&n.match(/[국영수과사]{3,5}/);const k=cm?cm[0]+' 묶음':((SUBJ.find(([,re])=>re.test(n))||['기타'])[0]);sj[k]=(sj[k]||0)+1});
  return {a,r,o,c,rep,man:R.man,regN:R.reg.length,t,fd,tot,m2,low,ppl,pa:m2&&ppl?m2/ppl:0,repF,ppm,wk,fm,lv,lvw,lvx,lvs,lvm,sj,ty,tym:a.note&&a.note.ty||'',KS}});
 const hiB=(k,dir)=>{const v=X.map(x=>x[k]).filter(v=>v>0);if(v.length<2)return ()=>'';const b=dir>0?Math.max(...v):Math.min(...v);return x=>x[k]===b?`<span class="best">${dir>0?'최대':'최저'}</span>`:''};
 const bT=hiB('ppl',1),bA=hiB('m2',1),bPA=hiB('pa',1),bP=hiB('ppm',-1),bF=hiB('repF',-1);
 const zpos=v=>!v||!fs.q1_bs?'':v<fs.q1_bs?'<span class="lo">학원가 중간 50%보다 낮음</span>':v>fs.q3_bs?'<span class="hi">학원가 중간 50%보다 높음</span>':'<span class="mid">학원가 중간 50% 안</span>';
 const TYO=['종합반','단과','연합 단과','단일 과목','관리형'];const nm={초:'초등',중:'중등',고:'고등'},LVO=['초등','예비중','중등','고등','재수'];
 const lvA=x=>{if(!x.lvw)return '';const s=Object.entries(x.lv).sort((a,b)=>b[1]-a[1]),tot=x.lvw,p0=s[0][1]/tot,p1=(s[0][1]+s[1][1])/tot;
  return p0>=0.6?`${nm[s[0][0]]} 주력`:p1>=0.8?`${[s[0][0],s[1][0]].sort((a,b)=>'초중고'.indexOf(a)-'초중고'.indexOf(b)).join('·')} 중심`:'초·중·고 고루'};
 const lvJ=x=>x.lvm?`<b>${E(x.lvm)} 주력</b> <small class="es">관리자 지정</small>`:'<span class="mu">주력 학년 미지정 (아래 버튼으로 지정)</span>';
 const lvBar=x=>{const tot=x.lvw||1;return (x.lvw?`<div class="lvb">${['초','중','고'].map(k=>x.lv[k]?`<i class="l${k}" style="width:${x.lv[k]/tot*100}%">${k} ${Math.round(x.lv[k]/tot*100)}%</i>`:'').join('')}</div>`:'')+`<small class="mu">${x.lvs}${x.lvx?` · 학년 표시 없는 과정 ${x.lvx}% 제외`:''}</small><div class="lvp scr" data-id="${E(x.o.id||'')}" data-k="lv">${LVO.map(v=>`<button type="button" data-v="${v}"${x.lvm===v?' class="on"':''}>${v}</button>`).join('')}${x.lvm?'<button type="button" data-v="">자동</button>':''}</div>`};
 const rows=[];const sec=(t,en)=>rows.push(`<tr class="sec"><th colspan="${N+1}">${t} <span class="en">${en}</span></th></tr>`);const row=(lab,f,cls)=>rows.push(`<tr${cls?` class="${cls}"`:''}><th>${lab}</th>${X.map(x=>`<td>${f(x)}</td>`).join('')}</tr>`);
 sec('01 기본','PROFILE');
 row('종류·분야',x=>`${E(x.r.k)} · ${E(x.r.f||(x.r.fe?x.r.fe+' (추정)':'분야 미기재'))}`);
 row('주소',x=>`<small>${E(x.r.a)}</small>`);
 row('전화',x=>`<span class="num">${E(x.r.tel||'-')}</span>`);
 sec('02 규모','SCALE');
 row('설립자·강사',x=>(x.t!=null?`강사 <b>${x.t}</b>명${x.fd?` · 설립자 ${x.fd}명 <small>${x.o.fi?'(포함)':'(별도)'}</small>`:''}`:x.tot?`<b>${x.tot}</b>명 <small>(합계)</small>`:'-')+(x.a.grp?'':' '+bT(x)));
 row('계열 (중복 제외)',x=>x.a.grp?`약 <b>${x.a.grp.uniq}</b>명 · ${x.a.grp.mem.length+1}곳 등록 ${bT(x)}<br><small>${x.a.grp.mem.slice(0,3).map(m=>E(m.n)).join(', ')}${x.a.grp.mem.length>3?' 외':''}</small>`:'<span class="mu">해당 없음</span>');
 row('실면적',x=>x.m2?`${py(x.m2)}${x.low?' <small class="es">(추정)</small>':''}${x.a.grp?' <small>계열 합</small>':''} ${bA(x)}`:'<span class="mu">자료 없음</span>');
 row('강사 1인당 면적',x=>x.pa?`${x.pa.toFixed(1)}㎡ ${bPA(x)}`:'-');
 row('교습과정 수',x=>`${x.c.length}개 <small>(정규 ${x.regN})</small>`);
 sec('03 교습비','TUITION');
 row('대표 과정 ★',x=>x.rep?`<b>${E(x.rep[0])}</b><br><small>${E(x.rep[3]||'월')} · 주 ${Math.round(x.wk*10)/10}시간${x.wk>6?` · 최소 주 ${Math.ceil(x.wk/6-1e-9)}일`:''}${x.man?' · 직접 지정':''}</small>`:'-');
 row('대표 교습비 (월)',x=>x.repF?`<b class="big">${man(x.repF)}</b> ${bF(x)}`:'-');
 row('분당 단가',x=>x.ppm?`<b class="ppm">${Math.round(x.ppm).toLocaleString()}원</b> ${bP(x)}`:'-');
 row('정규 교습비 가운데',x=>x.fm?`${man(x.fm)}<br>${zpos(x.fm)}`:'-');
 sec('04 주력 학년·과목','FOCUS');
 row('운영 형태 (추정)',x=>`${x.tym?`<b>${E(x.tym)}</b> <small class="es">직접 지정</small>${x.ty.t?`<br><small class="mu">자동 판단: ${E(x.ty.t)}</small>`:''}`:x.ty.t?`<b>${E(x.ty.t)}</b><br><small class="mu">${E(x.ty.why)}</small>`:'<span class="mu">판단 어려움</span>'}${x.rep&&x.wk?`<br><small>대표 과정 주 ${Math.round(x.wk*10)/10}시간${x.wk>6?` · 최소 주 ${Math.ceil(x.wk/6-1e-9)}일 등원`:''}</small>`:''}<div class="lvp scr" data-id="${E(x.o.id||'')}" data-k="ty">${TYO.map(v=>`<button type="button" data-v="${v}"${x.tym===v?' class="on"':''}>${v}</button>`).join('')}${x.tym?'<button type="button" data-v="">자동</button>':''}</div>`);
 row('주력 학년',x=>`${lvJ(x)}<div class="mu" style="margin-top:3px">신고된 정규 반 구성${x.lvw?` (${['초','중','고'].filter(k=>x.lv[k]).map(k=>`${k} ${Math.round(x.lv[k])}개`).join(' · ')})`:''}</div>${lvBar(x)}`);
 row('과목 구성',x=>Object.entries(x.sj).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${E(k)} ${v}`).join(' · ')||'-');
 row('주요 과정',x=>`<small>${x.c.slice().sort((a,b)=>(+b[1]||0)-(+a[1]||0)).slice(0,6).map(c=>`${E(c[0])} ${man(+c[1])}`).join('<br>')}${x.c.length>6?`<br>외 ${x.c.length-6}개`:''}</small>`);
 sec('05 홈페이지·블로그','ONLINE');
 row('채널',x=>{const lk=(x.r.lk||[]).filter(l=>/^https?:\/\//.test(l.u||''));return lk.length?lk.map(l=>`<div class="lk"><b>${E(LKT[l.t]||'링크')}</b> <small>${E(l.u.replace(/^https?:\/\/(www\.)?/,'').slice(0,38))}</small></div>`).join('')+(x.r.rb?`<small class="mu">관련 블로그 글 ${x.r.rb.length}건</small>`:''):'<span class="mu">확인된 링크 없음</span>'});
 row('최근 글',x=>`<div data-post="${X.indexOf(x)}" class="mu">불러오는 중…</div>`);
 row('키워드 태그',x=>`<div data-tag="${X.indexOf(x)}" class="mu">…</div>`);
 row('전략 요약',x=>x.a.note&&x.a.note.sum?`${E(x.a.note.sum).replace(/\n/g,'<br>')}<br><small class="mu">Claude 요약 · ${E((x.a.note.d||'').slice(0,10))}${x.a.note.src?' · '+E(x.a.note.src):''}</small>`:'<span class="mu">아직 없음 (스레드에 "전략 요약" 요청)</span>');
 sec('06 설립자·강사 명단','STAFF · ADMIN ONLY');
 row('명단',x=>{const s=x.a.staff;if(!s||!s.length)return '<span class="mu">명단 자료 없음</span>';const g={};s.forEach(([k,n])=>(g[k]=g[k]||[]).push(n));return Object.keys(g).sort((a,b)=>(a==='강사')-(b==='강사')).map(k=>`<div class="nm"><b>${E(k)} ${g[k].length}</b> ${g[k].map(E).join(' · ')}</div>`).join('')},'stf');
 const AC='#D9531E',INK='#171A1F',lw=N===2?'30mm':'26mm';
 return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>학원 비교 · ${A.map(a=>E(a.r.n)).join(' vs ')}</title>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet"><style>
@page{size:A4;margin:10mm}*{box-sizing:border-box}body{margin:0;background:#181E27;font-family:'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:${INK};font-size:9.5pt;line-height:1.4;letter-spacing:-.02em;word-break:keep-all;-webkit-font-smoothing:antialiased}
.num,.en{font-family:'Montserrat','Noto Sans KR',sans-serif}
.bar{position:sticky;top:0;background:#0F172A;color:#fff;padding:9px 14px;display:flex;gap:10px;align-items:center;z-index:5}.bar button{font:inherit;font-weight:800;padding:6px 14px;border:0;border-radius:8px;background:#10B981;color:#fff;cursor:pointer}.bar small{opacity:.8}
.pg{width:210mm;min-height:297mm;margin:16px auto;background:#fff;padding:10mm;box-shadow:0 24px 55px -12px rgba(0,0,0,.6)}
.hd{display:flex;justify-content:space-between;align-items:flex-end;border-top:3px solid ${INK};border-bottom:1px solid ${INK};padding:8px 0}
.hd h1{font-size:18pt;font-weight:900;margin:2px 0 0;letter-spacing:-.03em}.lab{font-size:8pt;font-weight:800;letter-spacing:.08em;color:#64748B}.adm{color:#B00020}
table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:4px}col.l{width:${lw}}
thead td{padding:6px 6px 5px;border-bottom:2px solid ${INK};vertical-align:bottom}thead td b{display:block;font-size:12pt;font-weight:900;line-height:1.25}thead td small{color:#64748B;font-size:8pt}thead td .nb{display:inline-block;width:16px;height:16px;border-radius:50%;background:${INK};color:#fff;font:800 9pt/16px Montserrat,sans-serif;text-align:center;margin-right:4px}
tbody th{text-align:left;font-size:8.5pt;font-weight:700;color:#64748B;padding:3px 6px 3px 0;vertical-align:top;border-bottom:1px solid #E2E8F0}tbody td{padding:3px 6px;vertical-align:top;border-bottom:1px solid #E2E8F0;border-left:1px solid #EEF1F4;overflow-wrap:anywhere}
tr.sec th{padding:8px 0 2px;border-bottom:2px solid ${INK};font-size:10.5pt;font-weight:900;color:${INK}}tr.sec .en{font-size:8pt;letter-spacing:.12em;color:#64748B;font-weight:700;margin-left:6px}
tr{break-inside:avoid}small{font-size:8pt;color:#475569}.mu{color:#64748B;font-size:8pt}.big{font-size:11pt}.ppm{color:${AC}}
.best{display:inline-block;font-size:7.5pt;font-weight:800;color:#fff;background:${AC};border-radius:3px;padding:0 4px;margin-left:2px;vertical-align:1px}
.lo{color:#1D4ED8;font-weight:700;font-size:8pt}.hi{color:#B91C1C;font-weight:700;font-size:8pt}.mid{color:#15803D;font-weight:700;font-size:8pt}.es{color:#B45309;font-weight:700}
.lvb{display:flex;height:14px;margin:3px 0 1px;background:#F1F5F9;border-radius:2px;overflow:hidden}.lvb i{font-style:normal;font-size:7.5pt;color:#fff;font-weight:700;line-height:14px;padding-left:3px;white-space:nowrap;overflow:hidden}.l초{background:#F59E0B}.l중{background:#10B981}.l고{background:#3B82F6}
.lvp{margin-top:2px}.lvp button{font:inherit;font-size:7.5pt;padding:0 5px;margin:1px 2px 0 0;border:1px solid #CBD5E1;border-radius:3px;background:#fff;cursor:pointer}.lvp button.on{background:#171A1F;color:#fff;border-color:#171A1F}@media print{.scr{display:none}}
.tg{display:inline-block;font-size:8pt;border:1px solid #CBD5E1;border-radius:99px;padding:0 6px;margin:1px 2px 1px 0}
.po{display:flex;gap:4px;font-size:8pt;border-bottom:1px dotted #E2E8F0}.po span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.po i{font-style:normal;color:#64748B;white-space:nowrap}
.lk{font-size:8.5pt;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.lk b{color:${AC}}.nm{font-size:8pt;line-height:1.45;color:#334155;margin-bottom:2px}.nm b{color:${INK}}tr.stf{break-inside:auto}
.ft{margin-top:8px;background:${INK};color:#E2E8F0;font-size:8pt;padding:6px 10px;line-height:1.5}
@media print{body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bar{display:none}.pg{margin:0;box-shadow:none;width:190mm;min-height:0;padding:0}}
</style></head><body><div class="bar"><button type="button" id="prt">인쇄 / PDF 저장</button><small>A4 · 관리자 전용 (강사 이름 포함, 외부 공유 금지)</small></div>
<div class="pg"><div class="hd"><div><div class="lab en">A-ATLAS EDUMAP · ACADEMY COMPARISON · <span class="adm">ADMIN ONLY</span></div><h1>학원 비교 리포트</h1><div class="mu">${E(ZN)} · ${N}곳</div></div><div style="text-align:right"><div class="lab en">PRINTED</div><div class="num" style="font-weight:800;font-size:11pt">${tds}</div></div></div>
<table><colgroup><col class="l">${X.map(()=>'<col>').join('')}</colgroup><thead><tr><td></td>${X.map((x,i)=>`<td><span class="nb">${'ABC'[i]}</span><small>${E(x.r.k)}</small><b>${E(x.r.n)}</b>${x.r.al?`<small>간판 ${E(x.r.al)}</small>`:''}</td>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>
<div class="ft">출처: 나이스 학원·교습소정보조회(교습과정·교습비·설립자·강사, ${E(String((A[0].o.d)||''))}), 건축물대장 전유부(실면적, "(추정)"은 층 전체 기준이라 실제보다 클 수 있음), 학원 홈페이지·블로그 최근 글(키워드 태그는 글 제목·과정명에 나온 낱말 기준). 대표 과정·주력 학년은 과정명으로 추정. 홈페이지 문구는 학원 쪽 주장입니다. 강사 이름이 들어 있으니 외부에 공유하지 마세요.</div>
</div></body></html>`}
})();
