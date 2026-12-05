import type { ReactNode } from "react";

interface FrameProps {
  children: ReactNode;
  className?: string;
  /** Show crop-style corner ticks, a recurring architectural motif. */
  ticks?: boolean;
}

/** Thin-bordered container with optional corner registration ticks. */
export default function Frame({ children, className = "", ticks = false }: FrameProps) {
  return (
    <div className={`relative border border-bone/10 ${className}`}>
      {ticks && (
        <>
          <span className="absolute -left-px -top-px h-2.5 w-2.5 border-l border-t border-ember" />
          <span className="absolute -right-px -top-px h-2.5 w-2.5 border-r border-t border-ember" />
          <span className="absolute -bottom-px -left-px h-2.5 w-2.5 border-b border-l border-ember" />
          <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-b border-r border-ember" />
        </>
      )}
      {children}
    </div>
  );
}
