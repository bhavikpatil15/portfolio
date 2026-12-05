import { motion } from "framer-motion";
import { LANGUAGES, TECHNOLOGIES } from "../lib/systems";

export default function TechStack() {
  return (
    <section id="stack" className="relative pb-32 pt-12 md:pb-44">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <p className="font-mono text-[10px] uppercase tracking-tech text-ember md:col-span-3">05 — Stack</p>
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-[clamp(3rem,7.6vw,7rem)] uppercase leading-[0.88] tracking-wide text-bone md:col-span-9"
          >
            Technical Stack
          </motion.h2>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-16 md:mt-24 md:grid-cols-12 md:gap-10">
          {/* Languages: a compact indexed list */}
          <div className="md:col-span-5">
            <p className="font-mono text-[10px] uppercase tracking-tech text-bone/40">Languages — {String(LANGUAGES.length).padStart(2, "0")}</p>
            <ul className="mt-6 divide-y divide-bone/10 border-y border-bone/10">
              {LANGUAGES.map((lang, i) => (
                <motion.li
                  key={lang}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                  className="group flex items-baseline justify-between gap-6 py-3.5 transition-all duration-300 hover:pl-3"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[10px] text-bone/35 transition-colors duration-300 group-hover:text-ember">
                      L-{String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-3xl uppercase tracking-wide text-bone transition-colors duration-300 group-hover:text-ember md:text-4xl">
                      {lang}
                    </span>
                  </span>
                  <span className="h-px w-8 bg-bone/20 transition-all duration-500 group-hover:w-20 group-hover:bg-ember" />
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Technologies: elevated tiles */}
          <div className="md:col-span-6 md:col-start-7">
            <p className="font-mono text-[10px] uppercase tracking-tech text-bone/40">Technologies — {String(TECHNOLOGIES.length).padStart(2, "0")}</p>
            <div className="mt-6 grid grid-cols-2 gap-px bg-bone/10 sm:grid-cols-3">
              {TECHNOLOGIES.map((tech, i) => (
                <motion.div
                  key={tech}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.06 }}
                  className="group flex min-h-[150px] flex-col justify-between bg-void p-5 transition-all duration-300 hover:z-10 hover:-translate-y-1 hover:border hover:border-ember hover:bg-charcoal hover:shadow-[0_18px_40px_-22px_rgba(229,37,37,0.55)]"
                >
                  <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-tech text-bone/35">
                    <span>T-{String(i + 1).padStart(2, "0")}</span>
                    <span className="h-1 w-1 bg-bone/25 transition-colors duration-300 group-hover:bg-ember group-hover:animate-blink" />
                  </div>
                  <p className="mt-8 break-words font-display text-xl uppercase leading-tight tracking-wide text-bone transition-colors duration-300 group-hover:text-ember md:text-2xl">
                    {tech}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
