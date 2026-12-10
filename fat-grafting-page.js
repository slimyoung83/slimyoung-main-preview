/* Shared fat-grafting menu semantics. All treatment interactions stay in shared-treatment.js. */
(() => {
  document.querySelectorAll('.shared-ui a[aria-current="page"]').forEach(a => {
    if (new URL(a.href).hash) a.removeAttribute('aria-current');
  });
  document.querySelector('.desktop-nav > button[data-menu="2"]')?.setAttribute('data-current-category', 'true');
})();
