# BP. — Portfolio Foundation

[![Live Site](https://img.shields.io/badge/%E2%96%B6%20OPEN%20LIVE%20SITE-portfolio--psi--pied--76.vercel.app-E52525?style=for-the-badge&labelColor=050505)](https://portfolio-psi-pied-76.vercel.app/#top)

> **Live site:** https://portfolio-psi-pied-76.vercel.app/#top

> **A note from me:** I'm still working on my skills and don't know a lot of things yet, but I'm learning, and I will keep modifying this portfolio from time to time as I grow.

Visual foundation for Bhavik Patil's personal site: navigation, hero, typography, and a reusable design system. Sections below the hero (About, Projects, Experiments, Contact) are placeholders for the next pass.

## Stack
React · TypeScript · Tailwind CSS · Framer Motion · Lucide React · Vite

## Run it
```bash
npm install
npm run dev
```

## Design tokens (tailwind.config.js)
| Token      | Value     | Use                          |
| ---------- | --------- | ---------------------------- |
| `void`     | `#050505` | page background              |
| `charcoal` | `#111111` | surfaces and cards           |
| `bone`     | `#EDE9E3` | primary text                 |
| `ember`    | `#E52525` | accent, status, highlights   |

Fonts: **Bebas Neue** (display), **Inter** (body), **JetBrains Mono** (technical labels).

## Reusable pieces
- `components/ui/Frame` — thin-bordered container with optional corner ticks
- `components/ui/Button` — rectangular CTA (primary / ghost)
- `components/ui/StatusBadge` — red pulsing availability indicator
- `components/ui/CapabilityCard` — index + icon + title tile
- `components/ui/Portrait` — editorial portrait frame; pass `src` to use a real photo
- `components/ui/CursorFollower` — custom red cursor (fine pointers only)
- `components/ui/ParticleField` — canvas of drifting geometric particles
- CSS utilities in `index.css`: `.outline-display`, `.blueprint-grid`, `.label`

## To do next
- Replace the portrait placeholder with a real photo (`<Portrait src="/me.jpg" />`)
- Build About, Projects, Experiments, and Contact sections
- Add project data once the repos are connected
