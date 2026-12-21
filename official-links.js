(() => {
  'use strict';
  // Link to the existing clinic sites only from the public preview.
  // The admin preview keeps its own market selector and data.
  document.addEventListener('DOMContentLoaded', () => {
    const trigger = document.querySelector('.site-header button.header-country');
    if (!trigger || location.pathname.includes('/admin/')) return;
    const sites = [
      ['ja', 'jp', '日本語'],
      ['zh-Hans', 'cn', '简体中文'],
      ['en', 'eng', 'English'],
      ['vi', 'vn', 'Tiếng Việt'],
      ['th', 'thai', 'ภาษาไทย']
    ];
    const view = document.createElement('dialog');
    view.id = 'sy-official-sites';
    if (!view.showModal) return;
    view.setAttribute('aria-labelledby','sy-sites-label');
    view.setAttribute('aria-describedby','sy-sites-note');
    view.innerHTML = '<div class="sy-sites-box"><div class="sy-sites-head"><div><span lang="en">SELECT LANGUAGE</span><h2 id="sy-sites-label">언어 선택</h2></div><button type="button" autofocus aria-label="닫기"><svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 5L19 19M5 19L19 5"/></svg></button></div><div class="sy-sites-list"><button type="button" aria-current="true">한국어<span aria-hidden="true">✓</span></button></div><p id="sy-sites-note">다른 언어를 선택하면 기존 공식 홈페이지가 새 창으로 열립니다.</p></div>';
    const list = view.querySelector('.sy-sites-list');
    const mobile = matchMedia('(max-width: 767px)');
    for (const [lang, path, title] of sites) {
      const a = document.createElement('a');
      a.hreflang = lang;
      a.lang = lang;
      a.dataset.path = path;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = title;
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden','true');
      arrow.textContent = '↗';
      a.append(arrow);
      list.append(a);
    }
    const sync = () => {
      for (const a of list.querySelectorAll('a')) {
        a.href = 'https://slimyoung.co.kr/' + a.dataset.path + (mobile.matches ? '/mobile/' : '/') + 'index.php';
      }
    };
    document.body.append(view);
    trigger.disabled = false;
    trigger.title = '언어 선택 · Language';
    trigger.setAttribute('aria-label', trigger.title);
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls',view.id);
    trigger.addEventListener('click',() => {
      sync();
      view.showModal();
    });
    mobile.addEventListener('change',sync);
    view.addEventListener('click',e => {
      if (e.target === view || e.target.closest('button,a')) view.close();
    });
  }, {once:true});
})();

