import { useEffect } from "react";

/**
 * Cursor-swarm introduction, played once per browser session on the real page.
 * Virtual designers (coloured pointers) pick up unfinished blocks, select them
 * with blue boxes, handles and guides, and reveal them. The page scrolls itself
 * through the sections, returns to the top and hands control back to the visitor.
 * Any input skips the rest. Reduced-motion users never see it.
 */
const KEY = "bp-intro-played";
const VOID = "#050505";
const BLUE = "#3B82F6";
const EMBER = "#E52525";
const COLORS = ["#F4A261", "#8AB6F9", "#7DD3C0", "#C4A7F5", "#F5D76E", "#F28B82", "#9BE38F", "#F9A8D4"];
const NAMES = ["Aria", "Ben", "Chloe", "Dev", "Eli", "Fay", "Gus", "Hana", "Ivo", "Jun", "Kai", "Lena", "Milo", "Nia", "Omar", "Priya", "Quinn", "Ren", "Sol", "Tara"];
const BLOCK_SEL = "h1,h2,h3,h4,p,a,button,img,figure,li,span,label";
const LEAF_TAGS = /^(H1|H2|H3|H4|P|A|BUTTON|IMG|FIGURE)$/;
const TEXT_TAGS = /^(H1|H2|H3|H4|P|A|SPAN|LI|LABEL|BUTTON)$/;
const SCROLL_SECTIONS = ["#about", "#projects", "#systems", "#matrix", "#stack", "#contact", "footer"];
const SECTION_NAMES: Record<string, string> = {
  header: "Navigation",
  "#top": "Hero",
  "#about": "About",
  "#projects": "Projects",
  "#systems": "Systems",
  "#matrix": "Matrix",
  "#stack": "Stack",
  "#contact": "Contact",
  footer: "Footer",
};
const NAV_OFFSET = 90;
const HERO_MS = 6000;
const SECTION_SCROLL_MS = 1500;
const SECTION_DWELL_MS = 1500;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const bez = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

type Block = {
  el: HTMLElement;
  cover: HTMLElement;
  section: HTMLElement;
  done: boolean;
  claimed: boolean;
};

type Cursor = {
  el: HTMLElement;
  box: HTMLElement;
  label: HTMLElement;
  guide: HTMLElement;
  x: number;
  y: number;
  speed: number;
  entryAt: number;
  state: "wait" | "move" | "pause" | "work" | "idle";
  p0x: number;
  p0y: number;
  c1x: number;
  c1y: number;
  c2x: number;
  c2y: number;
  t0: number;
  dur: number;
  until: number;
  target: Block | null;
  work: Block | null;
  goal: () => { x: number; y: number };
};

export default function IntroExperience() {
  useEffect(() => {
    let played = false;
    try {
      played = sessionStorage.getItem(KEY) === "1";
    } catch {
      played = false;
    }
    if (played || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = "auto";

    const mobile = window.innerWidth < 768;
    const CURSOR_COUNT = mobile ? 8 : 20;
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const maxScroll = () => htmlEl.scrollHeight - H();

    let aborted = false;
    let finished = false;
    let raf = 0;
    let status = "Hero";
    let progressDone = 0;
    const timers: number[] = [];
    const start = performance.now();
    const blocks: Block[] = [];
    const cursors: Cursor[] = [];

    // ---------- Layer, toolbar and skip control ----------
    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:fixed;inset:0;z-index:900;pointer-events:none;overflow:hidden";
    document.body.appendChild(layer);

    const toolbar = document.createElement("div");
    toolbar.style.cssText =
      "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;" +
      "padding:8px 14px;background:rgba(17,17,17,.92);border:1px solid rgba(237,233,227,.12);" +
      "font:500 10px/1 ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;" +
      "color:rgba(237,233,227,.7);white-space:nowrap;transition:opacity .6s ease;opacity:0";
    toolbar.innerHTML =
      '<span style="display:flex;gap:4px">' +
      COLORS.slice(0, 5).map((c) => `<span style="width:8px;height:8px;background:${c};display:inline-block"></span>`).join("") +
      "</span><span data-t></span>";
    layer.appendChild(toolbar);
    const toolbarText = toolbar.querySelector<HTMLElement>("[data-t]");
    requestAnimationFrame(() => (toolbar.style.opacity = "1"));

    const updateToolbar = () => {
      if (toolbarText) toolbarText.textContent = `Assembling · ${status} · ${progressDone}/${blocks.length}`;
    };

    const skip = document.createElement("button");
    skip.type = "button";
    skip.textContent = "Skip intro";
    skip.style.cssText =
      "position:fixed;right:20px;bottom:18px;pointer-events:auto;background:none;" +
      "border:1px solid rgba(237,233,227,.2);color:rgba(237,233,227,.6);" +
      "font:500 10px/1 ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;padding:9px 12px;cursor:pointer";
    skip.addEventListener("click", () => finish(true));
    layer.appendChild(skip);

    // ---------- Virtual designers ----------
    for (let i = 0; i < CURSOR_COUNT; i++) {
      const color = COLORS[i % COLORS.length];
      const name = NAMES[i % NAMES.length];

      const el = document.createElement("div");
      el.style.cssText = "position:absolute;left:0;top:0;will-change:transform;opacity:0;transition:opacity .4s ease";
      el.innerHTML =
        `<svg width="16" height="20" viewBox="0 0 20 24" style="display:block"><path d="M2 2 L18 12.5 L10.5 14 L7.5 22 Z" fill="${color}"/></svg>` +
        `<span style="position:absolute;left:14px;top:16px;background:${color};color:#050505;font:600 9px/1 ui-monospace,monospace;padding:3px 5px;white-space:nowrap">${name}</span>`;
      layer.appendChild(el);

      const box = document.createElement("div");
      box.style.cssText = `position:absolute;left:0;top:0;border:1px solid ${BLUE};opacity:0;transition:opacity .25s ease;pointer-events:none`;
      box.innerHTML =
        [
          "left:-4px;top:-4px",
          "right:-4px;top:-4px",
          "left:-4px;bottom:-4px",
          "right:-4px;bottom:-4px",
        ]
          .map((pos) => `<i style="position:absolute;width:6px;height:6px;background:#fff;border:1px solid ${BLUE};${pos}"></i>`)
          .join("") +
        `<span data-l style="position:absolute;left:-1px;top:-17px;background:${BLUE};color:#fff;font:600 10px/1 ui-monospace,monospace;padding:3px 5px;white-space:nowrap"></span>`;
      layer.appendChild(box);

      const guide = document.createElement("div");
      guide.style.cssText = `position:absolute;left:0;width:100%;height:1px;background:${EMBER};opacity:0;transition:opacity .25s ease`;
      layer.appendChild(guide);

      const edge = i % 4;
      const x = edge === 0 ? -60 : edge === 1 ? W() + 60 : rnd(0, W());
      const y = edge === 2 ? H() + 60 : edge === 3 ? -60 : rnd(0, H());
      el.style.transform = `translate(${x}px,${y}px)`;

      cursors.push({
        el,
        box,
        label: box.querySelector<HTMLElement>("[data-l]") as HTMLElement,
        guide,
        x,
        y,
        speed: rnd(0.8, 1.3),
        entryAt: 900 + rnd(0, 1600),
        state: "wait",
        p0x: x,
        p0y: y,
        c1x: x,
        c1y: y,
        c2x: x,
        c2y: y,
        t0: 0,
        dur: 1,
        until: 0,
        target: null,
        work: null,
        goal: () => ({ x, y }),
      });
    }

    // ---------- Assembly: cover blocks, reveal them when a cursor selects them ----------
    const openSection = (section: HTMLElement) => {
      if (getComputedStyle(section).position === "static") section.style.position = "relative";
      const sr = section.getBoundingClientRect();
      Array.from(section.querySelectorAll<HTMLElement>(BLOCK_SEL))
        .filter((el) => el.offsetWidth > 12 && el.offsetHeight > 8 && (el.children.length === 0 || LEAF_TAGS.test(el.tagName)))
        .slice(0, 80)
        .forEach((el) => {
          const r = el.getBoundingClientRect();
          const cover = document.createElement("div");
          cover.style.cssText =
            `position:absolute;z-index:4;pointer-events:none;background:${VOID};` +
            `left:${r.left - sr.left - 2}px;top:${r.top - sr.top - 2}px;width:${r.width + 4}px;height:${r.height + 4}px`;
          section.appendChild(cover);
          blocks.push({ el, cover, section, done: false, claimed: false });
        });
      updateToolbar();
    };

    const complete = (b: Block) => {
      if (b.done) return;
      b.done = true;
      progressDone++;
      b.cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }).onfinish = () =>
        b.cover.remove();
      updateToolbar();
    };

    const closeSection = (section: HTMLElement) => {
      blocks.forEach((b) => {
        if (b.section === section) complete(b);
      });
    };

    const centreOf = (b: Block) => {
      const r = b.el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };

    const pickBlock = (c: Cursor): Block | null => {
      const pool = blocks.filter((b) => {
        if (b.done || b.claimed) return false;
        const r = b.el.getBoundingClientRect();
        return r.bottom > 80 && r.top < H() - 80;
      });
      if (!pool.length) return null;
      pool.sort((a, b) => {
        const ca = centreOf(a);
        const cb = centreOf(b);
        return Math.hypot(ca.x - c.x, ca.y - c.y) - Math.hypot(cb.x - c.x, cb.y - c.y);
      });
      return pool[Math.floor(Math.random() * Math.min(pool.length, 6))];
    };

    // ---------- Cursor motion along Bézier paths ----------
    const startMove = (c: Cursor, now: number) => {
      const g = c.goal();
      const dx = g.x - c.x;
      const dy = g.y - c.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const px = -dy / len;
      const py = dx / len;
      const off = rnd(-0.25, 0.25) * len;
      c.p0x = c.x;
      c.p0y = c.y;
      c.c1x = c.x + dx * 0.3 + px * off;
      c.c1y = c.y + dy * 0.3 + py * off;
      c.c2x = c.x + dx * 0.7 + px * off * 0.5;
      c.c2y = c.y + dy * 0.7 + py * off * 0.5;
      c.t0 = now;
      c.dur = clamp(len / (0.9 * c.speed), 650, 1700);
      c.state = "move";
    };

    const pickAndGo = (c: Cursor, now: number) => {
      const b = pickBlock(c);
      if (b) {
        b.claimed = true;
        c.target = b;
        const fx = rnd(0.2, 0.8);
        const fy = rnd(0.25, 0.75);
        c.goal = () => {
          const r = b.el.getBoundingClientRect();
          return { x: r.left + r.width * fx, y: r.top + r.height * fy };
        };
      } else {
        c.target = null;
        const pt = { x: rnd(40, W() - 40), y: rnd(120, H() - 120) };
        c.goal = () => pt;
      }
      startMove(c, now);
    };

    const updateSelection = (c: Cursor) => {
      if (!c.work) return;
      const r = c.work.el.getBoundingClientRect();
      c.box.style.left = `${r.left}px`;
      c.box.style.top = `${r.top}px`;
      c.box.style.width = `${r.width}px`;
      c.box.style.height = `${r.height}px`;
      c.box.style.background = TEXT_TAGS.test(c.work.el.tagName) ? "rgba(59,130,246,.12)" : "transparent";
      c.guide.style.top = `${r.top}px`;
      c.label.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
    };

    const tick = (now: number) => {
      if (aborted) return;
      cursors.forEach((c) => {
        if (c.state === "wait") {
          if (now - start >= c.entryAt) {
            c.el.style.opacity = "1";
            pickAndGo(c, now);
          }
        } else if (c.state === "move") {
          const t = clamp((now - c.t0) / c.dur, 0, 1);
          const g = c.goal();
          const e = ease(t);
          c.x = bez(c.p0x, c.c1x, c.c2x, g.x, e);
          c.y = bez(c.p0y, c.c1y, c.c2y, g.y, e);
          if (t >= 1) {
            c.state = "pause";
            c.until = now + rnd(120, 420);
          }
        } else if (c.state === "pause") {
          if (now >= c.until) {
            if (c.target) {
              const b = c.target;
              complete(b);
              c.work = b;
              c.state = "work";
              c.until = now + rnd(650, 1100);
              c.box.style.opacity = "1";
              c.guide.style.opacity = "1";
            } else {
              c.state = "idle";
              c.until = now + rnd(200, 500);
            }
          }
        } else if (c.state === "work") {
          const g = c.goal();
          c.x = g.x + Math.sin(now / 180) * 2.5;
          c.y = g.y + Math.cos(now / 230) * 2;
          updateSelection(c);
          if (now >= c.until) {
            c.box.style.opacity = "0";
            c.guide.style.opacity = "0";
            c.work = null;
            c.target = null;
            c.state = "idle";
            c.until = now + rnd(150, 500);
          }
        } else if (c.state === "idle") {
          if (now >= c.until) pickAndGo(c, now);
        }
        c.el.style.transform = `translate(${c.x}px,${c.y}px)`;
      });
      raf = requestAnimationFrame(tick);
    };

    // ---------- Timeline ----------
    const sleep = (ms: number) =>
      new Promise<void>((res) => {
        timers.push(window.setTimeout(res, ms));
      });

    const scrollTween = (to: number, ms: number) =>
      new Promise<void>((res) => {
        const from = window.scrollY;
        const t0 = performance.now();
        const step = (now: number) => {
          if (aborted) return res();
          const t = Math.min(1, (now - t0) / ms);
          window.scrollTo(0, from + (to - from) * ease(t));
          if (t < 1) requestAnimationFrame(step);
          else res();
        };
        requestAnimationFrame(step);
      });

    const stop = () => {
      aborted = true;
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      events.forEach((ev) => window.removeEventListener(ev, onUser));
    };

    const finish = (markPlayed: boolean) => {
      if (finished) return;
      finished = true;
      stop();
      blocks.forEach(complete);
      cursors.forEach((c) => (c.el.style.opacity = "0"));
      layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" }).onfinish = () =>
        layer.remove();
      htmlEl.style.scrollBehavior = prevBehavior;
      if (markPlayed) {
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {
          /* storage unavailable: the intro may replay on reload */
        }
      }
    };

    const run = async () => {
      const header = document.querySelector<HTMLElement>("header");
      const hero = document.querySelector<HTMLElement>("#top");
      if (header) openSection(header);
      if (hero) openSection(hero);

      await sleep(HERO_MS);
      if (aborted) return;
      if (header) closeSection(header);
      if (hero) closeSection(hero);

      for (const sel of SCROLL_SECTIONS) {
        const el = document.querySelector<HTMLElement>(sel);
        if (!el) continue;
        status = SECTION_NAMES[sel] ?? "Page";
        openSection(el);
        const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
        await scrollTween(clamp(top, 0, maxScroll()), SECTION_SCROLL_MS);
        if (aborted) return;
        await sleep(SECTION_DWELL_MS);
        if (aborted) return;
        closeSection(el);
      }

      status = "Handover";
      await scrollTween(0, 2000);
      if (aborted) return;
      await sleep(400);
      if (aborted) return;
      finish(true);
    };

    // Any intentional input ends the intro and hands control back to the visitor
    const onUser = () => finish(true);
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((ev) => window.addEventListener(ev, onUser, { passive: true }));

    raf = requestAnimationFrame(tick);
    void run();

    return () => {
      // Unmount (or React's dev double-mount): tear down without marking the intro as played
      if (!finished) {
        finished = true;
        stop();
      }
      layer.remove();
      blocks.forEach((b) => b.cover.remove());
      htmlEl.style.scrollBehavior = prevBehavior;
    };
  }, []);

  return null;
}
