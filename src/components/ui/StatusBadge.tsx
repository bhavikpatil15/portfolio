interface StatusBadgeProps {
  label: string;
}

/** Small red status indicator with a blinking pulse dot. */
export default function StatusBadge({ label }: StatusBadgeProps) {
  return (
    <div className="inline-flex items-center gap-2.5 border border-ember/40 bg-ember/[0.06] px-3 py-1.5">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ember" />
      </span>
      <span className="font-mono text-[10px] uppercase tracking-tech text-bone/80">{label}</span>
    </div>
  );
}
