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
  const log = box.querySelector('.log'), input = box.querySelector('input'), toggle = dock.querySelector('button'), asks = box.querySelector('.asks');

  // The talk is kept for this visit only, so it survives moving between pages
  const KEY = 'delta-chat';
  let talk = [];
  try { talk = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { }

  function show1({ text, links, mine }) {
    const m = document.createElement('div');
    if (mine) m.className = 'me';
    m.append(text);
    for (const l of links) {
      const a = document.createElement('a');
      a.textContent = l.text; a.href = l.href;
      if (/^https?:/.test(l.href) && !l.href.startsWith(root)) { a.target = '_blank'; a.rel = 'noopener'; }
      m.append(a);
    }
    log.append(m);
    const from = [...log.querySelectorAll('.me')].pop();
    log.scrollTop = from ? log.scrollTop + from.getBoundingClientRect().top - log.getBoundingClientRect().top - 12 : 0;
  }
  function say(text, links = [], next, mine = false) {
    const line = { text, links, mine };
    show1(line);
    talk = [...talk, line].slice(-40);
    try { sessionStorage.setItem(KEY, JSON.stringify(talk)); } catch { }
    if (!mine) chips(next || START);
  }
  const START = ['What do you do?', 'Repair a motor', 'AVR prices', 'PLC programming', 'Contact'];
  function chips(list) {
    asks.replaceChildren(...list.map(q => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = q;
      b.addEventListener('click', () => ask(q));
      return b;
    }));
  }

  // Services, products and common questions are read from the site's own pages, so answers always match them
  let site;
  const load = () => site ??= Promise.all(['index.html', 'retail.html', 'repair.html', 'manufacture.html'].map(async file => {
    const res = await fetch(root + file);
    if (!res.ok) throw new Error(file);
    return [file, new DOMParser().parseFromString(await res.text(), 'text/html')];
  })).then(pages => {
    const cards = pages.slice(1).flatMap(([file, doc]) => [...doc.querySelectorAll('.portfolio-item')].map(c => ({
      file, name: c.querySelector('.portfolio-caption h2').textContent.trim(),
      kind: c.querySelector('.kind').textContent,
      price: c.querySelector('.price')?.textContent,
      more: [...c.querySelectorAll('.info *')].filter(e => !e.children.length).map(e => e.textContent).join(' ') + ' ' + (c.dataset.type || ''),
      href: file + '#' + c.id
    })));
    const faq = [...pages[0][1].querySelectorAll('.faq details')].map(d => ({
      q: d.querySelector('summary').textContent.trim(),
      a: d.querySelector('p').textContent.replace(/\s*See [^.]*\.$/, ''),
      links: [...d.querySelectorAll('p a')].map(a => ({ text: a.textContent[0].toUpperCase() + a.textContent.slice(1), href: new URL(a.getAttribute('href'), root).href }))
    }));
    const vocab = new Set(cards.flatMap(c => words(c.name + ' ' + c.kind + ' ' + c.more)).filter(w => w.length > 3 && !/\d/.test(w)));
    return { cards, faq, vocab };
  }).catch(err => { site = undefined; throw err; });

  // Reading the question
  const words = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).map(w => w.length > 2 ? w.replace(/s$/, '') : w);
  const short = { u: 'you', ur: 'your', r: 'are', wat: 'what', wht: 'what', wt: 'what', whats: 'what is', whos: 'who is', wheres: 'where is', hw: 'how', pls: 'please', plz: 'please', abt: 'about', no: 'number', prog: 'programming', karta: 'karte', krte: 'karte', kaha: 'where', kahan: 'where', kaun: 'who', kon: 'who', kitna: 'price', kitne: 'price', vfd: 'drive', vfds: 'drive', genset: 'generator', dynamo: 'alternator', cable: 'cabling', cables: 'cabling', winding: 'rewinding', mcb: 'breaker' };
  const LEAD = /^(hi+|hello|hey|ok|okay|so|and|but|please|sir|madam|can you tell me|could you tell me|tell me|i want to know|do you know|just)\s+(?=\S)/;
  function tidy(q) {
    let s = ' ' + q.toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
    s = s.trim().split(' ').map((w, i, a) => w === 'no' && a.length === 1 ? w : short[w] || w).join(' ');
    s = s.replace(/ (hai|hain|ho)\b/g, '').replace(/( (please|sir|madam|bro|bhai|ji|exactly|actually|basically|for me|then))+$/, '');
    while (LEAD.test(s)) s = s.replace(LEAD, '');
    return s;
  }
  const skip = new Set(words('a an the i we you your my me is are am be do does did can could will would shall should have has had need want wanted looking look for of to in on at and or with what which who how much many price cost rate any some please it its this that these those get buy sell available stock hello hi new sir about there if from by as used use make sure give show find tell more info information detail details know like also give us our work working problem issue not help order quote quotation quantity thing kya karte karo kar ho hai hain ka ki ke ko mujhe mera meri aap aapka sakte chahiye wala milega bhai'));
  const fixing = /\b(repair\w*|rewind\w*|fix\w*|broken|fault\w*|not working|burnt|burned|damaged|dead|servicing|overhaul\w*|theek|kharab)\b/i;
  const making = /\b(make|made|manufactur\w*|custom\w*|build|built|fabricat\w*|design\w*)\b/i;

  // Small spelling slips: one letter wrong in a short word, two in a long one
  function near(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return false;
    let two = [], row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) {
        const same = a[i - 1] === b[j - 1];
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (same ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], two[j - 2] + 1);
      }
      two = row; row = next;
    }
    return row[b.length] <= max;
  }
  function spell(w, vocab) {
    if (w.length < 4 || /\d/.test(w) || vocab.has(w)) return w;
    const max = w.length > 6 ? 2 : 1;
    for (const v of vocab) if (v.startsWith(w)) return w;
    for (let d = 1; d <= max; d++) for (const v of vocab) if (v[0] === w[0] && near(w, v, d)) return v;
    return w;
  }

  function find({ cards, vocab }, q) {
    let want = words(q).filter(w => !skip.has(w)).map(w => fixing.test(w) || making.test(w) ? w : spell(w, vocab));
    const item = want.filter(w => !fixing.test(w));
    if (item.length) want = item;
    if (!want.length) return [];
    const list = fixing.test(q) ? cards.filter(c => c.file === 'repair.html') : cards;
    const hit = (text, w) => { const x = words(text); return x.includes(w) ? 1 : w.length > 3 && x.some(v => v.startsWith(w)) ? .75 : 0; };
    return list.map(c => {
      let s = 0, all = true, named = true;
      for (const w of want) {
        const n = hit(c.name, w), any = n * 4 || hit(c.kind, w) * 2 || hit(c.more, w);
        s += any; all &&= any > 0; named &&= n > 0;
      }
      s += (all ? 2 : 0) + (named ? 4 : 0);
      if (s && fixing.test(q)) s += 4;
      if (s && making.test(q) && c.file === 'manufacture.html') s += 4;
      return { c, s };
    }).filter(x => x.s > 1).sort((a, b) => b.s - a.s).filter((x, i, a) => x.s >= a[0].s / 2).slice(0, 4).map(x => x.c);
  }

  // Ready answers
  const L = {
    repair: page('Repair services', 'repair.html'), make: page('Manufacturing and programming', 'manufacture.html'),
    parts: page('Products and prices', 'retail.html'), about: page('About us', 'index.html#about'), form: page('Contact form', 'index.html#contact')
  };
  const waAsk = q => WHATSAPP ? [{ text: 'Send this question on WhatsApp', href: 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('Hello Delta Electric, ' + q) }, phoneLink] : reach;
  const faq = async (re, next, extra = []) => {
    const f = (await load()).faq.find(x => re.test(x.q));
    say(f.a, [...f.links, ...extra], next);
  };
  const terms = [
    [/^(avr|automatic voltage regulator|voltage regulator)$/, 'An AVR, or automatic voltage regulator, keeps a generator\'s output voltage steady when the load changes. We repair, make and supply them.', [page('AVR repair', 'repair.html#avr-repair'), page('AVRs and prices', 'retail.html?type=voltage-regulators-avr')]],
    [/^(plc|programmable logic controller)$/, 'A PLC, or programmable logic controller, is a small industrial computer that controls a machine or panel. We program them.', [page('PLC programming', 'manufacture.html#plc-programming')]],
    [/^(pcb|printed circuit board)$/, 'A PCB, or printed circuit board, holds and connects the parts of an electronic circuit. We repair and manufacture them.', [page('PCB repair', 'repair.html#pcb-repair'), page('PCB manufacturing', 'manufacture.html#pcb-manufacturing')]],
    [/^(microcontroller|mcu)$/, 'A microcontroller is a small computer on one chip that runs an electronic device. We program and repair them.', [page('Microcontroller programming', 'manufacture.html#ic-and-microcontroller-programming')]],
    [/^(acb|air circuit breaker|mccb|circuit breaker)$/, 'A circuit breaker cuts the power when there is an overload or short circuit. ACBs are used for large currents and MCCBs for smaller ones.', [page('Circuit breakers', 'retail.html?type=circuit-breakers')]],
    [/^((motor )?rewinding|motor winding)$/, 'Rewinding replaces the burnt or worn copper windings inside a motor or alternator, so the machine can be used again.', [page('Motor rewinding', 'repair.html#motor-rewinding')]],
    [/^(retro ?fitting|retrofit)$/, 'Retrofitting means fitting newer parts into existing electrical equipment instead of replacing all of it.', [page('Retro fitting', 'repair.html#retro-fitting')]]
  ];

  const intents = [
    // Small talk
    [/^(hi+|hello+|hey+|yo|hola|salaa?m|assalam.*|namaste|namaskar|good (morning|afternoon|evening|day))( (there|all|team|delta|electric|bot))*$/, () => say('Hello, and welcome to Delta Electric. What do you need: a repair, a part, or something built or programmed?')],
    [/^how (are|is) (you|it going|things)( doing)?( today)?$|^(aap )?kaise$/, () => say('I am working well, thank you. What can I help you with?')],
    [/^(ok(ay)? )?(thanks?|thank you|thankyou|thx|ty|shukriya|dhanyavaa?d)( (you|so|very|much|a|lot|for|the|your|help|that))*$/, () => say('You are welcome. Ask me anything else, or contact us directly.', reach)],
    [/^(ok(ay)?|great|nice|cool|good|perfect|fine|super|awesome|got it|yes|yeah|yep|haan?|no|nope|nothing)$/, () => say('Sure. Tell me the part, model number or repair whenever you are ready.')],
    [/^(bye+|goodbye|good night|see you|ok bye|allah hafiz|khuda hafiz)( .*)?$/, () => say('Goodbye, and thank you for visiting Delta Electric.', reach)],
    [/\b(stupid|useless|idiot|dumb|bad bot|not helpful|wrong answer|you suck)\b/, () => say('Sorry about that. Our team can help you directly.', reach)],
    [/\b(joke|sing|weather|cricket|news|love you|marry)\b/, () => say('I only know about Delta Electric, so I am not much use for that. I can help with repairs, parts and prices.')],

    // About the assistant and the company
    [/^(who|what) (exactly )?(are|is) (you|this)$|\bare you (a |an )?(real|human|robot|bot|ai|person|machine|live|chatgpt|computer)\b|\b(your name|introduce yourself|about yourself)\b|^who am i (talking|speaking|chatting)|^(aap|tum) who( ho| hai| hain)?$|^who (ho|hai)( (aap|tum))?$/, () => say('I am the Delta Electric assistant, an automated chat and not a person.\n\nDelta Electric is an electrical repair, manufacturing and supply company in Mumbai, working since 2010. I can look up our services, products and guide prices, or put you in touch with the team.', [L.about], ['What do you do?', 'What can you do?', 'Who are your clients?', 'Contact'])],
    [/\bwhat (all |else )?(can|could) (you|this|i) (do|help|answer|ask|chat|bot)|\bhow (can|do|could) you help|^(help|help me|menu|options|start)$|\bhow (do i|to) use (this|you)|^i need help$|\bcan you help( me)?$/, () => say('I can:\n• find a repair or programming service\n• look up a part by name, make or model, with a guide price\n• explain terms such as AVR, PLC or PCB\n• tell you about our company and clients\n• connect you by phone or WhatsApp', [], ['Repair services', 'Products', 'Who are your clients?', 'How do I get a price?', 'Contact'])],
    [/\bwhat (all )?(do|can) you (sell|supply|stock)\b|^(show |list |all |your |the |view )*products?( list)?$|^(what|which) products?( (do|are|you|have|sell|offer|supply|there))*$|^catalogue?$/, () => faq(/brands do you supply/i, ['AVR prices', 'Circuit breakers', 'Battery chargers', 'ABB drives', 'Sensors and alarms'], [])],
    [/\bwhat (all |things )?(do|can) you (repair|fix|rewind|service)\b|^(show |your |all )*repairs?( services?| work)?$/, () => faq(/can Delta Electric repair/i, ['Repair a motor', 'AVR repair', 'PCB repair', 'Control panel repair'])],
    [/\bwhat (all )?(do|can) you (make|manufacture|build|program|fabricate)\b|^(your |show )*manufacturing( services?)?$|^programming( services?)?$/, () => say('We build control panels, AVRs and PCBs, and wire machines and panels. We also program PLCs, ICs and microcontrollers.', [L.make], ['PLC programming', 'PCB manufacturing', 'Custom control panel', 'IC programming'])],
    [/\bwhat (exactly )?(do|does|is|are) (you|your|delta|this|the)( (electric|company|business|firm|team|work|service|services|people|guys|all))*( (do|doing|offer|provide|deal|into|about|specialise|specialize))?( (in|with|here))?$|^(about|about (you|us|delta|delta electric|(your|the|this) (company|business)))$|^((your|all|show|list|which|what|the) )*services?( (do|you|offer|provide|have|are|there|list))*$|\b(kya|what) (kaam|karte)\b|\bkaam what\b/, () => faq(/What does Delta Electric do/i, ['Repair services', 'Manufacturing', 'Products', 'Who are your clients?'], [L.repair, L.make, L.parts])],
    [/\bwhy (should i |should we )?(choose|pick|trust|you|delta)\b|\b(are you (good|trusted|reliable|genuine)|reviews?|testimonials?)\b/, () => say('We have worked from Mumbai since 2010 for ships and industry, and control panels come with a guarantee of performance. Our clients include HAL Offshore, Maersk, MSC and CMA CGM.', [page('Our clients', 'index.html#clients'), L.about], ['Who are your clients?', 'What do you do?', 'Contact'])],
    [/\b(clients?|customers?|worked (with|for)|work (with|for))\b(?! (care|support|service))/, () => faq(/Which companies/i, ['What do you do?', 'How long in business?', 'Contact'], [page('Our clients', 'index.html#clients')])],
    [/\b(owner|founder|ceo|boss|director|your team|experience|since when|how (old|long).*(business|company|you been|working)|how old|started|established|history)\b/, () => faq(/been in business/i, ['Who are your clients?', 'What do you do?', 'Contact'], [L.about])],
    [/\bwho (made|built|designed|developed|created) (you|this)|\bwebaon\b/, () => say('This website and chat were made by Webaon.', [{ text: 'Webaon', href: 'https://webaon.com/' }])],

    // Practical questions
    [/\b(address|location|located|directions?|map|which city|google map)\b|\bwhere (are|is|do) (you|your|delta|the|office|shop|workshop)\b|\b(you|aap|office|shop|workshop) where\b|^where( (office|shop|workshop))?$/, () => say('We are in Mumbai, Maharashtra, India. Please call for the full address and directions.', reach)],
    [/\b(hours|timings?|office time|are you open|open (now|today|on)|closed|sunday|holiday)\b/, () => say('I do not have our working hours. Please call or message to check.', reach)],
    [/\b(urgent\w*|emergency|asap|immediately|breakdown|right now)\b/, () => say('For urgent work, please call us now. Keep the make, model and fault ready.', reach)],
    [/\b(on ?site|visit|come to|on ?board|pick ?up|our (ship|vessel|site|factory))\b/, () => say('Please call to ask about work at your ship or site, and tell us where it is and what has failed.', reach)],
    [/\b(deliver\w*|courier|dispatch|ship(ping)? (cost|charges?|to)|outside mumbai|export|how (long|many days|much time)|turnaround|when .* ready)\b/, () => say('Delivery and repair time depend on the job, and I do not have those details here. Our team can tell you.', reach)],
    [/\b(warranty|guarantee\w*|guaranty|return policy|refunds?|exchange)\b/, () => say('Control panels are made with a guarantee of performance. For any other repair or product, please ask our team about the terms.', reach)],
    [/\b(payments?|pay|upi|gpay|credit|gst|invoice|bill|bank|discount|cash)\b/, () => say('I do not have payment, tax or discount details. Our team can tell you.', reach)],
    [/\b(jobs?|vacanc\w+|careers?|hiring|internship|resume)\b/, () => say('I do not have any job openings listed here. Please contact the team to ask.', reach)],
    [/\b(complain\w*|feedback)\b/, () => say('I am sorry to hear that. Please contact the team directly so they can look into it.', reach)],
    [/\b(human|agent|representative|real person|someone|sales team|contact|phone|call|whats ?app|e ?mail|mobile|talk|speak|reach you)\b|\b(your|phone|contact|mobile) number\b|^number$/, () => say('You can reach us here. The contact form also opens in WhatsApp.', [...reach, L.form])],

    [/\b(photos?|pictures?|pics|images?|gallery|portfolio|samples?|previous work|past work)\b/, () => say('You can see samples of our work here. Open any card for details.', [page('Portfolio', 'index.html#portfolio'), L.repair, L.make])],

    // Named makes
    [/\b(plcs?|allen ?bradley|mitsubishi|ladder logic)\b/, q => fixing.test(q) && !/program/.test(q)
      ? say('We program PLCs and repair control panels, control cards and PCBs. Send us the PLC make, model and fault to check the repair.', [page('PLC programming', 'manufacture.html#plc-programming'), ...reach])
      : say('Yes, we program Siemens, Allen-Bradley, Mitsubishi and Delta Electronics PLCs. Please send the make and model.', [page('PLC programming', 'manufacture.html#plc-programming'), ...reach], ['IC programming', 'Custom control panel', 'How do I get a price?', 'Contact'])],
    [/\b(stm32\w*|atmega\w*|pic\d+\w*|(pic|avr) (chips?|ics?|micro\w*|program\w*))\b|^pic$|\bprogram\w* (a )?pic\b/, () => say('Yes, we program PIC, AVR (ATmega) and STM32 microcontrollers. Please send the chip number.', [page('IC and microcontroller programming', 'manufacture.html#ic-and-microcontroller-programming'), ...reach])]
  ];

  let last = [];
  const list = cards => cards.map(c => page(c.name + (c.price ? ', ' + c.price.toLowerCase() : ', ' + (c.file === 'repair.html' ? 'repair service' : 'made to order')), c.href));

  async function reply(q) {
    const t = tidy(q);
    if (!t) return say('I can read English only. For other languages, please call or message our team.', reach);
    const term = t.match(/^(?:what (?:is|are)|meaning of|explain|define|full form of) (?:an? |the )?(.+?)(?: means?| meaning)?$/);
    if (term) {
      const known = terms.find(([re]) => re.test(term[1].replace(/s$/, '')));
      if (known) return say(known[1], known[2]);
    }
    // "how much?" straight after a product means that product
    if (last.length && /^((what is |and )?(the |its |their )?(price|cost|rate)|how much)( (is|for|of|does))?( (it|this|that|them|these|cost))*( hai)?$/.test(t))
      return say(last.some(c => c.price) ? 'Guide prices for those:' : 'We price that work once we know the details. Please send the make, model and fault.', last.some(c => c.price) ? [...list(last), phoneLink] : reach);
    const known = intents.find(([re]) => re.test(t));
    if (known) return known[1](t);
    const data = await load();
    const hits = find(data, t);
    if (hits.length) {
      last = hits;
      const priced = hits.some(c => c.price);
      return say(hits.length === 1 ? 'This looks right:' : 'These look closest:', [...list(hits), phoneLink],
        priced ? ['How do I get a price?', 'All products', 'Repair services', 'Contact'] : ['How much?', 'What do you repair?', 'Contact']);
    }
    if (/\b(price|cost|rate|quot\w*|estimate|order|buy|book|purchase|enquiry|inquiry)\b/.test(t)) return say('Send us the make, the model number and the fault or quantity, and our team will give you a price.', reach, ['AVR prices', 'Circuit breakers', 'Products']);
    const ours = data.faq.find(x => /can Delta Electric repair/i.test(x.q));
    const thing = words(t).filter(w => !skip.has(w) && !fixing.test(w));
    if (thing.length && thing.some(w => words(ours.a).includes(w))) return say(ours.a, [...ours.links, phoneLink]);
    if (fixing.test(t)) return say((thing.length ? 'I do not see that in our repair list, so please check with our team.\n\n' : '') + ours.a, [...ours.links, ...reach]);
    if (/\b(available|availability|stock)\b/.test(t)) return say('I cannot see live stock. Please call or message with the make and model to check.', reach);
    if (making.test(t)) return say('We build control panels, AVRs and PCBs, and program PLCs, ICs and microcontrollers.', [L.make, phoneLink]);
    if (/\b(marine|ships?|vessels?|boats?|offshore|industr\w+|factory)\b/.test(t)) return say('Yes, we do electrical repair, panels and spares for ships and industry.', [L.repair, L.parts, phoneLink]);
    if (/\b(sell|products?|parts?|spares?|brands?|models?)\b/.test(t)) return faq(/brands do you supply/i);
    const want = words(t).filter(w => !skip.has(w));
    const f = data.faq.map(x => ({ x, s: want.filter(w => words(x.q).includes(w)).length })).sort((a, b) => b.s - a.s)[0];
    if (want.length > 1 && f.s >= 2 && f.s / want.length >= .6) return say(f.x.a, f.x.links);
    say('I do not have an answer for that. You can send the question to our team, or ask me about a repair, part or price.', waAsk(q), ['What can you do?', 'Repair services', 'Products', 'Contact']);
  }
  let queue = Promise.resolve();
  function ask(q) {
    say(q, [], null, true);
    queue = queue.then(() => reply(q)).catch(() => say('I could not load our service list just now. Please browse the pages or contact us.', [L.repair, L.parts, ...reach]));
  }

  chips(START);
  function show(open) {
    box.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
    if (!open) return toggle.focus();
    if (!log.children.length) {
      if (talk.length) talk.forEach(show1);
      else say('Hello, I am the Delta Electric assistant, an automated chat. Ask me about a repair, a part or a price, or what we do.');
    }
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
