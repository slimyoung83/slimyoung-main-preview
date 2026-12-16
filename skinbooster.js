/* Progressively enhance the seven ordinary fragment links and their articles. */
(() => {
  'use strict';
  const detail = document.getElementById('product-detail');
  const list = detail.querySelector('.sb-options');
  const tabs = [...list.querySelectorAll('a')];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const cards = [...document.querySelectorAll('.sb-card')];
  const story = document.querySelector('#system [data-lipo-principle]');
  const scenes = [...story.querySelectorAll('.sy-lipo-tabs button')];
  if (!tabs.length || !panels.every(Boolean)) return;

  const indexOf = hash => tabs.findIndex(tab => tab.hash === hash);
  const jump = node => node.scrollIntoView({block: 'start', behavior: 'instant'});
  const modified = event => event.metaKey || event.ctrlKey || event.altKey || event.shiftKey;
  const visit = hash => {
    if (location.hash !== hash) history.pushState(null, '', hash);
  };
  const choose = index => {
    for (const [i, tab] of tabs.entries()) {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
      if (active) cards[i].setAttribute('aria-current', 'true');
      else cards[i].removeAttribute('aria-current');
    }
  };
  function openProduct(index, fromList = false) {
    choose(index);
    const narrow = matchMedia('(max-width: 1199px)').matches;
    const title = panels[index].querySelector('h3');
    (fromList ? tabs[index] : title).focus({preventScroll: true});
    if (!fromList || narrow) jump(narrow ? panels[index] : detail);
  }

  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-orientation', 'vertical');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener('keydown', event => {
      if (modified(event)) return;
      const prev = (i + tabs.length - 1) % tabs.length;
      const next = (i + 1) % tabs.length;
      const keys = {ArrowUp: prev, ArrowLeft: prev, ArrowDown: next, ArrowRight: next,
        Home: 0, End: tabs.length - 1, ' ': i, Enter: i};
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const n = keys[event.key];
      visit(tabs[n].hash);
      openProduct(n, true);
    });
  });

  // The same introductory sequence is available from every product.
  story.querySelectorAll('img').forEach(image => { image.width = 1300; image.height = 1100; });
  function showPrinciple() {
    jump(document.getElementById('system'));
    scenes[0]?.click();
    document.getElementById('system-title').focus({preventScroll: true});
  }

  document.querySelectorAll('#arm-main a[href^="#"]').forEach(link => {
    const n = indexOf(link.hash);
    if (n < 0 && link.hash !== '#system') return;
    link.addEventListener('click', event => {
      if (modified(event) || event.button !== 0 || event.defaultPrevented || link.target) return;
      event.preventDefault();
      visit(link.hash);
      if (n >= 0) openProduct(n, list.contains(link));
      else showPrinciple();
    });
  });

  function restore() {
    const hash = location.hash;
    const n = indexOf(hash);
    if (n >= 0) choose(n);
    // Older links to the material diagram also start at the first scene.
    if (n < 0 && hash !== '#system' && hash !== '#re2o-material') return;
    requestAnimationFrame(() => {
      if (location.hash !== hash) return;
      if (n >= 0) openProduct(n);
      else showPrinciple();
    });
  }
  choose(Math.max(0, indexOf(location.hash)));
  addEventListener('pageshow', restore);
  addEventListener('hashchange', restore);
})();
