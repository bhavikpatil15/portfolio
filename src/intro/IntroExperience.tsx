import { useEffect } from "react";
import { INTRO } from "./config";
import { VirtualCursor } from "./cursors";

/**
 * Swarm introduction, played once per browser session on the real page.
 * Lifecycle: blank canvas -> swarm orbits the monogram -> groups disperse and
 * build blocks (boxes, rectangles, typing) -> auto-tour scrolls to the footer ->
 * regroup, disperse, return to top -> the real page is left untouched.
 */

type Kind = "reveal" | "rect" | "type";
type Task = {
  el: HTMLElement;
  cover: HTMLElement;
  section: HTMLElement;
  kind: Kind;
  parent: Task | null;
  done: boolean;
  claimed: boolean;
  overlay: HTMLElement | null;
};
type Phase = "wait" | "orbit" | "seek" | "drag" | "type" | "act" | "idle" | "disperse" | "gone";
type Actor = {
  c: VirtualCursor;
  group: number;
  phase: Phase;
  task: Task | null;
  until: number;
  entryAt: number;
  orbitA: number;
  omega: number;
  radius: number;
  goal: () => { x: number; y: number };
  sx: number;
  sy: number;
  typed: number;
  typeStart: number;
  box: HTMLElement;
  label: HTMLElement;
  gv: HTMLElement;
  gh: HTMLElement;
  rect: HTMLElement;
  rectLabel: HTMLElement;
};

const BLOCK_SEL = "h1,h2,h3,h4,p,a,button,img,figure,li,span,label";
const LEAF_TAGS = /^(H1|H2|H3|H4|P|A|BUTTON|IMG|FIGURE)$/;
const TEXT_TAGS = /^(H1|H2|H3|H4|P|A|SPAN|LI|LABEL|BUTTON)$/;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const h = (tag: string, css: string) => {
  const e = document.createElement(tag);
  e.style.cssText = css;
  return e;
};

export default function IntroExperience() {
  useEffect(() => {
    let played = false;
    try {
      played = sessionStorage.getItem(INTRO.storageKey) === "1";
    } catch {
      played = false;
    }
    if (played || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = "auto";
    const mobile = window.innerWidth < 768;
    const W = () => window.innerWidth;
    const H = () => window.innerHeight;
    const maxScroll = () => Math.max(0, htmlEl.scrollHeight - H());

    let alive = true;
    let ending = false;
    let finished = false;
    let raf = 0;
    let lastT = 0;
    let fpsEma = 16;
    let lastShed = 0;
    let tourOn = false;
    let tourV = 0;
    let pendingCache = 0;
    let pendingAt = 0;
    const timers: number[] = [];
    const start = performance.now();
    const tasks: Task[] = [];
    const opened = new Set<HTMLElement>();
    const closed = new Set<HTMLElement>();
    const actors: Actor[] = [];
    const groups: VirtualCursor[][] = [[], [], [], []];
    let shedCount = 0;
    let split = false;

    // ---------- Layer, canvas, monogram, toolbar, skip ----------
    const layer = h("div", "position:fixed;inset:0;z-index:900;pointer-events:none;overflow:hidden");
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);

    const canvas = h(
      "div",
      `position:absolute;inset:0;background:${INTRO.canvas};` +
        "background-image:linear-gradient(to right,rgba(237,233,227,.035) 1px,transparent 1px)," +
        "linear-gradient(to bottom,rgba(237,233,227,.035) 1px,transparent 1px);background-size:64px 64px"
    );
    layer.appendChild(canvas);

    const mono = h(
      "div",
      "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-family:'Bebas Neue',Impact,sans-serif;" +
        `font-size:clamp(72px,12vw,150px);letter-spacing:.02em;line-height:1;color:${INTRO.bone};transition:opacity .6s ease;opacity:0`
    );
    mono.innerHTML = `BP<span style="color:${INTRO.ember}">.</span>`;
    layer.appendChild(mono);
    requestAnimationFrame(() => (mono.style.opacity = "1"));

    const toolbar = h(
      "div",
      "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;" +
        "padding:8px 14px;background:rgba(17,17,17,.92);border:1px solid rgba(237,233,227,.12);" +
        "font:500 10px/1 ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;" +
        "color:rgba(237,233,227,.7);white-space:nowrap;transition:opacity .6s ease;opacity:0"
    );
    toolbar.innerHTML =
      '<span style="display:flex;gap:4px">' +
      INTRO.palette
        .slice(0, 5)
        .map((c) => `<span style="width:8px;height:8px;background:${c};display:inline-block"></span>`)
        .join("") +
      '</span><span data-t></span>';
    layer.appendChild(toolbar);
    const toolbarText = toolbar.querySelector<HTMLElement>("[data-t]");
    requestAnimationFrame(() => (toolbar.style.opacity = "1"));

    let status = "Hero";
    let progressDone = 0;
    const updateToolbar = () => {
      if (toolbarText) toolbarText.textContent = `Assembling · ${status} · ${progressDone}/${tasks.length}`;
    };

    const skip = h(
      "button",
      "position:fixed;right:20px;bottom:18px;pointer-events:auto;background:none;" +
        "border:1px solid rgba(237,233,227,.2);color:rgba(237,233,227,.6);" +
        "font:500 10px/1 ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;padding:9px 12px;cursor:pointer"
    ) as HTMLButtonElement;
    skip.type = "button";
    skip.textContent = "Skip intro";
    skip.addEventListener("click", () => finish(true));
    layer.appendChild(skip);

    // ---------- Virtual designers ----------
    const count = mobile ? INTRO.mobileCursors : INTRO.desktopCursors;
    for (let i = 0; i < count; i++) {
      const c = new VirtualCursor(i, layer);
      const box = h(
        "div",
        `position:absolute;left:0;top:0;border:1px solid ${INTRO.blue};opacity:0;transition:opacity .25s ease;pointer-events:none`
      );
      [
        "left:-4px;top:-4px",
        "right:-4px;top:-4px",
        "left:-4px;bottom:-4px",
        "right:-4px;bottom:-4px",
      ].forEach((pos) => {
        const hd = h("i", `position:absolute;width:6px;height:6px;background:#fff;border:1px solid ${INTRO.blue};${pos}`);
        box.appendChild(hd);
      });
      const label = h(
        "span",
        `position:absolute;left:-1px;top:-17px;background:${INTRO.blue};color:#fff;font:600 10px/1 ui-monospace,monospace;padding:3px 5px;white-space:nowrap`
      );
      box.appendChild(label);
      layer.appendChild(box);
      const gv = h("div", `position:absolute;top:0;height:100%;width:1px;background:${INTRO.ember};opacity:0;transition:opacity .25s ease`);
      const gh = h("div", `position:absolute;left:0;width:100%;height:1px;background:${INTRO.ember};opacity:0;transition:opacity .25s ease`);
      layer.appendChild(gv);
      layer.appendChild(gh);
      const rect = h("div", `position:absolute;left:0;top:0;border:1px solid ${INTRO.blue};background:rgba(59,130,246,.08);display:none`);
      const rectLabel = h(
        "span",
        `position:absolute;left:0;bottom:100%;margin-bottom:4px;background:${INTRO.blue};color:#fff;font:600 10px/1 ui-monospace,monospace;padding:3px 5px;white-space:nowrap`
      );
      rect.appendChild(rectLabel);
      layer.appendChild(rect);

      const edge = i % 4;
      const ex = edge === 0 ? -60 : edge === 1 ? W() + 60 : rnd(0, W());
      const ey = edge === 2 ? H() + 60 : edge === 3 ? -60 : rnd(0, H());
      const cx = W() / 2;
      const cy = H() / 2;
      const actor: Actor = {
        c,
        group: i % 4,
        phase: "wait",
        task: null,
        until: 0,
        entryAt: rnd(400, 1500),
        orbitA: Math.atan2(ey - cy, ex - cx),
        omega: rnd(0.9, 1.5) * (i % 2 ? 1 : -1),
        radius: rnd(90, 170),
        goal: () => ({ x: cx, y: cy }),
        sx: 0,
        sy: 0,
        typed: 0,
        typeStart: 0,
        box,
        label,
        gv,
        gh,
        rect,
        rectLabel,
      };
      c.x = ex;
      c.y = ey;
      c.place();
      actors.push(actor);
      groups[actor.group].push(c);
    }

    // ---------- Blueprint extraction and cover layers ----------
    const sectionEls: HTMLElement[] = [];
    const header = document.querySelector<HTMLElement>("header");
    const hero = document.querySelector<HTMLElement>("#top");
    if (header) sectionEls.push(header);
    if (hero) sectionEls.push(hero);
    INTRO.sections.forEach((s) => {
      const el = document.querySelector<HTMLElement>(s);
      if (el) sectionEls.push(el);
    });

    const isContainer = (el: HTMLElement, section: HTMLElement) => {
      if (el === section || el.tagName === "SVG") return false;
      const r = el.getBoundingClientRect();
      const small = el.tagName === "SPAN";
      if (small ? r.width < 40 || r.height < 16 : r.width < 120 || r.height < 48) return false;
      const cs = getComputedStyle(el);
      const hasBg = cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent";
      const hasBorder = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none";
      return hasBg || hasBorder;
    };

    const coverAt = (section: HTMLElement, r: DOMRect, bg: string) => {
      const sr = section.getBoundingClientRect();
      const c = h(
        "div",
        `position:absolute;z-index:4;pointer-events:none;background:${bg};` +
          `left:${r.left - sr.left - 2}px;top:${r.top - sr.top - 2}px;width:${r.width + 4}px;height:${r.height + 4}px`
      );
      section.appendChild(c);
      return c;
    };

    const openSection = (section: HTMLElement) => {
      if (opened.has(section)) return;
      opened.add(section);
      if (getComputedStyle(section).position === "static") section.style.position = "relative";
      const key = Object.keys(INTRO.sectionNames).find((k) => document.querySelector(k) === section);
      if (key) status = INTRO.sectionNames[key];

      const containers: Task[] = [];
      Array.from(section.querySelectorAll<HTMLElement>("div,section,article,li,span")).forEach((el) => {
        if (!isContainer(el, section)) return;
        const t: Task = {
          el,
          cover: coverAt(section, el.getBoundingClientRect(), INTRO.canvas),
          section,
          kind: "rect",
          parent: null,
          done: false,
          claimed: false,
          overlay: null,
        };
        containers.push(t);
        tasks.push(t);
      });

      Array.from(section.querySelectorAll<HTMLElement>(BLOCK_SEL))
        .filter((el) => el.offsetWidth > 12 && el.offsetHeight > 8 && (el.children.length === 0 || LEAF_TAGS.test(el.tagName)))
        .slice(0, 120)
        .filter((el) => !containers.some((c) => c.el === el))
        .forEach((el) => {
          // Parent container must be finished before its children are built
          let parent: Task | null = null;
          containers.forEach((c) => {
            if (c.el !== el && c.el.contains(el) && (!parent || c.el.contains(parent.el))) parent = c;
          });
          const kind: Kind = /^H[1-3]$/.test(el.tagName) && (el.textContent ?? "").trim() ? "type" : "reveal";
          tasks.push({
            el,
            cover: coverAt(section, el.getBoundingClientRect(), INTRO.canvas),
            section,
            kind,
            parent,
            done: false,
            claimed: false,
            overlay: null,
          });
        });
      updateToolbar();
    };

    const complete = (t: Task) => {
      if (t.done) return;
      t.done = true;
      progressDone++;
      const c = t.cover;
      c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: "forwards" }).onfinish = () => c.remove();
      if (t.overlay) {
        const o = t.overlay;
        t.overlay = null;
        o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: "forwards" }).onfinish = () => o.remove();
      }
      updateToolbar();
    };

    const closeSection = (section: HTMLElement) => {
      tasks.forEach((t) => {
        if (t.section === section) complete(t);
      });
    };

    const inView = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 60 && r.top < H() - 60;
    };

    const heroRatio = () => {
      const hs = tasks.filter((t) => t.section === hero);
      if (!hs.length) return 1;
      return hs.filter((t) => t.done).length / hs.length;
    };

    // ---------- Scheduler ----------
    const available = (t: Task) => !t.done && !t.claimed && (!t.parent || t.parent.done) && inView(t.el);
    const priority = (k: Kind) => (k === "rect" ? 0 : k === "type" ? 1 : 2);

    const pickTask = (a: Actor): Task | null => {
      const pool = tasks.filter(available);
      if (!pool.length) return null;
      const cx = a.c.x;
      const cy = a.c.y;
      pool.sort((p, q) => {
        const pr = priority(p.kind) - priority(q.kind);
        if (pr !== 0) return pr;
        const pr1 = p.el.getBoundingClientRect();
        const qr1 = q.el.getBoundingClientRect();
        return Math.hypot(pr1.left - cx, pr1.top - cy) - Math.hypot(qr1.left - cx, qr1.top - cy);
      });
      return pool[Math.floor(Math.random() * Math.min(pool.length, 5))];
    };

    const wander = (a: Actor) => {
      const p = { x: rnd(60, W() - 60), y: rnd(120, H() - 120) };
      a.goal = () => p;
      a.phase = "seek";
      a.task = null;
      a.until = performance.now() - start + 1400;
    };

    const assign = (a: Actor, t: number) => {
      const task = pickTask(a);
      if (!task) {
        wander(a);
        return;
      }
      task.claimed = true;
      a.task = task;
      const el = task.el;
      if (task.kind === "reveal") {
        const fx = rnd(0.25, 0.75);
        const fy = rnd(0.3, 0.7);
        a.goal = () => {
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width * fx, y: r.top + r.height * fy };
        };
        a.c.setShape("pointer");
      } else if (task.kind === "rect") {
        a.goal = () => {
          const r = el.getBoundingClientRect();
          return { x: r.left + 8, y: r.top + 8 };
        };
        a.c.setShape("pointer");
      } else {
        a.goal = () => {
          const r = el.getBoundingClientRect();
          return { x: r.left + 2, y: r.top + r.height * 0.5 };
        };
        a.c.setShape("ibeam");
      }
      a.phase = "seek";
      a.until = t + 4200;
    };

    // ---------- Per-task actions ----------
    const showSelection = (a: Actor, el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      a.box.style.opacity = "1";
      a.gv.style.opacity = "1";
      a.gh.style.opacity = "1";
      a.label.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
      TEXT_TAGS.test(el.tagName) ? (a.box.style.background = "rgba(59,130,246,.12)") : (a.box.style.background = "transparent");
    };

    const hideSelection = (a: Actor) => {
      a.box.style.opacity = "0";
      a.gv.style.opacity = "0";
      a.gh.style.opacity = "0";
    };

    const startTyping = (a: Actor, task: Task, t: number) => {
      const el = task.el;
      const cs = getComputedStyle(el);
      const sr = task.section.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const o = h(
        "div",
        `position:absolute;z-index:6;pointer-events:none;left:${r.left - sr.left}px;top:${r.top - sr.top}px;` +
          `width:${r.width}px;height:${r.height}px;transform-origin:0 0`
      );
      const text = h(
        "span",
        `display:block;font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};` +
          `line-height:${cs.lineHeight};letter-spacing:${cs.letterSpacing};text-transform:${cs.textTransform};` +
          `color:${cs.color};-webkit-text-stroke:${cs.webkitTextStrokeWidth} ${cs.webkitTextStrokeColor};` +
          `text-align:${cs.textAlign};white-space:normal`
      );
      const caret = h("i", `display:inline-block;width:2px;height:0.9em;background:${a.c.color};vertical-align:-0.1em;margin-left:2px`);
      o.appendChild(text);
      o.appendChild(caret);
      caret.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, iterations: Infinity, direction: "alternate" });
      task.section.appendChild(o);
      task.overlay = o;
      a.typed = 0;
      a.typeStart = t;
      a.phase = "type";
      a.c.setShape("ibeam");
      (a as Actor & { text?: string }).text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
      (a as Actor & { textEl?: HTMLElement }).textEl = text;
      (a as Actor & { scale?: number }).scale = 0.72;
    };

    // ---------- Physics + state machine per frame ----------
    const stepActor = (a: Actor, t: number, dt: number) => {
      const c = a.c;
      if (a.phase === "disperse") {
        c.step(dt, groups[a.group], a.goal(), 1.4);
        if (c.x < -40 || c.x > W() + 40 || c.y < -40 || c.y > H() + 40) {
          a.phase = "gone";
          c.el.style.opacity = "0";
        }
        return;
      }
      if (a.phase === "gone" || a.phase === "wait") {
        if (a.phase === "wait" && t >= a.entryAt) {
          c.el.style.opacity = "1";
          a.phase = "orbit";
        }
        return;
      }

      if (a.phase === "orbit") {
        a.orbitA += a.omega * dt;
        const cx = W() / 2;
        const cy = H() / 2;
        const rad = a.radius;
        a.goal = () => ({ x: cx + Math.cos(a.orbitA) * rad, y: cy + Math.sin(a.orbitA) * rad * 0.6 });
      }

      if ((a.phase === "seek" || a.phase === "drag") && a.task) {
        const r = a.task.el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > H() + 40) {
          a.task.claimed = false;
          a.task = null;
          a.rect.style.display = "none";
          a.phase = "idle";
          a.until = t + 200;
        }
      }
      if (a.phase === "type" && a.task) {
        const r = a.task.el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > H() + 40) {
          // Typing already started: finish it so nothing stays half-built
          complete(a.task);
          a.box.style.opacity = "0";
          a.phase = "act";
          a.until = t + 200;
        }
      }

      const flock = groups[a.group];
      const gain = a.phase === "orbit" ? 1.1 : 1;
      const maxSp = a.phase === "drag" ? 420 : undefined;
      c.step(dt, flock, a.goal(), gain, maxSp);

      if (a.phase === "seek" || a.phase === "drag") {
        const g = a.goal();
        const arrived = c.distanceTo(g) < 14 && c.speed() < 140;
        if (a.phase === "seek" && (arrived || t > a.until)) arrive(a, t);
        else if (a.phase === "drag" && (arrived || t > a.until)) finishRect(a, t);
      } else if (a.phase === "type") {
        typeStep(a, t);
      } else if (a.phase === "act") {
        if (a.task && a.task.kind === "reveal") showSelection(a, a.task.el);
        if (t >= a.until) {
          hideSelection(a);
          a.phase = "idle";
          a.until = t + rnd(150, 500);
        }
      } else if (a.phase === "idle") {
        if (t >= a.until) assign(a, t);
      }

      if (a.phase === "drag") {
        const r = a.rect;
        const x0 = Math.min(a.sx, c.x);
        const y0 = Math.min(a.sy, c.y);
        r.style.display = "block";
        r.style.left = `${x0}px`;
        r.style.top = `${y0}px`;
        r.style.width = `${Math.abs(c.x - a.sx)}px`;
        r.style.height = `${Math.abs(c.y - a.sy)}px`;
        a.rectLabel.textContent = `${Math.round(Math.abs(c.x - a.sx))} × ${Math.round(Math.abs(c.y - a.sy))}`;
      }

      if (a.phase === "act" || a.phase === "type" || a.phase === "drag") {
        updateGuides(a);
      }
    };

    const updateGuides = (a: Actor) => {
      const el = a.task?.el;
      if (!el || a.phase === "drag") return;
      const r = el.getBoundingClientRect();
      a.gv.style.left = `${r.left}px`;
      a.gh.style.top = `${r.top}px`;
      a.box.style.left = `${r.left}px`;
      a.box.style.top = `${r.top}px`;
      a.box.style.width = `${r.width}px`;
      a.box.style.height = `${r.height}px`;
    };

    const arrive = (a: Actor, t: number) => {
      const task = a.task;
      if (!task) {
        a.phase = "idle";
        a.until = t + 300;
        return;
      }
      if (task.kind === "reveal") {
        complete(task);
        a.phase = "act";
        a.until = t + rnd(650, 950);
        a.c.setShape("pointer");
        showSelection(a, task.el);
      } else if (task.kind === "rect") {
        a.sx = a.c.x;
        a.sy = a.c.y;
        a.c.setShape("crosshair");
        a.goal = () => {
          const r = task.el.getBoundingClientRect();
          return { x: r.right - 8, y: r.bottom - 8 };
        };
        a.phase = "drag";
        a.until = t + 2600;
      } else {
        startTyping(a, task, t);
      }
    };

    const finishRect = (a: Actor, t: number) => {
      if (a.task) complete(a.task);
      a.rect.style.display = "none";
      a.c.setShape("pointer");
      a.phase = "act";
      a.until = t + 250;
    };

    const typeStep = (a: Actor, t: number) => {
      const task = a.task;
      const ext = a as Actor & { text?: string; textEl?: HTMLElement; scale?: number };
      if (!task || !ext.text || !ext.textEl) return;
      const total = ext.text.length;
      const dur = clamp(total * 32, 500, 1800);
      const k = clamp((t - a.typeStart) / dur, 0, 1);
      const count = Math.floor(k * total);
      if (count !== a.typed) {
        a.typed = count;
        ext.textEl.textContent = ext.text.slice(0, count);
        const caret = task.overlay?.querySelector("i");
        if (caret) caret.parentElement?.appendChild(caret);
      }
      if (task.overlay) {
        ext.scale = 0.72 + 0.28 * ease(k);
        task.overlay.style.transform = `scale(${ext.scale})`;
      }
      const r = task.el.getBoundingClientRect();
      a.goal = () => ({ x: r.left + Math.min(r.width, r.width * k), y: r.top + r.height * 0.5 });
      updateGuides(a);
      if (a.typed >= total) {
        complete(task);
        a.box.style.opacity = "0";
        a.phase = "act";
        a.until = t + 300;
      }
    };

    // ---------- Auto-tour ----------
    const stepTour = (t: number, dt: number) => {
      if (!tourOn) {
        if (t >= INTRO.tourStartMs || heroRatio() >= 0.3) tourOn = true;
        else return;
      }
      if (t - pendingAt > 250) {
        pendingAt = t;
        pendingCache = tasks.filter((x) => !x.done && inView(x.el)).length;
      }
      const remainingPx = Math.max(0, maxScroll() - window.scrollY);
      const remainingMs = Math.max(800, INTRO.tourEndMs - t);
      const pace = remainingPx / (remainingMs / 1000);
      // Slow right down while the cursors are still building what is on screen
      const mod = pendingCache > 8 ? 0.12 : pendingCache > 3 ? 0.3 : pendingCache > 0 ? 0.6 : 1.6;
      const target = clamp(pace * mod, 0, 900);
      tourV += (target - tourV) * Math.min(1, dt * 2.5);
      window.scrollTo(0, window.scrollY + tourV * dt);
      if (window.scrollY >= maxScroll() - 2 || t > INTRO.tourEndMs + 2500 || t > INTRO.maxMs) beginEnding();
    };

    const scrollTween = (to: number, ms: number) =>
      new Promise<void>((res) => {
        const from = window.scrollY;
        const t0 = performance.now();
        const step = (now: number) => {
          if (!alive) return res();
          const k = Math.min(1, (now - t0) / ms);
          window.scrollTo(0, from + (to - from) * ease(k));
          if (k < 1) requestAnimationFrame(step);
          else res();
        };
        requestAnimationFrame(step);
      });

    const beginEnding = () => {
      if (ending) return;
      ending = true;
      tasks.forEach(complete);
      actors.forEach((a) => {
        a.phase = "orbit";
        a.radius = rnd(60, 120);
        a.omega = rnd(1.4, 2.2) * (a.omega < 0 ? -1 : 1);
        hideSelection(a);
        a.rect.style.display = "none";
        a.c.setShape("pointer");
      });
      timers.push(
        window.setTimeout(() => {
          actors.forEach((a) => {
            const p =
              Math.random() < 0.5
                ? { x: a.c.x < W() / 2 ? -80 : W() + 80, y: rnd(0, H()) }
                : { x: rnd(0, W()), y: a.c.y < H() / 2 ? -80 : H() + 80 };
            a.goal = () => p;
            a.phase = "disperse";
          });
        }, 1100)
      );
      timers.push(window.setTimeout(() => void scrollTween(0, 1600), 1200));
      timers.push(window.setTimeout(() => finish(true), INTRO.handoverMs));
    };

    // ---------- Adaptive cursor count ----------
    const shed = () => {
      const alive2 = actors.filter((a) => a.phase !== "gone" && a.phase !== "wait");
      if (alive2.length <= INTRO.minCursors) return;
      const victim = alive2[alive2.length - 1 - shedCount];
      if (!victim) return;
      shedCount++;
      victim.phase = "gone";
      victim.c.el.style.opacity = "0";
      if (victim.task && victim.task.claimed && !victim.task.done) victim.task.claimed = false;
    };

    // ---------- Main loop ----------
    const sectionTick = () => {
      sectionEls.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (!opened.has(s) && r.top < H() * 1.4 && r.bottom > -H()) openSection(s);
        else if (opened.has(s) && !closed.has(s) && s !== header && r.bottom < -40) {
          closed.add(s);
          closeSection(s);
        }
      });
    };

    const tick = (now: number) => {
      if (!alive) return;
      try {
        const t = now - start;
        const dt = clamp((t - lastT) / 1000, 0, 0.05);
        lastT = t;
        fpsEma = fpsEma * 0.92 + (dt * 1000) * 0.08;
        if (t > 2000 && fpsEma > 26 && t - lastShed > 1600 && actors.length - shedCount > INTRO.minCursors) {
          shed();
          lastShed = t;
        }
        if (t > INTRO.orbitMs && !split) {
          split = true;
          canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, fill: "forwards" });
          mono.style.opacity = "0";
          actors.forEach((a) => {
            if (a.phase === "orbit") {
              a.phase = "idle";
              a.until = t;
            }
          });
        }
        sectionTick();
        actors.forEach((a) => stepActor(a, t, dt));
        if (!ending && t > INTRO.orbitMs) stepTour(t, dt);
        raf = requestAnimationFrame(tick);
      } catch (err) {
        console.warn("[intro] falling back to the site", err);
        finish(true);
      }
    };

    // ---------- Lifecycle ----------
    const stop = () => {
      alive = false;
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      events.forEach((ev) => window.removeEventListener(ev, onUser));
    };

    const finish = (markPlayed: boolean) => {
      if (finished) return;
      finished = true;
      stop();
      tasks.forEach(complete);
      if (toolbarText) toolbarText.textContent = "Portfolio assembled";
      actors.forEach((a) => (a.c.el.style.opacity = "0"));
      layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" }).onfinish = () => layer.remove();
      htmlEl.style.scrollBehavior = prevBehavior;
      if (markPlayed) {
        try {
          sessionStorage.setItem(INTRO.storageKey, "1");
        } catch {
          /* storage unavailable: the intro may replay on reload */
        }
      }
    };

    const onUser = () => finish(true);
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((ev) => window.addEventListener(ev, onUser, { passive: true }));

    // Opening: header and hero are the first things to be built
    if (header) openSection(header);
    if (hero) openSection(hero);
    actors.forEach((a) => (a.phase = "wait"));
    raf = requestAnimationFrame(tick);

    return () => {
      // Unmount (or React's dev double-mount): tear down without marking the intro as played
      if (!finished) {
        finished = true;
        stop();
      }
      layer.remove();
      tasks.forEach((t) => {
        t.cover.remove();
        t.overlay?.remove();
      });
      htmlEl.style.scrollBehavior = prevBehavior;
    };
  }, []);

  return null;
}

