'use strict';
(() => {
  const hero = document.querySelector('.sy-hero');
  if (!hero) return;
  const scenes = [...hero.querySelectorAll('.sy-scene')];
  const controls = hero.querySelector('.sy-controls');
  const buttons = [...controls.querySelectorAll('[data-slide]')];
  const toggle = controls.querySelector('[data-motion]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = hero.querySelector('.sy-stage');
  const perform = window.createPortraitMotion?.(scenes);
  const delay = 8500;
  let active = 0, paused = reduced.matches, inView = true, timer;
  let start = null;

  // Keep the poster visible until playback starts, including on low-power devices.
  const film = hero.querySelector('video[data-film]');
  const poster = () => film.classList.remove('is-ready');
  film?.addEventListener('playing', () => film.classList.add('is-ready'));
  film?.addEventListener('error', poster);
  // A single forward take. Keep the final frame during the transition.
  film?.addEventListener('ended', () => {
    if (scenes[active].contains(film) && !paused && inView && !document.hidden) show(active + 1);
  });

  function syncFilm(away) {
    if (!film) return;
    const still = reduced.matches || navigator.connection?.saveData;
    if (still || paused || away || !scenes[active].contains(film)) {
      film.pause();
      if (still) poster();
      return;
    }
    if (!film.paused || film.error || film.ended) return;
    film.muted = true;
    if (!film.hasAttribute('src')) film.src = film.dataset.film;
    film.play()?.catch(error => {
      if (error.name !== 'AbortError') poster();
    });
  }

  // Leave off-screen campaign files unfetched until a slide is requested.
  let upcoming;
  function portrait(i) {
    const image=scenes[i]?.querySelector('img[data-portrait]');
    if (!image) return;
    image.src=image.dataset.portrait;
    image.removeAttribute('data-portrait');
  }
  controls.querySelectorAll('[data-slide]').forEach(button=>{
    const prime=()=>portrait(Number(button.dataset.slide)-1);
    button.addEventListener('pointerenter',prime,{once:true});
    button.addEventListener('focus',prime,{once:true});
  });
  function schedule() {
    clearTimeout(upcoming);
    clearTimeout(timer);
    const away = document.hidden || !inView;
    hero.classList.toggle('is-away', away);
    hero.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? '자동 전환과 움직임 재생' : '자동 전환과 움직임 일시정지');
    // A pause or a manual selection while paused must leave all copy readable.
    if (paused || reduced.matches) scenes[active].classList.remove('is-intro');
    stage.setAttribute('aria-live', paused ? 'polite' : 'off');
    perform?.(active, paused || away, reduced.matches);
    syncFilm(away);
    if (!paused && !away && !navigator.connection?.saveData) {
      upcoming=setTimeout(()=>portrait((active+1)%scenes.length), Math.max(delay-3200,0));
    }
    // Fallback timer covers unavailable video and autoplay restrictions.
    if (!paused && !away) timer = setTimeout(() => show(active + 1), delay);
  }

  function show(index) {
    const next = (index + scenes.length) % scenes.length;
    if (next !== active && film && scenes[next].contains(film) && film.hasAttribute('src')) {
      poster();
      film.currentTime = 0;
    }
    active = next;
    portrait(active);
    hero.dataset.scene = String(active + 1);
    scenes.forEach((scene, i) => {
      // Pressing the current dot replays the lettering without restarting the portrait.
      if (i === active && scene.classList.contains('is-intro')) {
        scene.classList.remove('is-intro');
        void scene.offsetWidth;
      }
      scene.classList.toggle('is-intro', i === active && !paused && !reduced.matches);
      scene.classList.toggle('is-active', i === active);
      scene.setAttribute('aria-hidden', String(i !== active));
      if (i === active) buttons[i].setAttribute('aria-current', 'true');
      else buttons[i].removeAttribute('aria-current');
    });
    schedule();
  }

  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === toggle) {
      paused = !paused;
      schedule();
    } else {
      show(button.dataset.slide ? Number(button.dataset.slide) - 1 : active + Number(button.dataset.step));
    }
  });
  controls.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const target = { ArrowLeft:active-1, ArrowRight:active+1, Home:0, End:scenes.length-1 };
    show(target[event.key]);
    buttons[active].focus({preventScroll:true});
  });

  hero.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || controls.contains(event.target)) return;
    start = event.isPrimary ? { x:event.clientX, y:event.clientY } : null;
  });
  hero.addEventListener('pointercancel', () => { start = null; });
  hero.addEventListener('pointerup', event => {
    if (!start) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > 1.6 * Math.abs(dy)) show(active + (dx < 0 ? 1 : -1));
  });

  function depth(x, y) {
    hero.style.setProperty('--shift-x', x.toFixed(2) + 'px');
    hero.style.setProperty('--shift-y', y.toFixed(2) + 'px');
  }
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || paused || reduced.matches || !inView) return;
    depth(14 * (event.clientX / innerWidth - .5), 9 * (event.clientY / innerHeight - .5));
  }, {passive:true});
  hero.addEventListener('pointerleave', () => { if (!paused) depth(0,0); });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    depth(0,0);
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  // The next section slides over the sticky hero without changing its intersection.
  const cover = document.getElementById('philosophy');
  function checkVisibility() {
    const visible = hero.getBoundingClientRect().bottom > 0 &&
      (!cover || cover.getBoundingClientRect().top > innerHeight * .45);
    if (visible === inView) return;
    inView = visible;
    schedule();
  }
  window.addEventListener('scroll', checkVisibility, {passive:true});
  window.addEventListener('resize', checkVisibility);
  controls.hidden = false;
  const initial = Number(new URLSearchParams(location.search).get('slide'));
  // Direct film links open without dissolving through the default portrait.
  if (film && initial === 5) {
    stage.classList.add('opening-film');
    show(initial - 1);
    void stage.offsetWidth;
    stage.classList.remove('opening-film');
  } else {
    show(Number.isInteger(initial) && initial >= 1 && initial <= scenes.length ? initial - 1 : 0);
  }
  checkVisibility();
})();
