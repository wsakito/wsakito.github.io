const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isStill = () => root.classList.contains('still');

// enter gate
const gate = document.querySelector('[data-gate]');
const enter = () => {
  if (root.classList.contains('entered')) return;
  sessionStorage.setItem('sakito-in', '1');
  gate.classList.add('is-out');
  root.classList.add('entered');
  setTimeout(() => gate.remove(), reduce ? 0 : 900);
};
if (gate) {
  if (root.classList.contains('entered')) gate.remove();
  else {
    root.classList.remove('entered');
    gate.addEventListener('click', enter);
    gate.addEventListener('keydown', (e) => { if (e.key === 'Escape') enter(); });
  }
}

// right rail: open on phones, track the current section everywhere
const rail = document.getElementById('rail');
const railBtn = document.querySelector('[data-rail-btn]');
const desk = matchMedia('(min-width: 60rem)');
const setRail = (open) => {
  railBtn.setAttribute('aria-expanded', String(open));
  rail.classList.toggle('is-open', open);
  if (open) rail.querySelector('a')?.focus({ preventScroll: true });
};
railBtn.addEventListener('click', () => setRail(railBtn.getAttribute('aria-expanded') !== 'true'));
rail.querySelectorAll('[data-rail-link]').forEach((a) => a.addEventListener('click', () => { if (!desk.matches) setRail(false); }));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && rail.classList.contains('is-open')) { setRail(false); railBtn.focus(); } });
document.addEventListener('click', (e) => { if (rail.classList.contains('is-open') && !rail.contains(e.target) && !railBtn.contains(e.target)) setRail(false); });

const links = [...rail.querySelectorAll('[data-rail-link]')];
const spy = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    links.forEach((a) => (a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main > section[id]').forEach((s) => spy.observe(s));

// pause all motion
const motionBtn = document.querySelector('[data-motion]');
const setStill = (still) => {
  root.classList.toggle('still', still);
  motionBtn.setAttribute('aria-pressed', String(still));
  localStorage.setItem('sakito-still', still ? '1' : '');
  still ? window.sakitoSky?.stop() : window.sakitoSky?.start();
};
motionBtn.addEventListener('click', () => setStill(!isStill()));
if (localStorage.getItem('sakito-still')) setStill(true);

// reveals
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); }
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => seen.observe(el));

// typed bio
const typed = document.querySelector('[data-typed]');
if (typed && !reduce) {
  const words = typed.dataset.words.split('|');
  let wi = 0, ci = words[0].length, back = true;
  const tick = () => {
    if (isStill()) return setTimeout(tick, 400);
    const word = words[wi];
    if (back) { ci--; if (ci <= 0) { back = false; wi = (wi + 1) % words.length; } }
    else { ci++; if (ci >= words[wi].length) { back = true; typed.textContent = words[wi]; return setTimeout(tick, 2200); } }
    typed.textContent = (back ? word : words[wi]).slice(0, Math.max(0, ci));
    setTimeout(tick, back ? 35 : 70);
  };
  setTimeout(tick, 2600);
}

// card tilt on fine pointers
const card = document.querySelector('.card');
if (card && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
  card.addEventListener('pointermove', (e) => {
    if (isStill()) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty('--ry', `${x * 8}deg`);
    card.style.setProperty('--rx', `${-y * 8}deg`);
  });
  card.addEventListener('pointerleave', () => { card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg'); });
}

// fit live mini-sites into their cards
const fit = () => document.querySelectorAll('.site__frame').forEach((f) => f.style.setProperty('--s', String(f.clientWidth / 390)));
fit();
new ResizeObserver(fit).observe(document.querySelector('.sites'));

// hovering a card scrolls its mini-site, leaving scrolls it back
if (matchMedia('(hover: hover)').matches && !reduce) document.querySelectorAll('.site').forEach((site) => {
  const f = site.querySelector('iframe');
  const go = (down) => { try { const w = f.contentWindow; if (isStill()) return; w.scrollTo({ top: down ? w.document.documentElement.scrollHeight : 0, behavior: 'smooth' }); } catch {} };
  site.addEventListener('mouseenter', () => go(true));
  site.addEventListener('mouseleave', () => go(false));
});


// full-screen viewer
const sites = {
  wedding: { title: 'Анна и Тимур', src: 'work/wedding/' },
  company: { title: 'Ладога Логистик', src: 'work/company/' },
  cafe: { title: 'Кофейня «Зерно»', src: 'work/cafe/' },
  bio: { title: 'Мира Лис', src: 'work/bio/' },
};
const viewer = document.querySelector('[data-viewer]');
const frame = viewer.querySelector('[data-viewer-frame]');
const stage = viewer.querySelector('.viewer__stage');
let opener = null;
const open = (key) => {
  const s = sites[key]; if (!s) return;
  opener = document.activeElement;
  viewer.querySelector('#viewer-title').textContent = s.title;
  viewer.querySelector('[data-viewer-ext]').href = s.src;
  frame.title = 'Мини-сайт: ' + s.title;
  frame.classList.add('is-loading');
  frame.onload = () => frame.classList.remove('is-loading');
  frame.src = s.src;
  pickDevice(desk.matches ? 1 : 0);
  viewer.showModal();
  document.body.style.overflow = 'hidden';
};
document.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); open(el.dataset.open); }));
viewer.querySelector('[data-viewer-close]').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => { document.body.style.overflow = ''; frame.src = 'about:blank'; opener?.focus?.(); });
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

const devBtns = [...viewer.querySelectorAll('[data-device] [role="radio"]')];
const devThumb = viewer.querySelector('[data-device] .seg__thumb');
function pickDevice(i, focus) {
  devBtns.forEach((b, j) => { b.setAttribute('aria-checked', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
  devThumb.style.transform = `translateX(${i * 100}%)`;
  stage.dataset.stage = devBtns[i].dataset.w;
  if (focus) devBtns[i].focus();
}
devBtns.forEach((b, i) => {
  b.addEventListener('click', () => pickDevice(i));
  b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pickDevice((i + d + devBtns.length) % devBtns.length, true); } });
});

// route draws when it comes into view
const route = document.querySelector('[data-route]');
if (route) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { route.classList.add('is-in'); o.disconnect(); } }, { threshold: 0.3 }).observe(route);

// brief builder
const brief = document.querySelector('[data-brief]');
if (brief) {
  const out = brief.querySelector('[data-brief-text]');
  const status = brief.querySelector('[data-brief-status]');
  const text = () => {
    const kind = brief.querySelector('input[name="kind"]:checked')?.value;
    const needs = [...brief.querySelectorAll('input[name="need"]:checked')].map((i) => i.value);
    return `Нужно: ${kind}.` + (needs.length ? ` Внутри: ${needs.join(', ')}.` : '');
  };
  brief.addEventListener('change', () => {
    out.classList.add('swap');
    setTimeout(() => { out.textContent = text(); out.classList.remove('swap'); }, reduce ? 0 : 140);
  });
  brief.querySelector('[data-brief-send]').addEventListener('click', async () => {
    const msg = `Здравствуйте! ${text()}`;
    try { await navigator.clipboard.writeText(msg); status.textContent = 'Скопировано. Вставьте в чат Telegram.'; }
    catch { status.textContent = 'Скопируйте текст выше и отправьте в Telegram.'; }
    window.open('https://t.me/wsakito', '_blank', 'noopener');
  });
}
