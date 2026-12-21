(() => {
'use strict';
const $=q=>document.querySelector(q), mount=$('#community'), message=$('#message');
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state,busy=false;
const member=window.SYMember;
const noticeTab=$('#tabs a[href$="showcase.html#notice"]');
if(noticeTab)noticeTab.href=member.url('notice.html');
const eventTab=$('#tabs a[href$="showcase.html#event"]');
if(eventTab)eventTab.href=member.url('events.html');
async function request(data){
 const r=await window.demoFetch('/api/community',data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});
 const result=await r.json();
 if(!r.ok)throw Error(result.error||'다시 시도해 주세요.');
 return result;
}


function render(){
 const {me,posts}=state;
 const view=location.hash.slice(1);
 const qna=view==='qna';
 const dest=view==='profile'?'mypage.html':qna?'community.html#qna':'community.html#reviews';
 const route=page=>member.url(page+'?next='+encodeURIComponent(dest));
 const login=route('login.html'),signup=route('signup.html'),profile=member.url('mypage.html');
 if(['join','login','profile'].includes(view)){
   location.replace(me?profile:view==='join'?signup:login);
   return;
 }
 const guestLinks='<a href="'+e(login)+'">로그인</a><a href="'+e(signup)+'">회원가입</a>';
 $('#account').innerHTML=me?'<a href="'+e(profile)+'">'+e(me.nick)+' 님</a><button data-do="logout">로그아웃</button>':guestLinks;
 for(const a of document.querySelectorAll('#tabs a'))a.classList.toggle('on',a.hash===(qna?'#qna':'#reviews'));
 if(qna&&!me){
   mount.innerHTML='<section class="narrow card"><h2>내 온라인 상담</h2><p>로그인하면 이 탭에서 작성한 비공개 상담과 답변을 확인할 수 있어요.</p><a class="primary compose" href="'+e(login)+'">로그인</a> <a class="alt" href="'+e(signup)+'">회원가입</a></section>';
   return;
 }
 const kind=qna?'qna':'review';
 const rows=posts.filter(p=>p.kind===kind);
 const hint=qna?'이 탭에서만 확인할 수 있는 상담 작성 예시입니다. 실제 문의는 접수되지 않습니다.':'이 탭의 관리자 화면에서 승인하면 체험 게시판에 표시됩니다.';
 mount.innerHTML=(me?'<details class="card composer"><summary>'+(qna?'비공개 상담 작성':'시술 후기 작성')+'</summary><form id="postForm"><p>'+hint+'</p><label>제목<input name="title" required maxlength="100"></label><label>내용<textarea rows="5" name="body" required maxlength="3000"></textarea></label><button class="primary">등록하기</button></form></details>':'<a class="primary compose" href="'+e(login)+'">로그인 후 후기 작성</a>')+
 (rows.map(p=>'<article class="card"><small>'+(p.pinned?'상단 고정 · ':'')+e(p.nick)+' · '+e(p.created.slice(0,10))+' · '+(qna?(p.answer?'답변 완료':'답변 대기'):({hidden:'비공개',pending:'승인 대기',public:'공개'})[p.state])+'</small><h2>'+e(p.title)+'</h2><p>'+e(p.body)+'</p>'+
 (p.answer?'<blockquote><b>관리자 답변</b><p>'+e(p.answer)+'</p></blockquote>':'')+
 (p.mine?'<button data-do="delete" data-id="'+e(p.id)+'">내 글 삭제</button>':'')+'</article>').join('')||'<p class="empty">아직 등록된 '+(qna?'상담이':'후기가')+' 없습니다.</p>');
}
async function load(){
 try{state=await request();render()}catch(err){message.textContent=err.message}
}
async function save(d,feedback,hash){
 if(busy)return;
 busy=true;message.textContent='';
 try{
   await request(d); state=await request();
   if(hash)history.replaceState(null,'','#'+hash);
   render(); message.textContent=feedback;window.scrollTo(0,0);
 }catch(err){message.textContent=err.message;message.scrollIntoView({block:'center'})}
 finally{busy=false}
}
document.addEventListener('submit',ev=>{
 ev.preventDefault();
 const form=ev.target,d=Object.fromEntries(new FormData(form));
 if(form.id==='postForm'){
  const qna=location.hash==='#qna';
  save({...d,action:'post',kind:qna?'qna':'review'},qna?'비공개 글을 등록했어요.':'후기를 등록했어요. 이 탭의 관리자 화면에서 승인할 수 있습니다.');
 }
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-do]');if(!b)return;
 const action=b.dataset.do;
 if(action==='logout')return member.logout();
 if(action==='delete'&&confirm('작성한 글과 답변을 삭제할까요?'))save({action,id:b.dataset.id},'삭제했습니다.');
});
window.addEventListener('hashchange',()=>{message.textContent='';load()});
load();
})();
