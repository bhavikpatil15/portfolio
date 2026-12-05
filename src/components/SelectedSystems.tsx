import { motion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { PROJECTS, type Project } from "../lib/content";
import { PROJECT_CATEGORY } from "../lib/systems";
import Preview from "./projects/Previews";

export default function SelectedSystems() {
  return (
    <section id="systems" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <p className="font-mono text-[10px] uppercase tracking-tech text-ember md:col-span-3">03 — Selected Systems</p>
          <div className="md:col-span-9">
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(3rem,7.6vw,7rem)] uppercase leading-[0.88] tracking-wide text-bone"
            >
              Selected Systems
            </motion.h2>
            <p className="mt-6 max-w-xl text-lg text-bone/55">
              Experimental builds, engineered solutions, and digital environments.
            </p>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-6 md:mt-24 md:grid-cols-2">
          {PROJECTS.map((p, i) => (
            <SpecCard key={p.id} project={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SpecCard({ project, index }: { project: Project; index: number }) {
  const num = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay: (index % 2) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col border border-ember/50 bg-charcoal transition-all duration-300 hover:-translate-y-1 hover:border-ember hover:shadow-[0_18px_40px_-22px_rgba(229,37,37,0.55)]"
    >
      {/* Spec header */}
      <div className="flex items-center justify-between border-b border-ember/30 px-5 py-2.5 font-mono text-[10px] uppercase tracking-tech text-bone/50">
        <span>SYS-{num}</span>
        <span className="text-ember">Spec {num} / {String(PROJECTS.length).padStart(2, "0")}</span>
      </div>

      <div className="p-5">
        <Preview kind={project.preview} />
      </div>

      <div className="flex flex-1 flex-col px-5 pb-6">
        <p className="font-mono text-[10px] uppercase tracking-tech text-ember">
          {PROJECT_CATEGORY[project.id] ?? "System"}
        </p>
        <h3 className="mt-2 font-display text-4xl uppercase leading-none tracking-wide text-bone md:text-5xl">
          {project.name}
        </h3>
        <p className="mt-4 text-sm leading-relaxed text-bone/60">{project.description}</p>

        {/* Specification rows with a tiny animated rule on hover */}
        <dl className="mt-6 divide-y divide-bone/10 border-y border-bone/10 font-mono text-[10px] uppercase tracking-tech">
          <SpecRow label="Stack" value={project.tech.join(" / ")} />
          <SpecRow label="Repository" value={project.github ? "Linked" : "Pending"} active={!!project.github} />
          <SpecRow label="Live demo" value={project.live ? "Linked" : "Pending"} active={!!project.live} />
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <SpecLink href={project.github} label="GitHub" icon="github" />
          <SpecLink href={project.live} label="Live demo" icon="live" />
        </div>
      </div>
    </motion.article>
  );
}

function SpecRow({ label, value, active = true }: { label: string; value: string; active?: boolean }) {
  return (
    <div className="group/row flex items-center justify-between gap-4 py-2.5">
      <dt className="flex items-center gap-2 text-bone/40">
        <span className="h-px w-0 bg-ember transition-all duration-500 group-hover/row:w-4" />
        {label}
      </dt>
      <dd className={`text-right ${active ? "text-bone/80" : "text-bone/35"}`}>{value}</dd>
    </div>
  );
}

function SpecLink({ href, label, icon }: { href: string | null; label: string; icon: "github" | "live" }) {
  const Icon = icon === "github" ? Github : ArrowUpRight;
  if (!href) {
    return (
      <span className="inline-flex items-center gap-2 border border-dashed border-bone/20 px-3.5 py-2 font-mono text-[10px] uppercase tracking-tech text-bone/30">
        <Icon size={13} />
        {label} — pending
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      data-cursor="hover"
      className="inline-flex items-center gap-2 border border-bone/25 px-3.5 py-2 font-mono text-[10px] uppercase tracking-tech text-bone transition-colors hover:border-ember hover:bg-ember hover:text-void"
    >
      <Icon size={13} />
      {label}
    </a>
  );
}
