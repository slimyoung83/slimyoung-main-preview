/* Static fragment links and articles remain available when scripting is off. */
(() => {
  'use strict';
  const section = document.querySelector('.bt-types');
  const list = section.querySelector('.bt-options');
  const tabs = [...list.querySelectorAll('a')];
  const panels = tabs.map(a => document.getElementById(a.hash.slice(1)));
  if (!tabs.length || panels.some(p => !p)) return;

  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-orientation', 'vertical');
  tabs.forEach((tab, n) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[n].id);
    panels[n].setAttribute('role', 'tabpanel');
    panels[n].setAttribute('aria-labelledby', tab.id);
    panels[n].tabIndex = 0;
  });

  function show(index) {
    tabs.forEach((tab, n) => {
      const current = n === index;
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
      panels[n].hidden = !current;
    });
  }

  function choose(index) {
    const tab = tabs[index];
    show(index);
    if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
    tab.focus({preventScroll: true});
    if (matchMedia('(max-width: 760px)').matches) {
      panels[index].scrollIntoView({block: 'start', behavior: 'instant'});
    } else {
      const box = list.getBoundingClientRect();
      if (box.top < 100 || box.bottom > innerHeight - 100) {
        section.scrollIntoView({block: 'start', behavior: 'instant'});
      }
    }
  }

  tabs.forEach((tab, n) => {
    tab.addEventListener('click', e => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      choose(n);
    });
    tab.addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const next = (n + 1) % tabs.length;
      const previous = (n + tabs.length - 1) % tabs.length;
      const keys = {ArrowUp: previous, ArrowDown: next, ArrowLeft: previous,
        ArrowRight: next, Home: 0, End: tabs.length - 1, ' ': n};
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      choose(keys[e.key]);
    });
  });

  const selected = () => tabs.findIndex(tab => tab.hash === location.hash);
  function sync() {
    const n = selected();
    if (n < 0) {
      if (location.hash === '#' + section.id) show(0);
      return;
    }
    show(n);
    if (list.contains(document.activeElement)) tabs[n].focus({preventScroll: true});
    requestAnimationFrame(() => {
      if (selected() !== n) return;
      const target = matchMedia('(max-width: 760px)').matches ? panels[n] : section;
      target.scrollIntoView({block: 'start', behavior: 'instant'});
    });
  }
  show(Math.max(0, selected()));
  window.addEventListener('pageshow', sync);
  window.addEventListener('hashchange', sync);
})();
