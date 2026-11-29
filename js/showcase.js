/**
 * BlackHatters // Standalone Static Showcase Engine (Zero Backend, Zero Login)
 */

(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Boot Screen */
  const boot = document.getElementById("boot");
  if (boot) {
    if (window.location.hash) {
      boot.classList.add("done");
    } else {
      boot.addEventListener("click", () => boot.classList.add("done"));
      setTimeout(() => boot.classList.add("done"), reduce ? 100 : 2300);
    }
  }

  /* 2. Mobile Navbar Toggle */
  const menuBtn = document.getElementById("menu-toggle");
  const navRight = document.getElementById("nav-right");
  if (menuBtn && navRight) {
    menuBtn.addEventListener("click", () => navRight.classList.toggle("open"));
    navRight.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => navRight.classList.remove("open"));
    });
  }

  /* 3. Scroll Progress & Cursor Glow */
  const progressBar = document.getElementById("progress");
  function updateProgress() {
    if (!progressBar) return;
    const h = document.documentElement;
    const denom = Math.max(1, h.scrollHeight - h.clientHeight);
    progressBar.style.width = `${(window.scrollY / denom) * 100}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const glow = document.getElementById("glow");
  if (glow && !reduce) {
    window.addEventListener("mousemove", (e) => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    });
  }

  /* 4. 3D Pulsing Cyber Sphere */
  const canvas = document.getElementById("cyber-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let sphereWidth = window.innerWidth;
    let sphereHeight = window.innerHeight;

    function updateSphereOpacity() {
      const mobileDim = sphereWidth < 768 ? 0.42 : 1;
      const r = Math.min(window.scrollY / Math.max(1, window.innerHeight), 1);
      canvas.style.opacity = String((1 - r * 0.72) * mobileDim);
    }

    function resizeSphere() {
      sphereWidth = canvas.width = window.innerWidth;
      sphereHeight = canvas.height = window.innerHeight;
      updateSphereOpacity();
    }
    window.addEventListener("resize", resizeSphere);
    window.addEventListener("scroll", updateSphereOpacity, { passive: true });
    resizeSphere();

    const N = 115;
    const pts = [];
    const gr = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < N; i++) {
      const t = (2 * Math.PI * i) / gr;
      const p = Math.acos(1 - (2 * (i + 0.5)) / N);
      pts.push({
        x: Math.cos(t) * Math.sin(p),
        y: Math.sin(t) * Math.sin(p),
        z: Math.cos(p),
      });
    }

    let rotX = 0;
    let rotY = 0;
    let tX = 0;
    let tY = 0;
    let pulseT = 0;

    window.addEventListener("mousemove", (e) => {
      tY = (e.clientX / Math.max(1, sphereWidth) - 0.5) * 1.4;
      tX = -(e.clientY / Math.max(1, sphereHeight) - 0.5) * 1.4;
    });

    function animate() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, sphereWidth, sphereHeight);
        rotY += (reduce ? 0.0005 : 0.003) + (tY - rotY) * 0.02;
        rotX += (tX - rotX) * 0.02;
        pulseT += 0.012;

        const R =
          (sphereWidth >= 768
            ? Math.min(sphereWidth * 0.25, sphereHeight * 0.34)
            : Math.min(sphereWidth, sphereHeight) * 0.32) *
          (1 + Math.sin(pulseT) * 0.015);
        const cx = sphereWidth >= 768 ? sphereWidth * 0.73 : sphereWidth * 0.5;
        const cy = sphereWidth >= 768 ? sphereHeight * 0.53 : sphereHeight * 0.58;
        const cX = Math.cos(rotX);
        const sX = Math.sin(rotX);
        const cY = Math.cos(rotY);
        const sY = Math.sin(rotY);

        const pr = pts.map(({ x, y, z }) => {
          const x1 = x * cY - z * sY;
          const z1 = z * cY + x * sY;
          const y2 = y * cX - z1 * sX;
          const z2 = z1 * cX + y * sX;
          const p = 600 / (600 - z2 * R);
          return { x: cx + x1 * R * p, y: cy + y2 * R * p, z: z2, s: p };
        });

        const maxDistSq = 7225;
        ctx.lineWidth = 0.8;
        for (let i = 0; i < pr.length; i++) {
          const pi = pr[i];
          for (let j = i + 1; j < pr.length; j++) {
            const pj = pr[j];
            const dx = pi.x - pj.x;
            const dy = pi.y - pj.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < maxDistSq) {
              const d = Math.sqrt(d2);
              const a = (1 - d / 85) * (((pi.z + pj.z) / 2 + 1) / 2) * 0.44;
              ctx.strokeStyle = `rgba(255,255,255,${a.toFixed(2)})`;
              ctx.beginPath();
              ctx.moveTo(pi.x, pi.y);
              ctx.lineTo(pj.x, pj.y);
              ctx.stroke();
            }
          }
        }

        for (let i = 0; i < pr.length; i++) {
          const p = pr[i];
          const hot = !reduce && Math.sin(pulseT * 2 + i) > 0.97;
          ctx.fillStyle = hot
            ? "#ffffff"
            : `rgba(255,255,255,${Math.max(0.15, (p.z + 1) / 2).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1.2, p.s * (hot ? 3.2 : 2.1)), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(animate);
    }
    animate();
  }

  /* 5. Reveal + Animated Counters */
  function countUp(el) {
    const end = Number(el.getAttribute("data-count") || 0);
    const suf = el.getAttribute("data-suffix") || "";
    let n = 0;
    function step() {
      n += Math.max(1, end / 36);
      if (n >= end) {
        el.textContent = `${end}${suf}`;
      } else {
        el.textContent = `${Math.floor(n)}${suf}`;
        requestAnimationFrame(step);
      }
    }
    step();
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("active");
          e.target.querySelectorAll("[data-count]").forEach(countUp);
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* 6. Scroll Gallery Parallax */
  const shots = Array.from(document.querySelectorAll(".shot"));
  let ticking = false;

  function updateShots() {
    const vh = window.innerHeight || 800;
    shots.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = reduce ? 1 : Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
      el.style.setProperty("--p", p.toFixed(3));
      if (!reduce) {
        el.style.setProperty("--y", `${((r.top + r.height / 2 - vh / 2) * -0.08).toFixed(1)}px`);
      }
    });
    ticking = false;
  }

  if (shots.length > 0) {
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateShots);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateShots);
    updateShots();
  }

  /* 7. Typing Tagline */
  const typed = document.getElementById("typed");
  if (typed) {
    const lines = [
      "> ethical hacking",
      "> penetration testing",
      "> CTF & red teaming",
      "> server hardening",
    ];
    let li = 0;
    let ci = 0;
    let del = false;

    function typeLoop() {
      const s = lines[li];
      typed.textContent = s.slice(0, ci);
      if (!del && ci < s.length) {
        ci += 1;
        setTimeout(typeLoop, 65);
      } else if (!del) {
        del = true;
        setTimeout(typeLoop, 1300);
      } else if (ci > 0) {
        ci -= 1;
        setTimeout(typeLoop, 32);
      } else {
        del = false;
        li = (li + 1) % lines.length;
        setTimeout(typeLoop, 280);
      }
    }

    if (reduce) typed.textContent = lines[0];
    else setTimeout(typeLoop, window.location.hash ? 350 : 2600);
  }

  /* 8. Glitch Headline & Telemetry Ticker */
  const glitchEl = document.getElementById("glitch");
  if (glitchEl && !reduce) {
    setInterval(() => {
      glitchEl.classList.remove("on");
      void glitchEl.offsetWidth;
      glitchEl.classList.add("on");
      setTimeout(() => glitchEl.classList.remove("on"), 360);
    }, 3800);
  }

  const ticker = document.getElementById("ticker");
  if (ticker) {
    const items = [
      "THREAT LEVEL: LOW",
      "ETHICAL OPS: 100%",
      "ZERO-DAY WATCH: ACTIVE",
      "PACKET INSPECTION: ON",
      "RED TEAMING: READY",
      "ENCRYPTION: AES-256-GCM",
    ];
    const html = items.map((s) => `<span>${s}</span>`).join("");
    ticker.innerHTML = html + html + html;
  }

  /* 9. Interactive Showcase Terminal (Static Commands Only) */
  const termBox = document.getElementById("terminal-box");
  const out = document.getElementById("term-output");
  const inp = document.getElementById("term-input");

  if (termBox && out && inp) {
    termBox.addEventListener("click", () => inp.focus());

    const ASCII_BANNER = [
      " ____  _        _    ____ _  __  _   _    _  _____ _____ _____ ____  ____  ",
      "| __ )| |      / \\  / ___| |/ / | | | |  / \\|_   _|_   _| ____|  _ \\/ ___| ",
      "|  _ \\| |     / _ \\| |   | ' /  | |_| | / _ \\ | |   | | |  _| | |_) \\___ \\ ",
      "| |_) | |___ / ___ \\ |___| . \\  |  _  |/ ___ \\| |   | | | |___|  _ < ___) |",
      "|____/|_____/_/   \\_\\____|_|\\_\\ |_| |_/_/   \\_\\_|   |_| |_____|_| \\_\\____/ ",
    ].join("\n");

    const ASCII_HAT = [
      "           .-------------------------.",
      "         .'  _______________________  '.",
      "        /   /  ###################  \\   \\",
      "   ____/___/___###################___\\___\\____",
      "  '-------------------------------------------'",
      "      \\   [>======]       [======<]   /",
      "       \\     \\  \\   .---.   /  /     /",
      "        \\     '---.       .---'     /",
      "         \\         '-----'         /",
      "          '--[ BLACKHATTERS SEC ]--'",
    ].join("\n");

    const commands = {
      help: "Available commands: whoami, mission, status, skills, scan, banner, ascii, date, clear",
      whoami: "Black Hatters — Offensive & Defensive Cybersecurity Collective.",
      mission: "Break systems ethically. Share knowledge. Defend the digital frontier.",
      status: "[OK] All nodes operational. Firewall active. Collective showcase online.",
      skills: "pentest • CTF • reverse engineering • crypto • forensics • hardening",
      banner: ASCII_BANNER,
      ascii: ASCII_HAT,
      date: () => new Date().toUTCString(),
    };

    function printLine(text, color, isPre) {
      const el = document.createElement(isPre ? "pre" : "div");
      el.style.color = color || "#a1a1aa";
      el.style.marginBottom = "8px";
      if (isPre) {
        el.style.fontFamily = "inherit";
        el.style.fontSize = "0.7rem";
        el.style.lineHeight = "1.15";
        el.style.whiteSpace = "pre";
        el.style.overflowX = "auto";
        el.textContent = text;
        out.insertBefore(el, inp.parentElement);
        out.scrollTop = out.scrollHeight;
        return;
      }
      out.insertBefore(el, inp.parentElement);
      if (reduce) {
        el.textContent = text;
        return;
      }
      let i = 0;
      (function typeChar() {
        el.textContent = text.slice(0, ++i);
        out.scrollTop = out.scrollHeight;
        if (i < text.length) setTimeout(typeChar, 9);
      })();
    }

    function runCmd(rawCmd) {
      const cmd = rawCmd.trim().toLowerCase();
      const row = inp.parentElement;
      if (!cmd) return;

      if (cmd === "clear") {
        Array.from(out.children).forEach((child) => {
          if (child !== row) child.remove();
        });
        inp.value = "";
        inp.focus();
        return;
      }

      const line = document.createElement("div");
      const promptSpan = document.createElement("span");
      promptSpan.className = "prompt";
      promptSpan.textContent = "root@blackhatters:~$ ";
      line.appendChild(promptSpan);
      line.appendChild(document.createTextNode(cmd));
      out.insertBefore(line, row);

      if (cmd === "scan") {
        ["[*] scanning perimeter...", "[*] probing defense layers...", "[OK] 0 unauthorized intrusions."].forEach(
          (s, idx) => setTimeout(() => printLine(s, idx === 2 ? "#22c55e" : null, false), idx * 550)
        );
      } else if (cmd === "banner" || cmd === "ascii") {
        printLine(commands[cmd], "#ffffff", true);
      } else if (Object.prototype.hasOwnProperty.call(commands, cmd)) {
        const res = commands[cmd];
        printLine(typeof res === "function" ? res() : res, null, false);
      } else {
        printLine(`Command not found: '${cmd}'. Type 'help'.`, null, false);
      }

      inp.value = "";
      out.scrollTop = out.scrollHeight;
    }

    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") runCmd(inp.value);
    });
  }
})();
