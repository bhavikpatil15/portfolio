export const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Experiments", href: "#experiments" },
  { label: "Contact", href: "#contact" },
] as const;

export const PROFILE = {
  monogram: "BP.",
  firstName: "Hello, I'm",
  fullName: "BHAVIK PATIL",
  subtitle: "Developer. Engineer. Curious Mind.",
  intro:
    "I build meaningful digital experiences, software systems, and creative experiments — working at the seam between clean engineering and expressive design.",
  status: "AVAILABLE FOR OPPORTUNITIES",
} as const;

export const CAPABILITIES = [
  {
    index: "01",
    title: "Software Development",
    description: "Full-stack applications, clean architecture, and interfaces built to last.",
    icon: "Code2",
  },
  {
    index: "02",
    title: "Database Systems",
    description: "Schema design, SQL, transactions, and data models that stay honest under load.",
    icon: "Database",
  },
  {
    index: "03",
    title: "Creative Experiments",
    description: "Algorithms, games, and visual prototypes that test what software can feel like.",
    icon: "Sparkles",
  },
] as const;
