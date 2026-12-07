---
name: penalty-heroes-testing
description: Drive the Penalty Heroes verification harness end to end. Use when changing game code, server code, UI, or test infrastructure and you need static analysis, unit/contract tests, focused Playwright suites, visual baselines, accessibility, performance, or affected-test selection.
---

# Penalty Heroes Testing

## Purpose

Run and maintain the repository's layered verification harness. The harness is driven by the `Makefile` and npm scripts; do not invent ad-hoc command sequences.

Repository root: `/home/jamiemills/code/projects/football-school`

## Commands

| Command | Use |
| --- | --- |
| `make analyze` | oxfmt check, oxlint, Biome, and static checks |
| `make test-fast` | `analyze` + unit/contract/static tests; pre-commit gate |
| `make test-affected` | Fast checks plus Playwright suites selected by `test/impact-map.json` |
| `make test-e2e` | Full Chromium browser suite, excluding `@perf` |
| `make test-all` | Fast checks, full browser suite, and `@perf` |
| `make test-smoke` / `test-screens` / `test-gameplay` / `test-modes` / `test-profile` / `test-responsive` / `test-a11y` / `test-visual` / `test-resilience` | Focus one suite |
| `make test-webkit` | Optional WebKit smoke (requires Playwright WebKit system dependencies) |
| `make test-live` | Smoke-test the deployed OpenTunnel URL |
| `make format` | Rewrite JS/JSON with oxfmt |
| `make hooks` | Install lefthook pre-commit/pre-push hooks |

## Layers

- `scripts/check-static.mjs`: JS syntax, HTML/CSS asset references, manifest JSON, rendered `data-action` coverage, focused-test detection, required metadata and harness files.
- `test/unit/*.test.js`: data integrity, question generation, validation, static path safety.
- `test/*.test.js` and `test/contract/*.test.js`: HTTP API, ranking, dedupe, rate limiting, caching headers, payload limits, static denials.
- `e2e/*.spec.js`: tagged Chromium browser suites through `@playwright/test`.
- `e2e/visual.spec.js`: committed Linux baselines for the title dock, Arcade, result and landscape aim panel.
- `test/live/live-smoke.test.js`: deployed health and page smoke.
- `test/helpers/test-server.js`: isolated temporary-database server on port `4322`; never points at the production DB.

## Debug API

`e2e/helpers.js` opens `index.html?debug=1&test=1`. Only then does the app expose `window.__penaltyHeroes` with:

- `snapshot()`, `getRound()`, `setProfile()`, `applyState()`
- `answerCorrect()`, `answerWrong()`, `resolveAim()`
- `openScreen(name)`, `showResult(correct)`, `showTrickResult(hits)`, `showDuelHandoff()`, `showDuelFinal()`
- direct mode/screen functions and `buildShareCard()`, `shareResult()`

Use these hooks for deterministic tests. Do not add debug-only behaviour to normal `?debug`-less sessions.

## Workflow

1. Change code.
2. Run `make test-fast`.
3. Run `make test-affected` for browser coverage of changed files.
4. If the change touches shared game, styles or input handling, run `make test-e2e`.
5. Run `make test-all` before a release.
6. For intentional UI changes, run `npx playwright test --grep @visual --project=chromium --update-snapshots`, inspect every changed PNG, then commit baselines.

## Failure Rules

- Never leave `test.only` or `describe.only`; the static checker fails.
- Never point tests at `~/.local/state/penalty-heroes/penalty.db`.
- Do not lower performance budgets, skip rules, or delete visual baselines without explaining why in the change.
- Prefer a real assertion over a timeout; use `expect.poll` or `waitForFunction` with a meaningful state.
- Visual baseline names are platform-specific (`-chromium-linux.png`); only update them on Linux Chromium unless deliberately adding another platform.
- If a suite fails, run the focused tag first, then `make test-affected`, then full regression.
