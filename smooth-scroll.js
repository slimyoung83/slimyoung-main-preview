/* Shared desktop wheel behavior. Same approved main sensitivity on every page. */
(() => {
  if (window.SLIMYOUNG_SMOOTH_SCROLL) return;
  window.SLIMYOUNG_SMOOTH_SCROLL = Object.freeze({version: '1.3.27'});
  const root = document.documentElement;
  root.dataset.syScrollVersion = '1.3.27';
  root.dataset.syScrollInstances = '0';
  let lenis, modalLocked = false;
  const videos = document.querySelector('#philosophy.sy-youtube');
  if (videos) enableVideoSnap(videos);
  if (!window.Lenis) { root.dataset.syScrollMode = 'native-fallback'; return; }
  const desktopMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  function syncModalLock() {
    if (!lenis) return;
    const open = Boolean(document.querySelector('dialog[open]'));
    if (open !== modalLocked) { modalLocked = open; if (open) lenis.stop(); else lenis.start(); }
    root.dataset.syScrollMode = modalLocked ? 'lenis-modal-paused' : 'lenis';
  }
  function syncScrollMode() {
    if (desktopMotion.matches && !lenis) {
      lenis = new window.Lenis({
        autoRaf: true,
        smoothWheel: true,
        lerp: 0.1,
        syncTouch: false,
        anchors: false,
        // The home-page wheel handler runs first. Do not add the same wheel
        // delta to the destination it already chose.
        virtualScroll: ({event}) => !(videos && event.type === 'wheel' && event.defaultPrevented),
        prevent: (node) => node.matches?.('dialog, .mega-panel'),
      });
      root.dataset.syScrollInstances = '1';
      modalLocked = false;
      syncModalLock();
    } else if (!desktopMotion.matches && lenis) {
      lenis.destroy(); lenis = undefined; modalLocked = false;
      root.dataset.syScrollInstances = '0'; root.dataset.syScrollMode = 'native';
    } else if (!desktopMotion.matches) { root.dataset.syScrollMode = 'native'; }
  }
  desktopMotion.addEventListener('change', syncScrollMode);
  new MutationObserver(syncModalLock).observe(root, {subtree: true, attributes: true, attributeFilter: ['open']});
  syncScrollMode();

  // Homepage section 02 only. A document-wide CSS snap would also affect other
  // anchors and compete with Lenis while it is animating the wheel destination.
  function enableVideoSnap(section) {
    const heading = section.querySelector('.sy-video-header');
    const grid = section.querySelector('.sy-video-grid');
    const featured = section.querySelector('#featured-play');
    const header = document.querySelector('.site-header');
    const bar = document.querySelector('.consult-bar-02');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (!heading || !grid || !featured) return;
    let input = null;
    let lastY = scrollY;
    let timer;
    let touching = false;
    let crossing;
    let lastWheel = 0;

    function cancel() {
      clearTimeout(timer);
      input = null;
      crossing = null;
    }

    function blocked() {
      return reduced.matches || document.hidden || window.visualViewport?.scale > 1 ||
        document.querySelector('dialog[open], .mega-panel[data-open], [data-header-state="menu-open"]');
    }

    // Reserve space for the header even if downward scrolling has hidden it.
    // On stacked layouts the next videos must remain freely scrollable.
    function targetY() {
      const top = header?.getBoundingClientRect().height || 0;
      const bottom = Math.min(innerHeight, bar?.getBoundingClientRect().top || innerHeight);
      const title = heading.getBoundingClientRect();
      const stacked = innerWidth <= 900;
      const end = (stacked ? featured : grid).getBoundingClientRect().bottom;
      const spare = bottom - top - (end - title.top);
      const inset = stacked ? 10 : Math.max(8, spare / 2);
      const bounds = section.getBoundingClientRect();
      const aligned = Math.max(bounds.top, title.top - top - inset);
      // A full-height section should not expose a strip of the next section.
      return Math.round(scrollY + (stacked ? aligned : Math.min(aligned, bounds.bottom - innerHeight)));
    }

    // Only the hero and YouTube form a pair. A new downward gesture at the
    // video section continues into the reviews with ordinary scrolling.
    function stepFromHero(event, direction) {
      if (!event.cancelable || touching || blocked()) return false;
      const now = performance.now();
      const continued = now - lastWheel < 100;
      lastWheel = now;
      if (crossing && now < crossing.until && direction === crossing.direction &&
          (continued || Math.abs(scrollY - crossing.y) > 2)) {
        event.preventDefault();
        return true;
      }
      crossing = null;
      if (section.getBoundingClientRect().bottom <= 0) return false;
      const landing = targetY();
      if (scrollY > landing + 2 || (direction > 0 ? scrollY >= landing - 2 : scrollY <= 2)) return false;
      const y = direction > 0 ? landing : 0;
      event.preventDefault();
      cancel();
      crossing = {direction, y, until: now + 1050};
      if (lenis) {
        lenis.scrollTo(y, {duration: .78, easing: t => (1 - Math.cos(Math.PI * t)) / 2});
      } else {
        window.scrollTo({top: y, behavior: 'smooth'});
      }
      return true;
    }

    function settle() {
      if (!input || touching) return;
      const gesture = input;
      cancel();
      if (blocked()) return;
      const y = targetY();
      const smooth = gesture.wheel && lenis && lenis.isScrolling === 'smooth';
      const projected = smooth ? lenis.targetScroll : scrollY;
      const distance = y - projected;
      const reach = Math.min(210, innerHeight * (innerWidth <= 900 ? .14 : .23));
      // Snap only on approach. The next notch/swipe away must always work,
      // including a slow gesture that starts within the capture range.
      if (Math.abs(distance) > reach || Math.abs(distance) < 2 ||
          Math.abs(gesture.start - y) < 18 ||
          (projected - gesture.start) * (y - gesture.start) <= 0) return;
      if (smooth) {
        lenis.scrollTo(y, {duration: .44, easing: t => 1 - (1 - t) ** 3});
      } else {
        window.scrollTo({top: y, behavior: 'smooth'});
      }
    }

    function schedule(delay) {
      clearTimeout(timer);
      timer = setTimeout(settle, delay);
    }
    function excluded(event) {
      return event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented || event.target.closest?.(
        'input, textarea, select, [contenteditable], dialog, .mega-panel, [data-lenis-prevent], [data-lenis-prevent-wheel]'
      );
    }
    window.addEventListener('wheel', event => {
      if (excluded(event) || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || reduced.matches) {
        cancel();
        return;
      }
      const direction = Math.sign(event.deltaY);
      if (stepFromHero(event, direction)) return;
      if (!input?.wheel || input.direction !== direction) {
        // In native mode the compositor may already have applied this wheel tick.
        input = {wheel: true, start: lenis ? scrollY : lastY, direction};
      }
      // Let Lenis handle the input first. Use its projected end rather than
      // waiting for the long tail of desktop inertia to finish.
      schedule(135);
    }, {passive: false});
    window.addEventListener('touchstart', event => {
      cancel();
      touching = true;
      if (event.touches.length === 1 && !excluded(event) && !reduced.matches) {
        input = {wheel: false, start: scrollY};
      }
    }, {passive: true});
    window.addEventListener('touchend', event => {
      touching = event.touches.length > 0;
      if (input && !touching) schedule(150);
    }, {passive: true});
    window.addEventListener('touchcancel', () => { touching = false; cancel(); }, {passive: true});
    window.addEventListener('scroll', () => {
      lastY = scrollY;
      if (input && !touching && !(input.wheel && lenis)) schedule(130);
    }, {passive: true});
    for (const type of ['keydown', 'pointerdown', 'hashchange', 'pagehide', 'blur', 'resize']) {
      window.addEventListener(type, cancel, {passive: true});
    }
    reduced.addEventListener('change', cancel);
  }
})();
