import { motion, useScroll, useTransform } from "framer-motion";
import { CAPABILITIES, PROFILE } from "../lib/constants";
import Button from "./ui/Button";
import CapabilityCard from "./ui/CapabilityCard";
import Portrait from "./ui/Portrait";

const reveal = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Hero() {
  // Parallax: the background grid drifts slower than the page as you scroll.
  const { scrollY } = useScroll();
  const gridY = useTransform(scrollY, [0, 1200], [0, -140]);

  return (
    <section id="top" className="relative min-h-screen overflow-hidden pt-28 md:pt-32">
      {/* Background architecture: vertical rules + grid */}
      <motion.div
        style={{ y: gridY }}
        className="blueprint-grid pointer-events-none absolute -inset-y-24 inset-x-0 opacity-60"
      />
      <div className="pointer-events-none absolute inset-y-0 left-5 w-px bg-bone/5 md:left-10" />
      <div className="pointer-events-none absolute inset-y-0 right-5 w-px bg-bone/5 md:right-10" />

      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        {/* Top metadata strip */}
        <motion.div
          {...reveal(0.1)}
          className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-bone/10 pb-4 font-mono text-[10px] uppercase tracking-tech text-bone/45"
        >
          <span>Index — Personal Studio</span>
          <span className="hidden sm:inline">Vol. 2026 / Ed. 01</span>
          <span>Mumbai, IN — 19.07°N</span>
        </motion.div>

        {/* Enormous outlined heading */}
        <motion.h1
          initial={{ opacity: 0, scale: 1.04, letterSpacing: "0.06em", filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, letterSpacing: "-0.01em", filter: "blur(0px)" }}
          transition={{ duration: 1.6, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Portfolio"
          className="outline-display select-none whitespace-nowrap text-center font-display leading-[0.82] tracking-[-0.01em] text-[23vw] md:text-[22vw] xl:text-[23vw]"
        >
          PORTFOLIO
        </motion.h1>

        {/* Asymmetric intro block */}
        <div className="mt-10 grid grid-cols-1 gap-12 md:mt-14 md:grid-cols-12 md:gap-8">
          {/* Left: intro copy — pushed right on desktop */}
          <div className="md:col-span-7 md:col-start-2 xl:col-span-6">
            <motion.p {...reveal(0.4)} className="font-mono text-xs uppercase tracking-tech text-ember">
              {PROFILE.firstName}
            </motion.p>

            <motion.h2
              {...reveal(0.5)}
              className="mt-3 flex flex-wrap items-baseline font-display text-[clamp(3rem,9vw,8rem)] leading-[0.9] tracking-wide text-bone"
            >
              <span className="relative mr-3 inline-block bg-ember px-3 pb-1 pt-2 text-void">
                {PROFILE.fullName}
              </span>
            </motion.h2>

            <motion.p
              {...reveal(0.6)}
              className="mt-6 font-display text-2xl tracking-wide text-bone/90 md:text-3xl"
            >
              {PROFILE.subtitle}
            </motion.p>

            <motion.p
              {...reveal(0.7)}
              className="mt-5 max-w-xl text-base leading-relaxed text-bone/60 md:text-lg"
            >
              {PROFILE.intro}
            </motion.p>

            {/* CTAs */}
            <motion.div {...reveal(0.8)} className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button href="#projects" variant="primary">
                Explore Projects
              </Button>
              <Button href="#about" variant="ghost">
                About Me
              </Button>
            </motion.div>
          </div>

          {/* Right: portrait, offset downward */}
          <div className="md:col-span-4 md:col-start-9 md:row-start-1 md:mt-24 xl:col-start-9">
            <Portrait src="./portrait-720.jpg" />
          </div>
        </div>

        {/* Capability cards — staggered across an asymmetric grid */}
        <div className="mt-20 grid grid-cols-1 gap-px bg-bone/10 md:mt-28 md:grid-cols-12">
          {CAPABILITIES.map((c, i) => {
            const spans = ["md:col-span-4", "md:col-span-5 md:mt-10", "md:col-span-3 md:mt-4"];
            return (
              <div key={c.title} className={`bg-void p-px ${spans[i]}`}>
                <CapabilityCard {...c} delay={0.9 + i * 0.12} />
              </div>
            );
          })}
        </div>

        {/* Footer metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-10 font-mono text-[10px] uppercase tracking-tech text-bone/35">
          <span>Scroll ↓ to continue</span>
          <span>Sheet 01 / 01</span>
        </div>
      </div>
    </section>
  );
}
