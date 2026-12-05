const LINKS = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Systems", href: "#systems" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-bone/10">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-10 px-5 py-14 md:flex-row md:items-end md:justify-between md:px-10">
        <div>
          <p className="font-display text-4xl tracking-wide text-bone">
            BHAVIK PATIL<span className="text-ember">.</span>
          </p>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-tech text-bone/45">
            © {year} Portfolio. All rights reserved.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="font-mono text-[10px] uppercase tracking-tech text-bone/60 transition-colors hover:text-ember"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-tech text-bone/40">
          <span className="h-1.5 w-1.5 bg-ember" />
          Designed &amp; Engineered
        </p>
      </div>
    </footer>
  );
}
