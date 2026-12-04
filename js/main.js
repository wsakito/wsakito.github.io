const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const isStill = () => root.classList.contains('still');

// split headings into letters that rise out of blur
document.querySelectorAll('[data-split]').forEach((el) => {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  let i = 0;
  el.innerHTML = text.split(' ').map((word) => `<span class="w" aria-hidden="true">${[...word].map((c) => `<span class="ch" style="--i:${i++}">${c}</span>`).join('')}</span>`).join(' ');
});
const splitSeen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); splitSeen.unobserve(e.target); }
}, { threshold: 0.3 });
document.querySelectorAll('[data-split]:not(#name)').forEach((el) => splitSeen.observe(el));
const revealName = (delay) => setTimeout(() => document.getElementById('name').classList.add('is-in'), reduce ? 0 : delay);

// music
const audio = document.querySelector('[data-audio]');
const playBtns = [...document.querySelectorAll('[data-play]')];
const seek = document.querySelector('[data-seek]');
const state = document.querySelector('[data-player-state]');
const bars = document.querySelector('[data-bars]');
const BAR_COUNT = 24;
bars.innerHTML = '<i></i>'.repeat(BAR_COUNT);
const barEls = [...bars.children];
let ctx, analyser, data, raf = 0, level = 0;
const fmt = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');

function ensureGraph() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = ctx.createMediaElementSource(audio);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.78;
    src.connect(analyser).connect(ctx.destination);
    data = new Uint8Array(analyser.frequencyBinCount);
  } catch { ctx = null; }
}
function frame() {
  const playing = !audio.paused;
  if (analyser && playing) {
    analyser.getByteFrequencyData(data);
    const bass = (data[1] + data[2] + data[3] + data[4]) / (4 * 255);
    level += (bass - level) * 0.35;
    if (!isStill() && !reduce) barEls.forEach((b, i) => { const v = data[2 + Math.floor(i * 1.6)] / 255; b.style.transform = `scaleY(${Math.max(0.08, v).toFixed(3)})`; });
  } else {
    level *= 0.9;
    barEls.forEach((b) => (b.style.transform = ''));
  }
  const shown = reduce || isStill() ? 0 : level;
  root.style.setProperty('--level', shown.toFixed(3));
  window.sakitoLevel = shown;
  if (playing || level > 0.01) raf = requestAnimationFrame(frame);
  else { raf = 0; root.style.setProperty('--level', '0'); window.sakitoLevel = 0; }
}
const loop = () => { if (!raf) raf = requestAnimationFrame(frame); };
function syncPlay() {
  const on = !audio.paused;
  root.classList.toggle('is-playing', on);
  playBtns.forEach((b) => { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Пауза: August, Intelligency' : 'Включить музыку: August, Intelligency'); });
  state.textContent = on ? 'Сейчас играет' : 'На паузе';
}
async function play() {
  ensureGraph();
  if (ctx?.state === 'suspended') await ctx.resume();
  audio.volume = 0.6;
  try { await audio.play(); localStorage.removeItem('sakito-muted'); } catch {}
}
const toggleMusic = () => (audio.paused ? play() : (audio.pause(), localStorage.setItem('sakito-muted', '1')));
playBtns.forEach((b) => b.addEventListener('click', toggleMusic));
audio.addEventListener('play', () => { syncPlay(); loop(); });
audio.addEventListener('pause', syncPlay);
audio.addEventListener('loadedmetadata', () => { document.querySelector('[data-time-dur]').textContent = fmt(audio.duration); });
audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const p = audio.currentTime / audio.duration;
  if (document.activeElement !== seek) seek.value = String(Math.round(p * 1000));
  seek.style.setProperty('--p', `${(p * 100).toFixed(2)}%`);
  document.querySelector('[data-time-cur]').textContent = fmt(audio.currentTime);
});
seek.addEventListener('input', () => {
  if (!audio.duration) return;
  audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
  seek.style.setProperty('--p', `${Number(seek.value) / 10}%`);
});
syncPlay();

// enter gate: the click also starts the music
const gate = document.querySelector('[data-gate]');
if (root.classList.contains('skip-intro')) { gate?.remove(); revealName(300); }
else if (gate) {
  gate.addEventListener('click', () => {
    sessionStorage.setItem('sakito-in', '1');
    gate.classList.add('is-out');
    root.classList.add('entered');
    if (!localStorage.getItem('sakito-muted')) play();
    revealName(500);
    setTimeout(() => gate.remove(), reduce ? 0 : 1200);
  });
}

// hotbar: section slots, the sliding selection, number keys
const hotbar = document.querySelector('.hotbar');
const sel = hotbar.querySelector('.hotbar__sel');
const slots = [...hotbar.querySelectorAll('[data-hb]')];
const place = (slot) => {
  if (!slot || !slot.offsetParent) return;
  sel.style.transform = `translate(${slot.offsetLeft}px, ${slot.offsetTop}px)`;
  sel.classList.add('is-on');
};
const setCurrent = (id) => {
  let current = null;
  slots.forEach((s) => { const on = s.getAttribute('href') === '#' + id; on ? s.setAttribute('aria-current', 'true') : s.removeAttribute('aria-current'); if (on) current = s; });
  if (current && current.offsetParent) place(current);
  else if (id === 'services' || id === 'faq') place(slots.find((s) => s.getAttribute('href') === (id === 'services' ? '#work' : '#process')));
};
const spy = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id); }, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main > section[id]').forEach((s) => spy.observe(s));
window.addEventListener('resize', () => place(slots.find((s) => s.hasAttribute('aria-current'))));
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select, [contenteditable], dialog')) return;
  const n = Number(e.key);
  if (n >= 1 && n <= slots.length) { e.preventDefault(); document.querySelector(slots[n - 1].getAttribute('href')).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  else if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') { e.preventDefault(); toggleMusic(); }
});

// pause all motion
const motionBtn = document.querySelector('[data-motion]');
const motionLabel = motionBtn.querySelector('[data-motion-label]');
const setStill = (still) => {
  root.classList.toggle('still', still);
  motionBtn.setAttribute('aria-pressed', String(still));
  const text = still ? 'Включить анимацию' : 'Остановить анимацию';
  motionBtn.setAttribute('aria-label', text);
  motionLabel.textContent = text;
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
  setTimeout(tick, 3200);
}

// card: tilt and a border glow that follows the pointer
const card = document.querySelector('[data-card]');
if (card && fine && !reduce) {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    if (isStill()) return;
    card.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
    card.style.setProperty('--rx', `${(-(y - 0.5) * 9).toFixed(2)}deg`);
  });
  card.addEventListener('pointerleave', () => { card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg'); });
}

// magnetic buttons
if (fine && !reduce) document.querySelectorAll('[data-magnet]').forEach((b) => {
  b.addEventListener('pointermove', (e) => {
    if (isStill()) return;
    const r = b.getBoundingClientRect();
    b.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`;
  });
  b.addEventListener('pointerleave', () => { b.style.translate = ''; });
});

// fit live mini-sites into their cards; hovering scrolls them
const fit = () => document.querySelectorAll('.site__frame').forEach((f) => f.style.setProperty('--s', String(f.clientWidth / 390)));
fit();
new ResizeObserver(fit).observe(document.querySelector('.sites'));
if (fine && !reduce) document.querySelectorAll('.site').forEach((site) => {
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
const vframe = viewer.querySelector('[data-viewer-frame]');
const stage = viewer.querySelector('.viewer__stage');
const desk = matchMedia('(min-width: 60rem)');
let opener = null;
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
const open = (key) => {
  const s = sites[key]; if (!s) return;
  opener = document.activeElement;
  viewer.querySelector('#viewer-title').textContent = s.title;
  viewer.querySelector('[data-viewer-ext]').href = s.src;
  vframe.title = 'Мини-сайт: ' + s.title;
  vframe.classList.add('is-loading');
  vframe.onload = () => vframe.classList.remove('is-loading');
  vframe.src = s.src;
  pickDevice(desk.matches ? 1 : 0);
  viewer.showModal();
  document.body.style.overflow = 'hidden';
};
document.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); open(el.dataset.open); }));
viewer.querySelector('[data-viewer-close]').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => { document.body.style.overflow = ''; vframe.src = 'about:blank'; opener?.focus?.(); });
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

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
    setTimeout(() => { out.textContent = text(); out.classList.remove('swap'); }, reduce ? 0 : 160);
  });
  brief.querySelector('[data-brief-send]').addEventListener('click', async () => {
    const msg = `Здравствуйте! ${text()}`;
    try { await navigator.clipboard.writeText(msg); status.textContent = 'Скопировано. Вставьте в чат Telegram.'; }
    catch { status.textContent = 'Скопируйте текст выше и отправьте в Telegram.'; }
    window.open('https://t.me/wsakito', '_blank', 'noopener');
  });
}
