(() => {
'use strict';
const params = new URLSearchParams(location.search);
const channels = ['kakao','instagram','naver','google','youtube','blog','direct','other'];
let source = params.get('utm_source')?.toLowerCase();
try {
  if (!source) source = sessionStorage.getItem('sy.ref') || 'direct';
  if (!channels.includes(source)) source='other';
  sessionStorage.setItem('sy.ref',source);
} catch { source='direct' }
window.sySource=source;
function track(event,item) {
  if (params.has('previewMonth') || window.top!==window) return;
  window.demoFetch('/api/track',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event,source,item})}).catch(()=>{});
}
track('view');
const booking=location.pathname==='/slimyoung-main-preview/admin/procedure-booking.html';
if (booking) {
  track('book');
  const finish=document.getElementById('finished');
  if(finish)new MutationObserver(()=>{ if(finish.open)track('complete') }).observe(finish,{attributes:true,attributeFilter:['open']});
}
document.addEventListener('click', e=>{
 const opener=e.target.closest('button[data-open]');
 if(booking && opener) track('product',opener.dataset.open);
 if(e.target.closest('[data-consult],a[href^="tel:"],a[href$="community.html#qna"]'))track('consult');
},true);
const targets={'온라인상담':'/slimyoung-main-preview/admin/community.html#qna','진료예약':'/slimyoung-main-preview/admin/procedure-booking.html','공지사항':'/slimyoung-main-preview/admin/showcase.html#notice','이벤트':'/slimyoung-main-preview/admin/showcase.html#event','전후사진':'/slimyoung-main-preview/admin/showcase.html#beforeafter'};
for(const label of document.querySelectorAll('.mega-label, .mega-group a, .mobile-submenu a')){
  const path=targets[label.textContent.trim()];
  if(!path)continue;
  const link=document.createElement('a');
  link.textContent=label.textContent; link.href=path;
  label.replaceWith(link);
}
const group=document.querySelector('.mega-group[data-group="9"]');
if(group)group.insertAdjacentHTML('beforeend','<li><a href="/slimyoung-main-preview/admin/community.html#reviews">시술 후기</a></li><li><a href="/slimyoung-main-preview/admin/showcase.html#selfie">셀피 후기</a></li><li><a href="/slimyoung-main-preview/admin/community.html">회원 게시판</a></li>');
const mobile=document.querySelector('#mobile-menu .mobile-submenu [href="/slimyoung-main-preview/admin/showcase.html#notice"]')?.parentElement;
if(mobile)mobile.insertAdjacentHTML('beforeend','<a href="/slimyoung-main-preview/admin/community.html#reviews">시술 후기</a><a href="/slimyoung-main-preview/admin/showcase.html#selfie">셀피 후기</a><a href="/slimyoung-main-preview/admin/community.html">회원 게시판</a>');
const buttons=Array.from(document.querySelectorAll('.header-tool[disabled]')).filter(b=>['로그인','회원가입'].includes(b.textContent.trim()));
function account(signedIn){
 buttons.forEach((b,i)=>{
  const [name,route]=signedIn?(i?['내 상담','qna']:['내 계정','profile']):(i?['회원가입','join']:['로그인','login']);
  b.disabled=false;b.title=name;b.querySelector('span').textContent=name;
  b.style.cursor='pointer';b.onclick=()=>location.assign('/slimyoung-main-preview/admin/community.html#'+route);
 });
}
if(buttons.length){
 const refresh=()=>window.demoFetch('/api/member/status',{cache:'no-store'}).then(r=>r.json()).then(s=>account(s.signedIn)).catch(()=>account(false));
 account(false);refresh();
 window.addEventListener('pageshow',event=>{if(event.persisted)refresh()});
 window.addEventListener('focus',refresh);
}
const lang=document.querySelector('.header-country');
if(lang){
  const languages={ko:'한국어',en:'English',ja:'日本語',zh:'中文'};
  const select=document.createElement('select');
  select.setAttribute('aria-label','언어 선택 Language');
  select.className='sy-lang';
  for(const [k,v] of Object.entries(languages))select.add(new Option(v,k));
  let value=params.get('lang');
  try{value ||= sessionStorage.getItem('sy.site.lang')}catch{}
  select.value=Object.hasOwn(languages,value)?value:'ko';
  select.onchange=()=>{
    try{sessionStorage.setItem('sy.site.lang',select.value)}catch{}
    const u=new URL(location.href);
    if(booking)u.pathname='/slimyoung-main-preview/admin/home.html';
    u.searchParams.set('lang',select.value);location.assign(u.href);
  };
  lang.replaceWith(select);
}
})();

(() => {
'use strict';
const root='/slimyoung-main-preview/admin/';
const page=location.pathname.split('/').pop();
const home=!!document.querySelector('head base');
const back=document.createElement('a');
back.className='trial-back';
back.textContent='← 관리자 체험판';
let last='';
try{last=sessionStorage.getItem('sy.trial.last')||''}catch{}
back.href=root+(/^#[a-z]+(?:\?month=\d{4}-\d\d)?$/.test(last)?last:'#dashboard');
document.body.append(back);
for(const a of document.querySelectorAll('a[href]')){
  const raw=a.getAttribute('href');
  if(!raw)continue;
  if(raw.startsWith('#') && home){a.href=location.pathname+location.search+raw;continue}
  if(a.origin!==location.origin)continue;
  if(/^[\w-]+\.html([?#].*)?$/.test(raw)){
    const dest=raw.replace(/^index\.html/,'home.html');
    a.href=root+dest;
  }
}
if(home) {
 for(const input of document.querySelectorAll('.consult-bar-02 input[type=text],.consult-bar-02 input[type=tel],.consult-bar-02 input:not([type])')){
    input.readOnly=true;input.value=input.type==='tel'?'010-0000-0000':'홍길동';
 }
}
})();
