document.documentElement.classList.add('js');
const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

function readPreference(key, storage) {
  try { return storage().getItem(key); } catch { return null; }
}
function savePreference(key, value, storage) {
  try { storage().setItem(key, value); } catch { /* Storage may be disabled. */ }
}
const local = () => localStorage;
const session = () => sessionStorage;
/* CB-ONE — local, preset FAQ replies */
;(() => {
  const topics = [
    ["What services do you offer?", "We help brands build their presence, reach their audience and bring their ideas to life.\n\n• Website Development\n• PR & Branding Strategy\n• Digital Media Marketing\n• Graphic Designing\n• Event Management\n• Photography & Videography", "Explore Our Services", "/services/"],
    ["How much do your services cost?", "Every project is different, and so is the pricing. We customise our quotations based on your requirements, project scope and timeline.\n\nTell us what you have in mind, and we'll prepare a personalised quotation.", "Request a Quote"],
    ["How can I get a website built?", "Getting started is simple. Share your business details, the features you need and any design inspiration you have.\n\nWe'll guide you through planning, designing, development and launch.", "Start My Website"],
    ["How long does a project take?", "Project timelines depend on the complexity and requirements. A simple design may take a few days, while a complete website or marketing campaign may take several weeks.\n\nWe'll confirm your timeline before getting started.", "Discuss My Project"],
    ["Can you manage my social media?", "Absolutely! We can help with content creation, social media strategies, campaign planning, paid advertising and creative direction.\n\nYou focus on running your business. We'll help you get noticed.", "Grow My Brand"],
    ["Do you organise events?", "Yes! Through CODEBREAK Entertainment, we help bring events to life through creative concepts, planning, promotions, production coordination and execution.\n\nFrom corporate gatherings to entertainment experiences, let's make yours memorable.", "Plan an Event"],
    ["Can I see your previous work?", "Of course! Explore the brands we've worked with and discover how we've helped businesses bring their ideas to life.\n\nOur work speaks for itself.", "View Our Clients", "/clients/"],
    ["Do you work with international clients?", "Yes! Although we're based in Sri Lanka, we welcome projects from around the world.\n\nWe can collaborate remotely throughout the entire creative and development process.", "Let's Collaborate"],
    ["Can I hire you for a single project?", "Definitely! Whether you need a single flyer, a promotional video, a complete website or ongoing marketing support, we're happy to discuss your requirements.\n\nBig or small, every project deserves our attention.", "Get Started"],
    ["How can I contact your team?", "Have something specific in mind? Let's talk directly.\n\nWhatsApp  +94 74 265 1023\nEmail  codebreakofficial@gmail.com\nInstagram  @codebreak.hq", "Chat on WhatsApp"]
  ];
  const host = document.createElement('aside');
  host.id = 'cb-one';
  const ui = host.attachShadow({mode:'open'});
  ui.innerHTML = `
    <style>
      :host{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:24;font:500 14px/1.45 "Space Grotesk",Arial,sans-serif;color:var(--ink);--lime:#bafa53}
      *{box-sizing:border-box}
      [hidden]{display:none!important}
      section,#hint{background:color-mix(in srgb,var(--panel) 92%,transparent);backdrop-filter:blur(24px) saturate(150%);border:1px solid var(--line);box-shadow:inset 0 1px #fff4,0 14px 54px #0003;animation:enter .2s ease-out}
      section{position:absolute;bottom:66px;right:0;width:min(378px,100vw - 32px);height:min(575px,100dvh - 108px - env(safe-area-inset-bottom));border-radius:24px;display:flex;flex-direction:column;overflow:hidden}
      header{display:flex;align-items:center;gap:11px;padding:16px;border-bottom:1px solid var(--line)}
      strong{font-size:18px} small{display:block;color:var(--muted);font-size:12px}
      small:before{content:"";display:inline-block;background:#71bf31;width:7px;height:7px;border-radius:50%;margin-right:6px}
      button,a{cursor:pointer;color:inherit;font:inherit;text-decoration:none;text-align:left;border:1px solid var(--line);border-radius:17px;padding:10px 13px;background:var(--panel);transition:background .16s}
      button:hover,a:hover{background:var(--ink);color:var(--bg)}
      :focus-visible{outline:2px solid var(--ink);outline-offset:2px}
      #toggle,header span,#close{display:grid;place-items:center;border-radius:50%;width:40px;height:40px;padding:0;font-size:22px}
      #close{margin-left:auto}
      #toggle,.primary,header span{background:var(--lime);color:#101507;border:none;font-weight:700}
      #toggle{width:54px;height:54px;box-shadow:0 5px 22px #0003,inset 0 2px #fff8}
      #toggle:hover,.primary:hover{background:#d4ff93}
      #hint{position:absolute;right:64px;bottom:5px;white-space:nowrap}
      main{overflow:auto;overscroll-behavior:contain;padding:16px;display:flex;flex-direction:column;align-items:flex-start;gap:9px;scrollbar-width:thin}
      main>*{flex:none;max-width:100%}
      p{white-space:pre-line;margin:0;padding:13px;background:var(--bg);border-radius:4px 18px 18px;overflow-wrap:anywhere}
      .mine{align-self:flex-end;border-radius:18px 4px 18px 18px;background:var(--ink);color:var(--bg)}
      .typing{animation:pulse .4s infinite alternate}
      @keyframes pulse{to{opacity:.4}}
      @keyframes enter{from{opacity:0;transform:translateY(8px)}}
      @media(max-height:490px){section{bottom:0;height:calc(100dvh - 32px);z-index:1}#toggle[aria-expanded=true]{visibility:hidden}}
      @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
    </style>
    <button id="hint" hidden>Need a hand? Let's talk.</button>
    <button id="toggle" aria-label="CB-ONE quick chat" aria-expanded="false" aria-controls="panel">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 18H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 4z"/><path d="M7 11h2m2 0h2m2 0h2"/></svg>
    </button>
    <section hidden id="panel" role="dialog" aria-label="CB-ONE quick chat">
      <header><span style="font-size:15px;flex-shrink:0">CB</span><div><strong>CB-ONE</strong> · CODEBREAK Assistant<small>Available anytime</small></div><button id="close" aria-label="Close chat">×</button></header>
      <main aria-live="polite"></main>
    </section>`;
  document.body.append(host);
  const get = selector => ui.querySelector(selector);
  const panel = get('section'), feed = get('main'), toggle = get('#toggle'), hint = get('#hint');
  function add(label, action, style = '') {
    const el = document.createElement(!action ? 'p' : typeof action === 'string' ? 'a' : 'button');
    el.textContent = label;
    el.className = style;
    if (el.tagName === 'A') {
      el.href = action;
      if (action.startsWith('https:')) { el.target = '_blank'; el.rel = 'noopener'; }
    } else if (action) el.onclick = action;
    feed.append(el);
    return el;
  }
  function show(message, style) {
    feed.replaceChildren();
    const first = add(message, null, style);
    first.tabIndex = -1;
    if (!panel.hidden) first.focus({preventScroll:true});
    feed.scrollTop = 0;
  }
  function questions() {
    show("Hey there! 👋\nWelcome to CODEBREAK Creatives. Got something in mind? Pick a question below and let's get started.");
    topics.forEach(([question, answer, cta, path], i) => add(question, () => {
      show(question, 'mine');
      const dots = add('•••', null, 'typing');
      const message = i === 2 ? "I'm interested in getting a website developed for my business. Could you please share more details about your packages and pricing?" : question;
      const whatsapp = 'https://wa.me/94742651023?text=' + encodeURIComponent('Hi CODEBREAK! ' + message);
      setTimeout(() => {
        dots.remove();
        add(answer);
        add(cta, path || whatsapp, 'primary');
        if (i === 9) add('Send an Email', 'mailto:codebreakofficial@gmail.com');
        add('Did that answer your question?');
        add('Yes, thanks!', () => {
          show("You're welcome! We're here whenever you need us.");
          add('Ask another question', questions);
          add('Close chat', closeChat);
        });
        add('Ask another question', questions);
        add('Talk to a human ↗', whatsapp);
      }, reducedMotion.matches ? 0 : 450);
    }));
  }
  function closeChat() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded','false');
    toggle.focus({preventScroll:true});
  }
  function openChat() {
    hint.hidden = true;
    savePreference('cb-one-seen','1',session);
    panel.hidden = false;
    toggle.setAttribute('aria-expanded','true');
    get('#close').focus({preventScroll:true});
  }
  questions();
  toggle.onclick = () => panel.hidden ? openChat() : closeChat();
  hint.onclick = openChat;
  get('#close').onclick = closeChat;
  ui.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) closeChat(); });
  setTimeout(() => {
    if (!panel.hidden || readPreference('cb-one-seen',session)) return;
    savePreference('cb-one-seen','1',session);
    hint.hidden = false;
    setTimeout(() => { hint.hidden = true; }, 6500);
  }, 4200);
})();


function setTheme(value) {
  root.dataset.theme = value;
  theme.setAttribute('aria-checked', String(value === 'dark'));
}
setTheme(readPreference('cb-theme', local) === 'light' ? 'light' : 'dark');
theme.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  savePreference('cb-theme', next, local);
});

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});



// The glass highlight follows the link and returns to the current page on exit.
function setupNavLens() {
  const desktop = matchMedia('(min-width: 1081px)');
  const current = nav.querySelector('[aria-current="page"]');
  function align(link) {
    if (!desktop.matches || !link || !link.offsetWidth) {
      nav.classList.remove('lens-ready');
      return;
    }
    nav.style.setProperty('--lens-x', link.offsetLeft + 'px');
    nav.style.setProperty('--lens-width', link.offsetWidth + 'px');
    nav.classList.add('lens-ready');
  }
  function restore() {
    align(nav.querySelector('a:focus-visible') || nav.querySelector('a:hover') || current);
  }
  nav.addEventListener('pointerover', event => {
    const link = event.target.closest('a');
    if (link) align(link);
  });
  nav.addEventListener('pointerleave', () => align(nav.querySelector('a:focus-visible') || current));
  nav.addEventListener('focusin', event => align(event.target.closest('a')));
  nav.addEventListener('focusout', () => requestAnimationFrame(restore));
  window.addEventListener('resize', restore);
  window.addEventListener('pageshow', restore);
  document.fonts?.ready.then(restore);
  restore();
}
setupNavLens();

const slides = Array.from(document.querySelectorAll('.slide'));
const dots = Array.from(document.querySelectorAll('[data-slide]'));
const heroArt = document.querySelector('.hero-art');
const bird = document.querySelector('.bird');
const motionPaused = () => reducedMotion.matches || root.classList.contains('motion-paused');
let active = 0;
let rotation;
let userPaused = readPreference('cb-motion', local) === 'paused';

let introPlaying = false;
let sequence = 0;
let slideAnimations = [];

function animateCopy(slide, from, to) {
  slideAnimations = Array.from(slide.children, element => element.animate([from, to], {
    duration: 240, easing: 'ease-in-out', fill: 'both'
  }));
  return Promise.allSettled(slideAnimations.map(animation => animation.finished));
}

function selectSlide(index) {
  slides.forEach((slide, i) => {
    slide.hidden = i !== index;
    dots[i].setAttribute('aria-pressed', String(i === index));
  });
  active = index;
  heroArt.dataset.active = String(index);
}
async function showSlide(index) {
  clearTimeout(rotation);
  const current = ++sequence;
  slideAnimations.forEach(animation => animation.cancel());
  slideAnimations = [];
  if (index !== active && !motionPaused()) {
    const center = { transform: 'translateX(0)', opacity: 1 };
    await animateCopy(slides[active], center, { transform: 'translateX(100%)', opacity: 0 });
    if (current !== sequence) return;
    slideAnimations.forEach(animation => animation.cancel());
    selectSlide(index);
    await animateCopy(slides[index], { transform: 'translateX(-100%)', opacity: 0 }, center);
    if (current !== sequence) return;
    slideAnimations.forEach(animation => animation.cancel());
    slideAnimations = [];
  } else {
    selectSlide(index);
  }
  scheduleRotation();
}

function scheduleRotation() {
  clearTimeout(rotation);
  if (slides.length < 2 || introPlaying || slideAnimations.length || motionPaused() || document.hidden) return;
  rotation = setTimeout(() => {
    if (slides[active].contains(document.activeElement)) scheduleRotation();
    else showSlide((active + 1) % slides.length);
  }, 3000);
}

async function playIntro() {
  if (readPreference('cb-intro', session) || motionPaused() || userPaused) return;
  const loader = document.querySelector('.loader');
  if (!loader) return;
  introPlaying = true;
  savePreference('cb-intro', 'seen', session);
  loader.classList.add('play');
  try {
    if (heroArt) {
      const mark = loader.querySelector('img');
      const start = mark.getBoundingClientRect();
      const end = document.querySelector('.brand-mark').getBoundingClientRect();
      loader.style.setProperty('--logo-x', (end.left - start.left) + 'px');
      loader.style.setProperty('--logo-y', (end.top - start.top) + 'px');
      loader.style.setProperty('--logo-scale', String(end.width / start.width));
      root.classList.add('home-intro');
    }
    await Promise.allSettled(loader.getAnimations({ subtree: true }).map(animation => animation.finished));
  } finally {
    loader.classList.remove('play');
    root.classList.remove('home-intro');
    if (heroArt && !motionPaused()) {
      const elements = [heroArt, ...slides[active].children, document.querySelector('.carousel-controls')];
      const entrances = elements.map((element, i) => element.animate([
        { opacity: 0, transform: 'translateY(12px) scale(.97)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 320, delay: i * 45, easing: 'ease-out', fill: 'backwards' }));
      document.querySelectorAll('.headline-row > span').forEach((line, i) => {
        entrances.push(line.animate([
          { transform: 'translateY(105%)' },
          { transform: 'translateY(0)' }
        ], { duration: 610, delay: 60 + i * 95, easing: 'cubic-bezier(.2,.75,.22,1)', fill: 'backwards' }));
      });
      await Promise.allSettled(entrances.map(animation => animation.finished));
    }
    introPlaying = false;
    scheduleRotation();
  }
}
function setMotionControl() {
  root.classList.toggle('motion-paused', userPaused);
  for (const button of document.querySelectorAll('[data-motion]')) {
    button.hidden = reducedMotion.matches;
    button.textContent = userPaused ? 'Resume motion' : 'Pause motion';
  }
  scheduleRotation();
}
function toggleMotion() {
  userPaused = !userPaused;
  savePreference('cb-motion', userPaused ? 'paused' : 'playing', local);
  setMotionControl();
}
document.querySelectorAll('[data-motion]').forEach(button => button.addEventListener('click', toggleMotion));
dots.forEach((dot, i) => dot.addEventListener('click', () => {
  showSlide(i);
}));
document.addEventListener('visibilitychange', () => scheduleRotation());
reducedMotion.addEventListener('change', setMotionControl);
playIntro();
setMotionControl();

function enableScrollReveals() {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const groups = {
    heading: '.page-intro > *, .section > :is(.eyebrow, h2, .lede), .tee-heading, .teaser > :is(.eyebrow, h1, .lede)',
    card: '.medallions > a, .info-grid > article, .client-cards > article, .tee-grid > article',
    feature: '.feature > *, .raven-section > div, .service-detail, .contact-links, #project-form, .teaser-actions, .closing > a, .client-page-link > a'
  };
  const targets = new Map();
  for (const [kind, selector] of Object.entries(groups)) {
    document.querySelectorAll(selector).forEach(element => targets.set(element, kind));
  }

  const running = new Map();
  const observer = new IntersectionObserver(entries => {
    const rows = new Map();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      observer.unobserve(element);
      if (motionPaused() || element.contains(document.activeElement) || element.matches(':target')) continue;

      const kind = targets.get(element);
      let delay = 0;
      if (kind === 'card') {
        const top = Math.round(entry.boundingClientRect.top);
        const previous = rows.get(element.parentElement);
        const order = previous && Math.abs(previous.top - top) < 4 ? previous.order + 1 : 0;
        rows.set(element.parentElement, { top, order });
        delay = Math.min(order, 4) * 55;
      }

      const start = kind === 'card' ? 'translateY(22px) scale(.97)' :
        kind === 'feature' ? 'translateY(26px)' : 'translateY(14px)';
      const animation = element.animate([
        { opacity: 0, transform: start },
        { opacity: 1, transform: 'none' }
      ], { duration: kind === 'heading' ? 420 : 540, delay, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' });
      running.set(element, animation);
      animation.finished.then(() => running.delete(element), () => running.delete(element));
    }
  });
  targets.forEach((_, element) => observer.observe(element));

  function stopIfPaused() {
    if (motionPaused()) running.forEach(animation => animation.cancel());
  }
  reducedMotion.addEventListener('change', stopIfPaused);
  new MutationObserver(stopIfPaused).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('focusin', event => {
    running.forEach((animation, element) => {
      if (element.contains(event.target)) animation.cancel();
    });
  });
}
enableScrollReveals();
function launchBird() {
  if (motionPaused() || document.hidden) return;
  bird.classList.add('fly');
}
bird.addEventListener('animationend', () => bird.classList.remove('fly'));
setTimeout(launchBird, 3300);
setInterval(launchBird, 23000);

const canvas = document.querySelector('#particles');
const context = canvas.getContext('2d');
let flakes = [];
let previousTime = 0;
function resizeCanvas() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  flakes = Array.from({ length: innerWidth < 620 ? 12 : 28 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    size: 1.1 + Math.random() * 3.4,
    speed: 14 + Math.random() * 23,
    phase: Math.random() * Math.PI * 2
  }));
}
function animate(time) {
  const step = Math.min((time - previousTime) / 1000, .04);
  previousTime = time;
  context.clearRect(0, 0, innerWidth, innerHeight);
  if (!motionPaused()) {
    const light = root.dataset.theme === 'light';
    for (const flake of flakes) {
      flake.y = flake.y > innerHeight + 12 ? -12 : flake.y + step * flake.speed;
      const x = flake.x + Math.sin(time / 1500 + flake.phase) * 22;
      const alpha = light ? '#7776' : '#eee5';
      context.save();
      context.translate(x, flake.y);
      context.rotate(time / 1300 + flake.phase);
      context.fillStyle = alpha;
      context.beginPath();
      context.ellipse(0, 0, flake.size, flake.size * .42, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }
  requestAnimationFrame(animate);
}
if (context) {
  resizeCanvas();
  addEventListener('resize', resizeCanvas);
  requestAnimationFrame(animate);
}

const form = document.querySelector('#project-form');
if (form) {
  const selection = form.elements.service;
  const requested = new URLSearchParams(location.search).get('service');
  if (requested && Array.from(selection.options).some(option => option.value === requested)) {
    selection.value = requested;
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const brief = [
      'CODEBREAK Creatives enquiry',
      '',
      'Name: ' + data.get('name').trim(),
      'Email: ' + data.get('email').trim(),
      'Service: ' + selection.selectedOptions[0].textContent,
      '',
      data.get('details').trim()
    ].join('\n');
    const subject = 'CODEBREAK enquiry: ' + selection.selectedOptions[0].textContent;
    const message = encodeURIComponent(brief);
    if (event.submitter?.value === 'email') {
      location.href = 'mailto:codebreakofficial@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + message;
      return;
    }
    location.href = 'https://wa.me/94742651023?text=' + message;
  });
}

// Reflect the pointer on the glass without intercepting taps or scrolling.
(() => {
  const bar = document.querySelector('header');
  if (!bar) return;
  const opaque = matchMedia('(prefers-reduced-transparency: reduce)');
  const surfaces = 'header, nav.open, .controls button, .button, .carousel-controls, .medal, .service-detail, .foot, .tee-card, .tee-cart, .client-card, .info-grid article, .team-profile, .contact form, .mock';
  let lit = [], frame = 0, point;
  function clear(el) {
    for (const name of ['--gx','--gy','--gleam']) el.style.removeProperty(name);
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    lit.forEach(clear);
    lit = [];
  }
  function paint() {
    frame = 0;
    const { x, y } = point;
    const target = document.elementFromPoint(x, y);
    const surface = target?.closest(surfaces);
    const next = surface ? [surface] : [];
    if (surface && surface !== bar && bar.contains(surface) && !surface.closest('nav.open')) next.push(bar);
    const boxes = next.map(el => el.getBoundingClientRect());
    lit.filter(el => !next.includes(el)).forEach(clear);
    next.forEach((el, i) => {
      const box = boxes[i];
      if (!box.width || !box.height) return;
      el.style.setProperty('--gx', (100 * (x - box.left) / box.width).toFixed(2) + '%');
      el.style.setProperty('--gy', (100 * (y - box.top) / box.height).toFixed(2) + '%');
      el.style.setProperty('--gleam', '.28');
    });
    lit = next;
  }
  function track(event) {
    if (motionPaused() || opaque.matches) return reset();
    point = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(paint);
  }
  for (const type of ['pointermove','pointerdown']) document.addEventListener(type, track, { passive: true });
  document.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') reset(); });
  document.addEventListener('pointercancel', reset);
  document.documentElement.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('scroll', reset, { passive: true });
  reducedMotion.addEventListener('change', reset);
  opaque.addEventListener('change', reset);

  // A displacement texture bends the actual backdrop near the capsule edge.
  // Engines without SVG backdrop filters retain the clear CSS lens.
  if (!window.ResizeObserver || !CSS.supports('backdrop-filter', 'url("#cb-refraction")') ||
      !window.chrome || opaque.matches) return;
  const ns = 'http://www.w3.org/2000/svg';
  function make(tag, attrs) {
    const el = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  }
  const svg = make('svg', { width: 0, height: 0, 'aria-hidden': 'true' });
  svg.style.position = 'absolute';
  const filter = make('filter', { id: 'cb-refraction', x: '0%', y: '0%', width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' });
  const map = make('feImage', { width: '100%', height: '100%', preserveAspectRatio: 'none', result: 'map' });
  filter.append(map, make('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: 26, xChannelSelector: 'R', yChannelSelector: 'G' }));
  svg.append(filter);
  document.body.append(svg);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let pending;
  function rebuild() {
    const w = bar.clientWidth, h = bar.clientHeight;
    if (!w || !h || h > 120 || (canvas.width === w && canvas.height === h)) return;
    canvas.width = w;
    canvas.height = h;
    const pixels = ctx.createImageData(w, h);
    const r = h / 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = x + .5 - Math.max(r, Math.min(w - r, x + .5));
        const dy = y + .5 - r;
        const distance = Math.hypot(dx, dy);
        const depth = Math.max(0, Math.min(1, (r - distance) / 15));
        const bend = Math.sin(Math.PI * depth) * (1 - depth) * 155 / (distance || 1);
        const i = (y * w + x) * 4;
        pixels.data[i] = 128 - dx * bend;
        pixels.data[i + 1] = 128 - dy * bend;
        pixels.data[i + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    map.setAttribute('href', canvas.toDataURL());
    bar.classList.add('refractive');
  }
  new ResizeObserver(() => {
    clearTimeout(pending);
    pending = setTimeout(rebuild, 90);
  }).observe(bar);
  rebuild();
})();
