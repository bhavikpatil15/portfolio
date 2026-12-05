/** Category line shown on each Selected Systems spec sheet, keyed by project id. */
export const PROJECT_CATEGORY: Record<string, string> = {
  grievease: "Full-stack web · Campus",
  parkease: "Concept · Marketplace",
  "vega-os": "Interface · Browser OS",
  "rocket-landing-ppo": "Machine learning · Simulation",
};

export interface MatrixCell {
  code: string;
  title: string;
  description: string;
  tags: string[];
  /** Tailwind classes for the asymmetric grid placement. Kept as literals for the JIT scanner. */
  layout: string;
}

export const MATRIX: MatrixCell[] = [
  {
    code: "MX-01",
    title: "Full-stack Development",
    description:
      "Applications built end to end, from the interface through the data layer, with clear boundaries between each.",
    tags: ["React", "JavaScript", "HTML", "CSS", "Supabase"],
    layout: "md:col-span-7",
  },
  {
    code: "MX-02",
    title: "Database Architecture",
    description:
      "Entity design, keys and relationships, plus views, triggers, and transactions that keep data consistent.",
    tags: ["SQL", "PostgreSQL", "Supabase"],
    layout: "md:col-span-5",
  },
  {
    code: "MX-03",
    title: "Web Applications",
    description:
      "Responsive, data-driven interfaces with role-based views and a component structure that stays easy to change.",
    tags: ["React", "Tailwind CSS", "JavaScript"],
    layout: "md:col-span-4",
  },
  {
    code: "MX-04",
    title: "Machine Learning Experiments",
    description:
      "Reinforcement learning environments, reward design, and reproducible evaluation over fixed seeds.",
    tags: ["Python", "PPO", "Gymnasium"],
    layout: "md:col-span-4",
  },
  {
    code: "MX-05",
    title: "UI/UX Engineering",
    description:
      "Interface systems built around spatial layout, motion, and clear feedback at every step of a task.",
    tags: ["React", "Tailwind CSS", "Three.js"],
    layout: "md:col-span-4",
  },
  {
    code: "MX-06",
    title: "Programming & Algorithms",
    description:
      "Search, evaluation, and data-structure work, including a chess engine built up step by step from board representation to search.",
    tags: ["C", "Java", "Python", "Algorithms"],
    layout: "md:col-span-8 md:col-start-3",
  },
];

export const LANGUAGES = ["C", "Java", "JavaScript", "Python", "SQL", "HTML", "CSS"] as const;

export const TECHNOLOGIES = ["React", "Tailwind CSS", "Supabase", "PostgreSQL", "Git", "GitHub"] as const;
