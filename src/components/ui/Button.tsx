import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

interface ButtonProps {
  href: string;
  variant?: "primary" | "ghost";
  children: ReactNode;
}

/**
 * Rectangular CTA. Primary is a solid red block; ghost is an outlined block
 * that fills red on hover. Both use a sharp corner and a sliding arrow.
 */
export default function Button({ href, variant = "primary", children }: ButtonProps) {
  const base =
    "group inline-flex items-center justify-between gap-6 px-6 py-4 font-mono text-[11px] uppercase tracking-tech transition-colors duration-300 min-w-[220px]";
  const styles =
    variant === "primary"
      ? "bg-ember text-void hover:bg-bone"
      : "border border-bone/25 text-bone hover:border-ember hover:bg-ember hover:text-void";

  return (
    <a href={href} data-cursor="hover" className={`${base} ${styles}`}>
      <span>{children}</span>
      <ArrowUpRight
        size={16}
        className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </a>
  );
}
