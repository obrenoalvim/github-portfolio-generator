# TODO SEO

> Last updated: 2026-08-14

## Pending Changes

### GitHub API rate limit will silently degrade per-user SEO metadata at scale
- **Source:** README.md (project's own note) + https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api — unauthenticated REST calls are capped at 60 requests/hour per IP.
- **What:** `app/[username]/layout.tsx`'s `generateMetadata` calls `https://api.github.com/users/${uname}` unauthenticated. Once crawlers (Googlebot, GPTBot, ClaudeBot, PerplexityBot — all explicitly allowed in `robots.ts`) start requesting many different `/[username]` pages from the same server IP, the 60 req/hour cap will be hit and `fetchGitHubUser` will return `null`, silently falling back to the generic `${uname} | Portfólio` / `Portfólio de ${uname} no GitHub` metadata (loses bio, avatar OG image, canonical structured data) for every page crawled after the limit — exactly when it matters most (bulk indexing).
- **Where:** `app/[username]/layout.tsx:16-26` (`fetchGitHubUser`), same pattern duplicated in `app/[username]/page.tsx:104` (client-side fetch, separate limit bucket but same root cause).
- **Why:** Keeps rich per-user Open Graph/Twitter/JSON-LD metadata intact under real crawl load instead of degrading to boilerplate.
- **Risk:** Requires adding a `GITHUB_TOKEN` (classic PAT, no scopes needed for public read) as an env var and passing `Authorization: Bearer ${token}` on the fetch — a config/env change, and the token must be kept server-side only. Raises rate limit to 5,000/hour.
- **Effort:** Low-Medium (add env var + one header; decide whether to also move the client-side fetch in `page.tsx` behind a server route to use the same token).

### Reconsider mixing AI-training bots with AI-search/citation bots, and add Bytespider/CCBot policy
- **Source:** https://nohacks.co/blog/ai-user-agents-landscape-2026 — splits crawlers into "training" (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended) vs. "retrieval/citation" (OAI-SearchBot, PerplexityBot, Claude-SearchBot). Reinforced by 2026 GEO guidance (llms.txt best-practice research, Aug 2026): recommends explicitly blocking Bytespider (ByteDance/TikTok scraper, not a citation bot) and making a case-by-case call on CCBot (Common Crawl — many other AI trainers reuse this dataset).
- **What:** `app/robots.ts` currently has one rule (`userAgent: ['*', 'GPTBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'Bingbot', 'OAI-SearchBot'], allow: '/'`). Because of the `'*'` entry, every other bot — including Bytespider and CCBot — is implicitly allowed too, with no way to tell from the file that this was a deliberate choice.
- **Where:** `app/robots.ts:9-20`
- **Why:** Whether to allow model-training crawlers (vs. only citation/retrieval bots) and whether to allow Bytespider/CCBot are policy decisions about Breno's own content, not bugs — left for explicit direction.
- **Risk:** None technically; a values call, not applying without explicit direction.
- **Effort:** Low (a few `disallow` entries) once the owner decides.

### Add a visible FAQ section + FAQPage JSON-LD to the homepage
- **Source:** GEO research (Aug 2026, multiple 2026 GEO guides) — "write the visible FAQ first, then add schema only after the answer is on the page"; pages with structured lists/Q&A saw 30-40% higher visibility in AI-generated answers in a 10k-query study.
- **What:** Add a short, real FAQ block to `app/page.tsx` (e.g. "É gratuito?", "Preciso de conta ou login?", "Como funciona o repositório `config`?", "Meus dados ficam salvos em algum lugar?") answered honestly from what the app actually does, then mirror it as `FAQPage` JSON-LD.
- **Where:** New section in `app/page.tsx` (below the config-tip terminal window); JSON-LD added in `app/layout.tsx` or a small client/server component.
- **Why:** Gives AI answer engines (ChatGPT, Perplexity, Google AI Overviews) extractable Q&A content to cite directly, and answers real user hesitations (no-login, free, how config works) at the point of decision.
- **Risk:** Content/structure change to the homepage — needs real, accurate copy (not filler) and should match the current terminal design language; a layout call, not a mechanical one.
- **Effort:** Medium.

### Per-user dynamic Open Graph image
- **Source:** Same GEO "freshness/specificity" guidance as above, applied to `app/[username]/layout.tsx`'s existing metadata.
- **What:** Right now `openGraph.images` for `/[username]` reuses the visitor's raw GitHub avatar URL. A generated image (avatar + name + top languages, rendered in the same dark-terminal style as the new root `app/opengraph-image.tsx`) via `app/[username]/opengraph-image.tsx` would look branded and consistent instead of a bare avatar.
- **Where:** New file `app/[username]/opengraph-image.tsx`, reusing `fetchGitHubUser` from `app/[username]/layout.tsx:16`.
- **Why:** Branded, on-theme share cards for every generated portfolio instead of a plain photo.
- **Risk:** Adds another unauthenticated `api.github.com` call per share-card render — compounds the exact rate-limit problem already tracked below, so should not ship before that item is addressed.
- **Effort:** Medium — blocked on the GitHub rate-limit fix below.

## Applied
- Fixed Next.js 15 breaking change in `app/[username]/layout.tsx`: `params` must be awaited as a `Promise`.
- Added `app/icon.png`, `app/apple-icon.png`, `app/opengraph-image.png`.
- Added `public/humans.txt`; fixed broken placeholder link in `public/llms.txt`.
- Added `BreadcrumbList` JSON-LD to `app/[username]/layout.tsx`.
- Fixed `NEXT_PUBLIC_SITE_URL` fallback (was `localhost:3000`) to the confirmed live deploy `https://githubportifoliogenerator.vercel.app` in `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts`, `app/[username]/layout.tsx`.
- Added `/octocat` example page to `app/sitemap.ts`.
- Switched the avatar `<img>` in `app/[username]/page.tsx` to `next/image` (LCP element) with `priority` and `next.config.js` `remotePatterns` for `avatars.githubusercontent.com`.
- Changed root wrapper `<div>` to `<main>` landmark in `app/page.tsx` and `app/[username]/page.tsx`.
- Replaced static placeholder `app/icon.png` / `app/apple-icon.png` / `app/opengraph-image.png` (blue→purple gradient, off-brand since the dark-terminal redesign) with dynamic `next/og` `ImageResponse` routes (`app/icon.tsx`, `app/apple-icon.tsx`, `app/opengraph-image.tsx`) matching the current dark/git-green terminal-window visual identity. Verified rendered output and confirmed `<meta property="og:image">` / `<link rel="icon">` / `<link rel="apple-touch-icon">` resolve correctly.
- Updated `public/llms.txt`: fixed stale "Next.js 14" → "Next.js 15" (matches `package.json`), added a short paragraph describing the dark-terminal visual identity so AI systems describe the product accurately (source: llms.txt 2026 best-practice research — content should stay current, minimum quarterly).
