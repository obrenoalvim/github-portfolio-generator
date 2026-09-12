# TODO IMPROVEMENTS

> Last updated: 2026-09-12

## Pending Changes

### No test infrastructure exists for the shipped data-fetching/filtering logic
- **Category:** Test
- **Source:** Repo sweep (2026-09-12) — no `vitest`/`jest`/`@testing-library/*` in `package.json`, no `*.test.ts(x)` files anywhere, CI (`ci.yml`) only runs lint/typecheck/build.
- **What:** `app/[username]/page.tsx`'s `fetchUserData` contains real, non-trivial shipped logic with no coverage: repo filtering (excludes `config`/`readme`/own-username repos and anything with "fork" in the name), sorting (templates last, then by stars), total-star aggregation across paginated results, and the 403/429 vs. 404 branch in the GitHub API error handling. This logic currently has zero automated regression protection.
- **Where:** `app/[username]/page.tsx:123-210` (`fetchUserData`, repo filter/sort pipeline)
- **Why:** These are pure-enough branches (filter/sort predicates, status-code branching) that would extract cleanly into testable units, but doing so means introducing a test runner (e.g. Vitest) as a new dependency — out of scope for a drive-by pass that was asked not to add dependencies.
- **Risk:** None to ship risk; only effort/scope (new devDependency + initial test setup).
- **Effort:** Medium (add Vitest, extract filter/sort into a pure helper, write ~5-8 unit cases, wire into CI).

## Applied (2026-09-12)
- `README.md`, `README.pt.md` — Fixed stale "Next.js 13 (App Router)" tech-stack line; `package.json` has been on Next.js 15 since commit `9f12dbe`.
- `CONTRIBUTING.md` — Fixed stale clone instructions (`brenoalvim/portfolioGenerator`) left over from before the repo rename; now matches the actual `git remote` (`obrenoalvim/github-portfolio-generator`).
- `app/page.tsx` — Added `aria-label="Nome de usuário do GitHub"` to the username `<Input>`, which previously relied on a placeholder alone (not an accessible name) for its only form control.
- `app/page.tsx` — Wrapped the username in `encodeURIComponent()` before `router.push` so a username containing spaces or other URL-unsafe characters doesn't produce a broken route.

### Dependency freshness — several packages are one or more majors behind
- **Category:** Dependency
- **Source:** `npm outdated` (2026-08-14)
- **What:** `package.json` pins are well behind `latest` on a number of packages. Notably: `react`/`react-dom` 18.3.1 → 19.2.8, `next` 15.5.20 → 16.3.1, `tailwindcss` 3.4.19 → 4.3.3, `zod` 3.23.8 → 4.4.3, `sonner` 1.5.0 → 2.0.8 (moot if the dead-toast cleanup below is accepted — see Applied), `lucide-react` 0.446.0 → 1.31.0, `eslint` 8.57.1 → 10.8.1, `eslint-config-next` → 16.3.1, `@types/react`/`@types/react-dom` → 19.x. Plenty of smaller patch/minor bumps too (all the `@radix-ui/*` packages, `date-fns`, `cmdk`, `postcss`, `prettier`, etc.) that are semver-compatible with the current `^` ranges and would land from a plain `npm install`/`npm update` without touching `package.json`.
- **Where:** `package.json`
- **Why:** Security patches and bug fixes ride on these updates; the major-version gaps (React 19, Next 16, Tailwind 4) also unlock features but carry real breaking-change risk.
- **Risk:** The major bumps are not drop-in — React 19 changes some type defs shadcn/ui relies on, Tailwind 4 changes the config format entirely (this project's `tailwind.config.ts` + CSS-variable theme setup would need a real migration pass), Next 16 has its own codemods. This needs a dedicated upgrade pass with testing, not a blind bump.
- **Effort:** High for the majors (Next/React/Tailwind), Low for the patch/minor set (`npm update` is likely safe on its own, but still a dependency change — left for you to run).

### ~36 of the 46 installed shadcn/ui components are never imported anywhere
- **Category:** Refactor
- **Source:** `grep` sweep across `app/`, `components/`, `hooks/`, `lib/` for each `components/ui/*.tsx` file (2026-08-14)
- **What:** Only `button`, `card`, `badge`, `input`, `skeleton`, `dialog`, `label`, and `toggle` show any usage. Everything else — `accordion`, `alert`, `alert-dialog`, `aspect-ratio`, `avatar`, `breadcrumb`, `calendar`, `carousel`, `chart`, `checkbox`, `collapsible`, `command`, `context-menu`, `drawer`, `dropdown-menu`, `form`, `hover-card`, `input-otp`, `menubar`, `navigation-menu`, `pagination`, `popover`, `progress`, `radio-group`, `resizable`, `scroll-area`, `select`, `separator`, `sheet`, `slider`, `switch`, `table`, `tabs`, `textarea`, `toggle-group`, `tooltip` — has zero references outside its own file. (The toast subsystem, which was in this same bucket, has already been removed — see Applied.)
- **Where:** `components/ui/*.tsx` (the ~36 unused files)
- **Why:** This is standard shadcn scaffolding (installed in bulk, used on demand), so it may be intentional — kept around so a future feature can `import` straight from it without re-running the CLI. Deleting 36 files is a bigger call than "dead code" (unlike the toast system, nothing was ever wired up and abandoned — these were likely never wired up in the first place, which reads more like "unused library" than "bug").
- **Risk:** Low technically (nothing imports them), but it's your call whether to keep the full component library on hand or prune to only what's used. Also touches the matching Radix/`cmdk`/`embla-carousel-react`/`vaul`/`recharts`/`react-hook-form`/`react-day-picker`/`react-resizable-panels` dependencies in `package.json` if pruned.
- **Effort:** Low to delete, but scope (36 files) means it should be a deliberate decision, not a drive-by.

## Applied
- `app/[username]/page.tsx` — Fixed two `@next/next/no-html-link-for-pages` ESLint errors: the breadcrumb "cd .." link and the footer "github-portfolio-generator" link used a raw `<a href="/">` instead of `next/link`'s `<Link>`, which bypasses client-side navigation for an in-app route. Swapped both to `<Link>`.
- `app/[username]/page.tsx` — Added `aria-label` to the icon-only external-link button on each repo card (previously just an `<ExternalLink>` icon with no accessible name for screen readers).
- `app/[username]/page.tsx`, `app/page.tsx` — Added `aria-hidden="true"` to the four decorative terminal-window title bars (traffic-light dot rows), so screen readers skip pure UI chrome instead of reading out "red dot yellow dot green dot portfolio.sh" on every window.
- `app/[username]/page.tsx` — Fixed a real bug: a GitHub API rate-limit response (403/429) was caught by the same `if (!userResponse.ok)` branch as a genuine 404 and shown to real visitors as "Usuário não encontrado" (user not found), which is misleading — the profile exists, the app just got rate-limited. Now shows a distinct "limite de requisições atingido" message for 403/429.
- `components/ui/toast.tsx`, `components/ui/toaster.tsx`, `components/ui/sonner.tsx`, `hooks/use-toast.ts` — Removed. Confirmed via repo-wide grep that `<Toaster />` was never rendered anywhere (no `ThemeProvider` either, so `sonner.tsx`'s `useTheme()` call was inert too) — this whole notification subsystem was dead code, not scaffolding-on-standby like the rest of `components/ui/*` (see Pending above).
