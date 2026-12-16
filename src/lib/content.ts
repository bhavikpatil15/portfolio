export const ABOUT = {
  heading: "Background & Philosophy",
  intro: [
    "I'm a second-year Information Technology engineering student. I'm drawn to the parts of software that have to hold up under real use: application logic, database design, and the systems that connect them.",
    "Outside coursework I'm pulled toward astronomy, which trained me to model things I can never touch and to check my assumptions against what the data actually shows. I carry that habit into everything I build.",
  ],
  philosophy:
    "Curiosity sets the direction. Experimentation tests it. The point is to engineer solutions that do something useful for someone, not just look impressive on a screen.",
  facts: [
    { label: "Field", value: "Information Technology" },
    { label: "Stage", value: "Second-year undergraduate" },
    { label: "Focus", value: "Software · Databases · Astronomy" },
  ],
} as const;

export type ProjectPreview = "grievease" | "parkease" | "vega" | "rocket";

export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  tech: string[];
  preview: ProjectPreview;
  /** null = no public link yet. Never invent a URL. */
  github: string | null;
  live: string | null;
}

export const PROJECTS: Project[] = [
  {
    id: "grievease",
    name: "GrievEase",
    tagline: "Grievance management for campus",
    description:
      "A complaint management platform for DMCE students and faculty. Users submit grievances, and separate admin and department views handle how they are tracked and resolved.",
    tech: ["HTML", "CSS", "JavaScript", "localStorage"],
    preview: "grievease",
    github: "https://github.com/bhavikpatil15/Complaint-management-system-dmce-",
    live: "https://grievease-five.vercel.app/",
  },
  {
    id: "parkease",
    name: "ParkEase",
    tagline: "Unused parking, put to use",
    description:
      "A parking space rental concept that connects people with unused parking spots to people who need one.",
    tech: ["Web Development", "Supabase"],
    preview: "parkease",
    github: null,
    live: "https://parking-management-ed-project-wvx3.vercel.app/",
  },
  {
    id: "vega-os",
    name: "VEGA-OS",
    tagline: "A desktop environment, inside the browser",
    description:
      "A spatial desktop environment that runs in the browser, with multi-window management, system apps, and 3D rendering. Still a work in progress.",
    tech: ["React", "TypeScript", "Three.js", "Vite"],
    preview: "vega",
    github: "https://github.com/bhavikpatil15/Vega-OS",
    live: null,
  },
  {
    id: "rocket-landing-ppo",
    name: "Rocket Landing PPO",
    tagline: "Learning to land",
    description:
      "A reproducible comparison of the standard LunarLander reward against a reward-shaped alternative. Both agents are trained with PPO for one million timesteps and evaluated over 100 seeded episodes.",
    tech: ["Python", "Gymnasium", "Stable-Baselines3", "PPO"],
    preview: "rocket",
    github: "https://github.com/bhavikpatil15/rocket-landing-ppo",
    live: null,
  },
];
