// Preview only. Only the tab that stored the new submission sends a desktop notice.
(() => {
  'use strict';
  const root = '/slimyoung-main-preview/';
  const admin = root + 'admin/';
  const script = location.origin + admin + 'alert-sw.js';
  // No HTML page lives within this scope. It serves only as a notification handle.
  const scope = location.origin + admin + 'desktop-preview/';
  const chatDesk = location.pathname === admin + 'chat.html';
  const dashboard = location.pathname === admin || location.pathname === admin + 'index.html';
  const valid = topic => topic === 'chat' || topic === 'booking';
  const key = topic => 'sy.preview.desktop.' + topic + '.v1';

  function supported() {
    try {
      return window.top === window && location.pathname.startsWith(root) && !!window.isSecureContext &&
        typeof window.Notification?.requestPermission === 'function' &&
        typeof navigator.serviceWorker?.register === 'function' &&
        typeof navigator.serviceWorker.getRegistration === 'function' &&
        typeof window.ServiceWorkerRegistration?.prototype.showNotification === 'function';
    } catch { return false; }
  }
  function enabled(topic) {
    try {
      return valid(topic) && supported() && Notification.permission === 'granted' &&
        localStorage.getItem(key(topic)) === '1';
    } catch { return false; }
  }
  function active(reg) {
    return reg?.scope === scope && reg.active?.scriptURL === script && reg.active.state === 'activated';
  }
  async function activate() {
    const reg = await navigator.serviceWorker.register(script, {scope});
    if (active(reg)) return;
    const worker = reg.installing || reg.waiting || reg.active;
    if (reg.scope !== scope || worker?.scriptURL !== script) throw Error('Unexpected notification worker');
    // The admin page is deliberately outside the scope, so serviceWorker.ready would never resolve.
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(finish, 12000);
      function finish() {
        clearTimeout(timeout);
        worker.removeEventListener('statechange', check);
        if (active(reg)) resolve();
        else reject(Error('Notification worker did not activate'));
      }
      function check() {
        if (worker.state === 'redundant' || active(reg)) finish();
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
    if (!valid(topic) || !(chatDesk || dashboard) || !supported() ||
        (navigator.userActivation && !navigator.userActivation.isActive)) {
      throw Error('Notification setting unavailable');
    }
    const wasEnabled = enabled(topic);
    localStorage.removeItem(key(topic));
    if (wasEnabled) {
      await dismiss(topic);
      return false;
    }
    const permission = Notification.permission === 'default' ?
      await Notification.requestPermission() : Notification.permission;
    if (permission !== 'granted') return false;
    await activate();
    if (Notification.permission !== 'granted') return false;
    localStorage.setItem(key(topic), '1');
    return enabled(topic);
  }
  async function notify(topic, test = false) {
    if (!enabled(topic)) return false;
    try {
      const reg = await navigator.serviceWorker.getRegistration(scope);
      if (!active(reg) || !enabled(topic)) return false;
      const chat = topic === 'chat';
      const title = test ? (chat ? '채팅 테스트' : '예약 테스트') : (chat ? '새 채팅상담' : '새 예약 신청');
      await reg.showNotification('슬림영 체험판 · ' + title, {
        body: test ? '알림이 켜졌어요. 실제 접수는 발생하지 않아요.' :
          (chat ? '새 메시지가 도착했어요. 관리자 화면에서 확인해 주세요.' :
            '체험 예약 신청이 도착했어요. 상세 내역은 신청한 탭에만 남아요.'),
        tag: 'sy-preview-desktop-' + topic + (test ? '-test' : ''),
        data: {topic}
      });
      return true;
    } catch { return false; }
  }

  if ((chatDesk || dashboard) && supported()) {
    navigator.serviceWorker.addEventListener('message', event => {
      if (event.source?.scriptURL !== script || event.data?.type !== 'sy.preview.desktop.open') return;
      if (chatDesk && event.data.topic === 'chat') window.SYFocusChat?.();
      if (dashboard && event.data.topic === 'booking') {
        if (location.hash !== '#inquiries') location.hash = 'inquiries';
        else document.querySelector('.sy-bell')?.scrollIntoView({block:'nearest'});
      }
    });
  }
  window.SYDesktop = Object.freeze({supported, enabled, toggle, notify});
})();
