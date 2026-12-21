// Preview only. The signal carries a random event ID, never a room key or chat text.
(() => {
  'use strict';
  if (window.top !== window) return;
  const signalKey='sy.preview.chat.signal.v1',optKey='sy.preview.chat.opt.v1';
  const handledKey='sy.preview.chat.shown.v1';
  const get=name=>document.querySelector('#chat-alert-'+name);
  const button=get('toggle'),tester=get('test'),note=get('note'),state=get('state');
  const settings=get('settings'),toast=get('toast'),action=get('view');
  const canNotify=()=>window.isSecureContext && typeof window.Notification==='function' &&
    typeof Notification.requestPermission==='function';
  const permission=()=>canNotify()?Notification.permission:'unavailable';
  const read=key=>{try{return localStorage.getItem(key)}catch{return null}};
  function save(key,value){try{localStorage.setItem(key,value);return true}catch{return false}}
  const enabled=()=>read(optKey)==='1'&&permission()==='granted';
  let timer,notice;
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
      on?'브라우저 알림이 켜졌어요. 관리자 탭을 열어 두세요.':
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
  function failed(){
    save(optKey,'0');
    draw('시스템 알림을 표시할 수 없어요. 관리자 화면 안에서 확인해 주세요.');
  }
  function desktop(test){
    if(!enabled())return;
    try{
      const n=new Notification(test?'슬림영 · 채팅 테스트':'슬림영 · 새 채팅상담',{
        tag:test?'sy-preview-chat-test':'sy-preview-chat',
        body:test?'채팅 알림이 켜졌어요. 실제 접수는 발생하지 않습니다.':'새 메시지가 있습니다. 관리자 화면에서 확인해 주세요.'
      });
      notice=n;
      n.onclick=()=>{n.close();if(!test)reveal();else window.focus()};
      n.onerror=()=>{if(n===notice)failed()};
    }catch{failed()}
  }
  function signal(id){
    if(!id||!/^[a-f0-9-]{36}$/i.test(id)||seen.has(id))return;
    seen.add(id);
    if(seen.size>64)seen.delete(seen.values().next().value);
    banner(false);
    if(!enabled())return;
    // Multiple open admin screens all get a banner; only one desktop notification.
    const sendOnce=()=>{
      const recent=(read(handledKey)||'').split(',').filter(Boolean);
      if(recent.includes(id)||!enabled())return;
      save(handledKey,[id,...recent.slice(0,31)].join(','));
      desktop(false);
    };
    if(window.navigator?.locks?.request)window.navigator.locks.request(handledKey,sendOnce).catch(sendOnce);
    else sendOnce();
  }
  async function toggle(){
    if(enabled()){
      save(optKey,'0');notice?.close();draw();return;
    }
    if(!canNotify()||permission()==='denied'){draw();return}
    button.disabled=true;
    try{
      const p=permission()==='default'?await Notification.requestPermission():permission();
      if(p!=='granted'){draw(p==='default'?'권한을 허용하면 브라우저 알림을 받을 수 있어요.':'');return}
      if(!save(optKey,'1')){draw('브라우저에서 사이트 데이터 저장을 허용해 주세요.');return}
      draw();desktop(true);
    }catch{failed()}
  }
  if(button){
    button.onclick=toggle;
    get('open').onclick=()=>{draw();settings.showModal()};
    get('close').onclick=()=>settings.close();
    tester.onclick=()=>{settings.close();banner(true);desktop(true)};
  }
  get('dismiss').onclick=dismiss;
  action.onclick=reveal;
  window.addEventListener('storage',e=>{
    if(e.key===signalKey)signal(e.newValue);
    if(e.key===optKey||e.key===null){if(!enabled())notice?.close();draw()}
  });
  window.addEventListener('focus',()=>draw());
  window.addEventListener('pagehide',dismiss);
  draw();
})();

