// Slider and page motion, built on anime.js. If anime.js is missing or the visitor
// asks for reduced motion, the page stays still and fully visible.
{
  const split = el => {
    const out = [];
    [...el.childNodes].forEach(node => {
      const parts = node.nodeType === 3 ? node.textContent.split(/(\s+)/) : [node];
      const bits = parts.filter(p => p !== '').map(p => {
        if (typeof p === 'string' && !p.trim()) return ' ';
        const mask = document.createElement('span'), inner = document.createElement('span');
        mask.className = 'mask'; inner.append(p); mask.append(inner); out.push(inner);
        return mask;
      });
      if (node.parentNode === el) node.replaceWith(...bits); else el.append(...bits);
    });
    return out;
  };

  // Slider
  const slider = document.querySelector('.slider');
  if (slider) {
    const slides = $$('.slide', slider), dots = $$('.dots button', slider);
    const words = slides.map(s => canMove ? split($('.intro-heading', s)) : []);
    let at = 0, timer = null, held = false, seen = true;
    const HOLD = 6000;
    const enter = (i, way) => {
      const s = slides[i];
      anime({ targets: $('picture img', s), scale: [1.14, 1], duration: HOLD + 1200, easing: 'easeOutQuad' });
      if (!way) return anime({ targets: words[i], translateY: [22, 0], delay: anime.stagger(60), duration: 800, easing: 'easeOutExpo' });
      anime({ targets: $('.intro-lead-in', s), opacity: [0, 1], translateY: [-22, 0], delay: 350, duration: 600, easing: 'easeOutCubic' });
      anime({ targets: words[i], opacity: [0, 1], translateY: [60, 0], rotate: [4, 0], delay: anime.stagger(70, { start: 420 }), duration: 850, easing: 'easeOutExpo' });
      anime({ targets: $('.btn', s), opacity: [0, 1], translateY: [24, 0], delay: 850, duration: 600, easing: 'easeOutBack' });
    };
    const run = () => {
      if (timer) timer.pause();
      dots.forEach(d => d.style.removeProperty('--p'));
      if (!canMove) return;
      const p = { v: 0 };
      timer = anime({ targets: p, v: 1, duration: HOLD, easing: 'linear', update: () => dots[at].style.setProperty('--p', p.v), complete: () => go(at + 1, 1) });
      if (held || !seen) timer.pause();
    };
    const go = (to, way) => {
      to = (to + slides.length) % slides.length;
      if (to === at) return;
      const from = slides[at], next = slides[to];
      slides.forEach(s => { if (s !== from) { s.classList.remove('on'); s.style.cssText = ''; } });
      from.inert = true; next.inert = false;
      next.classList.add('on');
      at = to;
      dots.forEach((d, i) => i === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
      if (!canMove) return from.classList.remove('on');
      from.style.zIndex = 0; next.style.zIndex = 1;
      // The next photo sweeps in behind the arrow edge from the logo
      const shut = way > 0 ? 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%, 100% 50%)' : 'polygon(0% 0%, 0% 0%, 0% 50%, 0% 100%, 0% 100%)';
      const open = way > 0 ? 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, -25% 50%)' : 'polygon(0% 0%, 100% 0%, 125% 50%, 100% 100%, 0% 100%)';
      anime({ targets: next, clipPath: [shut, open], duration: 1000, easing: 'easeInOutCubic', complete: () => { if (slides[at] === next) { from.classList.remove('on'); next.style.clipPath = ''; } } });
      enter(at, way);
      run();
    };
    const hold = on => { held = on; if (timer) on || !seen ? timer.pause() : timer.play(); };
    $('.next', slider).addEventListener('click', () => go(at + 1, 1));
    $('.prev', slider).addEventListener('click', () => go(at - 1, -1));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i, i > at ? 1 : -1)));
    slider.addEventListener('mouseenter', () => hold(true));
    slider.addEventListener('mouseleave', () => hold(false));
    slider.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hold(true); });
    slider.addEventListener('focusout', () => hold(false));
    let x0 = null;
    slider.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) go(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }, { passive: true });
    new IntersectionObserver(l => { seen = l[0].isIntersecting; if (timer) seen && !held ? timer.play() : timer.pause(); }).observe(slider);
    if (canMove) enter(0, 0);
    run();
  }

  // Service pages: the same entrance as the first slide
  const hero = document.querySelector('.hero');
  if (hero && canMove) {
    anime({ targets: $('picture img', hero), scale: [1.12, 1], duration: 7000, easing: 'easeOutQuad' });
    anime({ targets: split($('.intro-heading', hero)), translateY: [22, 0], delay: anime.stagger(60), duration: 800, easing: 'easeOutExpo' });
  }

  // Bar shrink and scroll progress work with or without motion
  const line = document.createElement('i');
  line.className = 'progress-line';
  bar.append(line);
  const timeline = document.querySelector('.timeline');
  const stops = timeline ? [...timeline.children] : [];
  let queued = false;
  const onScroll = () => {
    queued = false;
    const room = document.documentElement.scrollHeight - innerHeight;
    const box = timeline && timeline.getBoundingClientRect();
    const tops = canMove ? stops.map(li => li.getBoundingClientRect().top) : [];
    bar.classList.toggle('navbar-shrink', scrollY > 80);
    line.style.transform = `scaleX(${room > 0 ? scrollY / room : 0})`;
    if (box && canMove) {
      const mark = innerHeight * .62;
      timeline.style.setProperty('--fill', Math.min(100, Math.max(0, (mark - box.top) / box.height * 100)) + '%');
      stops.forEach((li, i) => li.classList.toggle('lit', tops[i] < mark - 20));
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Moving strip: a second, hidden copy makes the loop seamless; it stops under the pointer
  const strip = document.querySelector('.strip');
  if (strip && canMove) {
    const list = $('ul', strip), width = list.scrollWidth;
    const copies = Math.ceil(innerWidth / width);
    for (let i = 0, base = [...list.children]; i < copies; i++) base.forEach(li => {
      const c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      $('a', c).tabIndex = -1;
      list.append(c);
    });
    strip.classList.add('moving');
    const loop = anime({ targets: list, translateX: [0, -width], duration: width * 22, easing: 'linear', loop: true });
    ['mouseenter', 'focusin'].forEach(e => strip.addEventListener(e, loop.pause));
    ['mouseleave', 'focusout'].forEach(e => strip.addEventListener(e, loop.play));
    new IntersectionObserver(l => l[0].isIntersecting ? loop.play() : loop.pause()).observe(strip);
  }

  // Clients: two rows drifting in opposite directions; they stop under the pointer
  const lanes = document.querySelector('.lanes');
  if (lanes && canMove) {
    const rows = $$('ul', lanes).map(row => ({ row, base: [...row.children] }));
    const copy = li => {
      const c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      $('a', c).tabIndex = -1;
      $('img', c).loading = 'eager';
      return c;
    };
    lanes.classList.add('moving');
    let loops = [], seen = false, held = false;
    const drive = () => loops.forEach(l => seen && !held ? l.play() : l.pause());
    const build = () => {
      loops.forEach(l => l.pause());
      loops = rows.map(({ row, base }, i) => {
        [...row.children].slice(base.length).forEach(c => c.remove());
        const width = base.length * base[0].getBoundingClientRect().width, set = base;
        for (let n = Math.ceil(lanes.clientWidth / width); n > 0; n--) row.append(...set.map(copy));
        return anime({ targets: row, translateX: i ? [-width, 0] : [0, -width], duration: width * 27, easing: 'linear', loop: true, autoplay: false });
      });
      drive();
    };
    build();
    let wide = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; build(); } });
    ['mouseenter', 'focusin'].forEach(e => lanes.addEventListener(e, () => { held = true; drive(); }));
    ['mouseleave', 'focusout'].forEach(e => lanes.addEventListener(e, () => { held = false; drive(); }));
    new IntersectionObserver(l => { seen = l[0].isIntersecting; drive(); }).observe(lanes);
  }

  if (canMove) {
    const below = el => el.getBoundingClientRect().top > innerHeight * .95;
    const jobs = new Map();
    const run = el => { const job = jobs.get(el); eye.unobserve(el); jobs.delete(el); if (job) job(); };
    const eye = new IntersectionObserver(list => {
      const seen = list.filter(x => x.isIntersecting).map(x => x.target);
      if (!seen.length) return;
      // A fast scroll can jump past items, so open those above the screen as well
      [...jobs.keys()].filter(el => el.getBoundingClientRect().bottom < 0).forEach(run);
      seen.forEach(run);
    }, { rootMargin: '0px 0px -8% 0px' });
    const when = (el, job) => { jobs.set(el, job); eye.observe(el); };
    const clear = a => a.animatables.forEach(t => ['transform', 'opacity', 'clip-path'].forEach(p => t.target.style.removeProperty(p)));
    const reveal = (els, from, opts = {}) => els.filter(below).forEach((el, i) => {
      anime.set(el, { opacity: 0 });
      when(el, () => anime({ targets: el, opacity: [0, 1], ...from, delay: (opts.gap || 0) * (i % (opts.per || 1)), duration: opts.time || 750, easing: opts.ease || 'easeOutExpo', complete: clear }));
    });

    // Section headings rise out of a mask
    $$('.section-heading').filter(below).forEach(h => {
      const words = split(h);
      anime.set(words, { translateY: '115%' });
      when(h, () => anime({ targets: words, translateY: '0%', delay: anime.stagger(80), duration: 900, easing: 'easeOutExpo' }));
    });
    reveal($$('.section-subheading'), { translateY: [18, 0] });

    // Services: disc pops, wrench turns, gears spin up, cart rolls in
    const act = { wrench: { rotate: [-120, 0] }, gears: { rotate: [-270, 0] }, 'shopping-cart': { translateX: [-90, 0] } };
    $$('.service').filter(below).forEach((s, i) => {
      const disc = $('.disc', s), icon = $('.fa-stack .fa:not(.disc)', s), rest = [...s.children].slice(1);
      const kind = Object.keys(act).find(k => icon.classList.contains('fa-' + k));
      anime.set([disc, icon, ...rest], { opacity: 0 });
      when(s, () => {
        const d = innerWidth > 767 ? i % 3 * 160 : 0;
        anime({ targets: disc, opacity: [0, 1], scale: [0, 1], delay: d, duration: 900, easing: 'easeOutElastic(1, .6)', complete: clear });
        anime({ targets: icon, opacity: [0, 1], ...act[kind], delay: d + 220, duration: 1100, easing: 'easeOutBack', complete: clear });
        anime({ targets: rest, opacity: [0, 1], translateY: [26, 0], delay: anime.stagger(90, { start: d + 320 }), duration: 650, easing: 'easeOutCubic', complete: clear });
      });
      s.addEventListener('mouseenter', () => { if (kind !== 'shopping-cart') anime({ targets: icon, rotate: [0, kind === 'gears' ? 180 : -30, kind === 'gears' ? 360 : 0], duration: 900, easing: 'easeInOutSine', complete: clear }); });
    });

    // Cards lift in, photos open behind the arrow edge
    const shut = 'polygon(0% 0%, 0% 0%, 0% 50%, 0% 100%, 0% 100%)', open = 'polygon(0% 0%, 100% 0%, 130% 50%, 100% 100%, 0% 100%)';
    $$('.portfolio-item, .ask-item').filter(below).forEach((c, i) => {
      const face = $('.upcard', c), photo = $('.portfolio-link img', c);
      anime.set(face, { opacity: 0 });
      if (photo) photo.style.clipPath = shut;
      when(c, () => {
        const d = innerWidth > 767 ? (i % 3) * 120 : 0;
        anime({ targets: face, opacity: [0, 1], translateY: [50, 0], delay: d, duration: 800, easing: 'easeOutExpo', complete: clear });
        if (photo) anime({ targets: photo, clipPath: [shut, open], delay: d + 120, duration: 900, easing: 'easeInOutCubic', complete: clear });
      });
    });

    // Timeline: photos pop on the line, text slides out from it
    stops.filter(below).forEach(li => {
      const pic = $('.timeline-image', li), text = $('.timeline-panel', li);
      const side = innerWidth > 767 && !li.classList.contains('timeline-inverted') ? 1 : -1;
      anime.set([pic, text].filter(Boolean), { opacity: 0 });
      when(li, () => {
        anime({ targets: pic, opacity: [0, 1], scale: [.3, 1], rotate: [side * -40, 0], duration: 1000, easing: 'easeOutElastic(1, .7)', complete: clear });
        if (text) anime({ targets: text, opacity: [0, 1], translateX: [side * 60, 0], delay: 180, duration: 800, easing: 'easeOutExpo', complete: clear });
      });
    });

    reveal($$('.team-member'), { translateY: [40, 0], scale: [.85, 1] }, { gap: 150, per: 2, time: 900, ease: 'easeOutBack' });
    reveal($$('.signs.big li'), { translateX: [-24, 0] }, { gap: 70, per: 5 });
    reveal($$('.arrow-pic'), { translateX: [-70, 0] }, { gap: 170, per: 3, time: 900 });
    reveal($$('.shot'), { clipPath: [shut, open] }, { time: 900, ease: 'easeInOutCubic' });
    reveal($$('.lanes, .sendbox'), { translateY: [34, 0] });
    reveal($$('.faq details'), { translateY: [30, 0] }, { gap: 70, per: 7 });
    reveal($$('#contact .form-group, #contact .btn-xl, #contact .form-note'), { translateY: [34, 0] }, { gap: 80, per: 6 });
  }

  // Ring that trails a real mouse or trackpad, on any device; touch and pen never show it
  if (canMove) {
    const ring = document.createElement('div');
    ring.className = 'ring';
    ring.setAttribute('aria-hidden', 'true');
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0, then = 0;
    const step = now => {
      const pull = 1 - Math.pow(.82, Math.min(now - then, 50) / 16.7);
      then = now;
      x += (tx - x) * pull; y += (ty - y) * pull;
      const there = Math.abs(tx - x) + Math.abs(ty - y) < .2;
      ring.style.transform = `translate3d(${x}px,${y}px,0)`;
      frame = there ? 0 : requestAnimationFrame(step);
    };
    const hide = () => ring.classList.remove('on');
    addEventListener('pointermove', e => {
      // Typing fields and open popups go without the ring
      const on = e.target instanceof Element ? e.target : document.body;
      if (e.pointerType !== 'mouse' || on.closest('input, textarea, dialog')) return hide();
      if (!ring.isConnected) document.body.append(ring);
      tx = e.clientX; ty = e.clientY;
      if (!ring.classList.contains('on')) { x = tx; y = ty; ring.classList.add('on'); }
      ring.classList.toggle('link', Boolean(on.closest('a[href], button, summary, select, label[for]')));
      if (!frame) { then = performance.now(); frame = requestAnimationFrame(step); }
    }, { passive: true });
    addEventListener('pointerdown', e => e.pointerType === 'mouse' ? ring.classList.add('down') : hide(), { passive: true });
    for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => ring.classList.remove('down'), { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    addEventListener('blur', hide);
  }
}
