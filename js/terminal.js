/* Interactive shell. Every answer is taken from the resume — nothing invented. */
(function () {
  'use strict';
  const body = document.getElementById('termBody');
  const form = document.getElementById('termForm');
  const input = document.getElementById('termInput');
  if (!body) return;

  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const L = (t, cls) => `<span class="${cls || 'o'}">${t}</span>`;

  const CMDS = {
    help: () => [
      L('Available commands:', 'h'),
      '  whoami        who I am',
      '  about         short bio',
      '  edu           education',
      '  exp           internships',
      '  projects      what I have built',
      '  skills        tools & languages',
      '  ctf           competitions & platforms',
      '  achievements  leadership & awards',
      '  certs         certifications',
      '  contact       how to reach me',
      '  resume        download the resume',
      '  theme <name>  rose | mint | sky | lavender | peach',
      '  neofetch      system card',
      '  clear         clear the screen',
      L('tip: ↑/↓ history · Tab autocomplete · press ` anywhere to focus', 'd'),
    ],
    whoami: () => ['Suryaganthan R (a.k.a. thango)', 'B.E. CSE (Cyber Security) @ Sri Eshwar College of Engineering, Coimbatore', 'I break • build • secure systems.'],
    about: () => ['Cybersecurity student focused on web application security, OSINT, digital forensics, SOC work and red-team tooling.', 'Interned at the Cybercrime Police and Infoziant; built Ciphera, ShadowTrap, BadUSB and Anonymous Hyena.'],
    edu: () => [
      L('2024–2028', 'c') + '  B.E. CSE (CYS), Sri Eshwar College of Engineering — CGPA 7.77 (IV Sem)',
      L('2023–2024', 'c') + '  HSC, Sri Chaitanya Techno School — 71.60%',
      L('2021–2022', 'c') + '  SSLC, Sri Chaitanya Techno School — 76.80%',
    ],
    exp: () => [
      L('JUL 2026', 'c') + '  Cybersecurity Intern — Cybercrime Police',
      '          web app testing & vuln assessment · OSINT · digital forensics · network security · incident response',
      L('DEC 2025', 'c') + '  Cybersecurity Intern — Infoziant',
      '          built Ciphera CTF platform · OSINT challenges · Python, Flask, Linux, Git/GitHub',
    ],
    projects: () => [
      L('Anonymous Hyena', 'h') + '  (JAN 2026) centralized security suite, RBAC + GitHub integration',
      L('BadUSB HID Platform', 'h') + '  (MAY 2026) Pi Zero 2 W, USB Gadget/ConfigFS, Ducky Script',
      L('ShadowTrap', 'h') + '  (NOV 2025) network honeypot monitoring system',
      L('Ciphera', 'h') + '  (DEC 2025) CTF platform built at Infoziant',
      L('repos: <a href="https://github.com/Suryaganthan-R" target="_blank" rel="noopener">github.com/Suryaganthan-R</a>', 'd'),
    ],
    skills: () => [
      L('security   ', 'c') + 'Wireshark, Nmap, Burp Suite, Metasploit, Wazuh, Splunk (Fundamentals), VirusTotal',
      L('languages  ', 'c') + 'Python, C, C++, Java, HTML, CSS',
      L('databases  ', 'c') + 'MySQL, MongoDB',
      L('frameworks ', 'c') + 'Metasploit, STRIDE',
      L('domains    ', 'c') + 'Web Application Security | SIEM | Malware Analysis',
      L('dev tools  ', 'c') + 'Git | GitHub | VS Code | Jupyter Notebook',
    ],
    ctf: () => [
      L('AXIOS CTF', 'h') + ' — Top 10, PSG Coimbatore (2026)',
      'TryHackMe: Top 1%   · LetsDefend: 30+ alerts',
      'SkillRack: 1100+ problems · LeetCode: 100+ problems',
    ],
    achievements: () => [
      'GDG On Campus SECE — Co-Organizer (Cybersecurity)  2025–2026',
      'WiCyS — Technical Lead, SECE  2025–2026',
      'Sri Eshwar Blue House — Captain  2026',
      'AXIOS CTF — Top 10, PSG, Coimbatore  2026',
      'Creathon & Freshathon — 1st Place, SECE  2025',
    ],
    certs: () => [
      'Network Defense Essentials ........ EC-Council · 2026',
      'Certified Ethical Hacker (CEH) .... EC-Council · ongoing',
      'CompTIA Security+ ................. CompTIA · ongoing',
      'SOC Analyst Learning Path ......... LetsDefend · 2026',
      'Certified Red Team Analyst (CRTA) . CyberWarfare Labs · 2026',
      'Web Fundamentals .................. TryHackMe · 2025',
      'Python (Zero to Hero) ............. Udemy · 2025',
      'Mastering DS using C and C++ ...... IIT Bombay · 2025',
      'JavaScript OOPs ................... Udemy · 2024',
    ],
    contact: () => [
      'email    <a href="mailto:suryaganthan.r2024csecs@sece.ac.in">suryaganthan.r2024csecs@sece.ac.in</a>',
      'phone    <a href="tel:+916381926572">+91 63819 26572</a>',
      'linkedin <a href="https://www.linkedin.com/in/suryaganthan" target="_blank" rel="noopener">linkedin.com/in/suryaganthan</a>',
      'github   <a href="https://github.com/Suryaganthan-R" target="_blank" rel="noopener">github.com/Suryaganthan-R</a>',
    ],
    resume: () => { setTimeout(() => { const a = document.createElement('a'); a.href = 'assets/Suryaganthan_R_Resume.pdf'; a.download = ''; a.click(); }, 300); return ['Downloading Suryaganthan_R_Resume.pdf ...']; },
    neofetch: () => [
      L('  thango@astra', 'h'),
      L('  ─────────────', 'd'),
      L('  Role    ', 'c') + 'Cybersecurity student & builder',
      L('  School  ', 'c') + 'Sri Eshwar College of Engineering',
      L('  Stack   ', 'c') + 'Python · Flask · Linux · Git',
      L('  Focus   ', 'c') + 'Web Sec · OSINT · DFIR · SOC · Red Team',
      L('  THM     ', 'c') + 'Top 1%',
      L('  Uptime  ', 'c') + Math.floor(performance.now() / 1000) + 's (this tab)',
    ],
    ls: () => ['about/  arsenal/  experience/  projects/  ctf/  credentials/  contact/  README.md'],
    'cat readme.md': () => ['Welcome. Try: help'],
    'cat README.md': () => ['Welcome. Try: help'],
    date: () => [new Date().toString()],
    pwd: () => ['/home/thango'],
    echo: a => [esc(a.join(' '))],
    sudo: () => [L('thango is not in the sudoers file. This incident will be reported.', 'h')],
    'rm -rf /': () => [L('nice try 😄 — read-only filesystem.', 'h')],
    theme: a => {
      const ok = ['rose', 'mint', 'sky', 'lavender', 'peach'];
      if (!ok.includes(a[0])) return ['usage: theme <' + ok.join('|') + '>'];
      window.setTheme && window.setTheme(a[0]); return ['theme → ' + a[0]];
    },
    clear: () => { body.innerHTML = ''; return null; },
  };
  CMDS.cls = CMDS.clear; CMDS.ll = CMDS.ls; CMDS.edu = CMDS.edu; CMDS.education = CMDS.edu; CMDS.experience = CMDS.exp;
  CMDS.skill = CMDS.skills; CMDS.certifications = CMDS.certs; CMDS.project = CMDS.projects; CMDS.achievement = CMDS.achievements;

  const hist = []; let hi = 0;
  const print = html => { const d = document.createElement('div'); d.innerHTML = html; body.appendChild(d); body.scrollTop = body.scrollHeight; };

  function run(raw) {
    const line = raw.trim();
    print(L('thango@astra:~$ ', 'p') + esc(raw));
    if (!line) return;
    hist.push(line); hi = hist.length;
    const [c, ...args] = line.split(/\s+/);
    const fn = CMDS[line] || CMDS[c.toLowerCase()];
    if (!fn) { print(L(`command not found: ${esc(c)} — try <b>help</b>`, 'h')); return; }
    const out = fn(args);
    if (out) out.forEach(l => print(l));
  }

  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) input.value = hist[--hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); input.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ''); }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const v = input.value.toLowerCase(); if (!v) return;
      const m = Object.keys(CMDS).filter(k => k.startsWith(v) && !['cls', 'll'].includes(k));
      if (m.length === 1) input.value = m[0]; else if (m.length > 1) print(L(m.join('  '), 'd'));
    }
  });
  document.querySelectorAll('.term-hints button').forEach(b => b.addEventListener('click', () => { run(b.dataset.cmd); input.focus({ preventScroll: true }); }));
  document.getElementById('term').addEventListener('click', e => { if (!getSelection().toString() && !e.target.closest('a,button')) input.focus({ preventScroll: true }); });

  // "`" focuses the shell from anywhere
  addEventListener('keydown', e => {
    if (e.key === '`' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); document.getElementById('terminal').scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => input.focus({ preventScroll: true }), 500);
    }
  });

  print(L('thango.exe shell v1.0 — type ', 'd') + L('help', 'h') + L(' to list commands.', 'd'));
})();
