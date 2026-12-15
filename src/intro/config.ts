/**
 * Tunables for the swarm introduction. Times are in milliseconds from the start.
 */
export const INTRO = {
  storageKey: "bp-intro-played",
  desktopCursors: 30,
  mobileCursors: 12,
  minCursors: 12,
  orbitMs: 3400,        // swarm gathers around the monogram, then splits into groups
  tourStartMs: 6500,    // auto-scroll begins (or earlier once the hero is mostly built)
  tourEndMs: 36000,     // the tour should reach the footer by now
  maxMs: 48000,         // hard cap: finish whatever is left
  handoverMs: 3200,     // regroup, disperse and return to top
  palette: ["#22D3EE", "#A855F7", "#4ADE80", "#F472B6", "#FB923C", "#60A5FA", "#FACC15"],
  names: ["Aria", "Ben", "Chloe", "Dev", "Eli", "Fay", "Gus", "Hana", "Ivo", "Jun", "Kai", "Lena", "Milo", "Nia", "Omar", "Priya", "Quinn", "Ren", "Sol", "Tara"],
  canvas: "#050505",
  blue: "#3B82F6",
  ember: "#E52525",
  bone: "#EDE9E3",
  sections: ["#about", "#projects", "#systems", "#matrix", "#stack", "#contact", "footer"],
  sectionNames: {
    header: "Navigation",
    "#top": "Hero",
    "#about": "About",
    "#projects": "Projects",
    "#systems": "Systems",
    "#matrix": "Matrix",
    "#stack": "Stack",
    "#contact": "Contact",
    footer: "Footer",
  } as Record<string, string>,
};
