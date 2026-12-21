(()=>{
'use strict';
const M=window.SYMember, {url,esc:e,admin,request,current,accountPrefix}=M;
const page=document.body.dataset.memberPage, main=document.querySelector('#member-main');
const pics='/slimyoung-main-preview/assets/images/body-campaign/';
const labels={booking:'시술예약',visit:'내원상담예약',consult:'온라인상담'};
const icons={
 arrow:'M4 12h16m-7-7 7 7-7 7',up:'M5 19 19 5M6 5h13v13',eye:'M2 12c5-9 15-9 20 0-5 9-15 9-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 0 1 16 0',
 chat:'M21 11a9 8 0 0 1-13 7.2L3 20l1.5-4A9 8 0 1 1 21 11ZM8 11h.1m4 0h.1m4 0h.1',
 heart:'M12 21 3 12C-2 4 7 0 12 7c5-7 14-3 9 5Z',
 cart:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
 check:'M4 12l5 5L20 6',x:'M5 5l14 14M5 19 19 5',notice:'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h3',exit:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5'
};
function ico(name){return '<svg class="mc-icon" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>'}
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const next=new URLSearchParams(location.search).get('next')||'';
const safeNext=/^(?:before-after|selfie-review|procedure-booking|online-consultation|visit-booking|real-model|mypage|notice|community|events)\.html(?:[?#][\w%?=.,&+#-]*)?$/.test(next)&&(!next.startsWith('community')||admin)?next:'';
const gate=window.SYGate;
const via=path=>gate.authLink(path)||url(path+(safeNext?'?next='+encodeURIComponent(safeNext):''));
const landing=()=>gate.finish()||location.replace(url(safeNext||'mypage.html'));
const after=gate.reason?'로그인하면 '+gate.reason+' 화면으로 돌아가요.':'';
const speak=(text,bad=true)=>{
 const el=document.querySelector('#mc-status');if(!el)return;el.classList.toggle('is-bad',bad);el.textContent=text;
 if(text&&el.getBoundingClientRect().bottom>innerHeight-16)el.scrollIntoView({block:'nearest'});
};
const msg='<p role="status" id="mc-status" aria-live="polite"></p>';
const action=(name,label,cls='mc-txt')=>'<button type="button" data-do="'+name+'" class="'+cls+'">'+label+'</button>';
const link=(target,label,cls='')=>'<a class="'+cls+'" href="'+e(url(target))+'">'+label+'</a>';
const officialTerms='<p class="mc-other"><a href="'+e(url('terms.html'))+'" target="_blank" rel="noopener noreferrer">기존 홈페이지 이용약관 '+ico('up')+'</a></p>';
const loginLink='<a href="'+e(via('login.html'))+'">로그인</a>';
const note='이 탭에서만 사용하는 체험판이에요. 실제 개인정보나 평소 쓰는 비밀번호는 입력하지 마세요.';
const key=id=>accountPrefix(id)+'credentials';
function getKey(id){let raw=sessionStorage.getItem(key(id));return raw&&JSON.parse(raw)}
async function stamp(pw,custom){
 const salt=custom||[...crypto.getRandomValues(new Uint8Array(16))].join('-');
 const enc=new TextEncoder(),c=crypto.subtle;
 if(!c)throw Error('보안 연결된 테스트 사이트에서 다시 열어 주세요.');
 const k=await c.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
 const digest=await c.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:600000},k,256);
 return {salt,hash:[...new Uint8Array(digest)].join('-')};
}
async function valid(id,pw){
 const prev=getKey(id);
 return prev&&prev.hash===(await stamp(pw,prev.salt)).hash;
}
const field=(id,title,placeholder,pw=false,max=18,suffix='')=>'<div class="mc-field"><label for="'+id+'">'+title+'</label><div class="mc-control"><input id="'+id+'" autocomplete="'+(pw?(page==='login'&&title==='비밀번호'?'current-password':'new-password'):'off')+'" autocapitalize="none" spellcheck="false" type="'+(pw?'password':'text')+'" maxlength="'+(pw?64:max)+'" placeholder="'+placeholder+'" required>'+(pw?action('show',ico('eye')+'<span>비밀번호 표시</span>','mc-eye'):'')+'</div>'+suffix+'</div>';
const idField=field('mc-id','아이디','영문으로 시작하는 4~18자');
const pass=(name='비밀번호')=>field('mc-pw',name,'15~64자로 입력해 주세요',true)+field('mc-pw2',name+' 확인','한 번 더 입력해 주세요',true);
const input=id=>document.getElementById('mc-'+id);
const heading=(sub,title,desc='')=>'<div class="mc-eyebrow">'+sub+'</div><h1>'+title+'</h1>'+(desc?'<p class="mc-description">'+desc+'</p>':'');
const submit=title=>'<button class="mc-primary" type="submit">'+title+ico('arrow')+'</button>';
const consent=(id,title,more='')=>'<div class="mc-agree"><label><input type="checkbox" id="mc-'+id+'"><span>'+title+'</span></label>'+(more?action('info-'+id,'보기'):'')+'</div>';
const cards={
 terms:['체험 이용약관','이 계정은 현재 브라우저 탭에서 홈페이지의 가입, 예약, 조회 과정을 살펴보기 위한 체험 계정입니다. 체험 중 작성한 예약은 병원에 전달되지 않으며 실제 내원 일정이 확정되지 않습니다. 회원 탈퇴 시 해당 체험 계정으로 다시 로그인할 수 없습니다.'],
 privacy:['체험 정보 이용 안내','회원 식별과 내역 조회 체험을 위해 예시 아이디, 별명, 비밀번호 검증값, 동의 여부와 체험 활동 내역을 이 탭의 임시 저장소에 보관합니다. 관리자 체험판에서도 예시 회원을 확인할 수 있습니다. 실제 정보는 입력하지 마세요. 브라우저 세션이 끝나면 사라지며 필수 항목에 동의하지 않으면 체험 가입을 진행할 수 없습니다.']
};
function authLayout(content,pic='01'){
 main.innerHTML='<div class="mc-auth"><div class="mc-photo" aria-hidden="true"><img src="'+pics+pic+'.webp" alt=""><div><em>slimyoung</em><small>CLINIC</small></div></div><div class="mc-form"><div>'+content+'</div></div></div>';
}
const form=(id,inner)=>'<form data-task="'+id+'" autocomplete="off" novalidate>'+inner+'</form>';
const badge='<div class="mc-note">'+ico('lock')+'<span>'+note+'</span></div>';
function login(){
 authLayout(heading('Member login','로그인',after)+badge+
 form('login',field('mc-id','아이디','체험 아이디를 입력해 주세요')+field('mc-pw','비밀번호','체험용 비밀번호를 입력해 주세요',true)+
 '<div class="mc-helpers"><label><input id="mc-remember" type="checkbox"> 아이디 기억하기</label>'+action('find','아이디 · 비밀번호 찾기')+'</div>'+msg+submit('로그인'))+
 action('sample','예시 회원으로 둘러보기','mc-outline')+
 '<p class="mc-other">처음 방문하셨나요? <a href="'+e(via('signup.html'))+'">회원가입 '+ico('up')+'</a></p>');
 try{input('id').value=sessionStorage.getItem('sy.memberData.remember')||'';input('remember').checked=!!input('id').value}catch{}
}
// Shared presentation only. The local member API owns all real verification decisions.
function mobileCheck({requestCode, verifyCode, example, local}){
 let ticket='', verifiedPhone='', challenge='', until=0, timer=0, revision=0, pending=false;
 const phone=()=>input('phone').value.replace(/[ -]/g,'');
 const markup=()=>'<div class="mc-mobile">'+
  '<div class="mc-field"><label for="mc-phone">휴대폰 번호</label><div class="mc-sms-row">'+
  '<input id="mc-phone" type="tel" inputmode="tel" autocomplete="'+(local?'off':'tel-national')+'" maxlength="13" required placeholder="'+(local?'010-0000-0000':'010-1234-5678')+'"'+(example?' value="010-0000-0000" readonly':'')+'>'+
  action('send','인증번호 받기','mc-sms-btn')+'</div></div>'+
  '<div id="mc-code-group" hidden><div class="mc-field"><label for="mc-code">인증번호 <span id="mc-time"></span></label>'+
  '<div class="mc-sms-row"><input id="mc-code" type="text" inputmode="numeric" maxlength="6" autocomplete="'+(local?'off':'one-time-code')+'" placeholder="6자리 숫자" aria-describedby="mc-sms-status">'+
  action('verify','확인','mc-sms-btn')+'</div></div></div>'+
  '<p class="mc-sms-status" role="status" id="mc-sms-status"></p></div>';
 const message=(text,bad=false)=>{
  const el=input('sms-status');el.classList.toggle('is-bad',bad);el.textContent=text;
 };
 const send=()=>main.querySelector('[data-do=send]');
 function reset(){
  revision++; clearInterval(timer);pending=false;
  ticket=challenge=verifiedPhone='';until=0;
  input('code-group').hidden=true;input('code').value='';message('');
  send().textContent='인증번호 받기';send().disabled=false;
  main.querySelector('[data-do=verify]').disabled=false;
 }
 function completed(number,value){
  reset(); ticket=value;verifiedPhone=number;
  message(local?'예시 번호 인증을 완료했어요.':'휴대폰 인증을 완료했어요.');
  send().textContent='다시 인증';
 }
 function clock(){
  const remaining=Math.ceil((until-Date.now())/1000);
  if(remaining<=0){
    clearInterval(timer);input('time').textContent='';
    message('인증 시간이 지났어요. 번호를 다시 받아 주세요.',true);
    return;
  }
  input('time').textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
 }
 async function run(cmd){
  if(pending)return;
  const currentPhone=phone();
  if(cmd==='send')reset();
  const own=revision;
  const verify=main.querySelector('[data-do=verify]');
  pending=true;send().disabled=true;verify.disabled=true;
  try{
   if(!/^010[0-9]{8}$/.test(currentPhone))throw Error('010으로 시작하는 휴대폰 번호 11자리를 입력해 주세요.');
   if(local&&!/^0100000[0-9]{4}$/.test(currentPhone))throw Error('검수용 예시 번호 010-0000-XXXX만 입력해 주세요.');
   if(cmd==='send'){
    message('인증번호를 준비하고 있어요.');
    const res=await requestCode(currentPhone);
    if(revision!==own)return;
    challenge=res.challenge;until=Date.now()+res.expiresIn*1000;
    input('code-group').hidden=false;send().textContent='다시 받기';
    if(local&&res.demoCode){
     message('화면용 인증번호 ');
     const el=document.createElement('strong');el.id='mc-test-code';el.textContent=res.demoCode;
     input('sms-status').append(el,' · 문자 발송 없음');
    }else message('문자로 받은 인증번호를 입력해 주세요.');
    clock();timer=setInterval(clock,1000);input('code').focus();
   }else{
    const code=input('code').value;
    if(!challenge||Date.now()>=until)throw Error('인증번호를 다시 받아 주세요.');
    if(!/^[0-9]{6}$/.test(code))throw Error('인증번호 6자리를 입력해 주세요.');
    const res=await verifyCode(challenge,code);
    if(revision!==own)return;
    completed(currentPhone,res.ticket);
    return res;
   }
  }catch(err){
   if(revision===own){
    const code=input('test-code')?.textContent;
    message(err.message,true);
    if(code&&until>Date.now()){
     const el=document.createElement('strong');el.id='mc-test-code';el.textContent=code;
     input('sms-status').append(' 예시 번호 ',el);
    }
    (cmd==='send'?input('phone'):input('code')).focus();
   }
  }finally{
   if(revision===own){pending=false;send().disabled=false;verify.disabled=false}
  }
 }
 function getTicket(){
  if(!ticket||phone()!==verifiedPhone){
   (challenge?input('code'):send()).focus();
   message('휴대폰 인증을 먼저 완료해 주세요.',true);
   throw Error('휴대폰 인증을 먼저 완료해 주세요.');
  }
  return ticket;
 }
 return {markup,reset,run,getTicket,phone,completed};
}
let sampleCode='', sampleChallenge='';
const mobile=mobileCheck({
 example:true,local:true,
 requestCode:async()=>{
  sampleChallenge=String(random());
  sampleCode=String(100000+random()%900000);
  return {challenge:sampleChallenge,expiresIn:180,demoCode:sampleCode};
 },
 verifyCode:async(id,value)=>{
  if(!sampleChallenge||id!==sampleChallenge||value!==sampleCode)throw Error('화면에 표시된 인증번호를 확인해 주세요.');
  sampleChallenge=sampleCode='';
  return {ticket:'demo'};
 }
});
function signup(){
 authLayout(heading('Join Slimyoung','회원가입',after)+badge+
 '<div class="mc-hint">가상 정보로 가입과 인증을 체험해 보세요.'+action('fill','예시 채우기')+'</div>'+
 form('signup','<h2 class="mc-step"><span>01</span>이름과 휴대폰 인증</h2>'+
 '<div class="mc-field"><label for="mc-name">이름 · 예시</label><input id="mc-name" type="text" readonly value="김예시" autocomplete="off"></div>'+mobile.markup()+
 '<h2 class="mc-step"><span>02</span>로그인 정보</h2><div class="mc-pair">'+idField+field('mc-nick','별명','실명 대신 별명',false,12)+'</div>'+pass()+
 '<h2 class="mc-step"><span>03</span>약관 동의</h2>'+
 '<fieldset><legend>약관 동의</legend>'+consent('all','전체 동의')+consent('age','[필수] 만 14세 이상입니다')+consent('terms','[필수] 체험 이용약관',true)+consent('privacy','[필수] 체험 정보 이용',true)+consent('marketing','[선택] 이벤트 소식 받기 체험')+'</fieldset>'+msg+submit('가입하기'))+
 '<p class="mc-other">이미 회원이신가요? '+loginLink+'</p>'+officialTerms,'05');
 input('phone').addEventListener('input',mobile.reset);
 input('code').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();void mobile.run('verify')}});
}
let code='',resetId='',until=0;
function find(){
 const accounts=M.profiles().members.filter(m=>m.state==='active'&&getKey(m.id));
 authLayout(heading('Account help','계정 찾기','이 탭에서 만든 체험 계정만 조회할 수 있어요.')+
 (accounts.length?form('recover','<div class="mc-field"><label for="mc-account">체험 아이디</label><select id="mc-account">'+accounts.map(m=>'<option value="'+e(m.id)+'">'+e(m.login)+' · '+e(m.nick)+'</option>').join('')+'</select></div>'+
 action('code','재설정 코드 받기','mc-outline')+'<div id="mc-reset" hidden><div class="mc-hint" id="mc-reset-hint"></div>'+field('mc-code','확인 코드','위에 표시된 6자리',false,6)+pass('새 비밀번호')+submit('비밀번호 변경')+'</div>'+msg):'<p class="mc-hint">이 탭에서 만든 계정이 없어요. <a href="'+e(via('signup.html'))+'">회원가입</a></p>')+'<p class="mc-other">'+loginLink+'으로 돌아가기</p>'+badge);
 input('account')?.addEventListener('change',()=>{input('reset').hidden=true;code='';speak('')});
}
function layer(title,description,danger=false){
 const dialog=document.createElement('dialog');dialog.className='mc-dialog';dialog.setAttribute('aria-labelledby','mc-title');
 dialog.innerHTML='<h2 id="mc-title">'+title+'</h2><p>'+description+'</p><div><button type="button" autofocus>'+(danger?'취소':'확인')+'</button>'+(danger?'<button type="button" data-do="withdraw">탈퇴하기</button>':'')+'</div>';
 dialog.querySelector('button').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();main.append(dialog);dialog.showModal();
}
function checkPass(){
 const pw=input('pw').value;
 if(Array.from(pw).length<15||Array.from(pw).length>64)throw Error('비밀번호는 15~64자로 입력해 주세요.');
 if(pw!==input('pw2').value)throw Error('입력한 비밀번호가 서로 달라요.');
 return pw;
}

const money=n=>Number(n).toLocaleString('ko-KR')+'원';
function mypage(){
 const u=current();
 if(!u){if(!['1','model'].includes(new URLSearchParams(location.search).get('chat')))location.replace(url('login.html?next=mypage.html'));return}
 const history=M.historyFor(u.id),basket=window.SYMemberBasket.summary(),demo=u.id==='sample';
 const bookings=history.filter(x=>x.type==='booking'||x.type==='visit'),inquiries=history.filter(x=>x.type==='consult');
 const menus=[['booking','예약 내역','calendar',bookings.length],['consult','상담 내역','chat',inquiries.length],['liked','찜한 시술','heart',basket.liked.length],['cart','장바구니','cart',basket.cart.length],['profile','회원정보','person',null]];
 const [active,title,symbol]=menus.find(t=>location.hash==='#'+t[0])||menus[0];
 const target=active==='consult'?'online-consultation.html':active==='liked'?'procedure-booking.html?view=liked':active==='cart'?'procedure-booking.html?view=cart':'procedure-booking.html';
 const empty={booking:'아직 예약한 내역이 없어요.',consult:'아직 남긴 상담이 없어요.',liked:'아직 찜한 시술이 없어요.',cart:'장바구니가 비어 있어요.'};
 const cta={booking:'시술예약',consult:'온라인상담',liked:'찜한 시술 보기',cart:'장바구니 열기'};
 let rows='';
 if(active==='booking'||active==='consult'){
  const list=active==='booking'?bookings:inquiries;
  rows=list.map(r=>'<article><div><div class="mc-meta">'+e(labels[r.type])+( /^SY-[0-9A-F]{16}$/.test(r.id)?' · '+e(r.id):'')+' · 체험 기록</div><h3>'+e(r.title)+'</h3><p>'+e([r.date,r.time].filter(Boolean).join(' '))+'</p>'+
   (r.items?.length?'<details><summary>선택한 시술</summary>'+r.items.map(v=>'<p>'+e(v)+'</p>').join('')+'</details>':'')+'</div>'+(r.amount!=null?'<strong>'+money(r.amount)+'</strong>':'')+'</article>').join('');
 }else if(active==='liked'){
  rows=basket.liked.map(r=>'<article><h3>'+ico('heart')+e(r.name)+'</h3>'+link(target,'시술 보기 '+ico('up'),'mc-inline')+'</article>').join('');
 }else if(active==='cart'){
  rows=basket.cart.map(r=>'<article><div><h3>'+e(r.name)+'</h3><p>'+e(r.option)+' · '+e(r.qty)+'개</p></div><strong>'+money(r.amount)+'</strong></article>').join('');
  if(rows)rows+='<div class="mc-total">총 예상 금액 <b>'+money(basket.total)+'</b></div>';
 }else{
  rows='<p class="mc-user-info">아이디 <strong>'+e(u.login)+'</strong>　 가입일 <strong>'+e(u.joined?.slice(0,10))+'</strong></p>'+
  form('profile',field('mc-nick','별명','표시할 별명',false,12)+consent('marketing','[선택] 이벤트 소식 받기 체험')+submit('회원정보 저장'))+
  (demo?'':'<details class="mc-pw-change"><summary>비밀번호 변경</summary>'+form('change',field('mc-old','현재 비밀번호','현재 체험 비밀번호',true)+pass('새 비밀번호')+submit('변경하기'))+'</details>')+
  (demo?'<p class="mc-fine">예시 회원은 비밀번호 변경과 탈퇴가 제한돼요.</p>':action('leave','체험 회원 탈퇴','mc-txt mc-leave'));
 }
 const ctaRow=active==='profile'?'':'<div class="mc-cta">'+link(rows?target:active==='consult'?target:'procedure-booking.html',(rows||!['liked','cart'].includes(active)?cta[active]:'시술 둘러보기')+ico('arrow'),'mc-inline')+(active==='booking'?link('visit-booking.html','내원상담예약'+ico('arrow'),'mc-inline'):'')+'</div>';
 main.innerHTML='<div class="mc-my"><div class="mc-row">'+heading('My Slimyoung','마이페이지')+action('logout',ico('exit')+' 로그아웃')+'</div>'+
  '<div class="mc-profile"><div class="mc-monogram">'+e(Array.from(u.name)[0])+'</div><div><strong>'+e(u.name)+'<span> 님</span></strong><p>'+e(u.login)+' · 체험 회원</p></div><a href="'+e(url('notice.html'))+'">'+ico('notice')+'공지사항'+ico('up')+'</a></div>'+
  '<button class="mc-chat-link" type="button" data-member-chat aria-haspopup="dialog">'+ico('chat')+'1:1 채팅상담 · 대화 내역'+ico('up')+'</button><nav aria-label="마이페이지 메뉴">'+menus.map(([id,t,ic,count])=>'<a href="#'+id+'"'+(active===id?' aria-current="page"':'')+'>'+ico(ic)+'<span>'+t+'</span>'+(count===null?'':'<b>'+count+'</b>')+'</a>').join('')+'</nav>'+
  '<section class="mc-panel"><div class="mc-row"><h2>'+title+'</h2>'+ctaRow+'</div>'+
  ((active==='cart'||active==='liked')&&basket.changed?'<p class="mc-hint">가격이나 구성이 변경된 옵션은 제외했어요. 시술예약에서 다시 선택해 주세요.</p>':'')+
  (rows||'<div class="mc-empty">'+ico(symbol)+'<p>'+empty[active]+'</p></div>')+msg+'</section>'+
  '<div class="mc-note">'+ico('lock')+'<span>이 탭에서 로그인한 동안 체험한 내역이에요. 실제 예약이나 상담으로 접수되지 않아요. 채팅은 이 브라우저에만 저장됩니다. 개인정보와 진료 내용은 입력하지 마세요.</span></div></div>';
 if(active==='profile'){input('nick').value=u.name;input('marketing').checked=!!u.marketing}
}
function updateAll(){
 const checks=['terms','age','privacy','marketing'].map(input);
 input('all').checked=checks.every(c=>c.checked);input('all').indeterminate=!input('all').checked&&checks.some(c=>c.checked);
}
main.addEventListener('change',event=>{
 if(page!=='signup'||event.target.type!=='checkbox')return;
 if(event.target===input('all'))for(const id of ['terms','age','privacy','marketing'])input(id).checked=input('all').checked;
 updateAll();
});
function nickname(){
 const value=input('nick').value.trim();
 if(!/^[가-힣A-Za-z0-9_ぁ-んァ-ヶ一-龥]{2,12}$/.test(value))throw Error('별명은 공백 없이 글자와 숫자 2~12자로 입력해 주세요.');
 return value;
}
function remember(id){
 try{if(id)sessionStorage.setItem('sy.memberData.remember',id);else sessionStorage.removeItem('sy.memberData.remember')}catch{}
}
let busy=false;
async function act(task){
 const id=input('id')?.value.trim().toLowerCase(),me=current();
 if(task==='login'){
  const member=M.profiles().members.find(m=>m.login===id&&m.state==='active');
  if(!id||!input('pw').value)throw Error('아이디와 비밀번호를 모두 입력해 주세요.');
  if(!member||!await valid(member.id,input('pw').value))throw Error('이 탭에서 가입한 아이디와 비밀번호를 확인해 주세요.');
  await request({action:'login',profile:member.id});remember(input('remember').checked?id:'');landing();
 }else if(task==='signup'){
  mobile.getTicket();
  if(!/^[a-z][a-z0-9_]{3,17}$/.test(id))throw Error('아이디는 영문으로 시작해 영문, 숫자, 밑줄로 4~18자를 입력해 주세요.');
  if(M.profiles().members.some(m=>m.login===id))throw Error('이미 사용 중인 체험 아이디예요.');
  const nick=nickname(),pw=checkPass();
  if(!['age','terms','privacy'].every(x=>input(x).checked))throw Error('필수 항목 세 가지를 확인하고 동의해 주세요.');
  const marketing=input('marketing').checked;
  const value=await stamp(pw);
  await request({action:'register',handle:id,nick,consent:true,marketing,source:window.sySource||'direct'});
  const user=current();
  if(!user||user.login!==id)throw Error('가입 정보를 확인할 수 없어요. 새로고침해 주세요.');
  try{sessionStorage.setItem(key(user.id),JSON.stringify(value))}catch{
   await request({action:'withdraw',confirm:'탈퇴'});throw Error('탭 저장 공간이 부족해 가입을 취소했어요.');
  }
  if(window.top===window)void window.SYDesktop?.notify('signup');
  if(gate.finish())return;
  M.hydrate();authLayout('<div class="mc-complete">'+ico('check')+'</div>'+heading('Welcome','가입이 완료됐어요.',e(nick)+' 님, 체험 계정으로 로그인했어요.')+
    '<div class="mc-hint">체험 아이디 <b>'+e(id)+'</b></div>'+link(safeNext||'mypage.html',(safeNext&&safeNext!=='mypage.html'?'이전 화면으로':'마이페이지 열기')+ico('arrow'),'mc-primary')+
    '<p class="mc-other">'+link('procedure-booking.html','시술 둘러보기 '+ico('up'))+'</p>'+badge,'05');window.scrollTo(0,0);
 }else if(task==='recover'){
  if(!code||resetId!==input('account').value||until<Date.now()||code!==input('code').value.trim())throw Error('코드가 맞지 않거나 만료됐어요. 코드를 다시 받아 주세요.');
  sessionStorage.setItem(key(resetId),JSON.stringify(await stamp(checkPass())));code='';login();speak('비밀번호를 변경했어요. 새 비밀번호로 로그인해 주세요.',false);
 }else if(task==='profile'&&me){
  const nick=nickname(),enabled=input('marketing').checked;
  if(nick!==me.nick)await request({action:'nickname',nick});
  if(enabled!==!!me.marketing)await request({action:'marketing',enabled});
  mypage();speak('회원정보를 저장했어요.',false);
 }else if(task==='change'&&me){
  if(!await valid(me.id,input('old').value))throw Error('현재 비밀번호를 확인해 주세요.');
  sessionStorage.setItem(key(me.id),JSON.stringify(await stamp(checkPass())));mypage();speak('비밀번호를 변경했어요.',false);
 }else if(task==='sample'){
  await request({action:'login',profile:'sample'});landing();
 }else if(task==='withdraw'&&me){
  await request({action:'withdraw',confirm:'탈퇴'});gate.clear();M.clearUser(me.id);await window.SYClearTrialChat?.(me.id);remember('');location.replace(url('login.html?left=1'));
 }
}
async function run(task,button){
 if(busy)return;
 busy=true;speak('');if(button)button.disabled=true;
 try{await act(task)}catch(err){document.querySelector('.mc-dialog')?.close();speak(err.name==='QuotaExceededError'?'체험 저장 공간이 부족해요.':err.message)}
 finally{busy=false;if(button)button.disabled=false}
}
main.addEventListener('submit',e=>{e.preventDefault();run(e.target.dataset.task,e.submitter)});
main.addEventListener('click',evt=>{
 const b=evt.target.closest('[data-do]');if(!b||busy)return;
 const cmd=b.dataset.do;
 if(cmd==='show'){
  const field=b.previousElementSibling;field.type=field.type==='password'?'text':'password';
  b.querySelector('span').textContent=field.type==='text'?'비밀번호 숨기기':'비밀번호 표시';
  b.setAttribute('aria-pressed',field.type==='text');
 }else if(cmd==='send'||cmd==='verify'){
  speak('');void mobile.run(cmd);
 }else if(cmd==='fill'){
  mobile.completed(mobile.phone(),'demo');
  const n=random().toString(36).padStart(6,'0');
  input('id').value='sy'+n;input('nick').value='슬림'+n.slice(-4);input('pw').value=input('pw2').value='TrialDemo'+n+'9!';
  speak('예시 입력과 인증을 완료했어요. 눈 모양 버튼으로 체험 비밀번호를 확인할 수 있어요.',false);
 }else if(cmd==='find'){find()}
 else if(cmd==='code'){
  resetId=input('account').value;code=String(100000+random()%900000);until=Date.now()+180000;
  input('reset').hidden=false;input('reset-hint').textContent='화면용 코드 '+code+' · 3분 이내 입력';input('code').focus();b.textContent='코드 다시 받기';
 }else if(cmd.startsWith('info-'))layer(...cards[cmd.slice(5)]);
 else if(cmd==='leave')layer('체험 회원 탈퇴','이 계정의 체험 내역이 삭제되고 다시 로그인할 수 없어요. 탈퇴할까요?',true);
 else if(cmd==='logout')M.logout();
 else run(cmd,b);
});
if(page==='mypage'){mypage();addEventListener('hashchange',mypage)}
else if(current())landing();
else if(page==='signup')signup();
else {login();if(new URLSearchParams(location.search).get('left'))speak('체험 회원 탈퇴가 완료됐어요.',false)}
})();
