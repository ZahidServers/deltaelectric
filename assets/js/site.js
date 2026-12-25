// Mobile menu
const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

// Animation uses anime.js. Without it, or with reduced motion, everything simply shows.
const canMove = window.anime && !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canMove) {
  anime({ targets: '.hero h1, .hero p, .hero .row, .page h1, .page p', translateX: [-28, 0], delay: anime.stagger(90), duration: 650, easing: 'easeOutCubic' });
  anime({ targets: '.hero img', scale: [1.06, 1], duration: 1400, easing: 'easeOutCubic' });
  // Reveal groups below the first screen as they scroll in
  const seen = new IntersectionObserver(entries => {
    const targets = entries.filter(x => x.isIntersecting).map(x => x.target);
    targets.forEach(t => seen.unobserve(t));
    if (targets.length) anime({
      targets, opacity: [0, 1], translateY: [24, 0], delay: anime.stagger(80), duration: 550, easing: 'easeOutCubic',
      complete: () => targets.forEach(t => { t.style.transform = ''; t.style.opacity = ''; })
    });
  });
  document.querySelectorAll('.three > div, .shots > li, .goods > li, .years > li, .people > li, .clients img').forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.style.opacity = 0; seen.observe(el); }
  });
}

// Product and service popups. Each has its own address, such as retail.html#bilge-alarm
const cards = [...document.querySelectorAll('.card')];
const setHash = id => history.replaceState(null, '', id ? '#' + id : location.pathname + location.search);
function openCard(card) {
  const box = card.querySelector('dialog');
  if (box.open) return;
  card.style.opacity = card.style.transform = '';
  box.showModal();
  box.scrollTop = 0;
  setHash(card.id);
  if (canMove) {
    anime({ targets: box, opacity: [0, 1], translateY: [30, 0], duration: 320, easing: 'easeOutCubic' });
    anime({ targets: box.querySelectorAll('.info > *'), opacity: [0, 1], translateX: [16, 0], delay: anime.stagger(45, { start: 100 }), duration: 320, easing: 'easeOutCubic' });
  }
}
cards.forEach(card => {
  const box = card.querySelector('dialog');
  card.querySelectorAll('.open').forEach(b => b.addEventListener('click', () => openCard(card)));
  box.addEventListener('close', () => { if (!document.querySelector('dialog[open]')) setHash(''); });
  box.addEventListener('click', e => {
    const step = e.target.closest('[data-step]');
    if (step) {
      const shown = cards.filter(c => !c.hidden);
      box.close();
      openCard(shown[(shown.indexOf(card) + Number(step.dataset.step) + shown.length) % shown.length]);
    } else if (e.target === box || e.target.closest('.close')) box.close();
  });
});
function openFromHash() {
  const card = cards.find(c => '#' + c.id === location.hash);
  if (!card) return;
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  card.hidden = false;
  card.scrollIntoView({ block: 'center' });
  openCard(card);
}

// Product search and type filter
const search = document.getElementById('search');
if (search) {
  const type = document.getElementById('type');
  const count = document.getElementById('count');
  const wanted = new URLSearchParams(location.search).get('type');
  if ([...type.options].some(o => o.value === wanted)) type.value = wanted;
  const filter = () => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const card of cards) {
      const text = card.textContent.toLowerCase();
      card.hidden = !((!type.value || card.dataset.type === type.value) && words.every(w => text.includes(w)));
      if (!card.hidden) n++;
    }
    count.textContent = n ? `${n} product${n === 1 ? '' : 's'}`
      : 'Nothing matches. Call us with the part number and we will check for you.';
  };
  search.addEventListener('input', filter);
  type.addEventListener('change', filter);
  filter();
}
openFromHash();
addEventListener('hashchange', openFromHash);
