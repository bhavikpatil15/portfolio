import { useEffect } from "react";

/**
 * Scroll-driven "agent rebuild" effect.
 * When a section below the hero comes into view while the visitor scrolls,
 * its blocks are covered in void, a swarm of small coloured arrow cursors
 * moves across the section, blue selection boxes flash around some blocks,
 * and the content is revealed block by block. No extension needed.
 * Disabled for reduced-motion users.
 */
const VOID = "#050505";
const BLUE = "#3B82F6";
const COLORS = ["#E52525", "#F97316", "#22D3EE", "#A855F7", "#22C55E", "#FACC15"];
const BLOCK_SEL = "h1,h2,h3,h4,p,a,button,img,figure,li,span,label";
const LEAF_TAGS = /^(H1|H2|H3|H4|P|A|BUTTON|IMG|FIGURE)$/;
const DUR = 2000;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export default function AgentRebuild() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Hero stays visible on landing; every other section is rebuilt on scroll.
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("main > section, footer")
    ).filter((el) => el.id !== "top");

    const built = new WeakSet<Element>();
    let started = false;

    const rebuild = (section: HTMLElement) => {
      if (built.has(section)) return;
      built.add(section);
      if (getComputedStyle(section).position === "static") section.style.position = "relative";

      const sr = section.getBoundingClientRect();
      const W = sr.width;
      const H = sr.height;

      const blocks = Array.from(section.querySelectorAll<HTMLElement>(BLOCK_SEL))
        .filter((el) => el.offsetWidth > 12 && el.offsetHeight > 8 && (el.children.length === 0 || LEAF_TAGS.test(el.tagName)))
        .slice(0, 90);

      const pos = blocks.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height };
      });

      // 1. Cover every block in void so the content is "not built yet"
      pos.forEach((p) => {
        const cover = document.createElement("div");
        cover.style.cssText =
          `position:absolute;z-index:4;pointer-events:none;background:${VOID};` +
          `left:${p.x - 2}px;top:${p.y - 2}px;width:${p.w + 4}px;height:${p.h + 4}px`;
        section.appendChild(cover);
        cover.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 380,
          delay: rnd(0, DUR * 0.7),
          easing: "ease-out",
          fill: "both",
        }).onfinish = () => cover.remove();
      });

      // 2. Blue selection boxes with size labels on a few blocks
      [...pos].sort(() => Math.random() - 0.5).slice(0, 6).forEach((p) => {
        const box = document.createElement("div");
        box.style.cssText =
          `position:absolute;z-index:5;pointer-events:none;border:1px solid ${BLUE};` +
          `left:${p.x - 2}px;top:${p.y - 2}px;width:${p.w + 4}px;height:${p.h + 4}px;opacity:0`;
        const label = document.createElement("span");
        label.style.cssText =
          `position:absolute;left:-1px;top:-16px;background:${BLUE};color:#fff;` +
          "font:600 10px/1 ui-monospace,monospace;padding:3px 5px;white-space:nowrap";
        label.textContent = `${Math.round(p.w)} × ${Math.round(p.h)}`;
        box.appendChild(label);
        section.appendChild(box);
        box.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], {
          duration: 900,
          delay: rnd(0, DUR * 0.6),
          fill: "both",
        }).onfinish = () => box.remove();
      });

      // 3. Swarm of coloured arrow cursors moving onto the blocks
      for (let i = 0; i < 22; i++) {
        const a = document.createElement("div");
        a.style.cssText = "position:absolute;left:0;top:0;z-index:6;pointer-events:none;will-change:transform";
        a.innerHTML =
          `<svg width="16" height="20" viewBox="0 0 20 24"><path d="M2 2 L18 12.5 L10.5 14 L7.5 22 Z" fill="${COLORS[i % COLORS.length]}"/></svg>`;
        section.appendChild(a);
        const t = pos.length ? pos[Math.floor(Math.random() * pos.length)] : null;
        const tx = t ? t.x + t.w * rnd(0.2, 0.8) : rnd(0, W);
        const ty = t ? t.y + t.h * rnd(0.2, 0.8) : rnd(0, H);
        const sx = rnd(0, W);
        const sy = rnd(0, H);
        a.animate(
          [{ transform: `translate(${sx}px,${sy}px)` }, { transform: `translate(${tx}px,${ty}px)` }],
          { duration: rnd(700, 1400), delay: rnd(0, DUR * 0.5), easing: "cubic-bezier(.22,1,.36,1)", fill: "both" }
        ).onfinish = () => a.remove();
      }
    };

    const check = () => {
      if (!started) return;
      const vh = window.innerHeight;
      targets.forEach((el) => {
        if (built.has(el)) return;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.85 && r.bottom > vh * 0.15) rebuild(el);
      });
    };

    let frame = 0;
    const onScroll = () => {
      started = true;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        check();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", check);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
