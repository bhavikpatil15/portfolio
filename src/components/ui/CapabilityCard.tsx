import { motion } from "framer-motion";
import { Code2, Database, Sparkles, type LucideIcon } from "lucide-react";
import Frame from "./Frame";

const ICONS: Record<string, LucideIcon> = { Code2, Database, Sparkles };

interface CapabilityCardProps {
  index: string;
  title: string;
  description: string;
  icon: string;
  delay?: number;
}

/** Compact capability tile: index, icon, title, one-line description. */
export default function CapabilityCard({
  index,
  title,
  description,
  icon,
  delay = 0,
}: CapabilityCardProps) {
  const Icon = ICONS[icon] ?? Code2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <Frame className="h-full bg-charcoal/60 p-5 transition-colors duration-300 hover:border-ember/60 hover:bg-charcoal">
        <div className="mb-8 flex items-start justify-between">
          <Icon size={18} className="text-ember" strokeWidth={1.5} />
          <span className="font-mono text-[10px] tracking-tech text-bone/35">{index} / 03</span>
        </div>
        <h3 className="font-display text-2xl leading-none tracking-wide text-bone md:text-3xl">
          {title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-bone/55">{description}</p>
        <div className="mt-5 h-px w-8 bg-ember transition-all duration-500 group-hover:w-full" />
      </Frame>
    </motion.div>
  );
}
