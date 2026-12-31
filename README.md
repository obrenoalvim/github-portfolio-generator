<div align="center">

<img src=".github/logo.svg" alt="GitHub Portfolio Generator logo" width="120" height="120">

# GitHub Portfolio Generator

**Turn any GitHub profile into a polished, ready-to-share portfolio website.**<br>
Type a username, get featured projects, top technologies and an optional experience timeline. Built with Next.js and the public GitHub API.

[![Live demo](https://img.shields.io/badge/Live_demo-open-A78BFA?style=for-the-badge&logo=vercel&logoColor=white)](https://githubportifoliogenerator.vercel.app/)

[![CI](https://github.com/obrenoalvim/github-portfolio-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/obrenoalvim/github-portfolio-generator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/obrenoalvim/github-portfolio-generator?style=flat&logo=github&color=a78bfa)](https://github.com/obrenoalvim/github-portfolio-generator/stargazers)
[![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)](#tech-stack)

**English** · [Português](README.pt.md)

[Tech stack](#tech-stack) · [Install & run](#install--run-development) · [Customization](#customization-config-repo) · [How repos are chosen](#how-repos-are-chosen) · [FAQ](#faq)

<img src=".github/social-preview.png" alt="github-portfolio-generator: Your GitHub profile, compiled to a portfolio." width="860">

</div>

---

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
- `npm run dev`: starts the dev server
- `npm run build`: production build
- `npm run start`: starts the server after building
- `npm run lint`: runs the linter
- `npm test`: runs the tests

## Routes
- `/`: landing page with a form to type the username
- `/:username`: the portfolio page generated from that GitHub profile

## Customization (config repo)
You can customize the portfolio by creating a **public** GitHub repo named `config` with a `portfolio.json` file at its root:

Path fetched: `https://api.github.com/repos/<username>/config/contents/portfolio.json`

Example `portfolio.json`:
```json
{
  "theme": {
    "primaryColor": "#3B82F6"
  },
  "sections": {
    "about": "Developer passionate about...",
    "skills": ["JavaScript", "React", "Node.js"],
    "featured": ["repo1", "repo2", "repo3"],
    "experience": [
      {
        "title": "Frontend Developer",
        "company": "Company X",
        "period": "2022 to Present",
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
- `theme.primaryColor`: accent color (links, icons)
- `sections.about`: short bio / intro text
- `sections.skills`: skills shown as badges
- `sections.featured`: repo names to highlight (case-sensitive), in the order you write them
- `sections.experience`: experience timeline entries
- `social.linkedin`: your LinkedIn username or profile address
- `social.website`: your site/portfolio URL
- `social.email`: contact email

## How repos are chosen
- Fetches all public repos for the user via `GET /users/:username/repos?per_page=100` (paginated)
- Excludes repos named `config`, `readme`, or matching the username
- Sorts projects by star count (highest first)
- Shows up to 6 featured projects; if `sections.featured` is set, uses exactly those names
- Shows repo topics (when present) and metrics (stars/forks)
- Computes top technologies from the repos' `language` field
- "Total Stars" sums stars across **all** of the user's public repos (not just the ones shown)

Note: forks are left out, unless they are listed in `sections.featured`.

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

---

## FAQ

**Do I need to sign in with GitHub?**
No. It reads public data from the GitHub API without authentication, which allows 60 requests per hour per IP.

**How do I customize my portfolio?**
Create a public repo named `config` with a `portfolio.json` file at its root. See [Customization](#customization-config-repo). My own example lives in [obrenoalvim/config](https://github.com/obrenoalvim/config).

**Why is one of my repositories missing?**
Repos named `config`, `readme` or matching your username are excluded, and so are forks, unless they are listed in `sections.featured`. It shows up to 6 projects, sorted by stars, unless you list names in `sections.featured`.

**What happens when I hit the rate limit?**
GitHub rejects further requests until the hour resets. Authentication is not implemented by default, so wait or add a token to the fetch.

## More web tools by the same author

- [**linkedin-insights**](https://github.com/obrenoalvim/linkedin-insights): turn your LinkedIn analytics export into a dashboard.
- [**github-wrapped**](https://github.com/obrenoalvim/github-wrapped): a Spotify-Wrapped-style poster for your GitHub year.
- [**status-hub**](https://github.com/obrenoalvim/status-hub): one grid for every status page you check.

## Contributing

Bug or idea? Open an issue or a PR. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE)

---

<div align="center">

If this turned your profile into a portfolio, a ⭐ helps other developers find it.

<sub>**Topics:** github-portfolio · portfolio-generator · developer-portfolio · github-api · portfolio-website · nextjs · react · typescript · tailwindcss · shadcn-ui</sub>

</div>
