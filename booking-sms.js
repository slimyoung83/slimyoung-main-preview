// The downloadable preview works offline. Only the local demo server opts into the API.
// A real reservation endpoint must validate and consume the proof on the server.
'use strict';
window.createBookingSms=function({app,show,close,render,clearError}){
 const $=s=>app.querySelector(s);
 const api=app.dataset.bookingMode==='local-demo';
 const input=$('#phone'),send=$('#send-code'),entry=$('#sms-code'),check=$('#check-code');
 const panel=$('#verify-panel'),clock=$('#auth-clock'),sample=$('#example-code'),status=$('#auth-status');
 const privacy=$('#privacy'),review=$('#review-privacy'),required=Array.from(app.querySelectorAll('[data-agree]'));
 const agreeAll=$('#agree-all'),counter=$('#agree-count');
 const policy=$('#policy-dialog');
 const number=()=>input.value.trim().replace(/-/g,'');
 const isPhone=()=>/^010-?\d{4}-?\d{4}$/.test(input.value.trim());
 let challenge=null,verified=null,generation=0,pending=false,timer=0,lockedUntil=0;
 const cooldowns=new Map();
 const offline=offlinePreview();
 const now=()=>Date.now();
 const remain=deadline=>Math.max(0,Math.ceil((deadline-now())/1000));
 const fresh=()=>!!(privacy.checked&&verified&&verified.phone===number()&&isPhone()&&verified.until>now());
 const ready=()=>fresh()&&required.every(box=>box.checked)&&!pending;
 function tell(msg='',tone=''){
   status.dataset.tone=tone;status.textContent=msg;clearError();
 }
 function focus(el){
   el.focus({preventScroll:true});
   el.scrollIntoView({block:'center',behavior:'instant'});
 }
 for(const button of [$('#policy-open'),$('#review-policy')]){
   button.addEventListener('click',()=>{show(policy);$('.bk-policy-body').scrollTop=0});
 }
 for(const button of [$('#policy-close'),$('#policy-done')])button.addEventListener('click',()=>close(policy));
 function clearCode(){
   challenge=null;entry.value=sample.textContent=clock.textContent='';panel.hidden=true;
   entry.removeAttribute('aria-invalid');
 }
 function paint(){
   clearTimeout(timer);
   const retry=remain(lockedUntil),done=fresh();
   if(verified&&!done){
     verified=null;
     tell('인증 유효 시간이 지났어요. 다시 인증해 주세요.','error');
     if(!$('#review').hidden)recheck();
   }
   if(challenge){
     const left=remain(challenge.until);
     if(!left){
       clearCode();tell('인증번호가 만료됐어요. 인증번호를 다시 요청해 주세요.','error');
     }else{
       clock.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
     }
   }
   send.toggleAttribute('data-complete',done);
   send.disabled=pending||done||retry>0;
   send.textContent=done?'인증 완료':retry?'재전송 '+retry+'초':challenge?'다시 보내기':'인증번호 보내기';
   check.disabled=pending;
   if(verified||challenge||retry)timer=setTimeout(paint,500);
 }
 function recheck(){
   $('#reauth').hidden=false;
   $('#reauth p').textContent=privacy.checked?'예약을 계속하려면 휴대폰을 다시 인증해 주세요.':'개인정보 동의를 취소해 휴대폰 인증이 해제됐어요. 동의 후 다시 인증해 주세요.';
   render();
 }
 function reset(all=false){
   generation++;pending=false;verified=null;clearCode();
   input.removeAttribute('aria-invalid');
   if(all){privacy.checked=review.checked=false;clearReview();cooldowns.clear()}
   lockedUntil=cooldowns.get(number())||0;
   tell();paint();
 }
 function syncAll(){
   const n=required.filter(box=>box.checked).length;
   agreeAll.setAttribute('aria-checked',n===required.length?'true':n?'mixed':'false');
   counter.textContent=n+' / '+required.length;
 }
 function clearReview(){
   required.slice(1).forEach(box=>box.checked=false);
   review.checked=privacy.checked;$('#reauth').hidden=true;
   syncAll();
 }
 function consentChanged(e){
   privacy.checked=review.checked=e.target.checked;
   syncAll();
   if(!privacy.checked){
     reset();tell('동의를 취소했습니다. 다시 진행하려면 동의 후 인증해 주세요.');
   }
   if(!$('#review').hidden&&!fresh()){recheck();return}
   clearError();render();
 }
 agreeAll.addEventListener('click',()=>{
   const value=!required.every(box=>box.checked);
   for(const box of required)box.checked=value;
   review.dispatchEvent(new Event('change',{bubbles:true}));
 });
 privacy.addEventListener('change',consentChanged);review.addEventListener('change',consentChanged);
 required.slice(1).forEach(box=>box.addEventListener('change',()=>{syncAll();clearError();render()}));
 input.addEventListener('input',()=>{
   const active=!!(verified||challenge||pending);reset();
   if(active)tell('번호가 변경됐어요. 휴대폰을 다시 인증해 주세요.');
 });
 entry.addEventListener('input',()=>{
   entry.value=entry.value.replace(/\D/g,'').slice(0,6);entry.removeAttribute('aria-invalid');tell();
 });
 async function post(path,payload){
   if(!api)return offline(path,payload);
   if(!['localhost','127.0.0.1','[::1]'].includes(location.hostname))throw Error('Demo requires loopback');
   const res=await fetch('/api/booking/'+path,{
     method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
     credentials:'same-origin',mode:'same-origin',redirect:'error',cache:'no-store',
     signal:AbortSignal.timeout(10000)
   });
   return res.json();
 }
 async function request(path,data,finish){
   const key=++generation;
   pending=true;paint();
   let result;
   try{result=await post(path,data)}catch{result={ok:false,error:'unavailable'}}
   if(key!==generation)return;
   pending=false;
   finish(result);paint();
 }
 function start(){
   if(pending||fresh()||remain(lockedUntil))return;
   if(!isPhone()){
     input.setAttribute('aria-invalid','true');tell('010으로 시작하는 예시 번호 11자리를 입력해 주세요.','error');focus(input);return;
   }
   if(!privacy.checked){tell('개인정보 수집 이용에 동의한 뒤 인증번호를 요청해 주세요.','error');focus(privacy);return}
   const phone=number();
   tell('인증번호를 준비하고 있어요.');
   request('sms/send',{phone,consent:true},r=>{
     if(phone!==number()||!privacy.checked)return reset();
     if(r.retryAfter){lockedUntil=now()+1000*r.retryAfter;cooldowns.set(phone,lockedUntil)}
     if(!r.ok){
       tell(r.error==='rate_limited'?'잠시 후 인증번호를 다시 요청해 주세요.':'인증번호를 준비하지 못했어요. 잠시 후 다시 시도해 주세요.','error');return;
     }
     clearCode();challenge={phone,id:r.requestId,until:now()+1000*r.expiresIn};
     panel.hidden=false;sample.textContent=r.demoCode?'체험용 번호 '+r.demoCode:'';
     tell(r.demoCode?'화면에 표시된 체험용 번호 6자리를 입력해 주세요.':'문자로 받은 인증번호를 입력해 주세요.');
     entry.focus({preventScroll:true});
     (innerHeight<720?panel:$('#contact')).scrollIntoView({block:'center',behavior:'instant'});
   });
 }
 function validate(){
   if(pending)return;
   paint();if(!challenge)return;
   if(!privacy.checked||number()!==challenge.phone)return reset();
   if(!/^\d{6}$/.test(entry.value)){tell('인증번호 6자리를 입력해 주세요.','error');focus(entry);return}
   const {id,phone}=challenge;
   request('sms/verify',{phone,requestId:id,code:entry.value},r=>{
     if(!privacy.checked||phone!==number())return reset();
     if(!r.ok){
       if(r.error==='invalid_code'){
         tell('인증번호가 일치하지 않아요. 남은 횟수 '+r.attemptsRemaining+'회','error');
         entry.setAttribute('aria-invalid','true');entry.focus();entry.select();return;
       }
       clearCode();
       tell(r.error==='attempts_exceeded'?'5회 틀렸어요. 인증번호를 다시 요청해 주세요.':'인증할 수 없습니다. 인증번호를 다시 요청해 주세요.','error');return;
     }
     verified={phone,proof:r.proof,until:now()+1000*r.expiresIn};
     clearCode();tell('휴대폰 번호 인증을 완료했어요.','success');status.focus({preventScroll:true});
   });
 }
 function guard(){
   if(fresh())return true;
   if(!$('#review').hidden){recheck();focus($('#verify-again'));return false}
   paint();
   tell(!privacy.checked?'개인정보 수집 이용에 동의해 주세요.':'휴대폰 번호 인증을 완료해 주세요.','error');
   focus(!privacy.checked?privacy:challenge?entry:send.disabled?input:send);return false;
 }
 function submit(done){
   if(pending||!guard())return;
   const missing=required.find(box=>!box.checked);
   if(missing){focus(missing);return}
   const {phone,proof}=verified;
   const agreements=required.map(box=>box.checked);
   request('preview-check',{phone,proof,agreements},r=>{
     if(!r.ok||!r.preview||!ready()){reset();recheck();return}
     done();
   });
 }
 send.addEventListener('click',start);check.addEventListener('click',validate);
 for(const [el,button] of [[input,send],[entry,check]])el.addEventListener('keydown',e=>{
   if(e.key==='Enter'){e.preventDefault();button.click()}
 });
 // These simulated responses exist only for local review. They cannot authorize a real booking.
 function offlinePreview(){
   let previous='',tries=0;
   return (path,body)=>{
     if(path==='sms/send'){
       const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
       previous=code===previous?String((+code-100000+1)%900000+100000):code;tries=0;
       return {ok:true,requestId:'offline',demoCode:previous,expiresIn:180,retryAfter:30};
     }
     if(path==='sms/verify'){
       if(body.code!==previous){
         tries++;return {ok:false,error:tries>=5?'attempts_exceeded':'invalid_code',attemptsRemaining:5-tries};
       }
       previous='';return {ok:true,proof:'offline',expiresIn:900};
     }
     return {ok:body.proof==='offline'&&body.agreements.every(Boolean),preview:true};
   };
 }
 reset(true);
 return {guard,ready,reset,clearReview,submit,fresh};
};
