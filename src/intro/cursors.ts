import { INTRO } from "./config";

export type Shape = "pointer" | "crosshair" | "ibeam" | "pen" | "resize" | "move";

/** Crisp vector shapes; the offset keeps each shape's hotspot on the physics point. */
const SHAPES: Record<Shape, { svg: (c: string) => string; ox: number; oy: number }> = {
  pointer: {
    ox: 0,
    oy: 0,
    svg: (c) => `<svg width="16" height="20" viewBox="0 0 20 24" style="display:block"><path d="M2 2 L18 12.5 L10.5 14 L7.5 22 Z" fill="${c}"/></svg>`,
  },
  crosshair: {
    ox: -11,
    oy: -11,
    svg: (c) => `<svg width="22" height="22" viewBox="0 0 22 22" style="display:block"><path d="M11 1V21M1 11H21" stroke="${c}" stroke-width="1.5"/></svg>`,
  },
  ibeam: {
    ox: -7,
    oy: -11,
    svg: (c) => `<svg width="14" height="22" viewBox="0 0 14 22" style="display:block"><path d="M3 2H11M7 2V20M3 20H11" stroke="${c}" stroke-width="1.6" fill="none"/></svg>`,
  },
  pen: {
    ox: -3,
    oy: -17,
    svg: (c) => `<svg width="18" height="18" viewBox="0 0 20 20" style="display:block"><path d="M3 17 L6 13 L15 4 L17 6 L8 15 Z" fill="${c}"/></svg>`,
  },
  resize: {
    ox: -9,
    oy: -9,
    svg: (c) => `<svg width="18" height="18" viewBox="0 0 18 18" style="display:block"><path d="M3 15 L15 3 M9 3 H15 V9 M9 15 H3 V9" stroke="${c}" stroke-width="1.6" fill="none"/></svg>`,
  },
  move: {
    ox: -11,
    oy: -11,
    svg: (c) => `<svg width="22" height="22" viewBox="0 0 22 22" style="display:block"><path d="M11 2V20M2 11H20M11 2L8 5M11 2L14 5M11 20L8 17M11 20L14 17M2 11L5 8M2 11L5 14M20 11L17 8M20 11L17 14" stroke="${c}" stroke-width="1.4" fill="none"/></svg>`,
  },
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * One virtual designer. Motion comes from a small steering model: a seek force
 * toward its goal, separation/cohesion/alignment with its group, a slow wander,
 * and damping. Each cursor gets its own speed, wander and cohesion, so no two
 * paths repeat.
 */
export class VirtualCursor {
  readonly el: HTMLElement;
  readonly color: string;
  readonly name: string;
  readonly maxSpeed: number;
  readonly wamp: number;
  readonly wf: number;
  readonly ph: number;
  readonly cohesion: number;
  x = -80;
  y = -80;
  vx = 0;
  vy = 0;
  shape: Shape = "pointer";
  private t = 0;
  private shapeBox: HTMLElement;

  constructor(index: number, layer: HTMLElement) {
    this.color = INTRO.palette[index % INTRO.palette.length];
    this.name = INTRO.names[index % INTRO.names.length];
    this.maxSpeed = rnd(620, 1050);
    this.wamp = rnd(50, 130);
    this.wf = rnd(0.6, 1.4);
    this.ph = rnd(0, Math.PI * 2);
    this.cohesion = rnd(0.6, 1.4);

    this.el = document.createElement("div");
    this.el.style.cssText = "position:absolute;left:0;top:0;will-change:transform;opacity:0;transition:opacity .45s ease";
    this.shapeBox = document.createElement("div");
    this.shapeBox.style.cssText = "position:absolute;left:0;top:0";
    this.el.appendChild(this.shapeBox);
    const tag = document.createElement("span");
    tag.textContent = this.name;
    tag.style.cssText = `position:absolute;left:16px;top:18px;background:${this.color};color:#050505;font:600 9px/1 ui-monospace,monospace;padding:3px 5px;white-space:nowrap`;
    this.el.appendChild(tag);
    this.setShape("pointer", true);
    layer.appendChild(this.el);
  }

  setShape(s: Shape, force = false) {
    if (s === this.shape && !force) return;
    this.shape = s;
    const def = SHAPES[s];
    this.shapeBox.innerHTML = def.svg(this.color);
    this.shapeBox.style.transform = `translate(${def.ox}px,${def.oy}px)`;
  }

  place() {
    this.el.style.transform = `translate(${this.x}px,${this.y}px)`;
  }

  distanceTo(g: { x: number; y: number }) {
    return Math.hypot(g.x - this.x, g.y - this.y);
  }

  speed() {
    return Math.hypot(this.vx, this.vy);
  }

  /** Advance one physics step toward `goal`, steering away from and toward flockmates. */
  step(dt: number, flock: VirtualCursor[], goal: { x: number; y: number }, gain: number, maxSpeed = this.maxSpeed) {
    const dx = goal.x - this.x;
    const dy = goal.y - this.y;
    const d = Math.hypot(dx, dy) || 1;
    const want = Math.min(maxSpeed, d * 2.6);
    let ax = ((dx / d) * want - this.vx) * 3.2 * gain;
    let ay = ((dy / d) * want - this.vy) * 3.2 * gain;

    let sx = 0;
    let sy = 0;
    let cx = 0;
    let cy = 0;
    let ux = 0;
    let uy = 0;
    let n = 0;
    for (const o of flock) {
      if (o === this) continue;
      const ox = this.x - o.x;
      const oy = this.y - o.y;
      const d2 = ox * ox + oy * oy;
      if (d2 > 0 && d2 < 34 * 34) {
        const dd = Math.sqrt(d2);
        const f = (34 - dd) / 34;
        sx += (ox / dd) * f;
        sy += (oy / dd) * f;
      }
      if (d2 < 180 * 180) {
        cx += o.x;
        cy += o.y;
        ux += o.vx;
        uy += o.vy;
        n++;
      }
    }
    if (n) {
      ax += sx * 190;
      ay += sy * 190;
      ax += ((cx / n) - this.x) * 1.15 * this.cohesion;
      ay += ((cy / n) - this.y) * 1.15 * this.cohesion;
      ax += ((ux / n) - this.vx) * 0.85;
      ay += ((uy / n) - this.vy) * 0.85;
    }

    this.t += dt;
    ax += Math.sin(this.t * this.wf + this.ph) * this.wamp;
    ay += Math.cos(this.t * this.wf * 0.83 + this.ph * 1.7) * this.wamp;

    this.vx += ax * dt;
    this.vy += ay * dt;
    const k = Math.exp(-1.2 * dt);
    this.vx *= k;
    this.vy *= k;
    const sp = this.speed();
    if (sp > maxSpeed) {
      this.vx = (this.vx / sp) * maxSpeed;
      this.vy = (this.vy / sp) * maxSpeed;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.place();
  }
}
