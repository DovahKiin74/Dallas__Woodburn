/* ===== SETTINGS ===== */
const SITE = "https://www.dallaswoodburn.com";
const SUPABASE = { url: "", key: "", table: "newsletter" };
const GIFT_TAG = {
  show: true,
  text: "12 Days of Writing Gifts",
  url: "https://dallaswoodburn.thrivecart.com/12-days-of-writing-gifts/"
};

/* ===== HELPERS ===== */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const cl = (v) => Math.min(1, Math.max(0, v));
const rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const mob = () => innerWidth <= 800;
const NS = "http://www.w3.org/2000/svg";

/* ===== RIBBON ENGINE (SVG) ===== */
function ribbon(svg, d, { w = 22, twist = 260, from = 0, to = 1 } = {}) {
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", d);
  const len = path.getTotalLength();
  const n = Math.max(2, Math.ceil(len / 6));
  const pts = [];

  for (let i = 0; i <= n; i++) {
    const a = path.getPointAtLength((len * i) / n);
    const b = path.getPointAtLength(Math.min(len, (len * i) / n + 1));
    const c = path.getPointAtLength(Math.max(0, (len * i) / n - 1));
    const dx = b.x - c.x;
    const dy = b.y - c.y;
    const h = Math.hypot(dx, dy) || 1;
    pts.push([a.x, a.y, -dy / h, dx / h, (len * i) / n]);
  }

  const els = ["#6f1a32", "#8a2440", "#9E2A4A", "#c25a76"].map((f) => {
    const e = document.createElementNS(NS, "path");
    e.setAttribute("fill", f);
    e.setAttribute("stroke", f);
    e.setAttribute("stroke-width", ".6");
    svg.appendChild(e);
    return e;
  });

  return (p = 1, phase = 0) => {
    const out = ["", "", "", ""];
    const end = Math.floor(n * Math.min(p, to));
    for (let i = Math.floor(n * from); i < end; i++) {
      const q = pts[i];
      const r = pts[i + 1];
      const t = Math.cos((q[4] / twist) * 3.14 + phase);
      const t2 = Math.cos((r[4] / twist) * 3.14 + phase);
      const h = (w / 2) * (0.3 + 0.7 * Math.abs(t));
      const h2 = (w / 2) * (0.3 + 0.7 * Math.abs(t2));
      out[t > 0 ? (t > 0.75 ? 3 : 2) : t < -0.6 ? 0 : 1] +=
        `M${q[0] + q[2] * h} ${q[1] + q[3] * h}` +
        `L${r[0] + r[2] * h2} ${r[1] + r[3] * h2}` +
        `L${r[0] - r[2] * h2} ${r[1] - r[3] * h2}` +
        `L${q[0] - q[2] * h} ${q[1] - q[3] * h}Z`;
    }
    els.forEach((e, i) => e.setAttribute("d", out[i]));
  };
}

const heart = (x, y, s) =>
  `M${x} ${y - s * 0.45}` +
  `C${x - s * 0.5} ${y - s * 1.15} ${x - s * 1.35} ${y - s * 0.45} ${x - s * 0.9} ${y + s * 0.15}` +
  `C${x - s * 0.6} ${y + s * 0.55} ${x - s * 0.2} ${y + s * 0.75} ${x} ${y + s}` +
  `C${x + s * 0.2} ${y + s * 0.75} ${x + s * 0.6} ${y + s * 0.55} ${x + s * 0.9} ${y + s * 0.15}` +
  `C${x + s * 1.35} ${y - s * 0.45} ${x + s * 0.5} ${y - s * 1.15} ${x} ${y - s * 0.45}`;

/* ===== LAYOUT & RIBBON DRAWERS ===== */
let draw = {};
let words = [];

function layout() {
  draw = {};
  if (!$("#hero") || $("#page-home").hidden) return;

  $$("#back,#front,#accent,#line,#wave").forEach((s) => {
    if (s) s.innerHTML = "";
  });

  const hr = $("#hero").getBoundingClientRect();
  const me = $("#me").getBoundingClientRect();
  const m = mob();

  const cx = me.left - hr.left + me.width / 2;
  const cy = me.top - hr.top + me.height * 0.42;
  const s = me.width * (m ? 0.62 : 0.78);

  const d =
    `M-40 ${hr.height * (m ? 0.5 : 0.82)}` +
    `C${hr.width * 0.25} ${hr.height * (m ? 0.45 : 0.95)} ${cx - s} ${cy + s * 1.4} ${cx} ${cy - s * 0.45}` +
    heart(cx, cy, s).replace(/^M[^C]+/, "") +
    `S${hr.width} ${cy + s * 1.5} ${hr.width + 40} ${cy + s * 0.6}`;

  const back = ribbon($("#back"), d, { w: m ? 14 : 24, twist: 260 });
  const front = ribbon($("#front"), d, { w: m ? 14 : 24, twist: 260, from: 0.6, to: 0.74 });

  draw.hero = (p, phase = 0) => {
    back(p, phase);
    front(p, phase);
  };

  if ($("#accent")) {
    const accD =
      `M${cx - s * 0.95} ${cy + s * 1.05}` +
      `C${cx - s * 1.15} ${cy - s * 0.65} ${cx - s * 0.25} ${cy - s * 1.55} ${cx} ${cy - s * 1.6}` +
      `C${cx + s * 0.25} ${cy - s * 1.55} ${cx + s * 1.15} ${cy - s * 0.65} ${cx + s * 0.95} ${cy + s * 1.05}`;
    const accent = ribbon($("#accent"), accD, { w: m ? 10 : 16, twist: 210 });
    const prevHero = draw.hero;
    draw.hero = (p, phase = 0) => {
      prevHero(p, phase);
      accent(p, phase * 0.7);
    };
  }

  const sh = $("#shelf").getBoundingClientRect();
  let line = "";
  const rows = {};

  $$(".book div").forEach((x) => {
    const a = x.parentNode;
    const top = a.offsetTop;
    (rows[top] = rows[top] || { h: x.offsetHeight, c: [] }).c.push(
      a.offsetLeft + a.offsetWidth / 2
    );
  });

  Object.entries(rows).forEach(([top, row]) => {
    const y = +top + row.h + 10;
    line += `M0 ${y}`;
    row.c.forEach((x) => (line += `L${x - 70} ${y}Q${x} ${y + 22} ${x + 70} ${y}`));
    line += `L${sh.width} ${y}`;
  });

  const shelves = line
    .split(/(?=M)/)
    .map((d) => ribbon($("#line"), d, { w: m ? 10 : 14, twist: 500 }));
  draw.shelf = (p) => shelves.forEach((f) => f(p));

  const W = $("#wave").clientWidth;
  draw.wave = (t) => {
    const g = $("#wave");
    g.innerHTML = "";
    let p = "M0 90";
    for (let x = 8; x <= W; x += 8) {
      p += `L${x} ${
        90 + Math.sin(x / 55 - t) * 55 * Math.sin((x / W) * 3.14) * Math.sin(x / 23 + t * 0.7)
      }`;
    }
    ribbon(g, p, { w: 16, twist: 180 })(1, t);
  };
  draw.wave(0);

  $$(".tie").forEach((t) => {
    t.innerHTML = "";
    ribbon(t, "M0 18C200 34 500 2 760 20", { w: 16, twist: 300 })();
  });

  if (rm) {
    draw.hero(1, 0);
    draw.shelf(1);
  }
}

/* ===== ROUTER ===== */
const PAGE_MAP = {
  "": "page-home",
  home: "page-home",
  about: "page-about",
  books: "page-books",
  "book-coaching": "page-book-coaching",
  podcast: "page-podcast",
  news: "page-news",
  contact: "page-contact"
};

const TITLES = {
  "": "Dallas Woodburn | Author & Book Coach",
  about: "About | Dallas Woodburn",
  books: "Books | Dallas Woodburn",
  "book-coaching": "Book Coaching | Dallas Woodburn",
  podcast: "Podcast | Dallas Woodburn",
  news: "News & Blog | Dallas Woodburn",
  contact: "Get In Touch | Dallas Woodburn"
};

function render() {
  let k = location.hash.replace("#/", "");
  const targetId = PAGE_MAP[k] || "page-home";
  const isHome = targetId === "page-home";

  $$(".page-view").forEach((el) => (el.hidden = true));
  const active = document.getElementById(targetId);
  if (active) active.hidden = false;

  scrollTo(0, 0);
  document.title = TITLES[k] || TITLES[""];

  if (isHome) {
    words = $$("#intro span");
    layout();
    start = performance.now() + (intro ? 1900 : 0);
    intro = false;
    $$(".book").forEach((b) => io.observe(b));
  }
}

/* ===== OBSERVER FOR BOOKS ===== */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.target.classList.toggle("on", e.isIntersecting)),
  { threshold: 0.3 }
);

/* ===== MENU / TAB ===== */
const root = document.documentElement;
const tab = $("#tab");
const menuEl = $("#menu");

function setMenu(open) {
  root.classList.toggle("open", open);
  tab.setAttribute("aria-expanded", open);
  tab.textContent = open ? "CLOSE" : "MENU";
}

tab.onclick = () => setMenu(!root.classList.contains("open"));
addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
menuEl.onclick = (e) => {
  if (e.target.tagName === "A") setMenu(false);
};

/* ===== ROUTE SWEEP TRANSITION ===== */
addEventListener("hashchange", () => {
  if (rm) return render();
  const s = $("#sweep");
  s.classList.remove("go");
  void s.offsetWidth;
  s.classList.add("go");
  setTimeout(render, 430);
});

/* ===== GIFT TAG ===== */
if (GIFT_TAG.show) {
  const t = document.createElement("div");
  t.id = "tag";
  t.innerHTML = `<a href="${GIFT_TAG.url}">${GIFT_TAG.text}</a><button aria-label="Dismiss">×</button>`;
  t.querySelector("button").onclick = () => t.remove();
  document.body.appendChild(t);
}

/* ===== FOOTER BOW RIBBON ===== */
const bow = $("#bow");
[
  "M130 62C90 0 20 10 34 58S100 80 130 62",
  "M130 62C170 0 240 10 226 58S160 80 130 62",
  "M130 62C110 84 92 108 66 122",
  "M130 62C150 84 168 108 194 122"
].forEach((d) => ribbon(bow, d, { w: 17, twist: 110 })());

/* ===== NEWSLETTER FORM ===== */
$("#news").onsubmit = async (e) => {
  e.preventDefault();
  const n = $("#note");
  const c = SUPABASE;
  if (!c.url) {
    n.textContent = "Signup isn't connected yet, so your email was not saved.";
    return;
  }
  try {
    const r = await fetch(`${c.url}/rest/v1/${c.table}`, {
      method: "POST",
      headers: {
        apikey: c.key,
        Authorization: "Bearer " + c.key,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email: e.target.email.value, consent: true })
    });
    if (!r.ok) throw 0;
    e.target.reset();
    n.textContent = "You're signed up. Thank you!";
  } catch {
    n.textContent = "That didn't go through. Please try again.";
  }
};

/* ===== CONTACT FORM ===== */
const contactForm = $("#contactForm");
if (contactForm) {
  contactForm.onsubmit = async (e) => {
    e.preventDefault();
    const note = $("#contactNote");
    const fd = new FormData(contactForm);
    if (!SUPABASE.url) {
      note.textContent = "Contact form isn't connected yet (TODO backend).";
      return;
    }
    try {
      const r = await fetch(`${SUPABASE.url}/rest/v1/messages`, {
        method: "POST",
        headers: {
          apikey: SUPABASE.key,
          Authorization: "Bearer " + SUPABASE.key,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          first_name: fd.get("firstName"),
          last_name: fd.get("lastName"),
          email: fd.get("email"),
          message: fd.get("message")
        })
      });
      if (!r.ok) throw 0;
      contactForm.reset();
      note.textContent = "Message sent! Thank you.";
    } catch {
      note.textContent = "That didn't send. Please try again.";
    }
  };
}

/* ===== OPENER ANIMATION ===== */
let intro = false;
let start = 0;
let seen = false;
try {
  seen = sessionStorage.getItem("seen");
} catch {}

if (!rm && !seen && !location.hash.replace("#/", "")) {
  intro = true;
  try {
    sessionStorage.setItem("seen", 1);
  } catch {}

  const o = document.createElement("div");
  o.id = "open";
  o.innerHTML = '<svg class="rb"></svg><div class="bk"><i></i><b></b></div>';
  document.body.appendChild(o);

  const x = innerWidth / 2;
  const y = innerHeight * 0.5;
  const s = Math.min(innerWidth * 0.3, innerHeight * 0.3);

  const r = ribbon(
    o.firstChild,
    `M${x} -20L${x} ${y - s * 0.45}` + heart(x, y, s).replace(/^M[^C]+/, ""),
    { w: 22 }
  );

  const t0 = performance.now();
  (function f(t) {
    r(cl((t - t0) / 1100));
    if (t - t0 < 1150) requestAnimationFrame(f);
  })(t0);

  setTimeout(() => (o.style.opacity = 0), 1900);
  setTimeout(() => o.remove(), 2400);
}

/* ===== SPRING + MAIN SCROLL LOOP ===== */
const sp = {};

function spring(k, target, dt) {
  const s = sp[k] || (sp[k] = { x: target, v: 0 });
  s.v += (-90 * (s.x - target) - 22 * s.v) * dt;
  s.x += s.v * dt;
  return s.x;
}

const prog = (e) => {
  const r = e.getBoundingClientRect();
  return cl(-r.top / Math.max(1, r.height - innerHeight));
};

let last = 0;
let done = {};

function loop(t) {
  const dt = Math.min(0.03, (t - last) / 1000 || 0.016);
  last = t;

  if (draw.hero && !rm && !$("#page-home").hidden) {
    const h = cl((t - start) / 1600);

    const heroRect = $("#hero").getBoundingClientRect();
    const heroProg = cl(-heroRect.top / Math.max(1, innerHeight));
    const phase = t / 1400 + heroProg * 1.8;

    if (h < 1 || done.hero !== draw.hero || heroProg < 1) {
      draw.hero(h, phase);
      if (h === 1 && heroProg >= 1) done.hero = draw.hero;
    }

    const copy = $(".hero-copy");
    if (copy) {
      copy.style.transform = `translateY(${heroProg * -26}px)`;
      copy.style.opacity = 1 - heroProg * 0.35;
    }
    const meWrap = $("#me-wrap");
    if (meWrap) {
      const floatY = Math.sin(t / 1900) * 6;
      meWrap.style.transform = `translateY(${heroProg * 34 + floatY}px)`;
    }

    const s = $("#shelf").getBoundingClientRect();
    const sp1 = spring("s", cl((innerHeight - s.top) / (innerHeight * 0.9)), dt);
    draw.shelf(sp1);

    const w = $("#wave").getBoundingClientRect();
    if (w.top < innerHeight && w.bottom > 0) draw.wave(t / 900);

    const m = spring(
      "m",
      mob()
        ? cl((innerHeight * 0.8 - $("#intro").getBoundingClientRect().top) / $("#intro").offsetHeight)
        : prog($("#meet")),
      dt
    );

    words.forEach((e, i) => {
      e.style.opacity = 0.12 + 0.88 * cl((m / 0.75) * words.length - i);
    });

    $("#turn").style.transform = `perspective(1200px) rotateY(${180 * cl((m - 0.35) / 0.4)}deg)`;

    const sr = $("#spread").getBoundingClientRect();
    const o = spring("o", cl((innerHeight - sr.top) / (innerHeight * 1.2)), dt);

    $(".page.l").style.transform = `rotateY(${75 * (1 - o)}deg)`;
    $(".page.r").style.transform = `rotateY(${-75 * (1 - o)}deg)`;
  }

  requestAnimationFrame(loop);
}

/* ===== RESIZE + FONT READY + BOOT ===== */
let rt;
addEventListener("resize", () => {
  clearTimeout(rt);
  rt = setTimeout(() => {
    done = {};
    layout();
  }, 200);
});

document.fonts.ready.then(() => {
  done = {};
  layout();
});

render();
requestAnimationFrame(loop);