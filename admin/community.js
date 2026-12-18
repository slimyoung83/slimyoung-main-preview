(() => {
'use strict';
const $=q=>document.querySelector(q), mount=$('#community'), message=$('#message');
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state,next='reviews',busy=false;
async function request(data){
 const r=await window.demoFetch('/api/community',data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});
 const result=await r.json();
 if(!r.ok)throw Error(result.error||'다시 시도해 주세요.');
 return result;
}

function login(join){
 const profiles=state.profiles||[];
 const options=profiles.map(p=>'<option value="'+e(p.id)+'" '+(p.id==='sample'?'selected':'')+'>'+e(p.nick)+'</option>').join('');
 const signIn=profiles.length?'<label>체험 회원 <select name="profile" style="width:100%;padding:10px;border:1px solid #ddd6ea;border-radius:9px;font:inherit">'+options+'</select></label><button class="primary">체험 로그인</button>':
  '<p>사용 가능한 체험 회원이 없습니다. 체험 가입으로 새 회원을 만들어 주세요.</p>';
 return '<form id="accountForm" class="narrow card" autocomplete="off"><h2>'+(join?'체험 회원가입':'체험 로그인')+'</h2>'+
  '<p>이 탭에서만 사용하는 예시 계정입니다. 실제 회원 정보는 입력하지 마세요.</p>'+
  (join?'<label>체험 별칭<input name="nick" autocomplete="off" required maxlength="20" placeholder="예시 별칭을 입력하세요"></label>'+
   '<label class="agree"><input type="checkbox" name="consent" required> [필수] 체험용 계정임을 확인했습니다.</label>'+
   '<label class="agree"><input type="checkbox" name="marketing"> [선택] 수신 동의 체험</label>'+
   '<button class="primary">체험 가입</button><a class="alt" href="#login">로그인으로 돌아가기</a>':
   signIn+'<a class="alt" href="#join">체험 회원가입</a>')+'</form>';
}
function render(){
 const {me,posts}=state;
 const view=location.hash.slice(1);
 const qna=view==='qna';
 $('#account').innerHTML=me?'<a href="#profile">'+e(me.nick)+' 님</a><button data-do="logout">로그아웃</button>':'<a href="#login">로그인</a><a href="#join">회원가입</a>';
 for(const a of document.querySelectorAll('#tabs a'))a.classList.toggle('on',a.hash===(qna?'#qna':'#reviews'));
 if(!me&&['login','join','qna','profile'].includes(view)){
   if(qna)next='qna';
   mount.innerHTML=(qna?'<p>예시 회원을 선택하면 이 탭에서 상담 작성을 체험할 수 있습니다.</p>':'')+login(view==='join');
   return;
 }
 if(me&&['profile','join','login'].includes(view)){
   mount.innerHTML='<section class="narrow card"><h2>내 계정</h2><p>'+e(me.login)+' · 가입일 '+e(me.joined.slice(0,10))+'</p><p>이벤트 소식 수신 '+(me.marketing?'동의 중':'미동의')+'</p><button data-do="marketing">수신 '+(me.marketing?'동의 철회':'동의하기')+'</button> <button data-do="withdraw">회원 탈퇴</button></section>';
   return;
 }
 const kind=qna?'qna':'review';
 const rows=posts.filter(p=>p.kind===kind);
 const hint=qna?'이 탭에서만 확인할 수 있는 상담 작성 예시입니다. 실제 문의는 접수되지 않습니다.':'이 탭의 관리자 화면에서 승인하면 체험 게시판에 표시됩니다.';
 mount.innerHTML=(me?'<details class="card composer"><summary>'+(qna?'비공개 상담 작성':'시술 후기 작성')+'</summary><form id="postForm"><p>'+hint+'</p><label>제목<input name="title" required maxlength="100"></label><label>내용<textarea rows="5" name="body" required maxlength="3000"></textarea></label><button class="primary">등록하기</button></form></details>':'<a class="primary compose" href="#login">로그인 후 후기 작성</a>')+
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
 if(form.id==='accountForm'){
  const join=location.hash==='#join';
  save({...d,action:join?'register':'login',source:window.sySource||'direct',consent:!!d.consent,marketing:!!d.marketing},join?'체험 별칭이 만들어졌습니다.':'체험 회원으로 로그인했습니다.',next);
 }else if(form.id==='postForm'){
  const qna=location.hash==='#qna';
  save({...d,action:'post',kind:qna?'qna':'review'},qna?'비공개 글을 등록했어요.':'후기를 등록했어요. 이 탭의 관리자 화면에서 승인할 수 있습니다.');
 }
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-do]');if(!b)return;
 const action=b.dataset.do;
 if(action==='logout')save({action},'로그아웃했습니다.','reviews');
 if(action==='withdraw'&&prompt('계정과 게시글이 삭제됩니다. 계속하려면 탈퇴를 입력하세요.')==='탈퇴')save({action,confirm:'탈퇴'},'탈퇴 처리되었습니다.','reviews');
 if(action==='marketing')save({action,enabled:!state.me.marketing},'수신 설정을 저장했습니다.');
 if(action==='delete'&&confirm('작성한 글과 답변을 삭제할까요?'))save({action,id:b.dataset.id},'삭제했습니다.');
});
window.addEventListener('hashchange',()=>{message.textContent='';load()});
window.addEventListener('pageshow',ev=>{if(ev.persisted)load()});
load();
})();
