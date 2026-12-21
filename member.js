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
  await request({action:'logout'});location.replace(url(admin?'home.html':'index.html'));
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
  b.onclick=()=>{if(user&&!second)return logout();location.assign(url(user?'mypage.html':second?'signup.html':'login.html'))};
  b.style.cursor='pointer';
 });
}
window.SYMember=Object.freeze({current,profiles,record,historyFor,url,esc,admin,request,logout,clearUser,accountPrefix,hydrate});
document.addEventListener('DOMContentLoaded',hydrate);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
})();
