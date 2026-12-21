// No webhook, contact fields or transport on the public test site.
(() => {
  'use strict';
  const topics=Object.freeze({procedure:'시술예약',visit:'내원상담예약',online:'온라인상담',chat:'채팅상담',model:'리얼모델 신청',signup:'회원가입'});
  const prefix='sy.preview.teamroom.v1.';
  const valid=key=>Object.hasOwn(topics,key);
  const active=key=>{
    try{return valid(key)&&localStorage.getItem(prefix+key)==='1'}catch{return false}
  };
  const settings=()=>location.pathname==='/slimyoung-main-preview/admin/notifications.html'&&window.top===window;
  function toggle(key) {
    if(!valid(key)||!settings())throw Error('Settings unavailable');
    if(active(key))localStorage.removeItem(prefix+key);
    else localStorage.setItem(prefix+key,'1');
    return active(key);
  }
  // Keep only the latest anonymous sample, including simultaneous arrivals.
  function preview(key,testing=false){
    try{
      if(window.top!==window || !active(key) || (testing&&!settings()))return false;
      localStorage.setItem(prefix+'sample',JSON.stringify([key,Date.now(),testing===true]));
      return true;
    }catch{return false}
  }
  function latest(){
    try{
      const [key,at,test]=JSON.parse(localStorage.getItem(prefix+'sample'));
      if(typeof key==='string'&&valid(key)&&Number.isSafeInteger(at)&&at>0&&at<=Date.now()&&typeof test==='boolean')return {key,at,test};
    }catch{}
  }
  window.SYRoomDemo=Object.freeze({topics,active,toggle,preview,latest});
})();

// Preview only. Only the tab that stored the new submission sends a desktop notice.
(() => {
  'use strict';
  const root = '/slimyoung-main-preview/';
  const admin = root + 'admin/';
  const script = location.origin + admin + 'alert-sw.js';
  // No HTML page lives within this scope. It serves only as a notification handle.
  const scope = location.origin + admin + 'desktop-preview/';
  const chatDesk = location.pathname === admin + 'chat.html';
  const modelDesk = location.pathname === admin + 'model-applications.html';
  const settings = location.pathname === admin + 'notifications.html';
  const dashboard = location.pathname === admin || location.pathname === admin + 'index.html';
  const inquiry = topic => ['booking','procedure','visit','online'].includes(topic);
  const valid = topic => inquiry(topic) || ['chat','model','signup'].includes(topic);
  const reservation = topic => topic === 'procedure' || topic === 'visit';
  const key = topic => 'sy.preview.desktop.' + topic + '.v1';
  let updated = false;

  function supported() {
    try {
      return window.top === window && location.pathname.startsWith(root) && !!window.isSecureContext &&
        typeof window.Notification?.requestPermission === 'function' &&
        typeof navigator.serviceWorker?.register === 'function' &&
        typeof navigator.serviceWorker.getRegistration === 'function' &&
        typeof window.ServiceWorkerRegistration?.prototype.showNotification === 'function';
    } catch { return false; }
  }
  function inheritsBooking(topic) {
    return reservation(topic) && localStorage.getItem(key('procedure')) === null &&
      localStorage.getItem(key('visit')) === null;
  }
  function enabled(topic) {
    try {
      return valid(topic) && supported() && Notification.permission === 'granted' &&
        localStorage.getItem(key(inheritsBooking(topic) ? 'booking' : topic)) === '1';
    } catch { return false; }
  }
  function active(reg) {
    return reg?.scope === scope && reg.active?.scriptURL === script && reg.active.state === 'activated';
  }
  async function activate(topic) {
    const reg = await navigator.serviceWorker.register(script, {scope, updateViaCache:'none'});
    // Existing reservation/chat opt-ins may still have the two-topic click handler.
    if (topic !== 'chat' && topic !== 'booking' && active(reg) && !reg.installing && !reg.waiting) await reg.update?.();
    if (active(reg) && !reg.installing && !reg.waiting) return;
    const worker = reg.installing || reg.waiting || reg.active;
    if (reg.scope !== scope || worker?.scriptURL !== script) throw Error('Unexpected notification worker');
    // The admin page is deliberately outside the scope, so serviceWorker.ready would never resolve.
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(finish, 12000);
      function finish() {
        clearTimeout(timeout);
        worker.removeEventListener('statechange', check);
        if (worker === reg.active && active(reg)) resolve();
        else reject(Error('Notification worker did not activate'));
      }
      function check() {
        if (worker.state === 'redundant' || (worker === reg.active && active(reg))) finish();
      }
      worker.addEventListener('statechange', check);
      check();
    });
  }
  async function dismiss(topic) {
    try {
      const reg = await navigator.serviceWorker.getRegistration(scope);
      if (!active(reg)) return;
      for (const notice of await reg.getNotifications()) {
        if (notice.data?.topic === topic) notice.close();
      }
    } catch { /* Opt-out already persisted. Some browsers cannot enumerate notices. */ }
  }
  async function toggle(topic) {
    const allowed = settings || (topic === 'model' && modelDesk) ||
      ((topic === 'booking' || topic === 'chat') && (dashboard || chatDesk));
    if (!valid(topic) || !allowed || !supported() ||
        (navigator.userActivation && !navigator.userActivation.isActive)) {
      throw Error('Notification setting unavailable');
    }
    const wasEnabled = enabled(topic);
    if (wasEnabled) {
      // Snapshot the untouched preference before the first change. An explicit
      // off must survive even if both reservation categories are later disabled.
      if (inheritsBooking(topic)) localStorage.setItem(key(topic === 'visit' ? 'procedure' : 'visit'), '1');
      if (reservation(topic)) localStorage.setItem(key(topic), '0');
      else localStorage.removeItem(key(topic));
      await dismiss(topic);
      return false;
    }
    const permission = Notification.permission === 'default' ?
      await Notification.requestPermission() : Notification.permission;
    if (permission !== 'granted') return false;
    await activate(topic);
    updated = true;
    if (Notification.permission !== 'granted') return false;
    localStorage.setItem(key(topic), '1');
    return enabled(topic);
  }
  async function notify(topic, test = false) {
    if (!test) window.SYRoomDemo?.preview(topic);
    if (!enabled(topic)) return false;
    try {
      const reg = await navigator.serviceWorker.getRegistration(scope);
      if (!active(reg) || !enabled(topic)) return false;
      // Users who opted in before the split can receive notifications without
      // reopening the settings page. Update the click handler on first use.
      if (reservation(topic) && !updated && localStorage.getItem(key('booking')) === '1') {
        try { await activate(topic); updated = true; } catch { /* Preserve local delivery offline. */ }
        if (!active(reg) || !enabled(topic)) return false;
      }
      const inquiryNote = '체험 신청이 도착했어요. 상세 내역은 신청한 탭에만 남아요.';
      const [title, testTitle, body] = {
        procedure: ['새 시술예약', '시술예약 테스트', inquiryNote],
        visit: ['새 내원상담예약', '내원상담예약 테스트', inquiryNote],
        online: ['새 온라인상담', '온라인상담 테스트', inquiryNote],
        signup: ['새 회원가입', '회원가입 테스트', '체험 회원이 가입했어요. 관리자 화면에서 확인해 주세요.'],
        model: ['새 리얼모델 신청', '리얼모델 신청 테스트', '관리자 화면에서 새 신청서를 확인해 주세요.'],
        chat: ['새 채팅상담', '채팅 테스트', '새 메시지가 도착했어요. 관리자 화면에서 확인해 주세요.'],
        booking: ['새 예약 신청', '예약 테스트', '체험 예약 신청이 도착했어요. 상세 내역은 신청한 탭에만 남아요.']
      }[topic];
      await reg.showNotification('슬림영 체험판 · ' + (test ? testTitle : title), {
        body: test ? '알림이 켜졌어요. 실제 접수는 발생하지 않아요.' : body,
        tag: 'sy-preview-desktop-' + topic + (test ? '-test' : ''),
        renotify: true,
        data: {topic}
      });
      return true;
    } catch { return false; }
  }

  if ((chatDesk || dashboard || modelDesk) && supported()) {
    navigator.serviceWorker.addEventListener('message', event => {
      if (event.source?.scriptURL !== script || event.data?.type !== 'sy.preview.desktop.open') return;
      if (chatDesk && event.data.topic === 'chat') window.SYFocusChat?.();
      if (modelDesk && event.data.topic === 'model') window.SYFocusModel?.();
      if (dashboard && (inquiry(event.data.topic) || event.data.topic === 'signup')) {
        const destination = event.data.topic === 'signup' ? '#members' : '#inquiries';
        if (location.hash !== destination) location.hash = destination;
        else window.scrollTo(0, 0);
      }
    });
  }
  async function setAll(on) {
    if (!settings || !supported() || typeof on !== 'boolean' ||
        (navigator.userActivation && !navigator.userActivation.isActive)) throw Error('Settings unavailable');
    const keys=['visit','procedure','chat','model','online','signup'];
    if(on){
      const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
      if(permission!=='granted')return false;
      await activate('model');
      if(Notification.permission!=='granted')return false;
      updated=true;
    }
    for(const topic of keys)localStorage.setItem(key(topic),on?'1':'0');
    localStorage.removeItem(key('booking'));
    if(!on)await Promise.all([...keys,'booking'].map(dismiss));
    return true;
  }
  window.SYDesktop = Object.freeze({supported, enabled, toggle, notify, setAll});
})();
