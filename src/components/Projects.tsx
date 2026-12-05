import { motion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { PROJECTS, type Project } from "../lib/content";
import Preview from "./projects/Previews";

export default function Projects() {
  return (
    <section id="projects" className="relative pb-32 pt-12 md:pb-44">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        {/* Header */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-mono text-[10px] uppercase tracking-tech text-ember md:col-span-3"
          >
            02 — Projects
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-[clamp(3rem,7.6vw,7rem)] uppercase leading-[0.88] tracking-wide text-bone md:col-span-9"
          >
            Flagship
            <br />
            <span className="outline-display">Deployments</span>
          </motion.h2>
        </div>

        {/* Timeline */}
        <div className="relative mt-24 md:mt-32">
          {PROJECTS.map((project, i) => (
            <TimelineEntry key={project.id} project={project} index={i} total={PROJECTS.length} />
          ))}
          {/* closing rule */}
          <div className="h-px w-full bg-bone/15" />
        </div>
      </div>
    </section>
  );
}

function TimelineEntry({ project, index, total }: { project: Project; index: number; total: number }) {
  const reverse = index % 2 === 1;
  const num = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8 }}
      className="relative pb-24 md:pb-32"
    >
      {/* Horizontal timeline rule with red node */}
      <div className="relative mb-10 h-px w-full bg-bone/15 md:mb-14">
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 origin-left bg-ember/60"
        />
        <span className="absolute -top-[5px] left-0 h-2.5 w-2.5 bg-ember" />
        <div className="absolute -top-6 left-0 flex items-center gap-3 font-mono text-[9px] uppercase tracking-tech text-bone/40">
          <span className="text-ember">Phase {num}</span>
          <span>
            {num} / {String(total).padStart(2, "0")}
          </span>
        </div>
        <span className="absolute -top-[5px] right-0 h-2.5 w-px bg-bone/30" />
      </div>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
        {/* Text column */}
        <div className={`md:col-span-5 ${reverse ? "md:order-2 md:col-start-8" : "md:col-start-1"}`}>
          <p className="font-mono text-[10px] uppercase tracking-tech text-bone/40">{project.tagline}</p>
          <h3 className="mt-3 font-display text-[clamp(2.75rem,6vw,5.5rem)] uppercase leading-[0.9] tracking-wide text-bone">
            {project.name}
          </h3>
          <p className="mt-6 max-w-md text-base leading-relaxed text-bone/60 md:text-lg">
            {project.description}
          </p>

          {/* Technologies */}
          <ul className="mt-8 flex flex-wrap gap-2">
            {project.tech.map((t) => (
              <li
                key={t}
                className="border border-bone/20 px-2.5 py-1 font-mono text-[10px] uppercase tracking-tech text-bone/70"
              >
                {t}
              </li>
            ))}
          </ul>

          {/* Links */}
          <div className="mt-10 flex flex-wrap gap-6">
            <ProjectLink href={project.github} label="GitHub" icon="github" />
            <ProjectLink href={project.live} label="Live Demo" icon="live" />
          </div>
        </div>

        {/* Preview column */}
        <div className={`md:col-span-6 ${reverse ? "md:col-start-1 md:row-start-1" : "md:col-start-7"}`}>
          <Preview kind={project.preview} />
        </div>
      </div>
    </motion.article>
  );
}

function ProjectLink({ href, label, icon }: { href: string | null; label: string; icon: "github" | "live" }) {
  const Icon = icon === "github" ? Github : ArrowUpRight;

  if (!href) {
    return (
      <span
        title="Link not added yet"
        className="inline-flex items-center gap-2 border border-dashed border-bone/20 px-4 py-2.5 font-mono text-[10px] uppercase tracking-tech text-bone/30"
      >
        <Icon size={14} />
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
      className="group inline-flex items-center gap-2 border border-bone/25 px-4 py-2.5 font-mono text-[10px] uppercase tracking-tech text-bone transition-colors hover:border-ember hover:bg-ember hover:text-void"
    >
      <Icon size={14} />
      {label}
    </a>
  );
}
