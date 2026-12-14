import { useEffect } from "react";

/**
 * Scroll-driven "agent rebuild" effect.
 * Each section below the hero starts covered by a blueprint scaffold. As it
 * comes into view while the visitor scrolls, a few red agent cursors sweep it
 * top to bottom and the scaffold lifts, so the section appears to be rebuilt.
 * Runs on every visit with no extension. Disabled for reduced-motion users.
 */
const VOID = "#050505";
const EMBER = "#E52525";
const EASE = "cubic-bezier(.65,0,.35,1)";

export default function AgentRebuild() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Hero stays visible on landing; every other section is rebuilt on scroll.
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>("main > section, footer")
    ).filter((el) => el.id !== "top");

    const built = new WeakSet<Element>();
    const overlays = new Map<HTMLElement, HTMLElement>();
    let started = false;

    targets.forEach((el) => {
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      const ov = document.createElement("div");
      ov.setAttribute("aria-hidden", "true");
      ov.style.cssText =
        `position:absolute;inset:0;z-index:4;pointer-events:none;background-color:${VOID};` +
        "background-image:linear-gradient(to right,rgba(237,233,227,.05) 1px,transparent 1px)," +
        "linear-gradient(to bottom,rgba(237,233,227,.05) 1px,transparent 1px);" +
        "background-size:64px 64px;";
      ov.innerHTML =
        '<span style="position:absolute;left:16px;top:24px;font:500 10px/1 ui-monospace,monospace;' +
        'letter-spacing:.22em;text-transform:uppercase;color:rgba(237,233,227,.5)">' +
        `Rebuilding · ${el.id || el.tagName.toLowerCase()}</span>`;
      el.appendChild(ov);
      overlays.set(el, ov);
    });

    const rebuild = (el: HTMLElement) => {
      if (built.has(el)) return;
      built.add(el);
      const ov = overlays.get(el);
      if (!ov) return;

      const h = el.offsetHeight;
      const w = el.offsetWidth;
      const dur = Math.min(2200, Math.max(900, h * 0.7));

      // Scaffold lifts from top to bottom
      ov.animate(
        [{ clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(100% 0% 0% 0%)" }],
        { duration: dur, easing: EASE, fill: "forwards" }
      ).onfinish = () => ov.remove();

      // Three agent cursors sweep the section, staggered
      [0, 1, 2].forEach((i) => {
        const a = document.createElement("div");
        a.style.cssText =
          "position:absolute;left:0;top:0;z-index:5;pointer-events:none;will-change:transform";
        a.innerHTML =
          `<svg width="18" height="22" viewBox="0 0 20 24"><path d="M2 2 L18 12.5 L10.5 14 L7.5 22 Z" fill="${EMBER}"/></svg>`;
        el.appendChild(a);
        const x0 = w * (0.1 + i * 0.28);
        const x1 = w * (0.9 - i * 0.22);
        a.animate(
          [
            { transform: `translate(${x0}px,0px)` },
            { transform: `translate(${x1}px,${h * 0.5}px)`, offset: 0.5 },
            { transform: `translate(${x0 + 30}px,${h}px)` },
          ],
          { duration: dur, delay: i * 140, easing: EASE, fill: "both" }
        ).onfinish = () => a.remove();
      });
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
      overlays.forEach((ov) => ov.remove());
    };
  }, []);

  return null;
}
