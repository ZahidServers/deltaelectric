const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const canMove = Boolean(window.anime) && !matchMedia('(prefers-reduced-motion: reduce)').matches;

// Navigation: side menu on phones, dropdown on desktop, current section highlighted
const bar = $('#mainNav'), menu = $('#menu'), opener = $('.navbar-toggler'), drop = $('.dropdown');
let shade;
function setMenu(open) {
  menu.classList.toggle('open', open);
  opener.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
  shade?.remove();
  if (!open) return;
  shade = document.createElement('div');
  shade.className = 'shade';
  shade.addEventListener('click', () => setMenu(false));
  document.body.append(shade);
  $('.menu-close').focus();
}
function setDrop(open) {
  drop.classList.toggle('show', open);
  $('.dropdown-menu', drop).classList.toggle('show', open);
  $('.dropdown-toggle', drop).setAttribute('aria-expanded', open);
}
opener.addEventListener('click', () => setMenu(true));
$('.menu-close').addEventListener('click', () => { setMenu(false); opener.focus(); });
menu.addEventListener('click', e => { if (e.target.closest('a')) { setMenu(false); setDrop(false); } });
$('.dropdown-toggle', drop).addEventListener('click', () => setDrop(!drop.classList.contains('show')));
document.addEventListener('click', e => { if (!drop.contains(e.target)) setDrop(false); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  setDrop(false);
  if (menu.classList.contains('open')) { setMenu(false); opener.focus(); }
});
const sectionLinks = $$('.nav-link[href^="#"]').map(a => [a, $(a.getAttribute('href'))]).filter(x => x[1]);
if (sectionLinks.length) {
  const spy = new IntersectionObserver(list => list.forEach(x => {
    const link = sectionLinks.find(l => l[1] === x.target)[0];
    link.classList.toggle('active', x.isIntersecting);
  }), { rootMargin: '-45% 0px -50% 0px' });
  sectionLinks.forEach(l => spy.observe(l[1]));
}

// Years of experience keep themselves up to date
$$('[data-since]').forEach(s => { s.textContent = new Date().getFullYear() - s.dataset.since; });

// Contact form: the site has no server, so the message is handed to WhatsApp
const form = $('#contactForm');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const v = id => document.getElementById(id).value.trim();
  const text = [v('message'), '', 'Name: ' + v('name'), 'Phone: ' + v('phone'), v('email') && 'Email: ' + v('email')].filter(x => x !== false && x !== undefined).join('\n').trim();
  window.open(form.action + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  $('#sent').textContent = 'WhatsApp should now be open with your message. Press send there to reach us. If it did not open, call 080 4808 7518.';
});

// Popups. Each has its own address, such as /retail#bilge-alarm
const cards = $$('.portfolio-item');
const setHash = id => history.replaceState(null, '', id ? '#' + id : location.pathname + location.search);
function openCard(card, way = 0) {
  const box = $('dialog', card);
  if (box.open) return;
  box.showModal();
  box.scrollTop = 0;
  setHash(card.id);
  if (!canMove) return;
  anime({ targets: box, opacity: [0, 1], translateX: [way * 70, 0], translateY: [way ? 0 : 50, 0], scale: [.95, 1], duration: 450, easing: 'easeOutExpo' });
  anime({ targets: $('.popup-photo', box), clipPath: ['polygon(0% 0%, 0% 0%, 0% 50%, 0% 100%, 0% 100%)', 'polygon(0% 0%, 100% 0%, 130% 50%, 100% 100%, 0% 100%)'], delay: 90, duration: 700, easing: 'easeInOutCubic' });
  anime({ targets: $$('h2, .item-intro, .info tr, .info li, .info > p, .acts > *', box), opacity: [0, 1], translateY: [14, 0], delay: anime.stagger(40, { start: 140 }), duration: 380, easing: 'easeOutCubic' });
}
cards.forEach(card => {
  const box = $('dialog', card);
  $('.portfolio-link', card).addEventListener('click', () => openCard(card));
  box.addEventListener('close', () => { if (!$('dialog[open]')) setHash(''); });
  box.addEventListener('click', e => {
    const step = e.target.closest('[data-step]');
    if (step) {
      const shown = cards.filter(c => !c.hidden), way = Number(step.dataset.step);
      box.close();
      openCard(shown[(shown.indexOf(card) + way + shown.length) % shown.length], way);
    } else if (e.target === box || e.target.closest('[data-close]')) {
      const r = box.getBoundingClientRect();
      const inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
      if (e.target !== box || !inside) box.close();
    }
  });
});
function openFromHash() {
  const card = cards.find(c => '#' + c.id === location.hash);
  if (!card) return;
  $$('dialog[open]').forEach(d => d.close());
  card.hidden = false;
  card.scrollIntoView({ block: 'center', behavior: 'instant' });
  openCard(card);
}

// Product search and type filter
const search = $('#search');
if (search) {
  const type = $('#type'), count = $('#count');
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
    count.textContent = n ? `${n} product${n === 1 ? '' : 's'}` : 'Nothing matches. Call or WhatsApp us the part number and we will check for you.';
  };
  search.addEventListener('input', filter);
  type.addEventListener('change', () => {
    filter();
    if (canMove) anime({ targets: cards.filter(c => !c.hidden).slice(0, 9).map(c => $('.upcard', c)), translateY: [26, 0], scale: [.96, 1], delay: anime.stagger(45), duration: 480, easing: 'easeOutCubic', complete: a => a.animatables.forEach(t => t.target.style.removeProperty('transform')) });
  });
  filter();
}
openFromHash();
addEventListener('hashchange', openFromHash);

// Going to the top of the home page leaves a plain / in the address bar
addEventListener('hashchange', () => { if (location.hash === '#page-top') history.replaceState(null, '', location.pathname + location.search); });

// The map behind the contact form loads only when that section is close
const contact = $('section#contact');
if (contact) new IntersectionObserver((l, o) => { if (l.some(x => x.isIntersecting)) { contact.classList.add('near'); o.disconnect(); } }, { rootMargin: '900px' }).observe(contact);

// A link from another page jumps straight to its section; smooth scrolling starts once the page has settled
addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('smooth'), 300));
