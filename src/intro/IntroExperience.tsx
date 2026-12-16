import { useEffect, useState } from "react";
import { INTRO } from "./config";
import { VirtualCursor } from "./cursors";
import { IntroSound } from "./sound";

/**
 * Task-driven website construction engine.
 * Lifecycle per element: HIDDEN -> CURSOR APPROACH -> CREATION -> REFINEMENT -> COMPLETED.
 * The viewport starts completely empty (#050505 + cursors) and every element is
 * visually constructed in synchronization with its assigned cursor's movement.
 */

type ComponentKind = "container" | "image" | "line" | "button" | "text";
type TaskState = "hidden" | "approaching" | "creating" | "refining" | "completed";

type Task = {
  id: string;
  el: HTMLElement;
  section: HTMLElement;
  kind: ComponentKind;
  parent: Task | null;
  state: TaskState;
  progress: number;
  duration: number;
  startTime: number;
  refineUntil: number;
  assignedCursor: Actor | null;
  // Saved original state for clean restoration
  origText: string | null;
  origClipPath: string;
  origTransform: string;
  origTransition: string;
  isLeafText: boolean;
};

type ActorPhase = "wait" | "orbit" | "approach" | "create" | "refine" | "idle" | "follow" | "thrown" | "offscreen" | "returning" | "exiting" | "destroyed";

type Actor = {
  c: VirtualCursor;
  group: number;
  phase: ActorPhase;
  task: Task | null;
  until: number;
  entryAt: number;
  orbitA: number;
  omega: number;
  radius: number;
  goal: () => { x: number; y: number };
  sx: number;
  sy: number;
  box: HTMLElement;
  label: HTMLElement;
  gv: HTMLElement;
  gh: HTMLElement;
  rect: HTMLElement;
  rectLabel: HTMLElement;
};

const BLOCK_SEL = "h1,h2,h3,h4,p,a,button,img,figure,li,span,label,hr";
const LEAF_TAGS = /^(H1|H2|H3|H4|P|A|BUTTON|IMG|FIGURE|HR)$/;
const TEXT_TAGS = /^(H1|H2|H3|H4|P|A|SPAN|LI|LABEL)$/;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const h = (tag: string, css: string) => {
  const e = document.createElement(tag);
  e.style.cssText = css;
  return e;
};

export default function IntroExperience() {
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    const onReplay = () => setRunId((n) => n + 1);
    window.addEventListener("bp-intro-replay", onReplay);
    return () => window.removeEventListener("bp-intro-replay", onReplay);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = "auto";
    htmlEl.setAttribute("data-intro-active", "true");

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
    let taskSeq = 0;
    const timers: number[] = [];
    const start = performance.now();
    const tasks: Task[] = [];
    const opened = new Set<HTMLElement>();
    const closed = new Set<HTMLElement>();
    const actors: Actor[] = [];
    const groups: VirtualCursor[][] = [[], [], [], []];
    let shedCount = 0;
    let split = false;
    let particlesRevealed = false;
    let speedMult = 1;
    let mouseX = W() / 2;
    let mouseY = H() / 2;
    let prevMouseX = mouseX;
    let prevMouseY = mouseY;
    let pvx = 0;
    let pvy = 0;
    let lastMouseT = performance.now();
    const onMouseMove = (e: PointerEvent | MouseEvent) => {
      sound.unlock();
      const now = performance.now();
      const dtM = Math.max(0.008, (now - lastMouseT) / 1000);
      const instVx = (e.clientX - prevMouseX) / dtM;
      const instVy = (e.clientY - prevMouseY) / dtM;
      pvx = pvx * 0.55 + instVx * 0.45;
      pvy = pvy * 0.55 + instVy * 0.45;
      prevMouseX = mouseX;
      prevMouseY = mouseY;
      mouseX = e.clientX;
      mouseY = e.clientY;
      lastMouseT = now;

      const speed = Math.hypot(pvx, pvy);
      if (ending && speed > 1350) {
        const tNow = now - start;
        actors.forEach((a) => {
          if (a.phase === "follow" || a.phase === "orbit" || a.phase === "returning") {
            const mult = rnd(0.75, 1.35);
            const jitter = rnd(-0.22, 0.22);
            const cos = Math.cos(jitter);
            const sin = Math.sin(jitter);
            const vx = (pvx * cos - pvy * sin) * mult;
            const vy = (pvx * sin + pvy * cos) * mult;
            a.c.vx = clamp(vx, -2400, 2400);
            a.c.vy = clamp(vy, -2400, 2400);
            a.phase = "thrown";
            a.until = tNow + rnd(850, 1400);
          }
        });
      }
    };
    window.addEventListener("pointermove", onMouseMove, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    const sound = new IntroSound();
    sound.unlock();
    if (sndBtn) {
      sndBtn.style.boxShadow = "0 0 0 2px rgba(13,153,255,.65)";
      sndBtn.style.borderRadius = "999px";
      sndBtn.title = "Click or press M to enable sound";
    }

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
        "padding:7px 12px;background:rgba(17,17,17,.94);border:1px solid rgba(237,233,227,.14);border-radius:999px;" +
        "font:500 10px/1 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;pointer-events:auto;" +
        "color:rgba(237,233,227,.8);white-space:nowrap;transition:opacity .6s ease;opacity:0;backdrop-filter:blur(8px)"
    );
    const speakerOnSvg =
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    const speakerOffSvg =
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
    toolbar.innerHTML =
      '<span style="display:flex;gap:3px">' +
      INTRO.palette
        .slice(0, 5)
        .map((c) => `<span style="width:7px;height:7px;border-radius:50%;background:${c};display:inline-block"></span>`)
        .join("") +
      '</span><span data-t></span>' +
      '<button type="button" data-speed style="background:rgba(255,255,255,.08);border:none;color:inherit;font:inherit;padding:4px 7px;border-radius:999px;cursor:pointer">1×</button>' +
      `<button type="button" data-snd title="Sound on (M)" style="background:none;border:none;color:inherit;display:flex;align-items:center;padding:3px;cursor:pointer">${speakerOnSvg}</button>` +
      '<button type="button" data-exit title="Skip intro (Esc)" style="background:none;border:none;color:rgba(237,233,227,.6);font:inherit;padding:3px 5px;cursor:pointer">✕</button>';
    layer.appendChild(toolbar);
    const toolbarText = toolbar.querySelector<HTMLElement>("[data-t]");
    const speedBtn = toolbar.querySelector<HTMLButtonElement>("[data-speed]");
    const sndBtn = toolbar.querySelector<HTMLButtonElement>("[data-snd]");
    const exitBtn = toolbar.querySelector<HTMLButtonElement>("[data-exit]");
    speedBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.unlock();
      speedMult = speedMult === 1 ? 2 : speedMult === 2 ? 3 : 1;
      speedBtn.textContent = `${speedMult}×`;
    });
    const toggleSound = (e?: Event) => {
      e?.stopPropagation();
      const muted = sound.toggle();
      if (sndBtn) {
        sndBtn.innerHTML = muted ? speakerOffSvg : speakerOnSvg;
        sndBtn.style.color = muted ? "rgba(237,233,227,.38)" : "rgba(237,233,227,.85)";
        sndBtn.title = muted ? "Sound off (M)" : "Sound on (M)";
      }
    };
    sndBtn?.addEventListener("click", toggleSound);
    exitBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      finish(true);
    });
    requestAnimationFrame(() => (toolbar.style.opacity = "1"));

    // Figma-style 20px top & left rulers
    const rulerTop = h(
      "div",
      "position:fixed;top:0;left:20px;right:0;height:20px;background:rgba(28,28,28,.9);border-bottom:1px solid rgba(255,255,255,.08);" +
        "background-image:repeating-linear-gradient(to right,rgba(255,255,255,.18) 0 1px,transparent 1px 50px);opacity:0;transition:opacity .4s ease;pointer-events:none"
    );
    const rulerLeft = h(
      "div",
      "position:fixed;top:20px;left:0;bottom:0;width:20px;background:rgba(28,28,28,.9);border-right:1px solid rgba(255,255,255,.08);" +
        "background-image:repeating-linear-gradient(to bottom,rgba(255,255,255,.18) 0 1px,transparent 1px 50px);opacity:0;transition:opacity .4s ease;pointer-events:none"
    );
    layer.appendChild(rulerTop);
    layer.appendChild(rulerLeft);

    let status = "Hero";
    let progressDone = 0;
    const updateToolbar = () => {
      if (toolbarText) toolbarText.textContent = `Constructing · ${status} · ${progressDone}/${tasks.length}`;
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
        `position:absolute;left:0;top:0;border:1px solid ${INTRO.blue};opacity:0;transition:opacity .2s ease;pointer-events:none`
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

      const gv = h("div", `position:absolute;top:0;height:100%;width:1px;background:${INTRO.ember};opacity:0;transition:opacity .2s ease`);
      const gh = h("div", `position:absolute;left:0;width:100%;height:1px;background:${INTRO.ember};opacity:0;transition:opacity .2s ease`);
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

    // ---------- Blueprint extraction (NO dark covers) ----------
    const sectionEls: HTMLElement[] = [];
    const header = document.querySelector<HTMLElement>("header");
    const hero = document.querySelector<HTMLElement>("#top");
    if (header) sectionEls.push(header);
    if (hero) sectionEls.push(hero);
    document.querySelectorAll<HTMLElement>("main > *").forEach((el) => {
      if (!sectionEls.includes(el)) sectionEls.push(el);
    });
    const footer = document.querySelector<HTMLElement>("footer");
    if (footer && !sectionEls.includes(footer)) sectionEls.push(footer);

    const isContainer = (el: HTMLElement, section: HTMLElement) => {
      if (el === section || el.tagName === "SVG") return false;
      const r = el.getBoundingClientRect();
      const small = el.tagName === "SPAN";
      if (small ? r.width < 40 || r.height < 16 : r.width < 100 || r.height < 40) return false;
      const cs = getComputedStyle(el);
      const hasBg = cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent";
      const hasBorder =
        (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none") ||
        (parseFloat(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== "none");
      return hasBg || hasBorder;
    };

    const classifyElement = (el: HTMLElement): ComponentKind => {
      const tag = el.tagName;
      if (tag === "IMG" || tag === "FIGURE") return "image";
      if (tag === "BUTTON" || (tag === "A" && el.className.includes("border"))) return "button";
      if (tag === "HR" || (el.getBoundingClientRect().height <= 4 && el.getBoundingClientRect().width > 40)) return "line";
      if (TEXT_TAGS.test(tag)) return "text";
      return "container";
    };

    const durationFor = (kind: ComponentKind, el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      if (kind === "text") {
        const len = (el.textContent ?? "").trim().length;
        return clamp(len * 26, 600, 1800);
      }
      if (kind === "image") return clamp(r.width * 1.4, 800, 1500);
      if (kind === "line") return clamp(r.width * 0.8, 600, 1200);
      if (kind === "button") return 700;
      return clamp(r.width * 1.2, 800, 1600);
    };

    const registerTask = (el: HTMLElement, section: HTMLElement, kind: ComponentKind, parent: Task | null): Task => {
      const isLeafText = kind === "text" && el.children.length === 0 && (el.textContent ?? "").trim().length > 0;
      const origText = isLeafText ? el.textContent : null;
      const task: Task = {
        id: `task-${++taskSeq}`,
        el,
        section,
        kind,
        parent,
        state: "hidden",
        progress: 0,
        duration: durationFor(kind, el),
        startTime: 0,
        refineUntil: 0,
        assignedCursor: null,
        origText,
        origClipPath: el.style.clipPath,
        origTransform: el.style.transform,
        origTransition: el.style.transition,
        isLeafText,
      };
      el.setAttribute("data-intro-state", "hidden");
      el.style.transition = "none";
      tasks.push(task);
      return task;
    };

    const openSection = (section: HTMLElement) => {
      if (opened.has(section)) return;
      opened.add(section);
      section.setAttribute("data-intro-section-ready", "true");

      const key = Object.keys(INTRO.sectionNames).find((k) => document.querySelector(k) === section);
      if (key) status = INTRO.sectionNames[key];

      // SectionRule (divider between sections)
      if (section.children.length <= 2 && section.getBoundingClientRect().height < 80) {
        registerTask(section, section, "line", null);
        updateToolbar();
        return;
      }

      const containers: Task[] = [];
      Array.from(section.querySelectorAll<HTMLElement>("div,section,article,li,span")).forEach((el) => {
        if (!isContainer(el, section)) return;
        const t = registerTask(el, section, "container", null);
        containers.push(t);
      });

      Array.from(section.querySelectorAll<HTMLElement>(BLOCK_SEL))
        .filter((el) => el.offsetWidth > 10 && el.offsetHeight > 4 && (el.children.length === 0 || LEAF_TAGS.test(el.tagName)))
        .slice(0, 140)
        .filter((el) => !containers.some((c) => c.el === el))
        .forEach((el) => {
          let parent: Task | null = null;
          containers.forEach((c) => {
            if (c.el !== el && c.el.contains(el) && (!parent || c.el.contains(parent.el))) parent = c;
          });
          registerTask(el, section, classifyElement(el), parent);
        });

      updateToolbar();
    };

    const setTaskState = (t: Task, state: TaskState) => {
      t.state = state;
      t.el.setAttribute("data-intro-state", state);
    };

    const completeTask = (t: Task) => {
      if (t.state === "completed") return;
      t.progress = 1;
      setTaskState(t, "completed");
      t.el.style.clipPath = t.origClipPath;
      t.el.style.transform = t.origTransform;
      t.el.style.transition = t.origTransition;
      if (t.isLeafText && t.origText !== null) {
        t.el.textContent = t.origText;
      }
      progressDone++;
      updateToolbar();
    };

    const closeSection = (section: HTMLElement) => {
      tasks.forEach((t) => {
        if (t.section === section) completeTask(t);
      });
    };

    const inView = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 40 && r.top < H() - 40;
    };

    const heroRatio = () => {
      const hs = tasks.filter((t) => t.section === hero);
      if (!hs.length) return 1;
      return hs.filter((t) => t.state === "completed").length / hs.length;
    };

    // ---------- Scheduler ----------
    const dependencyReady = (t: Task) => {
      if (!t.parent) return true;
      return t.parent.state === "completed" || (t.parent.state === "creating" && t.parent.progress >= 0.35);
    };

    const available = (t: Task) => t.state === "hidden" && dependencyReady(t) && inView(t.el);

    const priority = (k: ComponentKind) => {
      if (k === "container") return 0;
      if (k === "image") return 1;
      if (k === "line") return 2;
      if (k === "button") return 3;
      return 4;
    };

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
      return pool[Math.floor(Math.random() * Math.min(pool.length, 4))];
    };

    const wander = (a: Actor) => {
      const p = { x: rnd(60, W() - 60), y: rnd(120, H() - 120) };
      a.goal = () => p;
      a.phase = "approach";
      a.task = null;
      a.until = performance.now() - start + 1100;
    };

    const assign = (a: Actor, t: number) => {
      const task = pickTask(a);
      if (!task) {
        wander(a);
        return;
      }
      setTaskState(task, "approaching");
      task.assignedCursor = a;
      a.task = task;
      const el = task.el;

      if (task.kind === "text") {
        a.goal = () => {
          const r = el.getBoundingClientRect();
          return { x: r.left + 2, y: r.top + r.height * 0.5 };
        };
        a.c.setShape("ibeam");
      } else if (task.kind === "line") {
        a.goal = () => {
          const r = el.getBoundingClientRect();
          return { x: r.left + 2, y: r.top + r.height * 0.5 };
        };
        a.c.setShape("pen");
      } else {
        a.goal = () => {
          const r = el.getBoundingClientRect();
          return { x: r.left + 4, y: r.top + 4 };
        };
        a.c.setShape("crosshair");
      }

      a.phase = "approach";
      a.until = t + 3200;
    };

    // ---------- Visual guides ----------
    const showSelection = (a: Actor, el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      a.box.style.opacity = "1";
      a.gv.style.opacity = "1";
      a.gh.style.opacity = "1";
      a.label.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
      a.box.style.background = TEXT_TAGS.test(el.tagName) ? "rgba(59,130,246,.08)" : "transparent";
    };

    const hideSelection = (a: Actor) => {
      a.box.style.opacity = "0";
      a.gv.style.opacity = "0";
      a.gh.style.opacity = "0";
    };

    const updateGuides = (a: Actor) => {
      const el = a.task?.el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      a.gv.style.left = `${r.left}px`;
      a.gh.style.top = `${r.top}px`;
      a.box.style.left = `${r.left}px`;
      a.box.style.top = `${r.top}px`;
      a.box.style.width = `${r.width}px`;
      a.box.style.height = `${r.height}px`;
    };

    // ---------- Synchronized creation step ----------
    const startCreation = (a: Actor, task: Task, t: number) => {
      setTaskState(task, "creating");
      task.startTime = t;
      task.progress = 0;
      a.phase = "create";
      a.sx = a.c.x;
      a.sy = a.c.y;

      if (task.kind === "text") {
        a.c.setShape("ibeam");
        if (task.isLeafText) {
          task.el.textContent = "";
        } else {
          task.el.style.clipPath = "inset(0 100% 0 0)";
        }
      } else if (task.kind === "line") {
        a.c.setShape("pen");
        task.el.style.clipPath = "inset(0 100% 0 0)";
      } else if (task.kind === "button") {
        a.c.setShape("crosshair");
        task.el.style.clipPath = "inset(0 100% 0 0)";
        task.el.style.transform = "scale(0.94)";
      } else {
        // container or image
        a.c.setShape("crosshair");
        task.el.style.clipPath = "inset(0 100% 100% 0)";
      }
    };

    const stepCreation = (a: Actor, task: Task, t: number) => {
      const p = clamp(((t - task.startTime) * speedMult) / task.duration, 0, 1);
      const ep = ease(p);
      task.progress = p;
      const r = task.el.getBoundingClientRect();

      if (task.kind === "text") {
        if (task.isLeafText && task.origText !== null) {
          const count = Math.max(1, Math.floor(p * task.origText.length));
          if (task.el.textContent?.length !== count) {
            task.el.textContent = task.origText.slice(0, count);
            sound.typeTick();
          }
        } else {
          task.el.style.clipPath = `inset(0 ${(1 - ep) * 100}% 0 0)`;
        }
        a.goal = () => ({ x: r.left + r.width * ep, y: r.top + r.height * 0.5 });
        showSelection(a, task.el);
        updateGuides(a);
      } else if (task.kind === "line") {
        task.el.style.clipPath = `inset(0 ${(1 - ep) * 100}% 0 0)`;
        a.goal = () => ({ x: r.left + r.width * ep, y: r.top + r.height * 0.5 });
      } else if (task.kind === "button") {
        task.el.style.clipPath = `inset(0 ${(1 - ep) * 100}% 0 0)`;
        task.el.style.transform = `scale(${0.94 + 0.06 * ep})`;
        a.goal = () => ({ x: r.left + r.width * ep, y: r.top + r.height * 0.5 });
        showSelection(a, task.el);
        updateGuides(a);
      } else {
        // container or image: diagonal drag synchronized with cursor
        const rightPct = (1 - ep) * 100;
        const bottomPct = (1 - ep) * 100;
        task.el.style.clipPath = `inset(0 ${rightPct}% ${bottomPct}% 0)`;
        a.goal = () => ({ x: r.left + r.width * ep, y: r.top + r.height * ep });

        a.rect.style.display = "block";
        a.rect.style.left = `${r.left}px`;
        a.rect.style.top = `${r.top}px`;
        a.rect.style.width = `${r.width * ep}px`;
        a.rect.style.height = `${r.height * ep}px`;
        a.rectLabel.textContent = `${Math.round(r.width * ep)} × ${Math.round(r.height * ep)}`;
      }

      if (p >= 1) {
        a.rect.style.display = "none";
        if (task.kind === "image" || task.kind === "container" || task.kind === "button") {
          sound.placePop();
          setTaskState(task, "refining");
          a.phase = "refine";
          a.c.setShape(task.kind === "image" ? "resize" : "pointer");
          a.until = t + 240;
          showSelection(a, task.el);
          updateGuides(a);
        } else {
          completeTask(task);
          hideSelection(a);
          a.phase = "idle";
          a.until = t + rnd(100, 320);
        }
      }
    };

    // ---------- Physics + state machine per frame ----------
    const stepActor = (a: Actor, t: number, dt: number) => {
      const c = a.c;
      if (a.phase === "exiting") {
        c.step(dt, groups[a.group], a.goal(), 1.4);
        if (c.x < -40 || c.x > W() + 40 || c.y < -40 || c.y > H() + 40) {
          a.phase = "destroyed";
          c.el.style.opacity = "0";
        }
        return;
      }
      if (a.phase === "destroyed" || a.phase === "wait") {
        if (a.phase === "wait" && t >= a.entryAt) {
          c.el.style.opacity = "1";
          a.phase = "orbit";
        }
        return;
      }
      if (a.phase === "thrown") {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        const damp = Math.pow(0.22, dt);
        c.vx *= damp;
        c.vy *= damp;
        c.place();
        if (c.x < -50 || c.x > W() + 50 || c.y < -50 || c.y > H() + 50) {
          a.phase = "offscreen";
          c.el.style.opacity = "0";
          a.until = t + rnd(650, 1200);
        } else if (t >= a.until) {
          a.phase = "returning";
          a.until = t + 500;
        }
        return;
      }
      if (a.phase === "offscreen") {
        if (t >= a.until && ending) {
          c.el.style.opacity = "1";
          a.phase = "returning";
          a.until = t + 700;
        }
        return;
      }
      if (a.phase === "returning") {
        c.step(dt, groups[a.group], { x: mouseX, y: mouseY }, 1.6, 900);
        if (t >= a.until || c.distanceTo({ x: mouseX, y: mouseY }) < 70) {
          a.phase = "follow";
        }
        return;
      }

      if (a.phase === "orbit" || a.phase === "follow") {
        a.orbitA += a.omega * dt;
        const cx = ending ? mouseX : W() / 2;
        const cy = ending ? mouseY : H() / 2;
        const rad = a.radius;
        a.goal = () => ({ x: cx + Math.cos(a.orbitA) * rad, y: cy + Math.sin(a.orbitA) * rad * 0.75 });
      }

      if (a.phase === "approach" && a.task) {
        const r = a.task.el.getBoundingClientRect();
        if (r.bottom < -40 || r.top > H() + 40) {
          setTaskState(a.task, "hidden");
          a.task.assignedCursor = null;
          a.task = null;
          a.phase = "idle";
          a.until = t + 150;
        }
      }

      const flock = groups[a.group];
      const gain = a.phase === "follow" ? 2.6 : a.phase === "orbit" ? 1.1 : a.phase === "create" ? 1.45 : 1;
      const maxSp = a.phase === "create" ? 680 : a.phase === "follow" ? 1200 : undefined;
      c.step(dt, flock, a.goal(), gain, maxSp);

      if (a.phase === "approach") {
        const g = a.goal();
        const arrived = c.distanceTo(g) < 18 && c.speed() < 180;
        if (arrived || t > a.until) {
          if (a.task) startCreation(a, a.task, t);
          else {
            a.phase = "idle";
            a.until = t + 200;
          }
        }
      } else if (a.phase === "create" && a.task) {
        stepCreation(a, a.task, t);
      } else if (a.phase === "refine" && a.task) {
        updateGuides(a);
        if (t >= a.until) {
          completeTask(a.task);
          hideSelection(a);
          a.c.setShape("pointer");
          a.phase = "idle";
          a.until = t + rnd(100, 320);
        }
      } else if (a.phase === "idle") {
        if (t >= a.until) assign(a, t);
      }
    };

    // ---------- Auto-tour ----------
    const stepTour = (t: number, dt: number) => {
      if (!tourOn) {
        if (t >= INTRO.tourStartMs || heroRatio() >= 0.35) tourOn = true;
        else return;
      }
      if (!particlesRevealed && heroRatio() >= 0.25) {
        particlesRevealed = true;
        document.querySelectorAll("canvas").forEach((cv) => cv.setAttribute("data-intro-built", "true"));
      }
      if (t - pendingAt > 250) {
        pendingAt = t;
        pendingCache = tasks.filter((x) => x.state !== "completed" && inView(x.el)).length;
      }
      const remainingPx = Math.max(0, maxScroll() - window.scrollY);
      const remainingMs = Math.max(800, INTRO.tourEndMs - t);
      const pace = remainingPx / (remainingMs / 1000);
      const mod = pendingCache > 3 ? 0 : pendingCache > 0 ? 0.25 : 1.0;
      const target = clamp(pace * mod, 0, 320);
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
      sound.completeChime();
      tasks.forEach(completeTask);
      document.querySelectorAll("canvas").forEach((cv) => cv.setAttribute("data-intro-built", "true"));
      const elapsedSec = ((performance.now() - start) / 1000).toFixed(1);
      if (toolbarText) toolbarText.textContent = `Rebuilt by ${actors.length} agents in ${elapsedSec}s`;

      const goLiveBtn = h(
        "button",
        "background:#0D99FF;border:none;color:#fff;font:600 10px/1 ui-monospace,monospace;" +
          "padding:6px 10px;border-radius:999px;cursor:pointer;letter-spacing:.08em;text-transform:uppercase"
      ) as HTMLButtonElement;
      goLiveBtn.type = "button";
      goLiveBtn.textContent = "Go live";
      goLiveBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        finish(true);
      });

      const replayBtn = h(
        "button",
        "background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);color:#EDE9E3;" +
          "font:600 10px/1 ui-monospace,monospace;padding:6px 10px;border-radius:999px;cursor:pointer;" +
          "letter-spacing:.08em;text-transform:uppercase"
      ) as HTMLButtonElement;
      replayBtn.type = "button";
      replayBtn.textContent = "Replay";
      replayBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        finish(false);
        window.scrollTo(0, 0);
        window.dispatchEvent(new CustomEvent("bp-intro-replay"));
      });

      toolbar.insertBefore(goLiveBtn, speedBtn ?? null);
      toolbar.insertBefore(replayBtn, speedBtn ?? null);

      actors.forEach((a) => {
        a.phase = "follow";
        a.c.el.style.opacity = "1";
        a.radius = rnd(12, 46);
        a.omega = rnd(1.4, 2.2) * (a.omega < 0 ? -1 : 1);
        hideSelection(a);
        a.rect.style.display = "none";
        a.c.setShape("pointer");
      });
      timers.push(window.setTimeout(() => void scrollTween(0, 1400).then(() => finish(true)), 600));
    };

    // ---------- Adaptive cursor count ----------
    const shed = () => {
      const alive2 = actors.filter((a) => a.phase !== "destroyed" && a.phase !== "wait");
      if (alive2.length <= INTRO.minCursors) return;
      const victim = alive2[alive2.length - 1 - shedCount];
      if (!victim) return;
      shedCount++;
      victim.phase = "destroyed";
      victim.c.el.style.opacity = "0";
      if (victim.task && victim.task.state !== "completed") {
        setTaskState(victim.task, "hidden");
        victim.task.assignedCursor = null;
      }
    };

    // ---------- Main loop ----------
    const sectionTick = () => {
      sectionEls.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (!opened.has(s) && r.top < H() * 1.1 && r.bottom > -H() * 0.5) openSection(s);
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
        fpsEma = fpsEma * 0.92 + dt * 1000 * 0.08;
        if (t > 2000 && fpsEma > 26 && t - lastShed > 1600 && actors.length - shedCount > INTRO.minCursors) {
          shed();
          lastShed = t;
        }
        if (t > INTRO.orbitMs && !split) {
          split = true;
          canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: "forwards" });
          mono.style.opacity = "0";
          rulerTop.style.opacity = "1";
          rulerLeft.style.opacity = "1";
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
      window.removeEventListener("pointermove", onMouseMove);
      window.removeEventListener("mousemove", onMouseMove);
    };

    const cleanupDOM = () => {
      htmlEl.removeAttribute("data-intro-active");
      sectionEls.forEach((s) => s.removeAttribute("data-intro-section-ready"));
      document.querySelectorAll("canvas").forEach((cv) => cv.removeAttribute("data-intro-built"));
      tasks.forEach((t) => {
        completeTask(t);
        t.el.removeAttribute("data-intro-state");
      });
    };

    const finish = (markPlayed: boolean) => {
      if (finished) return;
      finished = true;
      stop();
      sound.dispose();
      cleanupDOM();
      if (toolbarText) toolbarText.textContent = "Portfolio assembled";
      actors.forEach((a) => {
        a.phase = "destroyed";
        a.c.el.remove();
      });
      actors.length = 0;
      layer.remove();
      htmlEl.style.scrollBehavior = prevBehavior;
      if (markPlayed) {
        try {
          sessionStorage.setItem(INTRO.storageKey, "1");
        } catch {
          /* storage unavailable */
        }
      }
    };

    const onUser = (e: Event) => {
      sound.unlock();
      if (e instanceof KeyboardEvent) {
        if (e.key === "m" || e.key === "M") {
          toggleSound();
          return;
        }
        if (e.key !== "Escape") return;
      }
      if (e.target instanceof Node && toolbar.contains(e.target)) return;
      if (!split && e.type === "pointerdown") return;
      finish(true);
    };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((ev) => window.addEventListener(ev, onUser, { passive: true }));

    // Opening: header and hero are registered as hidden tasks
    if (header) openSection(header);
    if (hero) openSection(hero);
    actors.forEach((a) => (a.phase = "wait"));
    raf = requestAnimationFrame(tick);

    return () => {
      if (!finished) {
        finished = true;
        stop();
      }
      cleanupDOM();
      layer.remove();
      htmlEl.style.scrollBehavior = prevBehavior;
    };
  }, [runId]);

  return null;
}
