// Admin-only preview. No booking information, including receipt IDs, travels between tabs.
(() => {
  'use strict';
  const key = 'sy.intake.bell.v1';
  const channel = 'slimyoung.preview.new-booking.v1';
  const api = window.SYIntake;
  if (!api) return;
  const available = () => window.isSecureContext && typeof window.Notification === 'function' &&
    typeof Notification.requestPermission === 'function';
  const permission = () => available() ? Notification.permission : 'unavailable';
  let data = {};
  try { data = JSON.parse(sessionStorage.getItem(key)) || {}; } catch {}
  let enabled = data.enabled === true && permission() === 'granted';
  let checked = new Set(Array.isArray(data.checked) ? data.checked.filter(id=>typeof id==='string') : []);
  let remote = Number.isSafeInteger(data.remote) && data.remote>0 ? data.remote : 0;
  let listening, panel, message = '', popup, timer, lastNotice;
  const local = () => api.list().filter(row=>row.route==='visit' || row.route==='procedure');
  const unread = () => local().filter(row=>!checked.has(row.id)).length;
  function save(){
    try {
      sessionStorage.setItem(key,JSON.stringify({enabled, checked:[...checked],remote}));
    } catch { message='브라우저 저장 공간이 부족해 알림 설정은 이 화면에서만 유지돼요.'; }
  }
  function setMessage(text) {
    message = text;
    draw();
  }
  function draw(){
    if (!panel?.isConnected) return;
    const select=s=>panel.querySelector(s);
    const own=unread(), count=own+remote;
    const state=permission();
    if (state!=='granted') enabled=false;
    const control=select('[data-enable]');
    control.textContent=enabled?'브라우저 알림 끄기':'브라우저 알림 켜기';
    control.classList.toggle('is-on',enabled);
    control.disabled=state==='unavailable' || state==='denied';
    const hint = state==='denied'?'브라우저에서 알림이 차단됐어요. 사이트 설정에서 알림을 허용하면 켤 수 있어요.':
      state==='unavailable'?'이 브라우저에서는 화면 안에만 알림이 표시돼요.':
      enabled?'이 관리자 탭을 열어 두면 브라우저 알림도 받아요.':'';
    const countEl=select('[data-count]');
    countEl.textContent='미확인 '+count+'건';
    countEl.classList.toggle('is-new',count>0);
    select('[data-review]').hidden=!count;
    select('[data-summary]').textContent = count ?
      '이 탭 '+own+'건 · 다른 탭 '+remote+'건  /  알림 확인은 예약을 확정하지 않아요.' :
      '신청 후 직원이 직접 연락해 희망 시간과 예약을 확정합니다.';
    select('[data-state]').textContent=[hint, message].filter(Boolean).join(' ');
    select('[data-open]').hidden=!listening;
    select('[data-help]').textContent=listening?'같은 브라우저에서만 체험할 수 있어요. 다른 탭의 신청은 알림만 오고 내역은 신청한 탭에 남아요.':'다른 탭 알림은 지원되지 않아요. 이 탭의 접수 내역을 확인해 주세요.';
  }
  function dismiss(){
    clearTimeout(timer);
    popup?.remove();
    popup=null;
  }
  function reveal(){
    window.focus();
    if (location.hash==='#inquiries') panel?.scrollIntoView({block:'nearest'});
    else location.hash='inquiries';
  }
  function banner(test){
    dismiss();
    popup=document.createElement('div');
    popup.className='sy-ping';
    popup.setAttribute('role','status');
    popup.innerHTML='<span></span><a href="#inquiries">접수 조회</a><button type="button" aria-label="알림 닫기">×</button>';
    popup.querySelector('span').textContent=test?'테스트 알림 · 예약 건수는 그대로예요.':'체험 예약 신청이 도착했어요. 미확인 '+(remote+unread())+'건';
    popup.querySelector('button').onclick=dismiss;
    popup.querySelector('a').onclick=()=>{dismiss();reveal()};
    document.body.append(popup);
    timer=setTimeout(dismiss,6500);
  }
  function signal(test){
    banner(test);
    if(!enabled || permission()!=='granted') return;
    try{
      const n=new Notification(test?'슬림영 · 테스트 알림':'슬림영 · 예약 신청 체험',{
        body:test?'알림이 켜졌습니다. 실제 접수는 발생하지 않습니다.':'신규 신청이 있습니다. 관리자 화면에서 확인해 주세요.',
        tag:test?'sy-preview-check':'sy-preview-booking'
      });
      lastNotice=n;
      n.onclick=()=>{n.close(); reveal()};
      n.onerror=()=>{if(lastNotice===n) fallback()};
    }catch{fallback()}
  }
  function fallback(){
    enabled=false;
    message='시스템 알림을 열지 못했어요. 관리자 화면에서 알림을 확인해 주세요.';
    save();draw();
  }
  async function toggle(){
    if(enabled){
      enabled=false;
      lastNotice?.close();
      message='이 관리자 탭의 브라우저 알림을 껐어요.';
      save(); draw(); return;
    }
    if(!available())return draw();
    const button = panel.querySelector('[data-enable]');
    button.disabled=true;
    try{
      const result=permission()==='default'?await Notification.requestPermission():permission();
      enabled=result==='granted';
      message=result==='default'?'권한을 허용하면 브라우저 알림을 받을 수 있어요.':'';
      save();draw();
      if(enabled)signal(true);
    }catch{fallback()}
  }
  function review(){
    checked=new Set(local().map(row=>row.id));
    remote=0;
    message='현재 알림을 모두 확인했어요. 신청 상태는 유지됩니다.';
    dismiss();lastNotice?.close();save();draw();
  }
  function start(){
    if(listening || window.top!==window)return;
    try{
      listening=new BroadcastChannel(channel);
      listening.onmessage=event=>{
        if(event.data!=='new-booking')return;
        remote++;message='';save();draw();signal(false);
      };
    }catch{listening=null}
  }
  function mount(view){
    panel=document.createElement('section');
    panel.className='sy-bell';
    panel.setAttribute('aria-label','예약 신청 알림 체험');
    panel.innerHTML=`
      <div class="sy-bell-copy">
        <div class="sy-bell-head">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10a7 7 0 0 1 14 0c0 5 2 5 2 7H3c0-2 2-2 2-7ZM10 21h4"/></svg>
          <h2>예약 신청 알림</h2><span data-count role="status"></span>
        </div>
        <p data-summary></p>
      </div>
      <div class="sy-bell-actions">
        <button type="button" data-review hidden>알림 모두 확인</button>
        <button type="button" data-test>테스트 알림</button>
        <button type="button" data-enable>브라우저 알림 켜기</button>
      </div>
      <div class="sy-bell-help"><p data-state role="status"></p>
        <span data-help></span> <a data-open href="../visit-booking.html" target="_blank" rel="noopener">새 탭에서 신청해 보기 ↗</a>
      </div>`;
    view.querySelector('.iq-intro').after(panel);
    panel.querySelector('[data-review]').onclick=review;
    panel.querySelector('[data-enable]').onclick=toggle;
    panel.querySelector('[data-test]').onclick=()=>signal(true);
    draw();
  }
  window.addEventListener('focus',draw);
  window.addEventListener('pagehide',()=>{listening?.close();listening=null;dismiss()});
  window.addEventListener('pageshow',()=>{start();draw()});
  start();
  window.SYBookingBell=Object.freeze({mount});
})();
