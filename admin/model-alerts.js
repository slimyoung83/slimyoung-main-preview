// Admin preview only. The submitting tab owns system notifications.
(() => {
  'use strict';
  const service = window.SYDesktop;
  const get = suffix => document.getElementById('ma-' + suffix);
  const toggle = get('toggle'), test = get('test'), toast = get('toast');
  const state = get('state'), note = get('note');
  const enabled = () => !!service?.enabled('model');
  let busy = false, timer;

  function draw(message = '') {
    const permission = service?.supported() ? Notification.permission : 'unavailable';
    const on = enabled();
    state.textContent = on ? '브라우저 켜짐' : '관리자 화면';
    state.classList.toggle('on', on);
    toggle.textContent = on ? '브라우저 알림 끄기' : '브라우저 알림 켜기';
    toggle.disabled = busy || permission === 'unavailable' || permission === 'denied';
    test.disabled = busy;
    note.textContent = message || (
      permission === 'denied' ? '브라우저에서 알림을 차단했어요. 사이트 설정에서 알림을 허용해 주세요.' :
      permission === 'unavailable' ? '이 환경에서는 관리자 화면에서만 새 신청을 알려드려요.' :
      on ? '관리자 탭을 닫아도 같은 브라우저에서 작성한 신청서를 알려드려요.' :
      '브라우저 알림을 켜면 관리자 탭을 닫아도 이 브라우저에서 새 신청을 알려드려요.'
    );
  }

  function dismiss() {
    clearTimeout(timer);
    toast.hidden = true;
  }
  function banner(isTest) {
    clearTimeout(timer);
    get('view').hidden = isTest;
    get('text').textContent = isTest ? '테스트 알림이에요. 신청서는 생성되지 않아요.' : '새 리얼모델 신청서가 도착했어요.';
    toast.hidden = false;
    timer = setTimeout(dismiss, 9000);
  }
  function reveal() {
    dismiss();
    // The existing desk renders newest first and keeps items unread until explicitly marked.
    document.getElementById('all').click();
    const latest = document.querySelector('#records .entry');
    if (!latest) return;
    latest.click();
    latest.focus({preventScroll: true});
    latest.scrollIntoView({block: 'nearest'});
  }
  async function change(shouldToggle) {
    if (busy) return;
    busy = true;
    draw();
    let message = '';
    try {
      const prior = enabled();
      const on = shouldToggle ? await service.toggle('model') : prior;
      if (shouldToggle && !on) {
        message = prior ? '리얼모델 신청은 관리자 화면에서만 알려드려요.' : '브라우저 알림을 허용해 주세요.';
      } else {
        banner(true);
        if (on && !await service.notify('model', true)) {
          message = '브라우저 알림을 표시하지 못했어요. 알림을 다시 켜거나 사이트 설정을 확인해 주세요.';
        }
      }
    } catch {
      message = '알림을 설정하지 못했어요. 브라우저 권한과 사이트 저장 설정을 확인해 주세요.';
    } finally {
      busy = false;
      draw(message);
    }
  }
  toggle.onclick = () => change(true);
  test.onclick = () => change(false);
  get('view').onclick = window.SYFocusModel = reveal;
  get('close').onclick = dismiss;
  window.addEventListener('storage', event => {
    if (event.key === null || event.key === 'sy.preview.desktop.model.v1') draw();
    if (event.oldValue === null && event.newValue &&
        /^sy\.preview\.real-model\.v1\.RM-[0-9A-F]{12}$/.test(event.key)) banner(false);
  });
  window.addEventListener('focus', () => draw());
  window.addEventListener('pagehide', dismiss);
  window.addEventListener('pageshow', () => draw());
  draw();
})();
