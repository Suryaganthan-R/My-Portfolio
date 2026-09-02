const loaderLogs = [
  "Loading Profile Sections",
  "Preparing Project Dossiers",
  "Indexing Skills",
  "Loading Achievements",
  "Access Granted"
];

const typingRoles = [
  "TryHackMe 0xC Guru",
  "Security Researcher",
  "Recon Tool Developer",
  "CTF Player",
  "SOC & Red Team Aspirant"
];

const GITHUB_USERNAME = "suryaganthan";

const featuredRepositories = [
  {
    name: "ShadowTrap",
    html_url: "https://github.com/suryaganthan/ShadowTrap",
    description: "Honeypot project for observing suspicious interaction patterns in a controlled lab setup.",
    language: "Python",
    featured: true
  },
  {
    name: "BadUSB",
    html_url: "https://github.com/suryaganthan/BadUSB",
    description: "BadUSB project built using Raspberry Pi Zero 2W for controlled HID payload testing and security learning.",
    language: "Python",
    featured: true
  }
];

const arsenal = [
  ["Cybersecurity Tools", "Network mapping and service discovery", ["Nmap", "Wireshark", "Burp Suite", "OWASP ZAP", "Metasploit"]],
  ["Programming", "Automation, web logic, and systems practice", ["Python", "Java", "C", "C++", "JavaScript", "HTML", "CSS"]],
  ["Frameworks", "Application building and backend basics", ["React", "Node.js"]]
];

const missions = [
  {
    id: "shadowrecon",
    name: "Operation ShadowRecon",
    status: "ACTIVE",
    focus: "Recon",
    stack: "Python · OSINT · Reporting",
    description: "Passive reconnaissance framework automating subdomains, OSINT, leaks and reporting.",
    extra: "Designed for disciplined target profiling, artifact collection, and repeatable recon notes."
  },
  {
    id: "devilscan",
    name: "Operation DevilScan",
    status: "LAB",
    focus: "Scanner",
    stack: "Python · Recon · ATMS",
    description: "Modular reconnaissance framework with Adaptive Traffic Morphing Scanner (ATMS).",
    extra: "Focuses on modular scanner behavior, traffic shaping concepts, and extensible recon workflows."
  },
  {
    id: "shadowtrap",
    name: "Operation ShadowTrap",
    status: "LAB",
    focus: "Honeypot",
    stack: "Python · Honeypot · Logging",
    description: "Honeypot project built to attract, observe, and log suspicious activity in a controlled environment.",
    extra: "Designed for learning attacker interaction patterns, event logging, and defensive monitoring concepts."
  },
  {
    id: "badusb",
    name: "Operation BadUSB",
    status: "LAB",
    focus: "Hardware Security",
    stack: "Raspberry Pi Zero 2W · HID · Python",
    description: "BadUSB project built using Raspberry Pi Zero 2W for controlled HID payload testing and security learning.",
    extra: "Focused on understanding USB HID behavior, payload execution flow, and defensive awareness in lab environments."
  },
  {
    id: "ai-chat-monitor",
    name: "Operation AI Chat Monitor",
    status: "DEPLOYED",
    focus: "Privacy",
    stack: "JavaScript · Chrome Extension",
    description: "Chrome extension that detects confidential information leakage.",
    extra: "Monitors prompts for risky content patterns before sensitive data leaves the browser."
  },
  {
    id: "blurspot",
    name: "Operation BlurSpot",
    status: "BUILT",
    focus: "Civic Tech",
    stack: "Web · Crowdsourcing · Maps",
    description: "Crowdsourced platform for reporting social infrastructure issues.",
    extra: "Turns public issue reporting into a structured, location-aware civic workflow."
  },
  {
    id: "voice-assistant",
    name: "Operation Voice Assistant",
    status: "BUILT",
    focus: "AI Assistant",
    stack: "Python · Speech · Memory",
    description: "Voice-controlled AI assistant with memory and speech support.",
    extra: "Explores conversational control, speech input, and remembered user context."
  }
];

const terminalLines = [
  "$ whoami",
  "Suryaganthan R",
  "",
  "Role:",
  "Cybersecurity Student",
  "",
  "Status:",
  "Learning. Building. Hacking. Growing.",
  "",
  "Location:",
  "Coimbatore, India",
  "",
  "Clearance:",
  "RED TEAM CANDIDATE",
  "",
  "Type 'help' for project commands."
];

const terminalCommands = {
  help: [
    "Available commands:",
    "help          Show this command list",
    "shadowrecon   Open Operation ShadowRecon details",
    "devilscan     Open Operation DevilScan details",
    "shadowtrap    Open Operation ShadowTrap details",
    "badusb        Open Operation BadUSB details",
    "clear         Clear terminal"
  ],
  shadowrecon: ["Opening Operation ShadowRecon dossier...", "Passive recon, OSINT, leak checks, and reporting modules engaged."],
  devilscan: ["Opening Operation DevilScan dossier...", "Modular recon framework and Adaptive Traffic Morphing Scanner profile loaded."],
  shadowtrap: ["Opening Operation ShadowTrap dossier...", "Honeypot lab profile loaded for controlled activity observation and logging."],
  badusb: ["Opening Operation BadUSB dossier...", "Raspberry Pi Zero 2W HID testing project loaded for controlled lab learning."]
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function runLoader() {
  const loader = document.getElementById("loader");
  const progress = document.getElementById("loaderProgress");
  const logs = document.getElementById("loaderLogs");

  loaderLogs.forEach((log, index) => {
    setTimeout(() => {
      const item = document.createElement("li");
      item.textContent = `> ${log}... ${index === loaderLogs.length - 1 ? "OK" : "DONE"}`;
      logs.appendChild(item);
      progress.style.width = `${((index + 1) / loaderLogs.length) * 100}%`;
    }, 420 * (index + 1));
  });

  setTimeout(() => {
    loader.classList.add("hidden");
    typeTerminalIntro();
  }, 3000);
}

async function typeCyclingText() {
  const target = document.getElementById("typingText");
  let roleIndex = 0;

  while (target) {
    const phrase = typingRoles[roleIndex % typingRoles.length];
    for (let i = 1; i <= phrase.length; i += 1) {
      target.textContent = phrase.slice(0, i);
      await sleep(55);
    }
    await sleep(1200);
    for (let i = phrase.length; i >= 0; i -= 1) {
      target.textContent = phrase.slice(0, i);
      await sleep(28);
    }
    roleIndex += 1;
  }
}

async function typeTerminalIntro() {
  const output = document.getElementById("terminalOutput");
  output.textContent = "";

  for (const line of terminalLines) {
    for (let i = 0; i < line.length; i += 1) {
      output.textContent += line[i];
      await sleep(18);
    }
    output.textContent += "\n";
  }
}

function appendTerminal(lines) {
  const output = document.getElementById("terminalOutput");
  output.textContent += `\n$ ${document.getElementById("terminalCommand").value}\n`;
  lines.forEach((line) => {
    output.textContent += `${line}\n`;
  });
  output.scrollTop = output.scrollHeight;
}

function setupTerminal() {
  const form = document.getElementById("terminalForm");
  const input = document.getElementById("terminalCommand");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const command = input.value.trim().toLowerCase();

    if (command === "clear") {
      document.getElementById("terminalOutput").textContent = "";
      input.value = "";
      return;
    }

    if (terminalCommands[command]) {
      appendTerminal(terminalCommands[command]);
      openMission(command);
    } else {
      appendTerminal([`Command not found: ${command || "empty"}`, "Try 'help'."]);
    }

    input.value = "";
  });
}

function renderArsenal() {
  const grid = document.getElementById("arsenalGrid");
  arsenal.forEach(([category, description, items]) => {
    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "cyber-card panel";
      card.innerHTML = `<small>${category}</small><h3>${item}</h3><p>${description}</p>`;
      grid.appendChild(card);
    });
  });
}

function renderMissions() {
  const grid = document.getElementById("missionGrid");
  missions.forEach((mission) => {
    const card = document.createElement("article");
    card.className = "mission-card panel";
    card.id = mission.id;
    card.innerHTML = `
      <small>${mission.status} // ${mission.focus}</small>
      <h3>${mission.name}</h3>
      <p>${mission.description}</p>
      <div class="mission-meta">
        <span>${mission.stack}</span>
        <span>Focus: ${mission.focus}</span>
      </div>
      <p class="mission-extra">${mission.extra}</p>
      <button type="button" aria-expanded="false">Expand Details</button>
    `;
    card.querySelector("button").addEventListener("click", (event) => {
      const expanded = card.classList.toggle("expanded");
      event.currentTarget.setAttribute("aria-expanded", String(expanded));
      event.currentTarget.textContent = expanded ? "Collapse Details" : "Expand Details";
    });
    grid.appendChild(card);
  });
}

function formatDate(dateValue) {
  if (!dateValue) return "Featured";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric"
  }).format(new Date(dateValue));
}

function mergeFeaturedRepositories(repositories) {
  const existingNames = new Set(repositories.map((repo) => repo.name.toLowerCase()));
  const missingFeatured = featuredRepositories.filter((repo) => !existingNames.has(repo.name.toLowerCase()));
  const mergedRepos = missingFeatured.concat(repositories);

  return mergedRepos.sort((first, second) => {
    const priority = ["shadowtrap", "badusb"];
    const firstIndex = priority.findIndex((name) => first.name.toLowerCase().includes(name));
    const secondIndex = priority.findIndex((name) => second.name.toLowerCase().includes(name));
    const firstPriority = firstIndex === -1 ? priority.length : firstIndex;
    const secondPriority = secondIndex === -1 ? priority.length : secondIndex;

    if (firstPriority !== secondPriority) return firstPriority - secondPriority;
    return 0;
  });
}

function renderRepositories(repositories) {
  const grid = document.getElementById("repoGrid");
  const count = document.getElementById("repoCount");
  const status = document.getElementById("repoStatus");

  grid.innerHTML = "";
  const blockedRepos = new Set(["future_cs_01", "future_cs_02", "future_cs_03"]);
  const mergedRepositories = mergeFeaturedRepositories(repositories).filter(
    (repo) => !blockedRepos.has(repo.name.toLowerCase())
  );
  count.textContent = `${mergedRepositories.length} Repositories Displayed`;
  status.textContent = `Public GitHub repositories plus requested featured projects`;

  if (mergedRepositories.length === 0) {
    grid.innerHTML = `
      <article class="repo-card panel reveal visible">
        <h3>No public repositories</h3>
        <p>This GitHub account does not currently expose public repositories.</p>
      </article>
    `;
    return;
  }

  mergedRepositories.forEach((repo) => {
    const metaItems = [
      `<span>${repo.language || "Code"}</span>`,
      repo.featured ? "<span>Featured</span>" : `<span>Stars ${repo.stargazers_count}</span>`,
      repo.featured ? "<span>Project Repo</span>" : `<span>Forks ${repo.forks_count}</span>`,
      `<span>Updated ${formatDate(repo.updated_at)}</span>`
    ].join("");

    const card = document.createElement("article");
    card.className = "repo-card panel reveal visible";
    card.innerHTML = `
      <h3>${repo.name}</h3>
      <p>${repo.description || "Public GitHub repository."}</p>
      <div class="repo-card__meta">${metaItems}</div>
      <a href="${repo.html_url}" target="_blank" rel="noreferrer">View Repository</a>
    `;
    grid.appendChild(card);
  });
}

async function fetchAllRepositories(page = 1, repos = []) {
  const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&page=${page}&sort=updated`);

  if (!response.ok) {
    throw new Error(`GitHub returned ${response.status}`);
  }

  const data = await response.json();
  const nextRepos = repos.concat(data);

  if (data.length === 100) {
    return fetchAllRepositories(page + 1, nextRepos);
  }

  return nextRepos;
}

async function setupRepositories() {
  const grid = document.getElementById("repoGrid");
  const count = document.getElementById("repoCount");
  const status = document.getElementById("repoStatus");
  const profileLink = document.getElementById("repoProfileLink");

  profileLink.href = `https://github.com/${GITHUB_USERNAME}`;

  try {
    const repos = await fetchAllRepositories();
    renderRepositories(repos);
  } catch (error) {
    count.textContent = "Repository loading failed";
    status.textContent = `Set the correct GitHub username in script.js. Current value: ${GITHUB_USERNAME}`;
    grid.innerHTML = `
      <article class="repo-card panel">
        <h3>GitHub username needed</h3>
        <p>The Repository section is connected to the GitHub API, but this username could not be loaded.</p>
        <div class="repo-card__meta"><span>${error.message}</span></div>
      </article>
    `;
  }
}

function openMission(command) {
  const card = document.getElementById(command);
  if (!card) return;

  card.classList.add("expanded");
  card.querySelector("button").setAttribute("aria-expanded", "true");
  card.querySelector("button").textContent = "Collapse Details";
  card.scrollIntoView({ behavior: "smooth", block: "center" });
}

function setupNavigation() {
  const links = [...document.querySelectorAll(".nav-link")];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
  const menuToggle = document.getElementById("menuToggle");

  function setActiveLink(targetHash) {
    links.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === targetHash);
    });
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("nav-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      setActiveLink(link.getAttribute("href"));
      document.body.classList.remove("nav-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  function updateActiveFromScroll() {
    const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
    if (isAtBottom) {
      setActiveLink("#contact");
      return;
    }

    const checkpoint = window.scrollY + (window.innerWidth > 760 ? 180 : 90);
    let current = sections[0];

    sections.forEach((section) => {
      if (section.offsetTop <= checkpoint) {
        current = section;
      }
    });

    if (current) {
      setActiveLink(`#${current.id}`);
    }
  }

  updateActiveFromScroll();
  window.addEventListener("scroll", updateActiveFromScroll, { passive: true });
}

function setupRevealAnimation() {
  const revealItems = document.querySelectorAll(".section-heading, .panel, .badge-grid span, .intel-strip span");
  revealItems.forEach((item) => item.classList.add("reveal"));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
}

function setupKonami() {
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  const toast = document.getElementById("rootToast");
  let index = 0;

  window.addEventListener("keydown", (event) => {
    index = event.key === code[index] ? index + 1 : 0;
    if (index === code.length) {
      toast.classList.add("show");
      document.body.classList.add("root-mode");
      setTimeout(() => toast.classList.remove("show"), 3200);
      index = 0;
    }
  });
}

function setupMatrixCanvas() {
  const canvas = document.getElementById("matrixCanvas");
  const ctx = canvas.getContext("2d");
  const chars = "01SURYAREDCYBEROPS";
  let drops = [];
  let columns = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.floor(canvas.width / 18);
    drops = Array.from({ length: columns }, () => Math.random() * canvas.height);
  }

  let lastTime = 0;
  const interval = 80;

  function draw(timestamp) {
    requestAnimationFrame(draw);
    if (timestamp - lastTime < interval) return;
    lastTime = timestamp;

    ctx.fillStyle = "rgba(5, 5, 5, 0.18)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "14px JetBrains Mono, monospace";

    drops.forEach((drop, index) => {
      const char = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillStyle = Math.random() > 0.94 ? "#ff3158" : "#00ff9d";
      ctx.fillText(char, index * 18, drop);
      drops[index] = drop > canvas.height && Math.random() > 0.975 ? 0 : drop + 18;
    });
  }

  resize();
  requestAnimationFrame(draw);
  window.addEventListener("resize", resize);
}

document.addEventListener("DOMContentLoaded", () => {
  runLoader();
  typeCyclingText();
  setupTerminal();
  renderArsenal();
  renderMissions();
  setupRepositories();
  setupNavigation();
  setupRevealAnimation();
  setupKonami();
  setupMatrixCanvas();
});
