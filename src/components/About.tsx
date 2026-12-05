import { motion } from "framer-motion";
import { ABOUT } from "../lib/content";

const fade = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-120px" },
  transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
};

export default function About() {
  return (
    <section id="about" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Section marker */}
          <motion.div {...fade} className="md:col-span-3">
            <p className="font-mono text-[10px] uppercase tracking-tech text-ember">01 — About</p>
            <div className="mt-4 h-10 w-px bg-ember/60" />
          </motion.div>

          {/* Heading */}
          <motion.h2
            {...fade}
            className="font-display text-[clamp(3rem,7.6vw,7rem)] uppercase leading-[0.88] tracking-wide text-bone md:col-span-9"
          >
            {ABOUT.heading}
          </motion.h2>
        </div>

        {/* Editorial body: asymmetric text + dark panel */}
        <div className="mt-20 grid grid-cols-1 gap-12 md:mt-28 md:grid-cols-12">
          <motion.div {...fade} className="space-y-6 md:col-span-6 md:col-start-4">
            {ABOUT.intro.map((p) => (
              <p key={p.slice(0, 24)} className="text-lg leading-relaxed text-bone/70 md:text-xl">
                {p}
              </p>
            ))}
          </motion.div>

          {/* Dark philosophy panel */}
          <motion.div
            {...fade}
            className="relative border border-bone/10 bg-charcoal p-8 md:col-span-9 md:col-start-2 md:p-14 xl:col-span-7"
          >
            <span className="absolute -left-px -top-px h-3 w-3 border-l border-t border-ember" />
            <span className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-ember" />

            <p className="font-mono text-[10px] uppercase tracking-tech text-bone/40">
              Philosophy — Statement 01
            </p>
            <blockquote className="mt-6 font-display text-[clamp(2rem,4.5vw,4rem)] leading-[1.02] tracking-wide text-bone">
              <span className="text-ember">“</span>
              {ABOUT.philosophy}
              <span className="text-ember">”</span>
            </blockquote>
          </motion.div>

          {/* Metadata facts */}
          <motion.dl
            {...fade}
            className="grid grid-cols-1 divide-y divide-bone/10 border-y border-bone/10 md:col-span-9 md:col-start-2 md:grid-cols-3 md:divide-x md:divide-y-0 xl:col-span-9"
          >
            {ABOUT.facts.map((f) => (
              <div key={f.label} className="py-6 md:px-8 md:first:pl-0">
                <dt className="font-mono text-[10px] uppercase tracking-tech text-bone/40">{f.label}</dt>
                <dd className="mt-2 font-display text-2xl tracking-wide text-bone md:text-3xl">{f.value}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
    </section>
  );
}
