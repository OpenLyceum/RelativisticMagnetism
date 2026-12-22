# Relativistic Magnetism

[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)

See magnetism emerge from length contraction: slide from the lab frame to a moving charge's rest frame and watch the magnetic force beside a wire become an electric one.

## Features

- **Two Frames:** slide continuously from the lab frame to a moving charge's rest frame. Two rows of
  charge contract by different amounts, the neutral wire becomes charged, and the magnetic force gives
  way to an electric one
- **Release the charge** and see that every observer records the same distance from the wire at each
  reading of the charge's own clock
- **Prediction prompt:** what pulls on a charge that is at rest, when there is no magnetic force?
- **Real Wire:** the same physics in copper, where an imbalance of about 1 part in 10²⁵ still gives a
  force, with an exaggeration control that keeps the contraction visible
- Live readouts of charge densities, spacing, fields and forces in the observer's frame
- English, Spanish and French; default and projector colors; keyboard and screen-reader support
- Installable, offline-capable Progressive Web App

## Quick Start

Requires **Node 26+** (run `nvm alias default 26` to select it locally). npm warns on
older Node, where scripts may fail. In Claude Code cloud sessions, `.claude/hooks/session-start.sh`
installs Node 26 and dependencies automatically.

```bash
npm install
npm run icons    # generate PNG icons from public/icons/icon.svg
npm start        # dev server → http://localhost:5173
```

## Scripts

| Command | Description |
|---|---|
| `npm start` / `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check + production build → `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest unit tests (includes memory-leak suite) |
| `npm run test:fuzz` | Optional Playwright fuzz smoke: pointer (`?fuzz`) + keyboard (`?fuzzBoard`), with `?ea`, 30s each |
| `npm run test:fuzz -- 90` | Same fuzz for 90 seconds (`--duration 90` or `FUZZ_DURATION=90` also work) |
| `npm run test:fuzz:quick` | Shorter fuzz smoke (10s) |
| `npm run test:fuzz:long` | Longer fuzz smoke (300s) |
| `npm run test:soak` | By-hand leak soaks: headless (`tests/soak/headless.soak.ts`), then browser (`tests/soak/browser.spec.ts`) |
| `npm run check` | TypeScript type check |
| `npm run lint` | Biome check (warnings fail too) |
| `npm run check:unused` / `npm run knip` | Report unused files, exports, and dependencies (manual check) |
| `npm run check:architecture` | dependency-cruiser layer and cycle rules on `src/` (manual check) |
| `npm run format` | Auto-format all files |
| `npm run fix` | Lint + auto-fix |
| `npm run icons` | Regenerate PNG icons from `public/icons/icon.svg` |
| `npm run release` | `check && lint && build && test`, then version patch + push tags |
| `npm run clean` | Remove `dist/` |


## Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| [SceneryStack](https://scenerystack.org/) | ^3.0.0 | Simulation framework |
| [Vite](https://vitejs.dev/) | ^8 | Build tool + dev server |
| [TypeScript](https://www.typescriptlang.org/) | ^7 | Type-safe JavaScript |
| [Biome](https://biomejs.dev/) | ^2.5 | Linting + formatting |
| [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) | ^2 | PWA + service worker |

## License

GNU Affero General Public License v3.0 — see [OpenLyceum org license](https://github.com/OpenLyceum/.github/blob/main/LICENSE).

## Contributing

See [OpenLyceum contributing guidelines](https://github.com/OpenLyceum/.github/blob/main/CONTRIBUTING.md).
Report bugs via GitHub Issues; use org issue templates.
