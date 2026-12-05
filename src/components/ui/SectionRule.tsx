import { motion } from "framer-motion";

/**
 * Hairline that draws across the page when it scrolls into view.
 * Used between sections so the hero, about and timeline read as one continuous sheet.
 */
export default function SectionRule({ label }: { label?: string }) {
  return (
    <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
      <div className="relative h-px w-full bg-bone/10">
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 origin-left bg-ember/60"
        />
        {label && (
          <span className="absolute -top-2.5 right-0 bg-void pl-3 font-mono text-[10px] uppercase tracking-tech text-bone/40">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
