/* Edit your links here once; every page picks them up. */
const PROFILE = {
  email: "hello@example.com",
  github: "https://github.com/",
  linkedin: "https://www.linkedin.com/",
  instagram: "https://www.instagram.com/",
  resume: "#",
};

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = () => matchMedia("(max-width: 760px)").matches;

  /* ---------- Profile links ---------- */
  $$("[data-link]").forEach((a) => {
    const key = a.dataset.link;
    if (!PROFILE[key]) return;
    a.href = key === "email" ? `mailto:${PROFILE.email}` : PROFILE[key];
    if (a.hasAttribute("data-show")) a.textContent = PROFILE[key];
  });

  /* ---------- Rolling labels ---------- */
  $$("[data-roll]").forEach((el) => {
    const text = el.dataset.roll;
    const row = (cls) => {
      const s = document.createElement("span");
      s.className = cls;
      [...text].forEach((ch, i) => {
        const c = document.createElement("span");
        c.style.setProperty("--i", i);
        c.textContent = ch === " " ? "\u00a0" : ch;
        s.append(c);
      });
      return s;
    };
    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    const roll = document.createElement("span");
    roll.className = "roll";
    roll.setAttribute("aria-hidden", "true");
    roll.append(row("roll__a"), row("roll__b"));
    el.replaceWith(sr, roll);
  });

  /* ---------- Kathmandu clock ---------- */
  const clocks = $$("[data-clock]");
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kathmandu",
      weekday: "short", day: "numeric", month: "short",
      hour: "2-digit", minute: "2-digit", hour12: false,
    });
    const tick = () => {
      const p = Object.fromEntries(fmt.formatToParts(new Date()).map((x) => [x.type, x.value]));
      const t = `${p.weekday} ${p.day} ${p.month}, ${p.hour}:${p.minute}`;
      clocks.forEach((c) => (c.textContent = t));
    };
    tick();
    setInterval(tick, 10000);
  }

  /* ---------- Top bar: glass on scroll, burger menu ---------- */
  const scroller = $(".scroller");
  const topbar = $(".topbar");
  scroller?.addEventListener("scroll", () => topbar.classList.toggle("is-glass", scroller.scrollTop > 8), { passive: true });

  const nav = $(".nav");
  const burger = $(".nav__burger");
  burger?.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open);
  });
  document.addEventListener("click", (e) => {
    if (nav?.classList.contains("is-open") && !nav.contains(e.target)) {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      }
    });
  }, { root: scroller, threshold: 0.12 });
  $$("[data-reveal]").forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i, 6) * 70}ms`;
    io.observe(el);
  });

  /* ---------- Pixel dust trailing the cursor ---------- */
  const card = $(".card");
  const canvas = $(".bg-pixels");
  if (card && canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    const dots = [];
    let running = false;
    const fit = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = card.clientWidth * dpr;
      canvas.height = card.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    addEventListener("resize", fit);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.life -= 0.016;
        d.x += d.vx;
        d.y += d.vy;
        if (d.life <= 0) { dots.splice(i, 1); continue; }
        ctx.globalAlpha = d.life * 0.8;
        ctx.fillStyle = d.c;
        ctx.fillRect(Math.round(d.x), Math.round(d.y), d.s, d.s);
      }
      ctx.globalAlpha = 1;
      if (dots.length) requestAnimationFrame(draw);
      else running = false;
    };

    let last = 0;
    card.addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - last < 24) return;
      last = now;
      const r = card.getBoundingClientRect();
      for (let i = 0; i < 2; i++) {
        dots.push({
          x: e.clientX - r.left + (Math.random() - 0.5) * 18,
          y: e.clientY - r.top + (Math.random() - 0.5) * 18,
          vx: (Math.random() - 0.5) * 0.3,
          vy: -Math.random() * 0.4,
          s: Math.random() < 0.3 ? 4 : 3,
          life: 1,
          c: Math.random() < 0.6 ? "#ffffff" : "#8aa6d4",
        });
      }
      if (!running) { running = true; requestAnimationFrame(draw); }
    });
  }

  /* ---------- Contact form → mail app ---------- */
  const form = $(".form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const subject = encodeURIComponent(`Hello from ${data.get("name")}`);
    const body = encodeURIComponent(`${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`);
    location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
  });

  /* ---------- Home stage ---------- */
  const stage = $(".stage");
  if (!stage) return;

  const files = $$(".file");
  const bubbleWrap = $(".bubble-wrap");
  const bubbleText = $(".bubble__text");
  const face = $(".face");
  const tilt = $(".face__tilt");
  const pupils = $$(".face .pupil");
  const ql = $(".ql");

  const say = (text) => {
    bubbleText.textContent = text;
    bubbleWrap.classList.remove("is-pop");
    void bubbleWrap.offsetWidth;
    bubbleWrap.classList.add("is-pop");
  };

  const lines = [
    "Hi, I'm Nima! 👋",
    "Namaste 🙏",
    "BIT student at Lincoln",
    "Hover a project to peek 👀",
    "Psst… you can drag the icons",
    "Open to internships ✨",
  ];
  let lineIdx = 0;
  let hovering = false;

  const jitter = [[-10, 6], [14, -4], [6, 10], [-8, -6], [10, 8], [-4, -10]];
  const layout = () => {
    if (isMobile()) return;
    const rx = Math.min(stage.clientWidth * 0.34, 430);
    const ry = Math.min(stage.clientHeight * 0.34, 260);
    const angles = [-125, -55, 0, 55, 125, 180];
    files.forEach((f, i) => {
      const a = (angles[i % angles.length] * Math.PI) / 180;
      const [jx, jy] = jitter[i % jitter.length];
      f.style.setProperty("--x", `${Math.round(Math.cos(a) * rx + jx)}px`);
      f.style.setProperty("--y", `${Math.round(Math.sin(a) * ry + jy)}px`);
      f.style.setProperty("--r", `${i % 2 ? 5 : -5}deg`);
    });
  };
  layout();
  addEventListener("resize", layout);

  /* loading counter, then the icons fly out */
  const start = performance.now();
  const duration = reduceMotion ? 1 : 1300;
  const load = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    bubbleText.textContent = `loading ${Math.round(eased * 100)}%`;
    if (t < 1) return requestAnimationFrame(load);
    stage.classList.add("is-loaded");
    say(lines[0]);
    files.forEach((f, i) => setTimeout(() => f.classList.remove("is-hidden"), 120 + i * 90));
    setInterval(() => {
      if (hovering || document.hidden) return;
      lineIdx = (lineIdx + 1) % lines.length;
      say(lines[lineIdx]);
    }, 4200);
  };
  requestAnimationFrame(load);

  /* eyes follow the cursor, head tilts toward it */
  addEventListener("pointermove", (e) => {
    const r = face.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.55;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const k = Math.min(dist / 300, 1) * 4.5;
    pupils.forEach((p) => (p.style.transform = `translate(${(dx / dist) * k}px, ${(dy / dist) * k}px)`));
    const rot = Math.max(-7, Math.min(7, dx / 60));
    tilt.style.transform = `rotate(${rot}deg) translateX(${rot * 0.6}px)`;
  });

  let happyTimer;
  face.addEventListener("click", () => {
    face.classList.add("is-happy");
    clearTimeout(happyTimer);
    happyTimer = setTimeout(() => face.classList.remove("is-happy"), 1600);
    const picks = ["Hehe, that tickles 😄", "Hi again!", "Let's build something!", "Coffee or chiya? ☕"];
    say(picks[Math.floor(Math.random() * picks.length)]);
  });

  /* quick-look preview */
  const showQl = (f) => {
    if (isMobile()) return;
    const icon = $(".file__icon", f);
    const img = $(".ql__img", ql);
    img.innerHTML = icon.innerHTML;
    img.style.setProperty("--bg", icon.style.getPropertyValue("--bg"));
    img.style.setProperty("--fg", icon.style.getPropertyValue("--fg"));
    $(".ql__title", ql).textContent = f.dataset.title;
    $(".ql__kind", ql).textContent = f.dataset.kind;
    $(".ql__line", ql).textContent = f.dataset.line;

    const x = parseFloat(f.style.getPropertyValue("--x")) || 0;
    const y = parseFloat(f.style.getPropertyValue("--y")) || 0;
    const halfH = stage.clientHeight / 2;
    const halfW = stage.clientWidth / 2;
    const outward = x > 0 ? x + 60 : x - 60 - 260;
    const fits = outward > -halfW + 12 && outward + 260 < halfW - 12;
    const left = fits ? outward : x > 0 ? x - 60 - 260 : x + 60;
    const top = Math.max(-halfH + 70, Math.min(halfH - 260, y - 110));
    ql.style.left = `${left}px`;
    ql.style.top = `${top}px`;
    ql.classList.add("is-on");
  };
  const hideQl = () => ql.classList.remove("is-on");

  files.forEach((f) => {
    f.addEventListener("pointerenter", () => {
      if (f.classList.contains("is-dragging")) return;
      hovering = true;
      showQl(f);
      say(f.dataset.line);
      face.classList.add("is-happy");
    });
    f.addEventListener("pointerleave", () => {
      hovering = false;
      hideQl();
      face.classList.remove("is-happy");
    });
    f.addEventListener("dragstart", (e) => e.preventDefault());

    /* drag the icons around the sky */
    let sx, sy, ox, oy, moved = false, down = false;
    f.addEventListener("pointerdown", (e) => {
      if (isMobile() || e.button !== 0) return;
      down = true;
      moved = false;
      sx = e.clientX;
      sy = e.clientY;
      ox = parseFloat(f.style.getPropertyValue("--x")) || 0;
      oy = parseFloat(f.style.getPropertyValue("--y")) || 0;
      f.setPointerCapture(e.pointerId);
    });
    f.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; f.classList.add("is-dragging"); hideQl(); }
      f.style.setProperty("--x", `${ox + dx}px`);
      f.style.setProperty("--y", `${oy + dy}px`);
    });
    const end = () => {
      down = false;
      f.classList.remove("is-dragging");
    };
    f.addEventListener("pointerup", end);
    f.addEventListener("pointercancel", end);
    f.addEventListener("click", (e) => {
      if (moved) { e.preventDefault(); moved = false; }
    });
  });
})();
