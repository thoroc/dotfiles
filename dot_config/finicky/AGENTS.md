# Finicky Config — Agent Guide

## Project

[Finicky](https://github.com/johnste/finicky) is a macOS utility that intercepts URLs and routes them to specific browsers based on configurable rules. This repo is a personal Finicky configuration written in TypeScript and run by the Finicky app directly.

**Runtime constraint:** Finicky uses a JavaScriptCore sandbox — no `process`, no `process.env`, no npm package imports. Only relative TypeScript imports within the project work. `update-scripts.ts` is the only file that runs under Bun.

## Commands

| Task | Command |
|------|---------|
| First-time setup | `cp config.local.example.ts config.local.ts` then fill in values |
| Lint + format check | `bunx biome check` |
| Lint + format fix | `bunx biome check --write` |
| Discover app bundle IDs | `bun run update` |
| Install dependencies | `bun install` |
| Quit Finicky | `osascript -e 'quit app "Finicky"'` |

## Key Paths

| Path | Purpose |
|------|---------|
| `finicky.ts` | Root config — default browser, rewrites, handler list |
| `config.ts` | Re-exports everything from `config.local.ts` |
| `config.local.ts` | **Gitignored** — org-specific values (copy from `config.local.example.ts`) |
| `config.local.example.ts` | Tracked template for `config.local.ts` |
| `handlers/` | One file per service; each exports a `BrowserHandler` |
| `rewrite/` | URL rewrite rules |
| `processes-info.ts` | Static map of app names → bundle IDs |
| `update-scripts.ts` | Bun script to auto-discover bundle IDs from `/Applications` |
| `biome.json` | Biome lint/format config |

## Private Config

Company-specific values (domains, hostnames, org paths) live in `config.local.ts`, which is gitignored. The shape is defined in `config.local.example.ts`.

All handlers and rewrites import from `config.ts` (which re-exports `config.local.ts`) — never hardcode org-specific values in handler files.

## Conventions

- **One handler per file** in `handlers/`, re-exported from `handlers/index.ts`.
- **Type imports** for Finicky types: `import type { BrowserHandler } from '/Applications/Finicky.app/Contents/Resources/finicky.d.ts'`.
- **Strict equality** — use `===`, never `==`.
- All source uses **tabs** for indentation (enforced by Biome).
- Run `bunx biome check --write` before committing.
- Never commit `config.local.ts` — it is gitignored for a reason.

## Adding a New Handler

1. Create `handlers/<service>.ts` exporting a `BrowserHandler`.
2. Import any org-specific values from `../config.ts`.
3. Re-export from `handlers/index.ts`.
4. Add to the `handlers` array in `finicky.ts`.

## Adding a New Rewrite

1. Create or extend a file in `rewrite/`.
2. Re-export from `rewrite/index.ts`.
3. Add to the `rewrite` array in `finicky.ts` (order matters — rewrites run top to bottom).

## Troubleshooting

### `process is not defined` at startup

Finicky compiles the config into a JS bundle and caches it under `~/Library/Caches/Finicky/finicky_bundle_<hash>.js`. If the cache was generated from a stale version of the config, the error persists even after the source is fixed.

**Fix:** delete the cached bundles and restart Finicky.

```bash
rm ~/Library/Caches/Finicky/finicky_bundle_*.js
```

Finicky will recompile from source on next launch.
