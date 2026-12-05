import { motion } from "framer-motion";
import { ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";

const EMAIL: string | null = "bhavikpatil9429@gmail.com";
const LINKEDIN: string | null = "https://www.linkedin.com/in/bhavik-patil-1a926738b";
const GITHUB = "https://github.com/bhavikpatil15";

export default function Contact() {
  return (
    <section id="contact" className="relative py-28 md:py-40">
      <div className="mx-auto max-w-[1100px] px-5 text-center md:px-10">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-mono text-[10px] uppercase tracking-tech text-ember"
        >
          06 — Contact
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 break-words font-display text-[clamp(2rem,8.2vw,6.5rem)] uppercase leading-[0.9] tracking-wide text-bone [text-wrap:balance]"
        >
          Let&apos;s Architect <span className="outline-display">Something</span> Extraordinary.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="mx-auto mt-8 max-w-xl text-base leading-relaxed text-bone/60 md:text-lg"
        >
          I&apos;m open to collaborations, internships, and projects where software, data, and a bit of
          experimentation meet. If you have something you want built well, say so.
        </motion.p>

        {/* Minimalist contact card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto mt-14 max-w-2xl border border-bone/10 bg-charcoal/60 p-6 md:p-10"
        >
          <span className="absolute -left-px -top-px h-3 w-3 border-l border-t border-ember" />
          <span className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-ember" />

          <div className="mx-auto h-px w-16 bg-ember" />

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ContactLink href={EMAIL ? `mailto:${EMAIL}` : null} label="Email" icon={Mail} />
            <ContactLink href={GITHUB} label="GitHub" icon={Github} />
            <ContactLink href={LINKEDIN} label="LinkedIn" icon={Linkedin} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ContactLink({
  href,
  label,
  icon: Icon,
  pendingText = "Pending",
}: {
  href: string | null;
  label: string;
  icon: typeof Mail;
  pendingText?: string;
}) {
  const base =
    "group flex min-h-[64px] items-center justify-between gap-3 border px-4 py-4 font-mono text-[11px] uppercase tracking-tech transition-all duration-300";

  if (!href) {
    return (
      <span className={`${base} cursor-default border-dashed border-bone/20 text-bone/35`}>
        <span className="flex items-center gap-2">
          <Icon size={15} />
          {label}
        </span>
        <span className="text-[9px] text-bone/30">{pendingText}</span>
      </span>
    );
  }

  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      data-cursor="hover"
      className={`${base} border-bone/15 text-bone hover:-translate-y-0.5 hover:border-ember hover:bg-ember hover:text-void`}
    >
      <span className="flex items-center gap-2">
        <Icon size={15} />
        {label}
      </span>
      <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}
