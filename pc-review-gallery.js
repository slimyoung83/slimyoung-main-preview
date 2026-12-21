/* Section 03 only. Use the approved concept images on local and public test hosts. */
(function renderGallery() {
  'use strict';
  // Admin data is loaded by deferred scripts. Wait for the selected market
  // before drawing the masonry so hidden photos never appear during startup.
  const admin = location.pathname.includes('/admin/');
  if (admin && document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderGallery, {once: true});
    return;
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const preview = location.hostname === 'slimyoung83.github.io' && location.pathname.startsWith('/slimyoung-main-preview/');
  if (!local && !preview) return;
  const section = document.querySelector('#reviews');
  if (!section || section.classList.contains('pc-gallery-mode')) return;
  const source = window.SYSelfie;
  const items = !source || (admin && !window.getDemoSelfies) ? [] :
    source.getItems().filter(item => item.main && item.src);
  if (!items.length) {
    section.hidden = true;
    return;
  }

  const lang = source.language();
  const labels = {
    ko: ['셀피후기 더 보기', '예시 글 읽기', '사진 크게 보기', '이전 사진', '다음 사진', '닫기'],
    ja: ['自撮りレビューをもっと見る', 'サンプルを読む', '写真を拡大', '前の写真', '次の写真', '閉じる'],
    zh: ['查看更多自拍评价', '阅读示例', '查看大图', '上一张', '下一张', '关闭'],
    en: ['View more selfie reviews', 'Read example', 'Enlarge photo', 'Previous photo', 'Next photo', 'Close']
  }[lang];
  const board = new URL('selfie-review.html', location.href);
  if (admin) board.searchParams.set('lang', lang);

  const create = (tag, name, parent) => {
    const node = document.createElement(tag);
    node.className = name;
    parent.append(node);
    return node;
  };
  const head = section.querySelector('.section-head');
  const title = create('h2', 'pc-gallery-title', head.querySelector('div'));
  title.id = 'pc-review-heading';
  title.append('Selfie ');
  create('em', '', title).textContent = 'Review';
  const sampleNote = {
    ko:'화면 예시입니다. 실제 환자의 사진이나 후기가 아닙니다.',
    ja:'掲載写真と文章は見本です。実際の患者様の体験談ではありません。',
    zh:'图片与文字仅作示例，非真实患者照片或评价。',
    en:'Sample photos and text only. No patient photos or reviews.'
  }[lang] || 'Sample photos only';
  create('p', 'pc-sample-note', head.querySelector('div')).textContent = sampleNote;
  section.classList.add('pc-gallery-mode');
  section.setAttribute('aria-labelledby', title.id);

  const more = create('a', 'pc-gallery-more', head);
  more.textContent = 'View More';
  more.href = board.href;
  more.setAttribute('aria-label', labels[0]);

  // Keep the DOM, keyboard and viewer in reading order. Reserve space even for lazy images.
  const grid = create('div', 'pc-gallery', section);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [];
  function layout() {
    const css = getComputedStyle(grid);
    const count = Number(css.getPropertyValue('--columns')) || 2;
    const gap = parseFloat(css.columnGap) || 0;
    const width = (grid.getBoundingClientRect().width - gap * (count - 1)) / count;
    if (width <= 0) return;
    const heights = Array(count).fill(0);
    for (const card of cards) {
      const col = heights.indexOf(Math.min(...heights));
      const height = width * card.ratio;
      const style = card.button.style;
      style.width = width + 'px';
      style.height = height + 'px';
      style.left = col * (width + gap) + 'px';
      style.top = heights[col] + 'px';
      heights[col] += height + gap;
    }
    grid.style.height = Math.max(0, Math.max(...heights) - gap) + 'px';
  }

  // Share a single cadence across observer batches. Leave the layout and tab order intact.
  const waiting = new Set();
  let reveal, timer;
  function showCard(button) {
    waiting.delete(button);
    reveal?.unobserve(button);
    button.style.opacity = '';
    button.style.pointerEvents = '';
  }
  function revealNext() {
    timer = null;
    for (const button of waiting) {
      const rect = button.getBoundingClientRect();
      showCard(button);
      if (rect.top < 0 || !button.isConnected) continue;
      const rise = Math.min(128, Math.round(rect.height * .45));
      button.animate([{opacity: 0, transform: 'translateY(' + rise + 'px)'}, {opacity: 1, transform: 'none'}],
        {duration: 590, easing: 'cubic-bezier(.2,.7,.2,1)'});
      timer = setTimeout(revealNext, Math.min(275, 1900 / Math.max(1, waiting.size)));
      break;
    }
  }
  function observeCards() {
    reveal?.disconnect();
    if (reduced.matches) return;
    const bar = document.querySelector('.consult-bar-02')?.getBoundingClientRect();
    const inset = bar?.height ? Math.min(innerHeight * .5, innerHeight - bar.top) : 0;
    reveal = new IntersectionObserver(entries => {
      for (const {target, isIntersecting, boundingClientRect} of entries) {
        if (!target.style.opacity) continue;
        if (boundingClientRect.top < 0) showCard(target);
        else if (isIntersecting) waiting.add(target);
        else waiting.delete(target);
      }
      if (!timer) revealNext();
    }, {rootMargin: '0px 0px -' + Math.max(0, Math.round(inset)) + 'px 0px'});
    for (const {button} of cards) if (button.style.opacity) reveal.observe(button);
  }
  for (const item of items) {
    const button = create('button', 'pc-gallery-card', grid);
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', item.alt + ' · ' + labels[2]);
    const image = create('img', '', button);
    image.alt = item.alt || '';
    image.loading = 'lazy';
    image.decoding = 'async';
    if (item.width && item.height) {
      image.width = item.width;
      image.height = item.height;
    }
    const card = {button, image, id: item.id, src: item.src, ratio: item.height / item.width || 1};
    cards.push(card);
    image.addEventListener('load', () => {
      const ratio = image.naturalHeight / image.naturalWidth;
      if (Math.abs(ratio - card.ratio) < .002) return;
      card.ratio = ratio;
      layout();
    }, {once: true});
    image.addEventListener('error', () => {
      if (image.getAttribute('src') === item.src) removeCard(card);
      else image.src = item.src;
    });
    image.src = item.thumb || item.src;
    button.addEventListener('click', () => openPhoto(card, button));
  }
  layout();
  if (!reduced.matches && 'IntersectionObserver' in window && grid.animate) {
    for (const {button} of cards) {
      button.style.opacity = '0';
      button.style.pointerEvents = 'none';
    }
    grid.addEventListener('focusin', ({target}) => {
      showCard(target);
      target.getAnimations().forEach(animation => animation.cancel());
    });
    observeCards();
    window.addEventListener('resize', observeCards, {passive: true});
    reduced.addEventListener('change', () => {
      if (!reduced.matches) return;
      clearTimeout(timer);
      reveal.disconnect();
      for (const {button} of cards) {
        showCard(button);
        button.getAnimations().forEach(animation => animation.cancel());
      }
    });
  }
  if ('ResizeObserver' in window) {
    let lastWidth = 0;
    new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === lastWidth) return;
      lastWidth = entry.contentRect.width;
      requestAnimationFrame(layout);
    }).observe(grid);
  }
  window.addEventListener('resize', layout, {passive: true});

  // A native modal keeps the fixed reservation bar behind the viewer and traps focus.
  const dialog = create('dialog', 'pc-review-viewer', document.body);
  dialog.setAttribute('aria-label', sampleNote + ' · ' + labels[2]);
  dialog.setAttribute('data-lenis-prevent', '');
  dialog.innerHTML = [
    '<button type="button" class="rv-close" autofocus aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>',
    '<button type="button" class="rv-prev" aria-label="이전 사진"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3l-9 9 9 9"/></svg></button>',
    '<img class="rv-photo" alt="" draggable="false">',
    '<button type="button" class="rv-next" aria-label="다음 사진"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3l9 9-9 9"/></svg></button>',
    '<div class="rv-count" aria-live="polite" aria-atomic="true"><b></b> / <span></span></div>'
  ].join('');
  const photo = dialog.querySelector('.rv-photo');
  const prev = dialog.querySelector('.rv-prev');
  const next = dialog.querySelector('.rv-next');
  const count = dialog.querySelector('.rv-count');
  prev.setAttribute('aria-label', labels[3]);
  next.setAttribute('aria-label', labels[4]);
  dialog.querySelector('.rv-close').setAttribute('aria-label', labels[5]);
  const read = create('a', 'rv-read', dialog);
  read.textContent = labels[1];
  let current, opener, animation, startTouch;
  let closing = false;
  const twoDigits = value => String(value).padStart(2, '0');
  function updateCount() {
    const number = cards.indexOf(current) + 1;
    count.firstElementChild.textContent = twoDigits(number);
    count.lastElementChild.textContent = twoDigits(cards.length);
    prev.hidden = next.hidden = cards.length < 2;
  }
  function removeCard(card) {
    const index = cards.indexOf(card);
    if (index < 0) return;
    showCard(card.button);
    card.button.remove();
    cards.splice(index, 1);
    layout();
    if (!cards.length) {
      section.hidden = true;
      if (dialog.open) dialog.close();
    } else if (dialog.open) {
      if (card === current) display(cards[index % cards.length], 1);
      else updateCount();
    }
  }
  function animatePhoto(frames, duration) {
    animation?.cancel();
    if (reduced.matches || !photo.animate) return;
    animation = photo.animate(frames, {duration, easing: 'cubic-bezier(.2,.75,.22,1)'});
    return animation;
  }
  function display(card, direction) {
    current = card;
    const destination = new URL(board);
    destination.searchParams.set('review', card.id);
    read.href = destination.href;
    photo.alt = card.image.alt;
    photo.style.setProperty('--ratio', 1 / card.ratio);
    // Render the available thumbnail immediately. Never let a late download replace a newer selection.
    photo.src = card.image.src;
    const original = new Image();
    original.src = card.src;
    original.decode().then(() => {
      if (dialog.open && !closing && card === current) photo.src = original.src;
    }).catch(() => { /* The thumbnail remains available when the original is offline. */ });
    updateCount();
    if (direction) {
      animatePhoto([{opacity: .3, transform: 'translateX(' + direction * 30 + 'px)'}, {opacity: 1, transform: 'none'}], 275);
    }
  }
  // The thumbnail and enlarged photograph have the same ratio, so one scale is enough.
  function thumbnailTransform() {
    const from = current.button.getBoundingClientRect();
    const to = photo.getBoundingClientRect();
    if (!from.width || !to.width || from.bottom < 0 || from.top > innerHeight) return 'scale(.95)';
    const x = from.x - to.x + (from.width - to.width) / 2;
    const y = from.y - to.y + (from.height - to.height) / 2;
    return 'translate(' + x + 'px,' + y + 'px) scale(' + from.width / to.width + ')';
  }
  function openPhoto(card, source) {
    if (!card || dialog.open) return;
    opener = source;
    display(card);
    if (innerWidth > document.documentElement.clientWidth) document.documentElement.classList.add('pc-review-gutter');
    dialog.showModal();
    document.documentElement.classList.add('pc-review-open');
    animatePhoto([{opacity: .55, transform: thumbnailTransform()}, {opacity: 1, transform: 'none'}], 390);
  }
  function move(step) {
    if (!dialog.open || closing || cards.length < 2) return;
    display(cards[(cards.indexOf(current) + step + cards.length) % cards.length], step);
  }
  function closePhoto() {
    if (!dialog.open || closing) return;
    closing = true;
    dialog.classList.add('rv-leaving');
    animation?.cancel();
    const end = current.button === opener ? thumbnailTransform() : 'scale(.96)';
    const exit = animatePhoto([{opacity: 1, transform: 'none'}, {opacity: 0, transform: end}], 205);
    if (exit) exit.finished.then(() => dialog.close(), () => dialog.close());
    else dialog.close();
  }
  dialog.addEventListener('close', () => {
    closing = false;
    startTouch = null;
    document.documentElement.classList.remove('pc-review-open', 'pc-review-gutter');
    dialog.classList.remove('rv-leaving');
    photo.removeAttribute('src');
    (opener?.isConnected ? opener : more).focus({preventScroll: true});
  });
  photo.addEventListener('error', () => {
    if (!dialog.open || !photo.hasAttribute('src')) return;
    if (photo.getAttribute('src') === current.src) removeCard(current);
    else photo.src = current.src;
  });
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dialog.querySelector('.rv-close').addEventListener('click', closePhoto);
  dialog.addEventListener('click', event => { if (event.target === dialog) closePhoto(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); closePhoto(); });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    event.stopPropagation();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  dialog.addEventListener('touchstart', event => {
    startTouch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  dialog.addEventListener('touchcancel', () => { startTouch = null; });
  dialog.addEventListener('touchend', event => {
    if (!startTouch) return;
    const dx = event.changedTouches[0].clientX - startTouch.clientX;
    const dy = event.changedTouches[0].clientY - startTouch.clientY;
    startTouch = null;
    // A fast swipe can suppress the browser's next synthetic click. Consume a single
    // deliberate tap here, without also triggering the control's normal click twice.
    const control = event.target.closest('button');
    if (control && event.cancelable && Math.hypot(dx, dy) < 12) {
      event.preventDefault();
      control.click();
    } else if (event.target === photo && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (event.cancelable) event.preventDefault();
      move(dx < 0 ? 1 : -1);
    }
  }, {passive: false});
})();
