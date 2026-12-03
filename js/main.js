/* surya.exe — UI behaviour. Vanilla JS only (GitHub Pages friendly, zero build step). */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- theme ---------- */
  const root = document.documentElement;
  window.setTheme = t => {
    root.dataset.theme = t;
    try { localStorage.setItem('surya-theme', t); } catch (e) {}
    $$('.theme-opts button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    window.dispatchEvent(new Event('themechange'));
  };
  try { const s = localStorage.getItem('surya-theme'); if (s) root.dataset.theme = s; } catch (e) {}
  $$('.theme-opts button').forEach(b => b.classList.toggle('on', b.dataset.t === root.dataset.theme));
  window.dispatchEvent(new Event('themechange'));
  $('#themeBtn').addEventListener('click', () => $('#themeDock').classList.toggle('open'));
  $$('.theme-opts button').forEach(b => b.addEventListener('click', () => window.setTheme(b.dataset.t)));

  /* ---------- boot sequence ---------- */
  const boot = $('#boot'), log = $('#boot-log'), fill = $('#boot-fill');
  document.body.classList.add('booting');
  let bootDone = false;
  function endBoot() {
    if (bootDone) return; bootDone = true;
    boot.classList.add('done'); document.body.classList.remove('booting');
    try { sessionStorage.setItem('surya-booted', '1'); } catch (e) {}
    startHero();
  }
  async function runBoot() {
    const seen = (() => { try { return sessionStorage.getItem('surya-booted'); } catch (e) { return false; } })();
    if (reduce || seen) { endBoot(); return; }
    const lines = [
      ['[ ok ]', 'mounting /dev/portfolio'],
      ['[ ok ]', 'loading threat-intel modules'],
      ['[ ok ]', 'spinning up honeypot sensors'],
      ['[ ok ]', 'verifying identity: suryaganthan.r'],
      ['[ ok ]', 'rendering interface'],
    ];
    for (let i = 0; i < lines.length && !bootDone; i++) {
      log.insertAdjacentHTML('beforeend', `<span class="ok">${lines[i][0]}</span> ${lines[i][1]}\n`);
      fill.style.width = ((i + 1) / lines.length * 100) + '%';
      await wait(260);
    }
    log.insertAdjacentHTML('beforeend', '\n> access granted_');
    await wait(420); endBoot();
  }
  fill.style.transition = 'width .3s';
  $('#boot-skip').addEventListener('click', endBoot);
  addEventListener('keydown', e => { if (!bootDone && (e.key === 'Escape' || e.key === 'Enter')) endBoot(); });

  /* ---------- text scramble ---------- */
  const CH = '!<>-_\\/[]{}=+*^?#01';
  function scramble(el) {
    if (el.dataset.scr) return; el.dataset.scr = 1;
    if (el.children.length) return;
    const txt = el.textContent; if (reduce) return;
    let f = 0; const total = 22;
    const id = setInterval(() => {
      f++;
      el.textContent = txt.split('').map((c, i) => c === ' ' ? ' ' : (i < (f / total) * txt.length ? c : CH[(Math.random() * CH.length) | 0])).join('');
      if (f >= total) { clearInterval(id); el.textContent = txt; }
    }, 34);
  }

  /* ---------- reveal on scroll ---------- */
  $$('.reveal').forEach(el => {
    const sibs = $$(':scope > .reveal', el.parentElement); const i = sibs.indexOf(el);
    el.style.transitionDelay = Math.min(i, 6) * 80 + 'ms';
  });
  $$('.rank-bars i').forEach((b, i) => b.style.setProperty('--n', i + 1));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-scramble]', e.target).forEach(scramble);
    if (e.target.matches('[data-scramble]')) scramble(e.target);
    io.unobserve(e.target);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    $$('[data-count]', e.target).forEach(el => {
      const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0; const t0 = performance.now(), dur = 1700;
      if (reduce) { el.textContent = to.toFixed(dec); return; }
      (function tick(now) {
        const p = Math.min(1, (now - t0) / dur), v = to * (1 - Math.pow(1 - p, 4));
        el.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US').replace(/,/g, '');
        if (p < 1) requestAnimationFrame(tick); else el.textContent = to.toFixed(dec);
      })(t0);
    });
  }), { threshold: .4 });
  cio.observe($('#stats'));

  /* ---------- nav: stuck, progress, active link, burger ---------- */
  const nav = $('#nav'), prog = $('.scroll-progress i'), links = $$('.links a');
  const onScroll = () => {
    nav.classList.toggle('stuck', scrollY > 24);
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const secIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-section]').forEach(s => secIO.observe(s));
  const burger = $('#burger'), menu = $('#links');
  burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  links.forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- clock (IST) ---------- */
  const clock = $('#clock');
  const tick = () => {
    const d = new Date();
    const f = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d)
      .reduce((o, p) => (o[p.type] = p.value, o), {});
    clock.textContent = `${f.month.toUpperCase()} ${f.day}, ${f.year} ${f.hour}:${f.minute} IST`;
  };
  tick(); setInterval(tick, 20000);

  /* ---------- focus-areas ticker ---------- */
  const FOCUS = [['globe', 'Web Application Security'], ['network', 'Network Security'], ['search', 'OSINT'], ['bug', 'Digital Forensics'], ['shield', 'Incident Response'], ['terminal', 'SIEM / SOC'], ['lock', 'Malware Analysis'], ['flag', 'CTF'], ['code', 'Red Team Tooling']];
  const tm = $('#tickerMove');
  const row = FOCUS.map(([i, t]) => `<span><svg class="i"><use href="#i-${i}"/></svg>${t}</span>`).join('');
  tm.innerHTML = row + row;

  /* ---------- hero: typing, mini terminal, feed ---------- */
  let heroStarted = false;
  function startHero() {
    if (heroStarted) return; heroStarted = true;
    typeMini();
    runFeed();
    const dec = $('.hero-title .glitch'); if (dec) { dec.classList.add('in'); }
  }
  async function typeMini() {
    const el = $('#miniTermBody');
    const seq = [
      ['whoami', 'surya'],
      ['domain', 'Cybersecurity | OSINT | CTF | Dev'],
      ['status', 'Learning... Building... Securing...'],
    ];
    const render = (done, cur) => { el.innerHTML = done + cur + '<span class="cur"></span>'; };
    while (true) {
      let html = '';
      for (const [c, o] of seq) {
        let typed = '';
        for (const ch of c) { typed += ch; render(html, `<span class="p">$</span> <span class="c">${typed}</span>`); await wait(reduce ? 0 : 70); }
        html += `<span class="p">$</span> <span class="c">${c}</span>\n`;
        render(html, ''); await wait(reduce ? 0 : 260);
        let out = '';
        for (const ch of o) { out += ch; render(html, `<span class="p">&gt;</span> <span class="o">${out}</span>`); await wait(reduce ? 0 : 22); }
        html += `<span class="p">&gt;</span> <span class="o">${o}</span>\n`;
        render(html, ''); await wait(reduce ? 0 : 420);
      }
      if (reduce) return;
      await wait(4200);
    }
  }
  const FEED = [
    ['Cybercrime Police — intern', 'JUL 26', 'a1'],
    ['AXIOS CTF — Top 10, PSG', 'CTF', 'a3'],
    ['BadUSB platform — built', 'MAY 26', 'a2'],
    ['CRTA — CyberWarfare Labs', 'CERT', 'a1'],
    ['LetsDefend — 30+ alerts', 'SOC', 'a3'],
    ['ShadowTrap honeypot — live', 'NET', 'a2'],
    ['TryHackMe — Top 1%', 'THM', 'a1'],
    ['Ciphera CTF — Infoziant', 'DEV', 'a3'],
    ['WiCyS — Technical Lead', 'LEAD', 'a2'],
    ['Network Defense Essentials', 'CERT', 'a1'],
  ];
  function runFeed() {
    const ul = $('#feedList'); let i = 0;
    const add = () => {
      const [t, tag, c] = FEED[i++ % FEED.length];
      const li = document.createElement('li'); li.style.setProperty('--c', `var(--${c})`);
      li.innerHTML = `<span>${t}</span><em>${tag}</em>`; ul.appendChild(li);
      while (ul.children.length > 3) ul.firstElementChild.remove();
    };
    add(); add(); add();
    if (!reduce) setInterval(add, 2600);
    // sparkline
    const sp = $('#spark'); const vals = Array.from({ length: 20 }, () => 9);
    const draw = () => {
      vals.shift(); vals.push(3 + Math.random() * 12);
      sp.setAttribute('points', vals.map((v, k) => `${k * (80 / 19)},${18 - v}`).join(' '));
    };
    draw(); if (!reduce) setInterval(draw, 400);
  }

  /* ---------- hover glow vars, 3D tilt ---------- */
  document.addEventListener('pointermove', e => {
    const h = e.target.closest && e.target.closest('.hud'); if (!h) return;
    const r = h.getBoundingClientRect();
    h.style.setProperty('--mx', (e.clientX - r.left) + 'px'); h.style.setProperty('--my', (e.clientY - r.top) + 'px');
    if (fine && !reduce && h.classList.contains('tilt')) {
      const s = parseFloat(h.dataset.tiltStrength) || (r.width > 640 ? 1.6 : r.width > 380 ? 3.2 : 6);
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      h.style.transform = `perspective(900px) rotateX(${-py * s}deg) rotateY(${px * s}deg) translateZ(0)`;
    }
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const h = e.target.closest && e.target.closest('.tilt');
    if (h && !h.contains(e.relatedTarget)) h.style.transform = '';
  });

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    el.addEventListener('pointerleave', () => (el.style.transform = ''));
  });

  /* ---------- cursor glow + ring ---------- */
  const glow = $('.cursor-glow'), ring = $('.cursor-ring');
  if (fine) {
    let gx = innerWidth / 2, gy = innerHeight / 2, rx = gx, ry = gy, tx = gx, ty = gy;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; ring.classList.add('on'); }, { passive: true });
    document.addEventListener('mouseleave', () => ring.classList.remove('on'));
    (function loop() {
      gx += (tx - gx) * .08; gy += (ty - gy) * .08; rx += (tx - rx) * .22; ry += (ty - ry) * .22;
      glow.style.transform = `translate(${gx}px,${gy}px)`; ring.style.transform = `translate(${rx}px,${ry}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', e => ring.classList.toggle('hot', !!e.target.closest('a,button,.tag,.chip,.tilt,input,textarea')));
  } else { glow.style.display = 'none'; }

  /* ---------- hero parallax (title / globe react to cursor) ---------- */
  const heroL = $('.hero-left'), globeWrap = $('.globe-wrap');
  if (fine && !reduce) addEventListener('pointermove', e => {
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    heroL.style.transform = `translate(${nx * -8}px,${ny * -6}px)`;
    globeWrap.style.transform = `translate(${nx * 16}px,${ny * 12}px)`;
  }, { passive: true });

  /* ---------- arsenal: hover a tag → related tags light up ---------- */
  const tagsK = $$('.arsenal .tag[data-k]');
  tagsK.forEach(t => {
    t.addEventListener('pointerenter', () => {
      const ks = t.dataset.k.split(' ');
      tagsK.forEach(o => { if (o !== t && ks.some(k => o.dataset.k.split(' ').includes(k))) o.classList.add('lit'); });
    });
    t.addEventListener('pointerleave', () => tagsK.forEach(o => o.classList.remove('lit')));
  });

  /* ---------- project filters ---------- */
  $$('#projFilters .chip').forEach(c => c.addEventListener('click', () => {
    $$('#projFilters .chip').forEach(x => x.classList.toggle('active', x === c));
    $$('#projGrid .proj').forEach(p => {
      const show = c.dataset.f === 'all' || p.dataset.cat === c.dataset.f;
      p.classList.toggle('hide', !show);
      if (show) { p.classList.add('in'); }
    });
  }));

  /* ---------- contact form (static site → mailto) ---------- */
  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = `${f.get('msg')}\n\n— ${f.get('name')} (${f.get('email')})`;
    location.href = `mailto:suryaganthan.r2024csecs@sece.ac.in?subject=${encodeURIComponent('Portfolio contact from ' + f.get('name'))}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- hero title: hover scramble on brand ---------- */
  const brand = $('.brand');
  brand.addEventListener('pointerenter', () => { delete brand.dataset.scr; });

  /* ---------- konami: glitch burst ---------- */
  const K = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let ki = 0;
  addEventListener('keydown', e => {
    ki = e.key === K[ki] ? ki + 1 : (e.key === K[0] ? 1 : 0);
    if (ki === K.length) { ki = 0; const t = ['mint', 'sky', 'lavender', 'peach', 'rose']; let n = 0; const id = setInterval(() => { window.setTheme(t[n++ % t.length]); if (n > 9) clearInterval(id); }, 160); }
  });

  /* ---------- periodic cyber glitch bursts ---------- */
  if (!reduce) {
    const targets = $$('.hero-title .glitch, .sec-head h2, .brand-name');
    setInterval(() => {
      const t = targets[(Math.random() * targets.length) | 0];
      t.classList.add('burst'); setTimeout(() => t.classList.remove('burst'), 420);
    }, 2600);
  }

  /* start last: everything above must be initialised before the hero starts */
  runBoot();
})();
