English | [Português](README.pt.md)

# GitHub Portfolio Generator

[![CI](https://github.com/obrenoalvim/github-portfolio-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/obrenoalvim/github-portfolio-generator/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Turns any GitHub profile into a polished, ready-to-share portfolio website. This Next.js project consumes the public GitHub API to display user info, featured projects, top technologies and an optional experience timeline (via configuration).

**Live demo:** [githubportifoliogenerator.vercel.app](https://githubportifoliogenerator.vercel.app/)

- Instant portfolio generation at `/[username]`
- Repository highlights with stars, forks, topics and language
- Automatic top-technologies calculation from repository languages
- Per-repository customization via a `config` repo with a `portfolio.json` file
- Customizable theme (colors/background)
- Professional experience timeline (optional)
- Modern UI with Tailwind CSS and shadcn/ui components

## Tech stack
- Next.js 15 (App Router)
- React 18 + TypeScript
- Tailwind CSS
- shadcn/ui + Radix UI
- Lucide Icons

## Requirements
- Node.js 18+ (recommended)
- npm 9+ or pnpm/yarn

## Install & run (development)
```bash
# Install dependencies
npm install

# Run in development
npm run dev

# Open
http://localhost:3000
```

On the home page, enter a GitHub username (e.g. `octocat`) to generate the portfolio in real time.

## Available scripts
- `npm run dev` — starts the dev server
- `npm run build` — production build
- `npm run start` — starts the server after building
- `npm run lint` — runs the linter

## Routes
- `/` — landing page with a form to type the username
- `/:username` — the portfolio page generated from that GitHub profile

## Customization (config repo)
You can customize the portfolio by creating a **public** GitHub repo named `config` with a `portfolio.json` file at its root:

Path fetched: `https://api.github.com/repos/<username>/config/contents/portfolio.json`

Example `portfolio.json`:
```json
{
  "theme": {
    "primaryColor": "#3B82F6",
    "backgroundColor": "#F8FAFC",
    "textColor": "#1E293B"
  },
  "sections": {
    "about": "Developer passionate about...",
    "skills": ["JavaScript", "React", "Node.js"],
    "featured": ["repo1", "repo2", "repo3"],
    "experience": [
      {
        "title": "Frontend Developer",
        "company": "Company X",
        "period": "2022 — Present",
        "summary": "Worked on UI development and the design system.",
        "highlights": [
          "React + TypeScript",
          "API integration",
          "Performance and accessibility"
        ]
      }
    ]
  },
  "social": {
    "linkedin": "your-username",
    "website": "https://yoursite.com",
    "email": "you@example.com"
  }
}
```

Supported fields:
- `theme.primaryColor` — accent color (links, icons)
- `theme.backgroundColor` — page background color
- `theme.textColor` — text color (optional)
- `sections.about` — short bio / intro text
- `sections.skills` — skills shown as badges
- `sections.featured` — repo names to highlight (case-sensitive)
- `sections.experience` — experience timeline entries
- `social.linkedin` — your LinkedIn profile (username only)
- `social.website` — your site/portfolio URL
- `social.email` — contact email

## How repos are chosen
- Fetches all public repos for the user via `GET /users/:username/repos?per_page=100` (paginated)
- Excludes repos named `config`, `readme`, or matching the username
- Sorts projects by star count (highest first)
- Shows up to 6 featured projects; if `sections.featured` is set, uses exactly those names
- Shows repo topics (when present) and metrics (stars/forks)
- Computes top technologies from the repos' `language` field
- "Total Stars" sums stars across **all** of the user's public repos (not just the ones shown)

Note: repos with "fork" in the name are filtered out.

## GitHub API limits
- The project uses the public API without authentication by default (60 requests/hour per IP)
- Under heavy use you may hit the rate limit; consider adding authentication to the fetch (not implemented here by default)

## Build & production
```bash
npm run build
npm run start
```

## Credits
- [shadcn/ui](https://ui.shadcn.com/)
- [Radix UI](https://www.radix-ui.com/)
- [Lucide Icons](https://lucide.dev/)
