/* The six articles are ordinary fragment targets until this page is enhanced. */
(() => {
  'use strict';
  const detail = document.getElementById('device-detail');
  const menu = detail.querySelector('.ll-tabs');
  const tabs = Array.from(menu.querySelectorAll('a'));
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const cards = Array.from(document.querySelectorAll('.ll-card'));
  const find = hash => tabs.findIndex(tab => tab.hash === hash);
  if (!tabs.length || !panels.every(Boolean)) return;

  menu.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
  });

  function show(index) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    cards.forEach(card => {
      if (card.hash === tabs[index].hash) card.setAttribute('aria-current', 'true');
      else card.removeAttribute('aria-current');
    });
  }

  function activate(index, fromMenu) {
    show(index);
    const hash = tabs[index].hash;
    if (location.hash !== hash) history.pushState(null, '', hash);
    if (fromMenu) {
      tabs[index].focus({preventScroll: true});
    } else {
      detail.scrollIntoView({block: 'start', behavior: 'instant'});
      panels[index].querySelector('h3').focus({preventScroll: true});
    }
  }

  document.querySelectorAll('.ll-card, .ll-tabs a, .ll-compare tbody a').forEach(link => {
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const index = find(link.hash);
      if (index < 0) return;
      e.preventDefault();
      activate(index, menu.contains(link));
    });
  });

  menu.addEventListener('keydown', e => {
    const i = tabs.indexOf(e.target);
    if (i < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const keys = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i + tabs.length - 1) % tabs.length,
      Home: 0, End: tabs.length - 1, ' ': i
    };
    if (!Object.hasOwn(keys, e.key)) return;
    e.preventDefault();
    activate(keys[e.key], true);
  });

  // Native fragment navigation can precede layout on a cold load or history traversal.
  function syncFragment() {
    const index = find(location.hash);
    if (index < 0) return;
    const tabFocused = menu.contains(document.activeElement);
    show(index);
    if (tabFocused) tabs[index].focus({preventScroll: true});
    requestAnimationFrame(() => {
      if (location.hash === tabs[index].hash) {
        detail.scrollIntoView({block: 'start', behavior: 'instant'});
      }
    });
  }
  show(Math.max(0, find(location.hash)));
  window.addEventListener('hashchange', syncFragment);
  window.addEventListener('pageshow', syncFragment);
})();
