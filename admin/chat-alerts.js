// Preview only. The signal carries a random event ID, never a room key or chat text.
(() => {
  'use strict';
  if (window.top !== window) return;
  const signalKey='sy.preview.chat.signal.v2',optKey='sy.preview.desktop.chat.v1';
  const service=window.SYDesktop;
  const get=name=>document.querySelector('#chat-alert-'+name);
  const button=get('toggle'),tester=get('test'),note=get('note'),state=get('state');
  const settings=get('settings'),toast=get('toast'),action=get('view');
  const permission=()=>service?.supported()?Notification.permission:'unavailable';
  const enabled=()=>service.enabled('chat');
  let timer;
  const seen=new Set();
  function draw(message=''){
    if(!button)return;
    const on=enabled(),p=permission();
    state.textContent=on?'알림 켜짐':'알림 설정';
    get('open').classList.toggle('is-enabled',on);
    button.disabled=p==='unavailable'||p==='denied';
    button.textContent=on?'브라우저 알림 끄기':'브라우저 알림 켜기';
    note.textContent=message||(
      p==='denied'?'브라우저에서 알림을 차단했어요. 사이트 설정에서 알림을 허용해 주세요.':
      p==='unavailable'?'이 브라우저에서는 관리자 화면 안에만 알림이 표시돼요.':
      on?'관리자 탭을 닫아도 같은 브라우저에서 보낸 새 메시지를 알려드려요.':
      '현재 관리자 화면 안에서만 알림을 받아요.');
  }
  function dismiss(){clearTimeout(timer);toast.hidden=true}
  function reveal(){
    dismiss();
    window.focus();
    if(button)window.SYFocusChat?.();
    else window.open('chat.html?latest=1','_blank','noopener');
  }
  function banner(test){
    clearTimeout(timer);
    action.hidden=test;
    get('text').textContent=test?'테스트 알림이에요. 대화는 생성되지 않아요.':'새 채팅상담 메시지가 도착했어요.';
    toast.hidden=false;
    timer=setTimeout(dismiss,8500);
  }
  async function test(){
    if(enabled()&&!await service.notify('chat',true)){
      draw('테스트 알림을 표시할 수 없어요. 알림을 다시 켜거나 브라우저 설정을 확인해 주세요.');
      if(!settings.open)settings.showModal();
    }
  }
  function signal(id){
    if(!id||!/^[a-f0-9-]{36}$/i.test(id)||seen.has(id))return;
    seen.add(id);
    if(seen.size>64)seen.delete(seen.values().next().value);
    banner(false);
  }
  async function toggle(){
    const prior=enabled();
    button.disabled=true;
    try{
      const on=await service.toggle('chat');
      draw(on?'':prior?'채팅 알림을 껐어요.':'브라우저 알림을 허용해 주세요.');
      if(on)await test();
    }catch{draw('채팅 알림을 설정하지 못했어요. 브라우저 권한과 사이트 저장 설정을 확인해 주세요.')}
  }
  if(button){
    button.onclick=toggle;
    get('open').onclick=()=>{draw();settings.showModal()};
    get('close').onclick=()=>settings.close();
    tester.onclick=()=>{settings.close();banner(true);test()};
  }
  get('dismiss').onclick=dismiss;
  action.onclick=reveal;
  window.addEventListener('storage',e=>{
    if(e.key===signalKey)signal(e.newValue);
    if(e.key===optKey||e.key===null){draw()}
  });
  window.addEventListener('focus',()=>draw());
  window.addEventListener('pagehide',dismiss);
  draw();
})();

