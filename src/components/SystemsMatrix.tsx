import { motion } from "framer-motion";
import { MATRIX } from "../lib/systems";

export default function SystemsMatrix() {
  return (
    <section id="matrix" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <p className="font-mono text-[10px] uppercase tracking-tech text-ember md:col-span-3">04 — Matrix</p>
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-[clamp(3rem,7.6vw,7rem)] uppercase leading-[0.88] tracking-wide text-bone md:col-span-9"
          >
            The Systems <span className="outline-display">Matrix</span>
          </motion.h2>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-px bg-bone/10 md:mt-24 md:grid-cols-12">
          {MATRIX.map((cell, i) => (
            <motion.div
              key={cell.code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`${cell.layout} group bg-void p-7 transition-all duration-300 hover:bg-charcoal md:p-9`}
            >
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-tech">
                <span className="text-ember">{cell.code}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-bone/20 transition-colors duration-300 group-hover:bg-ember group-hover:animate-blink" />
              </div>

              <h3 className="mt-8 font-display text-3xl uppercase leading-none tracking-wide text-bone md:text-4xl">
                {cell.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-bone/55">{cell.description}</p>

              <ul className="mt-7 flex flex-wrap gap-2">
                {cell.tags.map((t) => (
                  <li
                    key={t}
                    className="border border-bone/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-tech text-bone/65 transition-colors duration-300 group-hover:border-ember/50"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
