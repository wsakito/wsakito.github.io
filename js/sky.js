// Live constellation: drifting stars, lines between neighbours, a pull toward the pointer.
(() => {
  const canvas = document.querySelector('.sky');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const css = getComputedStyle(document.documentElement);
  const star = css.getPropertyValue('--color-star').trim() || 'white';
  let w = 0, h = 0, dpr = 1, stars = [], raf = 0, running = false, rings = [], avg = 0, lastBeat = 0;
  const pointer = { x: -9999, y: -9999, active: false };
  const LINK = () => Math.min(150, Math.max(90, w / 10));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(140, Math.max(45, (w * h) / 11000)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
      r: Math.random() < 0.12 ? 1.6 + Math.random() : 0.6 + Math.random() * 0.8,
      tw: Math.random() * Math.PI * 2,
    }));
    draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = star; ctx.strokeStyle = star;
    const L = window.sakitoLevel || 0;
    const link = LINK() * (1 + L * 0.35);
    ctx.shadowColor = star;
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i];
      for (let j = i + 1; j < stars.length; j++) {
        const b = stars[j];
        const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < link) { ctx.globalAlpha = Math.min(0.6, (1 - d / link) * (0.22 + L * 0.45)); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      if (pointer.active) {
        const d = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (d < link * 1.6) { ctx.globalAlpha = (1 - d / (link * 1.6)) * 0.55; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke(); }
      }
    }
    for (const s of stars) {
      ctx.globalAlpha = Math.min(1, 0.55 + Math.sin(t / 900 + s.tw) * 0.35 + L * 0.4);
      ctx.shadowBlur = s.r > 1.5 ? 8 + L * 18 : 0;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (1 + L * 0.9), 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
    rings = rings.filter((r) => r.a > 0.01);
    for (const r of rings) { ctx.globalAlpha = r.a; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(w / 2, h / 2, r.r, 0, Math.PI * 2); ctx.stroke(); r.r += 6; r.a *= 0.955; }
    ctx.globalAlpha = 1;
  }

  function step(t) {
    const L = window.sakitoLevel || 0;
    avg += (L - avg) * 0.05;
    if (L > 0.35 && L - avg > 0.12 && t - lastBeat > 380) { rings.push({ r: Math.min(w, h) * 0.18, a: 0.35 }); lastBeat = t; for (const s of stars) { const dx = s.x - w / 2, dy = s.y - h / 2, d = Math.hypot(dx, dy) || 1; s.vx += (dx / d) * 0.25; s.vy += (dy / d) * 0.25; } }
    for (const s of stars) {
      if (pointer.active) {
        const dx = pointer.x - s.x, dy = pointer.y - s.y, d = Math.hypot(dx, dy);
        if (d < 180 && d > 1) { s.vx += (dx / d) * 0.012; s.vy += (dy / d) * 0.012; }
      }
      s.vx *= 0.985; s.vy *= 0.985;
      if (Math.abs(s.vx) < 0.05) s.vx += (Math.random() - 0.5) * 0.02;
      if (Math.abs(s.vy) < 0.05) s.vy += (Math.random() - 0.5) * 0.02;
      s.x += s.vx; s.y += s.vy;
      if (s.x < -10) s.x = w + 10; else if (s.x > w + 10) s.x = -10;
      if (s.y < -10) s.y = h + 10; else if (s.y > h + 10) s.y = -10;
    }
    draw(t);
    raf = requestAnimationFrame(step);
  }

  const start = () => { if (running || reduce.matches || document.hidden || document.documentElement.classList.contains('still')) return; running = true; raf = requestAnimationFrame(step); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  const glow = document.querySelector('.glow');
  const move = (x, y) => {
    pointer.x = x; pointer.y = y; pointer.active = true;
    if (glow && !reduce.matches) { glow.style.transform = `translate(${x}px, ${y}px)`; glow.classList.add('is-on'); }
    if (!running) draw(performance.now());
  };
  window.addEventListener('pointermove', (e) => move(e.clientX, e.clientY), { passive: true });
  window.addEventListener('pointerdown', (e) => move(e.clientX, e.clientY), { passive: true });
  document.addEventListener('pointerleave', () => { pointer.active = false; glow?.classList.remove('is-on'); });
  window.addEventListener('touchend', () => setTimeout(() => { pointer.active = false; glow?.classList.remove('is-on'); }, 600), { passive: true });
  window.addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  reduce.addEventListener?.('change', () => (reduce.matches ? stop() : start()));
  window.sakitoSky = { start, stop };

  resize();
  start();
})();
