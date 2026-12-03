/* Dotted globe with animated "traffic" arcs. Drag to spin; follows the cursor gently. Purely decorative. */
(function () {
  'use strict';
  const cvs = document.getElementById('globe');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, DPR = 1, cx = 0, cy = 0, R = 0;
  let rgb = { a1: '244,166,183', a2: '156,207,238', a3: '168,230,207' };
  const readTheme = () => {
    const s = getComputedStyle(document.documentElement);
    rgb = { a1: s.getPropertyValue('--a1-rgb').trim(), a2: s.getPropertyValue('--a2-rgb').trim(), a3: s.getPropertyValue('--a3-rgb').trim() };
  };
  window.addEventListener('themechange', readTheme); readTheme();

  // procedural "land" mask from layered sines (looks continent-ish, no data needed)
  const land = (lat, lon) => {
    const a = lat * Math.PI / 180, b = lon * Math.PI / 180;
    const v = Math.sin(b * 2 + 1.3) * Math.cos(a * 2.1) + Math.sin(b * 3.7 - a * 1.7) * .6 + Math.cos(b * 1.1 + a * 3.1) * .5 + Math.sin(a * 5 + b * 2) * .25;
    return v > .35;
  };
  const pts = [];
  const N = 1500, ga = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
    const x = Math.cos(th) * r, z = Math.sin(th) * r;
    const lat = Math.asin(y) * 180 / Math.PI, lon = Math.atan2(z, x) * 180 / Math.PI;
    pts.push({ x, y, z, land: land(lat, lon), ph: Math.random() * 6.28 });
  }
  const ll = (lat, lon) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return { x: Math.cos(a) * Math.cos(b), y: Math.sin(a), z: Math.cos(a) * Math.sin(b) }; };
  const HOME = ll(11.0, 76.96); // Coimbatore
  const CITIES = [ll(51.5, -0.12), ll(40.7, -74), ll(35.7, 139.7), ll(-33.9, 151.2), ll(50.1, 8.7), ll(1.35, 103.8), ll(-23.5, -46.6), ll(25.2, 55.3), ll(37.8, -122.4), ll(-1.3, 36.8)];
  let arcs = [];
  const spawn = () => {
    const to = CITIES[(Math.random() * CITIES.length) | 0], out = Math.random() < .5;
    arcs.push({ a: out ? HOME : to, b: out ? to : HOME, t: 0, sp: .004 + Math.random() * .004, col: Math.random() < .5 ? 'a1' : 'a2' });
  };
  for (let i = 0; i < 4; i++) { spawn(); arcs[i].t = Math.random(); }

  let rotY = 4.1, rotX = -.35, vY = .0025, dragging = false, lx = 0, ly = 0, tx = 0, ty = 0;
  const rot = p => {
    const cy_ = Math.cos(rotY), sy = Math.sin(rotY), cx_ = Math.cos(rotX), sx = Math.sin(rotX);
    let x = p.x * cy_ + p.z * sy, z = -p.x * sy + p.z * cy_, y = p.y;
    const y2 = y * cx_ - z * sx; z = y * sx + z * cx_;
    return { x, y: y2, z };
  };
  const proj = q => ({ x: cx + q.x * R, y: cy - q.y * R, z: q.z });

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    const r = cvs.getBoundingClientRect(); W = r.width; H = r.height;
    cvs.width = W * DPR; cvs.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx = W * .45; cy = H * .52; R = Math.min(W, H) * .42;
  }
  addEventListener('resize', resize);
  cvs.style.pointerEvents = 'auto'; cvs.style.cursor = 'grab'; cvs.style.touchAction = 'pan-y';
  cvs.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; cvs.style.cursor = 'grabbing'; cvs.setPointerCapture(e.pointerId); });
  cvs.addEventListener('pointermove', e => { if (!dragging) return; rotY += (e.clientX - lx) * .008; rotX = Math.max(-1, Math.min(1, rotX + (e.clientY - ly) * .006)); lx = e.clientX; ly = e.clientY; });
  const end = () => { dragging = false; cvs.style.cursor = 'grab'; };
  cvs.addEventListener('pointerup', end); cvs.addEventListener('pointercancel', end);

  let visible = true;
  let running = false;
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(cvs);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

  function arcPoint(a, b, t, lift) {
    // slerp then lift off the surface
    const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z)), om = Math.acos(dot) || .0001, s = Math.sin(om);
    const k1 = Math.sin((1 - t) * om) / s, k2 = Math.sin(t * om) / s;
    const h = 1 + Math.sin(t * Math.PI) * lift * om;
    return { x: (a.x * k1 + b.x * k2) * h, y: (a.y * k1 + b.y * k2) * h, z: (a.z * k1 + b.z * k2) * h };
  }

  function frame(now) {
    if (!visible || document.hidden) { running = false; return; }
    const m = window.__mouse;
    // idle spin + soft pull toward cursor position
    if (!dragging) {
      rotY += vY;
      if (m && m.active) { tx = m.ny * -.3 - .25; rotX += (tx - rotX) * .02; rotY += m.nx * .0016; }
    }
    ctx.clearRect(0, 0, W, H);

    // glow + halo
    const g = ctx.createRadialGradient(cx, cy, R * .6, cx, cy, R * 1.35);
    g.addColorStop(0, `rgba(${rgb.a2},.0)`); g.addColorStop(.72, `rgba(${rgb.a2},.10)`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.35, 0, 6.283); ctx.fill();
    ctx.strokeStyle = `rgba(${rgb.a2},.35)`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, cy, R * 1.02, 0, 6.283); ctx.stroke();
    ctx.setLineDash([3, 9]); ctx.strokeStyle = `rgba(${rgb.a1},.35)`; ctx.beginPath(); ctx.arc(cx, cy, R * 1.17, now * .0002, now * .0002 + 6.283); ctx.stroke(); ctx.setLineDash([]);

    // dots (back to front by simple 2 passes)
    for (const p of pts) {
      const q = rot(p); if (q.z < -.15) continue;
      const s = proj(q), d = (q.z + 1) / 2;
      const tw = .7 + .3 * Math.sin(now * .002 + p.ph);
      if (p.land) { ctx.fillStyle = `rgba(${rgb.a1},${(.25 + d * .75) * tw})`; ctx.fillRect(s.x - 1, s.y - 1, 2.1, 2.1); }
      else { ctx.fillStyle = `rgba(${rgb.a2},${.06 + d * .22})`; ctx.fillRect(s.x - .6, s.y - .6, 1.2, 1.2); }
    }

    // home marker
    const hq = rot(HOME);
    if (hq.z > 0) {
      const s = proj(hq), pr = (now % 1800) / 1800;
      ctx.strokeStyle = `rgba(${rgb.a3},${1 - pr})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(s.x, s.y, 4 + pr * 22, 0, 6.283); ctx.stroke();
      ctx.fillStyle = `rgb(${rgb.a3})`; ctx.beginPath(); ctx.arc(s.x, s.y, 3.4, 0, 6.283); ctx.fill();
    }

    // arcs
    for (let i = arcs.length - 1; i >= 0; i--) {
      const A = arcs[i]; A.t += A.sp;
      const head = Math.min(1, A.t), tail = Math.max(0, A.t - .35);
      ctx.lineWidth = 1.6; ctx.beginPath(); let started = false;
      for (let t = tail; t <= head; t += .02) {
        const q = rot(arcPoint(A.a, A.b, t, .35)); if (q.z < -.05) { started = false; continue; }
        const s = proj(q); if (!started) { ctx.moveTo(s.x, s.y); started = true; } else ctx.lineTo(s.x, s.y);
      }
      ctx.strokeStyle = `rgba(${rgb[A.col]},.85)`; ctx.stroke();
      if (A.t < 1) {
        const q = rot(arcPoint(A.a, A.b, head, .35));
        if (q.z > 0) { const s = proj(q); ctx.fillStyle = `rgb(${rgb[A.col]})`; ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, 6.283); ctx.fill(); }
      }
      if (A.t > 1.35) { arcs.splice(i, 1); spawn(); }
    }
    if (!reduce) requestAnimationFrame(frame); else running = false;
  }
  resize();
  kick();
})();
