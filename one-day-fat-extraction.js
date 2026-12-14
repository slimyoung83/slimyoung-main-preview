/* Category semantics only. Interactions use the existing shared engines. */
(() => {
  document.querySelectorAll('.shared-ui a[aria-current="page"]').forEach(a => {
    if (new URL(a.href).hash) a.removeAttribute('aria-current');
  });
  document.querySelector('.desktop-nav > button[data-menu="3"]')?.setAttribute('data-current-category', 'true');
})();
