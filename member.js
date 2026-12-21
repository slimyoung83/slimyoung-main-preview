// Same-tab preview only. All identity handling stays on this device.
(()=>{
'use strict';
const prefix='/slimyoung-main-preview/', admin=location.pathname.startsWith(prefix+'admin/'),
 base=prefix+(admin?'admin/':''), page=location.pathname.split('/').pop(),
 lang=new URLSearchParams(location.search).get('lang');
const url=(path)=>{
 const dest=new URL(base+path,location.origin);
 if(lang&&['ja','zh','en','ko'].includes(lang))dest.searchParams.set('lang',lang);
 return dest.pathname+dest.search+dest.hash;
};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='slimyoung.preview.suite.20261218.v2';
function profiles(){
 try{
  const d=JSON.parse(sessionStorage.getItem(key));
  return (d&&JSON.parse(d.body)?.state?.ops)||{members:[]};
 }catch{return {members:[]}}
}
function current(){
 const o=profiles(),m=o.members.find(m=>m.id===o.current&&m.state==='active');
 return m?{...m,name:m.nick}:null;
}
const accountPrefix=id=>'sy.memberData.'+encodeURIComponent(id)+'.';
function storage(id){return accountPrefix(id)+'records'}
function historyFor(id){
 try{return JSON.parse(sessionStorage.getItem(storage(id)))||[]}catch{return []}
}
function record(r){
 const user=current();
 if(!user||!r?.id||!['booking','visit','consult'].includes(r.type))return;
 const history=historyFor(user.id).filter(x=>x.id!==r.id||x.type!==r.type);
 if(!r.deleted)history.unshift({id:r.id,type:r.type,title:r.title,date:r.date,time:r.time,amount:r.amount,items:r.items,created:Date.now()});
 try{sessionStorage.setItem(storage(user.id),JSON.stringify(history.slice(0,60)))}catch{
   alert('이 탭의 저장 공간이 부족해 마이페이지에 내역을 저장하지 못했어요.');
 }
}
function clearUser(id){
 for(const k of Object.keys(sessionStorage))if(k.startsWith(accountPrefix(id)))sessionStorage.removeItem(k);
}
function inject(file){
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=prefix+file;el.onload=resolve;
  el.onerror=()=>reject(Error('회원 체험을 불러올 수 없습니다. 새로고침 후 다시 시도해 주세요.'));
  document.head.append(el);
 });
}
async function request(data){
 if(!window.demoFetch){
   await inject('procedure-catalog.js?v=1.1');await inject('admin/demo.js?v=member-1');
 }
 const res=await window.demoFetch('/api/community',data?{method:'POST',body:JSON.stringify(data)}:{});
 const body=await res.json();
 if(!res.ok)throw Error(body.error||'다시 시도해 주세요.');
 return body;
}
let leaving=false;
async function logout(){
 if(leaving)return;
 leaving=true;
 try{
  await request({action:'logout'});window.SYGate?.clear();location.replace(url(admin?'home.html':'index.html'));
 }catch(e){alert(e.message);leaving=false}
}
function hydrate(){
 const user=current();
 const menu=document.querySelector('#mobile-menu nav');
 if(menu&&!document.querySelector('.sy-account-links')){
  const links=document.createElement('div');links.className='sy-account-links';
  links.innerHTML='<button data-member="login" type="button"></button><button data-member="signup" type="button"></button>';
  menu.before(links);
 }
 const labels={ko:['로그인','회원가입','로그아웃','마이페이지'],ja:['ログイン','会員登録','ログアウト','マイページ'],zh:['登录','注册','退出登录','我的主页'],en:['Log in','Sign up','Log out','My page']}[document.documentElement.lang]||['로그인','회원가입','로그아웃','마이페이지'];
 document.querySelectorAll('.site-header .header-tool,[data-member]').forEach((b,i)=>{
  const second=b.dataset.member?b.dataset.member==='signup':!!i;
  const label=labels[(second?1:0)+(user?2:0)];
  b.disabled=false;b.title=label;b.setAttribute('aria-label',label);
  const span=b.querySelector('span')||b;
  span.textContent=label;
  b.onclick=()=>{if(user&&!second)return logout();if(!user&&window.SYGate?.header(second))return;location.assign(url(user?'mypage.html':second?'signup.html':'login.html'))};
  b.style.cursor='pointer';
 });
}
window.SYMember=Object.freeze({current,profiles,record,historyFor,url,esc,admin,request,logout,clearUser,accountPrefix,hydrate});
document.addEventListener('DOMContentLoaded',hydrate);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
})();

// Same-tab sign-in return for the static preview. No form values in links or analytics.
(() => {
  'use strict';
  const M=window.SYMember;
  const root='/slimyoung-main-preview/'+(M.admin?'admin/':'');
  const home=M.admin?'home.html':'index.html';
  const current=location.pathname.slice(root.length)||home;
  const allowed=new Set(M.admin?["abdomen-liposuction.html", "arm-liposuction.html", "before-after.html", "body-contouring.html", "botox.html", "brand-story.html", "breast-fat-grafting.html", "calf-liposuction.html", "clinic-information.html", "clinic-tour.html", "dual-cut-injection.html", "events.html", "face-fat-grafting.html", "face-liposuction.html", "faq.html", "fees.html", "filler.html", "gynecomastia-liposuction.html", "hip-fat-grafting.html", "home.html", "laser-lifting.html", "lifting-center.html", "login.html", "medical-director.html", "medical-pt.html", "mypage.html", "notice.html", "one-day-fat-extraction.html", "online-consultation.html", "procedure-booking.html", "prp-fat-grafting.html", "real-model.html", "safety-system.html", "selfie-review.html", "signup.html", "skinbooster.html", "stem-cell-fat-grafting.html", "terms.html", "thigh-liposuction.html", "thread-lifting.html", "visit-booking.html"]:["abdomen-liposuction.html", "arm-liposuction.html", "before-after.html", "body-contouring.html", "botox.html", "brand-story.html", "breast-fat-grafting.html", "calf-liposuction.html", "clinic-information.html", "clinic-tour.html", "dual-cut-injection.html", "events.html", "face-fat-grafting.html", "face-liposuction.html", "faq.html", "fees.html", "filler.html", "gynecomastia-liposuction.html", "hip-fat-grafting.html", "index.html", "laser-lifting.html", "lifting-center.html", "login.html", "medical-director.html", "medical-pt.html", "mypage.html", "notice.html", "one-day-fat-extraction.html", "online-consultation.html", "procedure-booking.html", "prp-fat-grafting.html", "real-model.html", "safety-system.html", "selfie-review.html", "signup.html", "skinbooster.html", "stem-cell-fat-grafting.html", "terms.html", "thigh-liposuction.html", "thread-lifting.html", "visit-booking.html"]);
  const accountPages=['login.html','signup.html'];
  const auth=accountPages.includes(current);
  const params=new URLSearchParams(location.search);
  const slot='sy.consult.resume.v1.'+(M.admin?'preview.':'site.');
  const idPattern=/^[a-f0-9]{32}$/;
  const uid=()=>M.current()?.id||'';
  const expired=rec=>!Number.isFinite(rec?.time)||Date.now()-rec.time>2*60*60*1000;
  const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
  const validFile=file=>allowed.has(file)&&!accountPages.includes(file);
  function drop(id){try{sessionStorage.removeItem(slot+id)}catch{}}
  function get(id){
    if(!idPattern.test(id||''))return null;
    try{
      const rec=JSON.parse(sessionStorage.getItem(slot+id));
      if(!expired(rec)&&validFile(rec.to)&&validFile(rec.from))return rec;
    }catch{}
    drop(id);return null;
  }
  function put(id,rec){sessionStorage.setItem(slot+id,JSON.stringify(rec))}
  function clear(){
    try{for(const k of Object.keys(sessionStorage))if(k.startsWith('sy.consult.resume.v1.'))sessionStorage.removeItem(k)}catch{}
  }
  try{for(const k of Object.keys(sessionStorage))if(k.startsWith(slot))get(k.slice(slot.length))}catch{}
  function samePage(){
    const here=new URL(location.href);
    for(const k of ['chat','syResume','resume','next'])here.searchParams.delete(k);
    return here;
  }
  const via=(page,id,rec)=>M.url(page+'?next='+encodeURIComponent(rec.to)+'&resume='+id);
  let pendingId=auth?params.get('resume'):'';
  let pending=get(pendingId);
  if(!pending||pending.to!==params.get('next')||pending.member)pending=null;
  let leaving=false,factory=null,restored=null,chat='';
  let reason='';
  function saveAndLeave(make,opts={}){
    if(leaving)return false;
    const from=auth?'mypage.html':current;
    const to=opts.to||from;
    if(!validFile(to)||!validFile(from))return false;
    const here=samePage();
    const id=newId();
    let rec;
    try{
      rec={time:Date.now(),from,to,query:auth?'':here.search,hash:auth?'':here.hash,
        chat:opts.chat||'',draft:make?.()??null,member:'',used:false};
      put(id,rec);
      if(!opts.replace&&!auth){
        history.replaceState({...history.state,syContinue:id},'',here.href);
      }
    }catch{
      drop(id);
      alert('작성 내용을 임시 저장할 수 없어요. 이 탭을 유지하고 브라우저의 사이트 저장 설정을 확인해 주세요.');
      return false;
    }
    leaving=true;
    location[opts.replace?'replace':'assign'](via(opts.signup?'signup.html':'login.html',id,rec));
    return false;
  }
  function requireChat(ask=false){
    if(uid())return true;
    if(auth&&current==='login.html'){
      // Leave typed login credentials in the form. Carry a pending submit draft through the same sign-in.
      if(!pending){
        pendingId=newId();
        pending={time:Date.now(),from:'mypage.html',to:'mypage.html',query:'',hash:'',member:'',draft:null,used:false};
      }
      pending.chat=ask?'model':'1';
      try{
        put(pendingId,pending);
        history.replaceState(history.state,'',via(current,pendingId,pending));
        const link=document.querySelector('#member-main a[href*="signup.html"]');
        if(link)link.href=via('signup.html',pendingId,pending);
      }catch{}
      document.querySelector('#mc-id')?.focus();
      const info=document.querySelector('#mc-status');
      if(info)info.textContent='로그인하면 채팅상담이 열려요.';
      return false;
    }
    return saveAndLeave(factory,{chat:ask?'model':'1',replace:current==='mypage.html'});
  }
  function header(signup){
    if(uid())return false;
    if(auth&&pending){
      location.assign(via(signup?'signup.html':'login.html',pendingId,pending));
      return true;
    }
    if(!factory)return false;
    saveAndLeave(factory,{signup});
    return true;
  }
  function finish(){
    const id=pendingId,rec=get(id),user=uid();
    if(!pending||!rec||!user||rec.to!==pending.to||rec.member)return false;
    const target=new URL(root+rec.to,location.origin);
    if(rec.from===rec.to){target.search=rec.query;target.hash=rec.hash}
    const lang=params.get('lang');
    if(lang&&/^(ko|ja|zh|en)$/.test(lang))target.searchParams.set('lang',lang);
    target.searchParams.set('syResume',id);
    rec.member=user;
    try{put(id,rec)}catch{return false}
    location.replace(target.href);
    return true;
  }
  function recover(){
    if(auth)return;
    const id=params.get('syResume');
    const back=history.state?.syContinue;
    if(!id&&!back)return;
    const state={...history.state};
    delete state.syContinue;
    const here=new URL(location.href);
    here.searchParams.delete('syResume');
    history.replaceState(state,'',here.href);
    const rec=get(id||back);
    if(!rec)return;
    if(id){
      if(rec.to!==current||!rec.member||rec.member!==uid()||rec.used)return;
      rec.used=true;
      chat=rec.chat;
      if(rec.from!==current){
        if(rec.draft)put(id,rec);else drop(id);
        return;
      }
    }else if(rec.from!==current||rec.member!==uid())return;
    restored=rec.draft;
    drop(id||back);
  }
  recover();
  if(pending)reason=pending.chat?'채팅상담':({'procedure-booking.html':'시술 선택','visit-booking.html':'내원상담예약','online-consultation.html':'온라인상담','real-model.html':'리얼모델 신청'})[pending.to]||'';
  window.SYGate=Object.freeze({
    require:make=>!!uid()||saveAndLeave(make),
    requireChat,header,finish,clear,
    authLink:page=>pending?via(page,pendingId,pending):'',
    reason, onLeave:fn=>{factory=fn},
    consume(){const data=restored;restored=null;return data},
    resumeChat(){const mode=chat;chat='';return mode}
  });
  if(!uid()&&current==='real-model.html'){
    const ask=params.get('chat');
    saveAndLeave(null,{replace:true,chat:ask==='model'||ask==='1'?ask:''});
  }else if(!uid()&&current==='mypage.html'&&['1','model'].includes(params.get('chat'))){
    requireChat(params.get('chat')==='model');
  }
  // Use the same return path for regular links, mobile navigation and the quick bar.
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.altKey||event.ctrlKey||event.shiftKey||uid())return;
    const a=event.target.closest('a[href]');
    if(!a||a.target==='_blank'||a.origin!==location.origin||a.pathname!==root+'real-model.html')return;
    event.preventDefault();
    saveAndLeave(factory,{to:'real-model.html'});
  });
})();
