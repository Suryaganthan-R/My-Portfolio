/* Interactive background: a spring-loaded node mesh that reacts to the cursor.
   It lives behind the UI (z-index 0, pointer-events none) so it can never break layout. */
(function () {
  'use strict';
  const cvs = document.getElementById('bg');
  const ctx = cvs.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = (window.__mouse = { x: -9999, y: -9999, nx: 0, ny: 0, down: false, active: false });

  let W = 0, H = 0, DPR = 1, nodes = [], ripples = [], glyphs = [], sparks = [], slice = { t: 0, y: 0, h: 0, dx: 0 };
  let rgb = { a1: '244,166,183', a2: '156,207,238', a3: '168,230,207' };
  const GLYPHS = '01{}[]<>/\\|#$%&*+=;:~ABCDEF';

  function readTheme() {
    const s = getComputedStyle(document.documentElement);
    rgb = {
      a1: s.getPropertyValue('--a1-rgb').trim(),
      a2: s.getPropertyValue('--a2-rgb').trim(),
      a3: s.getPropertyValue('--a3-rgb').trim(),
    };
  }
  window.addEventListener('themechange', readTheme);

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cvs.width = W * DPR; cvs.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const gap = W < 700 ? 74 : 62;
    nodes = [];
    for (let y = -gap / 2; y < H + gap; y += gap) {
      for (let x = -gap / 2; x < W + gap; x += gap) {
        const hx = x + (Math.random() - .5) * gap * .5;
        const hy = y + (Math.random() - .5) * gap * .5;
        nodes.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: Math.random() * 1.2 + .6, ph: Math.random() * 6.28, hot: 0 });
      }
    }
    glyphs = [];
    const n = Math.floor(W / 90);
    for (let i = 0; i < n; i++) glyphs.push(newGlyph(true));
  }
  function newGlyph(init) {
    return { x: Math.random() * W, y: init ? Math.random() * H : -20, s: .5 + Math.random() * 1.1, c: GLYPHS[(Math.random() * GLYPHS.length) | 0], t: (Math.random() * 99) | 0, k: (Math.random() * 3) | 0 };
  }

  addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    for (let i = 0; i < 2 && !reduce; i++) sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * 2.2, vy: (Math.random() - .5) * 2.2 + .4, a: 1, s: 1.5 + Math.random() * 1.8, c: ['a1', 'a2', 'a3'][(Math.random() * 3) | 0] });
    if (sparks.length > 90) sparks.splice(0, sparks.length - 90);
    mouse.nx = e.clientX / innerWidth * 2 - 1; mouse.ny = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });
  addEventListener('pointerdown', e => { mouse.down = true; ripples.push({ x: e.clientX, y: e.clientY, r: 0, a: 1 }); }, { passive: true });
  addEventListener('pointerup', () => (mouse.down = false), { passive: true });
  document.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; mouse.active = false; });
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); loop(last); } });

  const R = 170;           // influence radius
  const LINK = 105;        // link distance
  let last = performance.now(), running = true, scrollV = 0, lastScroll = scrollY;

  function step(dt, t) {
    // scroll adds a gentle vertical drift to the mesh
    const sv = scrollY - lastScroll; lastScroll = scrollY; scrollV = scrollV * .85 + sv * .15;
    for (const n of nodes) {
      const dx = n.x - mouse.x, dy = n.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < R * R && d2 > 1) {
        const d = Math.sqrt(d2), f = (1 - d / R);
        const push = (mouse.down ? -1.6 : 1) * f * f * 5.2;     // click = gravity well
        n.vx += (dx / d) * push; n.vy += (dy / d) * push;
        n.hot = Math.min(1, n.hot + f * .25);
      }
      for (const rp of ripples) {
        const rx = n.x - rp.x, ry = n.y - rp.y, rd = Math.hypot(rx, ry);
        const band = Math.abs(rd - rp.r);
        if (band < 38) { const f = (1 - band / 38) * rp.a * 3; n.vx += rx / (rd || 1) * f; n.vy += ry / (rd || 1) * f; n.hot = 1; }
      }
      // spring back to home + gentle idle float
      n.vx += (n.hx + Math.sin(t * .0006 + n.ph) * 5 - n.x) * .035;
      n.vy += (n.hy + Math.cos(t * .0007 + n.ph) * 5 - n.y - scrollV * .02) * .035;
      n.vx *= .86; n.vy *= .86;
      n.x += n.vx; n.y += n.vy;
      n.hot *= .94;
    }
    for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.r += 9; r.a *= .965; if (r.a < .03) ripples.splice(i, 1); }
    for (const p of sparks) { p.x += p.vx; p.y += p.vy; p.a *= .93; }
    sparks = sparks.filter(p => p.a > .06);
    if (slice.t > 0) slice.t -= .08; else if (Math.random() < .004) slice = { t: 1, y: Math.random() * H, h: 2 + Math.random() * 26, dx: (Math.random() - .5) * 60 };
    for (const g of glyphs) { g.y += g.s; g.t++; if (g.t % 40 === 0) g.c = GLYPHS[(Math.random() * GLYPHS.length) | 0]; if (g.y - 130 > H) Object.assign(g, newGlyph(false)); }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // neon data streams (head bright, trail fading) — kept faint so text stays readable
    ctx.font = '12px JetBrains Mono, monospace';
    const cols = ['a1', 'a2', 'a3'];
    for (const g of glyphs) {
      const near = Math.hypot(g.x - mouse.x, g.y - mouse.y) < 140;
      const c = rgb[cols[g.k]];
      for (let i = 0; i < 9; i++) {
        const a = (1 - i / 9) * (near ? .22 : .13);
        ctx.fillStyle = i === 0 ? `rgba(${c},${near ? .4 : .28})` : `rgba(${c},${a})`;
        ctx.fillText(i === 0 ? g.c : GLYPHS[(g.t + i * 7) % GLYPHS.length], g.x, g.y - i * 14);
      }
    }
    // cursor sparks
    for (const p of sparks) { ctx.fillStyle = `rgba(${rgb[p.c]},${p.a * .55})`; ctx.fillRect(p.x, p.y, p.s, p.s); }
    // glitch slice
    if (slice.t > 0) { ctx.fillStyle = `rgba(${rgb.a2},${slice.t * .05})`; ctx.fillRect(0, slice.y, W, slice.h); ctx.fillStyle = `rgba(${rgb.a1},${slice.t * .06})`; ctx.fillRect(slice.dx, slice.y + slice.h, W, 2); }

    // links
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < Math.min(i + 40, nodes.length); j++) {
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < LINK * LINK) {
          const f = 1 - Math.sqrt(d2) / LINK;
          const hot = Math.max(a.hot, b.hot);
          ctx.strokeStyle = hot > .05 ? `rgba(${rgb.a1},${.04 + f * .16 * (hot + .3)})` : `rgba(255,255,255,${f * .05})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      // tether to cursor
      if (mouse.active) {
        const dx = a.x - mouse.x, dy = a.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < R * .95) {
          ctx.strokeStyle = `rgba(${rgb.a2},${(1 - d / (R * .95)) * .16})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
    }
    // nodes
    for (const n of nodes) {
      const h = n.hot;
      ctx.fillStyle = h > .08 ? `rgba(${rgb.a1},${.22 + h * .5})` : 'rgba(255,255,255,.2)';
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + h * 2.2, 0, 6.283); ctx.fill();
    }
    // ripples
    for (const r of ripples) {
      ctx.strokeStyle = `rgba(${rgb.a3},${r.a * .6})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.283); ctx.stroke();
    }
  }

  function loop(t) {
    if (document.hidden) return;
    const dt = Math.min(48, t - last); last = t;
    step(dt, t); draw();
    requestAnimationFrame(loop);
  }

  readTheme(); resize();
  if (reduce) { draw(); } else { requestAnimationFrame(loop); }
})();
