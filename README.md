# If Dario Wins

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

**Play live:** [https://ifdario.win](https://ifdario.win)

_Claude took your job. Now it decides if you eat. Survive seven days in Zone 4._

**If Dario Wins** is a playable 3D political satire built with Three.js, React, TypeScript, and Zustand. Set in a fictional 2029, you play a recently laid-off professional trying to make $350 rent by reviewing four-document training packets for **ClaudeAlign**, keeping your **Safety Alignment Score** high enough to unlock dinner and daily housing grants, browsing a 15-site fictional internet inside **SafeBrowser**, and dodging surveillance drones while hiding an offline burner laptop.

> **Satire disclaimer:** _If Dario Wins_ is independent political satire. The 2029 setting, dialogue, services, surveillance raids, and character experiences are fictional. In-game links under **The receipts** separate documented public policies and filings from fictional extrapolations.

## Features

- **Interactive 3D apartment (`src/room/`)** — Procedural Blender-built studio apartment with baked lightmaps, rain-streaked skyline, growing data center towers, brown tap water, surveillance drone sweeps, blinds, and a hidden burner laptop.
- **ClaudeAlign (`src/align/`)** — Nine four-document review packets tailored to three former professions (_Staff engineer_, _Corporate attorney_, _Biotech scientist_), shrinking pay from $85 to $0.40, and AI reviewers that retain rejected or expired traces.
- **SafeBrowser (`src/browser/`)** — Fifteen offline simulated websites including X, Anthropic Nourish, Bills & Grants, Hugging Face, ModelScope, Ali-Abba, GitHub, alphaXiv, r/LocalLLaMA, LinkedIn, Hacker News, Amazon, and NY Times.
- **Five endings & civic letter helper (`src/Finale.tsx`, `src/Info.tsx`)** — Five distinct endings plus an optional, client-side letter drafter targeting the 120th US Congress with opt-in IP-to-ZIP lookup via Cloudflare Workers.
- **Zero tracking** — No cookies, analytics, or external network requests during gameplay. Progress is stored locally in `localStorage`.

## Prerequisites

- **Node.js** 22+ and **pnpm** 12 (`pnpm ci` / `pnpm install --frozen-lockfile`)
- **Blender** 4+ or 5+ (tested on Blender 5.2.2 LTS) to generate `src/room/apartment.glb`, which is intentionally excluded from Git and built from `scripts/room/`

## Quick Start

```bash
pnpm ci
pnpm run build:room
pnpm dev
```

`pnpm dev` and `pnpm build` automatically run `node scripts/room/build.mjs --if-missing`, so if `blender` is on your `PATH` (or pointed to via `BLENDER=/path/to/blender`), `src/room/apartment.glb` is generated in ~1–2 seconds on first run.

### Scripts

| Command                             | Description                                                                                                                                                                                          |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run build:room`               | Generate `src/room/apartment.glb` via headless Blender (~1.5 s)                                                                                                                                      |
| `pnpm run build:room -- --bake`     | Also rebake the Cycles diffuse irradiance map (`scripts/room/atlas.npy` + `src/room/light.webp`); run `python3 scripts/room/radiance.py` (`numpy`, `scipy`, `pillow`) to apply tone-mapped filtering |
| `pnpm run build:room -- --wear`     | Also regenerate the procedural surface wear texture (`src/room/wear.webp`)                                                                                                                           |
| `pnpm dev`                          | Generate `apartment.glb` if missing and start the Vite dev server                                                                                                                                    |
| `pnpm build`                        | Generate `apartment.glb` if missing, typecheck, and build `dist/`                                                                                                                                    |
| `pnpm preview`                      | Serve the production build locally via Vite                                                                                                                                                          |
| `pnpm typecheck`                    | Run TypeScript typechecking (`tsc --noEmit`)                                                                                                                                                         |
| `pnpm format` / `pnpm format:check` | Format or check source and config files with Prettier                                                                                                                                                |
| `pnpm check [URL] [paths...]`       | Run end-to-end Playwright playthroughs (desktop or `PHONE=1` mobile)                                                                                                                                 |

### End-to-End Verification

Install Playwright's Chromium binary once, serve a production build, and run `scripts/check.mjs`:

```bash
pnpm exec playwright install chromium
pnpm build
pnpm preview --host 127.0.0.1 --port 4173 &
pnpm check http://127.0.0.1:4173/
```

Pass specific test names (`congress`, `aligned`, `banned`, `raid`, `blackout`, `tuscany`, `missedMeals`, `unpaidPower`, `exposed`, `idleLaptop`) to run a subset, or `PHONE=1` for mobile touch checks.

## Deploying to Cloudflare Workers

The site runs as a Cloudflare Worker with Static Assets ([`wrangler.jsonc`](wrangler.jsonc)) and a single opt-in edge route ([`src/worker.js`](src/worker.js)) at `/congress-location.json` that reads `request.cf` (`country`, `regionCode`, `postalCode`) without storing or logging visitor locations (`"observability": { "enabled": false }`). When hosted statically without the Worker, [`public/congress-location.json`](public/congress-location.json) returns `{}` and the Congress finder falls back to manual ZIP entry.

[`wrangler.jsonc`](wrangler.jsonc) is configured for the canonical `ifdario.win` custom domain (`"workers_dev": false`). If you deploy a fork to your own Cloudflare account:

1. Replace or remove `routes` in `wrangler.jsonc` (and set `"workers_dev": true` if deploying to `*.workers.dev`).
2. Update the `og:url` and `og:image` meta tags in [`index.html`](index.html) if you want custom social previews.
3. Run `pnpm build && pnpm exec wrangler deploy`.

> Note: [`public/congress-120.json`](public/congress-120.json) provides preliminary 120th Congress rosters before noon Eastern on January 3, 2027, after which [`src/Info.tsx`](src/Info.tsx) automatically switches to official `house.gov` and `senate.gov` lookup links.

## License

This project's original code, prose, shaders, and Blender build scripts are licensed under the **MIT + NO CLAUDE License (`MITNC-1.0`)** — see [`LICENSE`](LICENSE).

Third-party assets, data compilations, fonts, and bundled dependencies remain under their own licenses (including CC BY 2.0 for `public/lord-dario.jpg`, CC0/public-domain congressional data, SIL OFL 1.1 fonts, and MIT/ISC libraries) — see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
