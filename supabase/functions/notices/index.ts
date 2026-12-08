// 관리자 리포트용: 학원 홈페이지 공지·블로그 최신 글 3개 (관리자만)
// 공지 목록 추출 (Deno·Node 공용)
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';
const dec=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g,' ').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)).replace(/\s+/g,' ').trim();
const strip=s=>dec(s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' '));
async function get(u,ms=7000){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{headers:{'User-Agent':UA,'Accept-Language':'ko'},redirect:'follow',signal:c.signal});if(!r.ok)return null;const b=new Uint8Array(await r.arrayBuffer());let cs=(r.headers.get('content-type')||'').match(/charset=([\w-]+)/i);let txt=new TextDecoder('utf-8').decode(b);if(!cs){const m=txt.slice(0,3000).match(/charset=["']?([\w-]+)/i);cs=m}const enc=cs&&cs[1].toLowerCase();if(enc&&/euc-kr|ks_c|cp949/.test(enc))txt=new TextDecoder('euc-kr').decode(b);return {url:r.url,html:txt}}catch(_){return null}finally{clearTimeout(t)}}
const DT=/(20\d{2}|\d{2})[.\-\/년]\s?(\d{1,2})[.\-\/월]\s?(\d{1,2})/;
function fmtD(s){const m=String(s||'').match(DT);if(!m)return '';let y=+m[1];if(y<100)y+=2000;return `${y}.${+m[2]}.${+m[3]}`}
async function blogRss(u){const m=u.match(/blog\.naver\.com\/(?:PostList\.naver\?blogId=)?([A-Za-z0-9_\-]+)/);if(!m)return null;const r=await get('https://rss.blog.naver.com/'+m[1]+'.xml');if(!r)return null;
 const it=[...r.html.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,3).map(x=>{const g=t=>{const k=x[1].match(new RegExp('<'+t+'>([\\s\\S]*?)</'+t+'>'));return k?dec(k[1]):''};const d=new Date(g('pubDate'));return {t:g('title'),u:g('link').split('?')[0],d:isNaN(d)?'':`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`}});return it.length?{src:u,kind:'blog',items:it}:null}
const NAVW=/^(공지사항|공지|알림|news|notice|게시판|더보기|more|\+|이전|다음|처음|마지막|목록|글쓰기|로그인|회원가입|home|홈|검색|\d+)$/i;
function links(html,base){const out=[];for(const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)){const h=(m[1].match(/href\s*=\s*["']([^"']+)["']/i)||[])[1];if(!h||/^(#|javascript:|mailto:|tel:)/i.test(h))continue;let u;try{u=new URL(dec(h),base).href}catch(_){continue}out.push({u,t:strip(m[2]),i:m.index,attr:m[1]})}return out}
function rowItems(html){const it=[],seen=new Set();for(const m of html.matchAll(/<tr\b[\s\S]*?<\/tr>/gi)){if(/<tr\b/i.test(m[0].slice(3)))continue;const t=strip(m[0]);const d=fmtD(t);if(!d)continue;let ti=t.replace(DT,' ').replace(/^(\d+|공지|notice)\s+/i,'').replace(/\s+\d+$/,'').replace(/\s(관리자|운영자|admin|조회\s*\d+)\b.*$/i,'').trim();if(ti.length<4||ti.length>90||seen.has(ti))continue;seen.add(ti);it.push({t:ti,u:'',d});if(it.length>=8)break}return it}
function boardItems(html,base,nav){const L=links(html,base).filter(a=>!nav||!nav.has(a.u));const cand=L.filter(a=>a.t.length>=4&&a.t.length<=90&&!NAVW.test(a.t)&&/(wr_id=|idx=|seq=|no=|num=|bno=|uid=|article|view|read|detail|bbs|board|notice|post|\/\d{2,}(\/|$|\?))/i.test(a.u));const seen=new Set(),it=[];for(const a of cand){const k=a.t;if(seen.has(k))continue;seen.add(k);const near=strip(html.slice(a.i,a.i+600));const d=fmtD(near);it.push({t:a.t.replace(/^(\[?공지\]?|N|new)\s*/i,''),u:a.u,d});if(it.length>=8)break}return it}
async function homeNotices(u){const r=await get(u);if(!r)return null;let html=r.html,base=r.url;
 const fr=[...html.matchAll(/<i?frame[^>]+src=["']([^"']+)["']/gi)].map(m=>{try{return new URL(m[1],base).href}catch(_){return null}}).filter(Boolean);if(fr.length&&html.length<4000){const f=await get(fr[0]);if(f){html=f.html;base=f.url}}
 const L=links(html,base);const nb=L.find(a=>/공지|알림|새소식|news|notice/i.test(a.t)&&a.t.length<=12)||L.find(a=>/notice|bo_table=(notice|news)|board.*(notice|news)/i.test(a.u));
 if(!nb)return {src:u,kind:'home',items:[],why:'공지 메뉴를 찾지 못함'};const b=await get(nb.u);if(!b)return {src:u,kind:'home',items:[],why:'공지 페이지를 열지 못함'};
 const nav=new Set(L.map(a=>a.u));let it=boardItems(b.html,b.url,nav).filter(x=>x.u!==nb.u);if(!it.length)it=rowItems(b.html);const dated=it.filter(x=>x.d);if(dated.length>=2)it=dated.sort((a,b2)=>b2.d.split('.').map(n=>n.padStart(2,'0')).join('').localeCompare(a.d.split('.').map(n=>n.padStart(2,'0')).join('')));
 return {src:nb.u,kind:'home',items:it.slice(0,3),why:it.length?'':'목록을 읽지 못함(화면을 스크립트로 그리는 사이트일 수 있음)'}}
const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
const J=(o:unknown,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...CORS,'Content-Type':'application/json'}});
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:CORS});
 let body:any={};try{body=await req.json()}catch(_){}
 if(body.probe){const r=await Promise.all([blogRss('https://blog.naver.com/gangbuk_cheongsol'),homeNotices('https://onlymath.co.kr/'),homeNotices('https://jg.seiledu.com/')]);return J({probe:r.map(x=>x?x.items.length:-1)})} // 고정 주소 점검용
 const auth=req.headers.get('Authorization')||'';
 const chk=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/edu_need_admin',{method:'POST',headers:{apikey:Deno.env.get('SUPABASE_ANON_KEY')!,Authorization:auth,'Content-Type':'application/json'},body:'{}'});
 if(!chk.ok)return J({error:'admin'},403);
 const urls:string[]=(Array.isArray(body.urls)?body.urls:[]).filter((u:string)=>/^https?:\/\//.test(u)).slice(0,3);
 const out=await Promise.all(urls.map(async(u)=>{try{return /blog\.naver\.com/.test(u)?(await blogRss(u))||{src:u,kind:'blog',items:[],why:'블로그 글을 읽지 못함'}:(await homeNotices(u))||{src:u,kind:'home',items:[],why:'홈페이지를 열지 못함'}}catch(_){return {src:u,items:[],why:'오류'}}}));
 return J({res:out});
});
