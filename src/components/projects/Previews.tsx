import { motion } from "framer-motion";
import { Car, Monitor, Rocket as RocketIcon, FileText, Terminal, Folder, Globe, Settings } from "lucide-react";
import type { ProjectPreview } from "../../lib/content";

/** Each project gets its own preview treatment; all are decorative mockups. */
export default function Preview({ kind }: { kind: ProjectPreview }) {
  switch (kind) {
    case "grievease":
      return <GrievePreview />;
    case "parkease":
      return <ParkPreview />;
    case "vega":
      return <VegaPreview />;
    case "rocket":
      return <RocketPreview />;
  }
}

const frame = "relative aspect-[4/3] w-full overflow-hidden border border-bone/15 bg-void";

/* GrievEase — a tracker dashboard with status rows */
function GrievePreview() {
  const rows = [
    { id: "GR-014", title: "Street light out", status: "Open" },
    { id: "GR-011", title: "Water supply delay", status: "In progress" },
    { id: "GR-009", title: "Pothole repair", status: "Resolved" },
  ];
  return (
    <div className={frame}>
      <div className="flex items-center justify-between border-b border-bone/10 px-4 py-3 font-mono text-[9px] uppercase tracking-tech text-bone/45">
        <span>Complaint tracker</span>
        <span className="text-ember">● Live</span>
      </div>
      <div className="grid grid-cols-3 border-b border-bone/10">
        {["Open", "In progress", "Resolved"].map((s, i) => (
          <div key={s} className={`px-4 py-3 ${i < 2 ? "border-r border-bone/10" : ""}`}>
            <p className="font-mono text-[8px] uppercase tracking-tech text-bone/40">{s}</p>
            <p className="font-display text-2xl text-bone">{[4, 7, 12][i]}</p>
          </div>
        ))}
      </div>
      <ul className="divide-y divide-bone/10">
        {rows.map((r, i) => (
          <motion.li
            key={r.id}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 * i, duration: 0.5 }}
            className="flex items-center justify-between gap-3 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="font-mono text-[9px] text-bone/40">{r.id}</p>
              <p className="truncate text-xs text-bone/80">{r.title}</p>
            </div>
            <span
              className={`shrink-0 border px-2 py-0.5 font-mono text-[8px] uppercase tracking-tech ${
                r.status === "Open" ? "border-ember text-ember" : "border-bone/20 text-bone/50"
              }`}
            >
              {r.status}
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/* ParkEase — a parking grid with free slots highlighted */
function ParkPreview() {
  const cols = 6;
  const rows = 4;
  // deterministic occupancy pattern so the mock looks the same every render
  const free = new Set([1, 4, 8, 13, 17, 20]);
  return (
    <div className={`${frame} flex flex-col`}>
      <div className="flex items-center justify-between px-4 pt-4 font-mono text-[9px] uppercase tracking-tech text-bone/45">
        <span>Lot — Level 02</span>
        <span className="text-ember">{free.size} free</span>
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="grid w-full gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
          {Array.from({ length: cols * rows }).map((_, i) => {
            const isFree = free.has(i);
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: (i % cols) * 0.04 }}
                className={`relative flex aspect-[3/4] items-center justify-center border ${
                  isFree ? "border-ember bg-ember/10" : "border-bone/15 bg-charcoal"
                }`}
              >
                {isFree ? (
                  <Car size={12} className="text-ember" strokeWidth={1.5} />
                ) : (
                  <span className="h-px w-3 bg-bone/20" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
      <div className="flex justify-between border-t border-bone/10 px-4 py-2 font-mono text-[8px] uppercase tracking-tech text-bone/35">
        <span>■ Occupied</span>
        <span className="text-ember">□ Available</span>
      </div>
    </div>
  );
}

/* VEGA-OS — a browser window showing a desktop with dock and terminal */
function VegaPreview() {
  const apps = [Folder, FileText, Terminal, Globe, Settings, Monitor];
  return (
    <div className={`${frame} bg-charcoal`}>
      {/* window chrome */}
      <div className="flex items-center gap-3 border-b border-bone/10 bg-void px-3 py-2">
        <div className="flex gap-1.5">
          <span className="h-2 w-2 rounded-full bg-bone/25" />
          <span className="h-2 w-2 rounded-full bg-bone/25" />
          <span className="h-2 w-2 rounded-full bg-ember" />
        </div>
        <div className="flex-1 truncate border border-bone/10 px-2 py-0.5 font-mono text-[8px] text-bone/40">
          vega://desktop
        </div>
      </div>
      {/* desktop */}
      <div className="relative h-[calc(100%-33px)] p-5">
        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          {apps.map((Icon, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div className="flex h-9 w-9 items-center justify-center border border-bone/15 bg-void">
                <Icon size={14} className="text-bone/70" strokeWidth={1.5} />
              </div>
            </div>
          ))}
        </div>
        {/* terminal window */}
        <div className="absolute bottom-16 left-5 right-5 border border-ember/50 bg-void p-3">
          <p className="font-mono text-[9px] text-bone/50">
            <span className="text-ember">&gt;</span> boot vega --mode=desktop
          </p>
          <p className="font-mono text-[9px] text-bone/35">
            initialising windows<span className="animate-blink">_</span>
          </p>
        </div>
        {/* dock */}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 border border-bone/15 bg-void/90 px-3 py-2">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-1.5 w-4 ${i === 1 ? "bg-ember" : "bg-bone/25"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* Rocket Landing PPO — trajectory plot with landing pad */
function RocketPreview() {
  return (
    <div className={`${frame} bg-charcoal`}>
      <div className="flex justify-between px-4 pt-4 font-mono text-[9px] uppercase tracking-tech text-bone/45">
        <span>Episode trajectory</span>
        <span className="text-ember">ALT 000 m</span>
      </div>
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden>
        {/* grid */}
        {[60, 120, 180, 240].map((y) => (
          <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="rgba(237,233,227,0.06)" />
        ))}
        {[100, 200, 300].map((x) => (
          <line key={x} x1={x} x2={x} y1="0" y2="300" stroke="rgba(237,233,227,0.06)" />
        ))}
        {/* descent path */}
        <path
          d="M 70 40 C 110 90, 160 150, 220 190 S 300 240, 300 246"
          fill="none"
          stroke="#E52525"
          strokeWidth="1.5"
          strokeDasharray="4 5"
          className="animate-flow"
        />
        {/* landing pad */}
        <line x1="270" x2="330" y1="252" y2="252" stroke="#EDE9E3" strokeWidth="2" />
        <line x1="270" x2="330" y1="258" y2="258" stroke="rgba(237,233,227,0.25)" />
        {/* rocket marker */}
        <circle cx="70" cy="40" r="4" fill="#E52525" />
        <circle cx="70" cy="40" r="10" fill="none" stroke="#E52525" strokeOpacity="0.4" />
        <circle cx="300" cy="246" r="3" fill="#EDE9E3" />
      </svg>
      <div className="absolute bottom-3 left-4 font-mono text-[8px] uppercase tracking-tech text-bone/35">
        <RocketIcon size={10} className="mr-1 inline text-ember" /> Reward curve · PPO
      </div>
    </div>
  );
}
