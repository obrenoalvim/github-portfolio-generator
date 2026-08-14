# DESIGN.md — GitHub Portfolio Generator

Semantic design system for this project, following the "design-md" documentation pattern (atmosphere → color → typography → components → layout). Written so future changes stay visually consistent instead of drifting back into generic AI-template defaults.

## Atmosphere

A dark developer terminal, not a SaaS landing page. Every surface reads like a piece of tooling a developer already trusts: a shell window, a git log, a diff, a JSON config file. There is no light mode — the terminal is always dark. Depth comes from `macOS`-style traffic-light title bars, thin borders, and a barely-there grain + scanline overlay across the whole page, not from drop shadows. The one recurring motif is git itself: green `+` diff lines for "what this feature adds," commit hashes, `git log --graph`, language-color dots pulled from GitHub's own Linguist palette.

## Color Palette

- **Background** — near-black navy (`hsl(220 22% 6%)`), not pure black, so panels can sit one step lighter without looking washed out.
- **Primary accent — git green** (`hsl(142 71% 45%)`, ~`#22c55e`) — GitHub's own contribution-graph green. Used for the `$` prompt, links, active icons, buttons, and every `+` diff line. This is the one accent color; it is never mixed with a second hue for decoration.
- **Panels** — `--card` one step lighter than the page background, always with a `border-border` hairline — never a shadow-only card.
- **Diff utilities** — `.diff-add` (green) / `.diff-remove` (red, `hsl(4 78% 58%)`) utility classes in `globals.css`, used anywhere copy is framed as "what changed."
- **Per-visitor brand color** — the generated portfolio at `/[username]` still reads `primaryColor`/`backgroundColor` from the visitor's own `portfolio.json` (via the `config` repo). That stays a real, independent feature: it tints headings, stat numbers, and the repo-card top border via inline `style`, layered on top of the app's fixed dark terminal shell. Default `backgroundColor` is now `transparent` (inherits the dark page) instead of a light gray, so an unconfigured portfolio still matches the terminal aesthetic.
- **Language dots** — `LANGUAGE_COLORS` in `app/[username]/page.tsx` maps common languages to their real GitHub Linguist colors (JS yellow, TS blue, Python blue-gray, Ruby red, …), falling back to the visitor's `primaryColor` for anything not in the map.

## Typography

- **Everything is monospace** — this is intentional, not a fallback. Two families, both self-hosted via `next/font/google`:
  - `JetBrains Mono` (`--font-display`, `font-display` utility) — bold headings, commit titles, card titles.
  - `IBM Plex Mono` (`--font-body`, default `font-sans`/`font-mono`) — body copy, labels, everything else.
- No `Inter`, no system sans-serif — a generic default here would break the terminal illusion immediately.
- Headings use solid `text-foreground` or the green accent (with an optional `.text-glow` soft shadow on the hero) — never gradient-clipped text.

## Component Styling

- **Terminal windows** — the recurring container: rounded-lg border, a title bar (`bg-white/[0.03]`, border-b) with three colored traffic-light dots (`#ff5f56` / `#ffbd2e` / `#27c93f`) and a filename-style label (`portfolio.sh`, `profile.json`, `config/portfolio.json`, `error.log`). Used for the homepage hero/search form, the config-tip code block, the profile card, and the error state.
- **Diff panels** — feature/info blocks styled as a named file (`analysis.diff`, `config.json`, `sync.log`) with `+`-prefixed green lines instead of generic icon-in-a-circle marketing cards.
- **Git-log lists** — "How it Works" and the experience timeline both render as a `git log --graph`-style vertical list: a commit-dot icon, a connecting line, a hash-like label, then title/body. This replaced the old numbered-circle steps and the plain bordered timeline.
- **Buttons/badges**: shadcn primitives, restyled through the token palette (`bg-primary` = green) plus `font-mono` on any button/badge that shows literal text like a CTA or a language chip.
- **Motion** (`globals.css` keyframes): `animate-fade-up` for staggered hero/panel entrance, `animate-caret` for a blinking terminal cursor next to the username input, `animate-dot-pulse` for the small "online" dot in the eyebrow badge. Kept CSS-only, no animation library added.

## Layout Principles

- Single dark theme, no toggle — simpler than shipping a light/dark switch nobody asked for.
- Page-level `bg-grain` + `bg-scanlines` utility classes (fixed-position pseudo-elements, `pointer-events-none`) provide the CRT/terminal texture without any image asset.
- Panels stack with consistent spacing; a hairline `border-border` at 100% opacity does the separating work that heavier shadows used to do.
- Generated portfolio page (`/[username]`) keeps its 3-column responsive grid (profile column + content column), the `config` repo personalization feature, and every existing data point (stats, skills, experience, repos, socials) — this redesign changed presentation only, not the underlying GitHub-data pipeline.
