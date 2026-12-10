/* Shared desktop wheel behavior. Same approved main sensitivity on every page. */
(() => {
  if (window.SLIMYOUNG_SMOOTH_SCROLL) return;
  window.SLIMYOUNG_SMOOTH_SCROLL = Object.freeze({version: '1.3.27'});
  const root = document.documentElement;
  root.dataset.syScrollVersion = '1.3.27';
  root.dataset.syScrollInstances = '0';
  if (!window.Lenis) { root.dataset.syScrollMode = 'native-fallback'; return; }
  const desktopMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let lenis, modalLocked = false;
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
})();
