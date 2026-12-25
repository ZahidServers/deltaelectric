// Set the WhatsApp number here with country code and no spaces, such as 919800000000.
// The WhatsApp button and links stay hidden while this is empty.
const WHATSAPP = '919820629644';

{
  const root = new URL('../../', document.currentScript.src).href;
  const PHONE = '080 4808 7518';
  const phoneLink = { text: 'Call ' + PHONE, href: 'tel:+918048087518' };
  const waLink = WHATSAPP && { text: 'Message us on WhatsApp', href: 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hello Delta Electric, I have an enquiry.') };
  const reach = [phoneLink, waLink].filter(Boolean);
  const page = (text, path) => ({ text, href: root + path });

  // Buttons
  const dock = document.createElement('div');
  dock.className = 'float';
  dock.innerHTML = '<button type="button" aria-label="Ask a question" aria-expanded="false" aria-controls="chat"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v12H10l-5 4v-4H4z"/><path d="M8 8.5h8M8 12h5" stroke-linecap="round"/></svg></button>';
  if (waLink) {
    const a = document.createElement('a');
    a.className = 'wa'; a.href = waLink.href; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', 'Message us on WhatsApp');
    a.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3.5 20.5l1.3-4.4A8.8 8.8 0 1 1 8 19.3z" stroke-linejoin="round"/><path d="M9 7.6c-1.6 1.2-.4 4 1.3 5.7s4.5 2.9 5.7 1.3l-1.9-1.5-1.2.8c-1-.4-1.9-1.3-2.3-2.3l.8-1.2z" fill="currentColor" stroke="none"/></svg>';
    dock.prepend(a);
  }
  document.body.append(dock);

  // Panel
  const box = document.createElement('section');
  box.id = 'chat'; box.className = 'chat'; box.hidden = true;
  box.setAttribute('aria-label', 'Ask Delta Electric');
  box.innerHTML = '<header><h2>Ask Delta Electric</h2><button type="button" aria-label="Close chat">×</button></header><div class="log" role="log"></div><div class="asks"></div><form><input id="ask" aria-label="Your question" placeholder="Part, model or question" autocomplete="off" required><button class="btn btn-primary" type="submit">Ask</button></form>';
  document.body.append(box);
  const log = box.querySelector('.log'), input = box.querySelector('input'), toggle = dock.querySelector('button');

  function say(text, links = [], mine = false) {
    const m = document.createElement('div');
    if (mine) m.className = 'me';
    m.append(text);
    for (const l of links) {
      const a = document.createElement('a');
      a.textContent = l.text; a.href = l.href;
      if (l.href.startsWith('https://wa.me')) { a.target = '_blank'; a.rel = 'noopener'; }
      m.append(a);
    }
    log.append(m);
    log.scrollTop = log.scrollHeight;
  }

  // The catalogue is read from the site's own pages, so answers always match them
  let catalogue;
  const load = () => catalogue ??= Promise.all(['retail.html', 'repair.html', 'manufacture.html'].map(async file => {
    const res = await fetch(root + file);
    if (!res.ok) throw new Error(file);
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    return [...doc.querySelectorAll('.portfolio-item')].map(c => ({
      file, name: c.querySelector('.portfolio-caption h2').textContent.trim(),
      kind: c.querySelector('.kind').textContent,
      price: c.querySelector('.price')?.textContent,
      more: c.querySelector('.info').textContent + ' ' + (c.dataset.type || ''),
      href: file + '#' + c.id
    }));
  })).then(x => x.flat()).catch(err => { catalogue = undefined; throw err; });

  const words = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).map(w => w.length > 2 ? w.replace(/s$/, '') : w);
  const skip = new Set(words('a an the i we you your my me is are do does can could would have has need want looking for of to in on and or with what which how much price cost rate any some please it this that get buy sell available stock hello hi new sir'));
  const fixing = /\b(repair\w*|rewind\w*|fix\w*|broken|fault\w*|not working|burnt|service|servicing)\b/i;
  const making = /\b(make|made|manufactur\w*|custom\w*|build|built|fabricat\w*)\b/i;

  function find(list, q) {
    let want = words(q).filter(w => !skip.has(w));
    const item = want.filter(w => !fixing.test(w));
    if (item.length) want = item;
    if (!want.length) return [];
    if (fixing.test(q)) list = list.filter(c => c.file === 'repair.html');
    const hit = (text, w) => words(text).some(x => x === w || (w.length > 3 && x.startsWith(w)));
    return list.map(c => {
      let s = 0;
      for (const w of want) s += hit(c.name, w) ? 4 : hit(c.kind, w) ? 2 : hit(c.more, w) ? 1 : 0;
      if (s && fixing.test(q) && c.file === 'repair.html') s += 4;
      if (s && making.test(q) && c.file === 'manufacture.html') s += 4;
      return { c, s };
    }).filter(x => x.s > 1).sort((a, b) => b.s - a.s).filter((x, i, a) => x.s >= a[0].s / 2).slice(0, 4).map(x => x.c);
  }

  const fixed = [
    [/^\s*(hi|hello|hey|salaam|salam|namaste|good (morning|afternoon|evening))\b[\s!.]*$/i, () => say('Hello. Tell me the part, model number or repair you need.')],
    [/\b(clients?|customers?|worked (with|for)|work (with|for))\b(?!\s+(care|support|service))/i, () => say('Our clients include 20 shipping and offshore companies: HAL Offshore, Maersk, MSC, CMA CGM, Milaha, Hapag-Lloyd, Ocean Network Express (ONE), COSCO Shipping Lines, X-Press Feeders, Unifeeder (DP World), Evergreen, OOCL, ZIM, HMM, SAFEEN Feeders, Global Feeder Shipping (GFS), Transworld (Shreyas Shipping), CULines, Samudera Shipping Line and RCL.', [page('Our clients', 'index.html#clients')])],
    [/\b(plcs?|allen.?bradley|mitsubishi)\b/i, () => say('Yes, we program Siemens, Allen-Bradley, Mitsubishi and Delta Electronics PLCs. Please send the make and model.', [page('PLC programming', 'manufacture.html#plc-programming'), ...reach])],
    [/\b(stm32\w*|atmega\w*|pic|avr (chips?|microcontrollers?))\b/i, () => say('Yes, we program PIC, AVR (ATmega) and STM32 microcontrollers. Please send the chip number.', [page('IC and microcontroller programming', 'manufacture.html#ic-and-microcontroller-programming'), ...reach])],
    [/\b(where|address|location|located|city)\b/i, () => say('We are in Mumbai, Maharashtra. Call us for directions.', reach)],
    [/\b(hours|timings?|open|closed|sunday)\b/i, () => say('I do not have our working hours here. Please call to check.', reach)],
    [/\b(phone|call|contact|whatsapp|e-?mail|number|talk|speak)\b(?!.*\b(model|part|serial)\b)/i, () => say('You can reach us here:', reach)],
    [/\b(owner|founder|ceo|team|who are you|experience|since when|how old)\b/i, () => say('Delta Electric has worked from Mumbai since 2010. Nisar Badiwale is the founder and Nafees Badiwale is the CEO.', [page('About us', 'index.html#about')])]
  ];

  async function answer(q) {
    const f = fixed.find(([re]) => re.test(q));
    if (f) return f[1]();
    let hits = [];
    try { hits = find(await load(), q); }
    catch { return say('I could not load the product list just now. Please browse the pages or call us.', [page('Products', 'retail.html'), ...reach]); }
    if (hits.length) return say(hits.length === 1 ? 'This looks right:' : 'These look closest:',
      [...hits.map(c => page(c.name + (c.price ? ', ' + c.price.toLowerCase() : ', ' + (c.file === 'repair.html' ? 'service' : 'made to order')), c.href)), phoneLink]);
    if (fixing.test(q)) return say('We repair motors, alternators, transformers, AVRs, PCBs, control cards, microcontrollers and panels.', [page('Repair services', 'repair.html'), phoneLink]);
    if (making.test(q)) return say('We build control panels, AVRs and PCBs, and program PLCs, ICs and microcontrollers.', [page('Manufacturing', 'manufacture.html'), phoneLink]);
    if (/\b(price|cost|rate|sell|products?|buy|parts?|spares?)\b/i.test(q)) return say('Guide prices are on the products page. Tell me a make or model and I will look it up.', [page('All products', 'retail.html')]);
    say('I could not find that in our list, but we may still be able to help. Please call with the make and model number.', reach);
  }
  function ask(q) { say(q, [], true); answer(q); }

  for (const q of ['Repair a motor', 'AVR prices', 'Custom control panel', 'Contact']) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = q;
    b.addEventListener('click', () => ask(q));
    box.querySelector('.asks').append(b);
  }
  function show(open) {
    box.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
    if (!open) return toggle.focus();
    if (!log.children.length) say('I am an automated assistant. I can look up our products and services, or put you in touch with the team.');
    load().catch(() => {});
    input.focus();
    if (window.anime && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      anime({ targets: box, opacity: [0, 1], translateY: [20, 0], duration: 260, easing: 'easeOutCubic' });
  }
  toggle.addEventListener('click', () => show(box.hidden));
  box.querySelector('header button').addEventListener('click', () => show(false));
  box.addEventListener('keydown', e => { if (e.key === 'Escape') show(false); });
  box.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    input.value = '';
    if (q) ask(q);
  });
}
