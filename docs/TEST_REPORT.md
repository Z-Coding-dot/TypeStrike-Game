# Progressive game update

The public game now has one run per language. Earlier references below to selectable modes describe the previous release. Old records are retained, and new best scores use the progressive category. Level 1 contains four letters, level 2 adds words, and level 3 mixes in isolated sentences. The visible suffix changes with every successful shot. A space is marked ␣. A hidden Dari joiner immediately before the next letter can be omitted.

95 automated tests passed. The progressive browser suite completed 18 targets in each of four runs across desktop Chrome and emulated mobile Chrome in Dari and English, with backspace, wrong input, pause and resume.

# TypeStrike V2 checkpoint

The release remains open. See AUDIT.md for reproductions and DESIGN.md for visual guidance.

## Checks

- npm run verify passed, including TypeScript, ESLint and the production build. Vitest passed 92 tests in 16 files. The headless stress case uses a fake clock, 18,000 updates of 100 ms each, repeated pauses, 20 restarts and over 100 completions. It checks the six-target bound and remaining lives. It does not measure real-time frame rate, memory growth or battery usage.
- The final targeted production Playwright run passed 16 of 16 checks in 2.1 minutes, including settings, pause and restart on both profiles. The bilingual Playwright suite tests two consecutive targets per case, incorrect input, pause, resume and backspace for multi-character modes. Six desktop Chrome cases passed. Six Pixel 7 emulation cases passed using Canvas and touch. The mobile WebGL attempt encountered focus and tap timeouts. Home, setup, pause, results, settings and 12 gameplay captures are saved under screens/. The browser screenshots do not include an OS keyboard.
- The initial desktop dev server rejected loopback-origin assets. Playwright now uses a separate port and the Next dev config allows 127.0.0.1. One intermediate build failed when generated dev declarations disappeared. A clean retry succeeded. Run builds separately from development server cleanup.
- No physical device, native keyboard, listening test, external Dari review, sustained browser profiling, Firefox or WebKit verification. The full legacy browser suite still needs a run.

## Requirement status

| Sections | Status | Scope and outstanding work |
| --- | --- | --- |
| 01–03 | IMPLEMENTED BUT NOT FULLY VERIFIED | Audit and design foundation started. UI UX Pro Max design and keyboard searches ran from a temporary tracked copy. Reviewed Glisse setup and component selection and the Linear reference. Interactive ZType study and remaining reference comparisons are incomplete. |
| 04–06 | IMPLEMENTED BUT NOT FULLY VERIFIED | Guest play, bilingual setup, HUD and results exist. Settings now open in the pause overlay. Complete the home redesign and setup controls. |
| 07–10 | IMPLEMENTED BUT NOT FULLY VERIFIED | Phaser remains the renderer. Simulation no longer waits for impact. Additional explicit lifecycle states and broader transition tests remain. |
| 11–12 | IMPLEMENTED AND VERIFIED | Shared prefixes, wrong-key recovery and consecutive targets across all six combinations in tested environments. |
| 11.5, 13 | BLOCKED | Native IME behavior and physical Dari keyboard review require appropriate devices. ZWNJ is still significant and optional variants remain to be designed. |
| 14 | NOT IMPLEMENTED | Release corpus minimums and four-tier grading. Existing English and Dari word counts are 145 and 143 respectively. Each has 42 sentences. |
| 15–16 | IMPLEMENTED BUT NOT FULLY VERIFIED | Single ship, progress bars, movement and sentence cap. Directional aim, line measurements and resize coverage remain. |
| 17–19 | IMPLEMENTED BUT NOT FULLY VERIFIED | Resolved quotas, bounded speed, lives, scoring and rolling WPM. Tune pacing with real players. |
| 20–22 | IMPLEMENTED BUT NOT FULLY VERIFIED | Existing speech and sound providers, mobile viewport handling and settings. Missing complete voice fallback disclosure, quality selector, independent gameplay language and difficulty controls. |
| 23–24 | IMPLEMENTED BUT NOT FULLY VERIFIED | Separate personal records, bounded history and hidden inactive ads. Existing aggregate scores retained. No invented historical language split. Improve corrupt-record recovery. |
| 25–29 | IMPLEMENTED BUT NOT FULLY VERIFIED | Existing Next proxy, optional analytics and owner dashboard retained. Live provider data, rate limiting and authenticated deployment unverified. Added glisse 1.0.2 for pause actions. No dependencies removed. |
| 30–33 | IMPLEMENTED BUT NOT FULLY VERIFIED | Simulated stress and gameplay screenshots available. Full accessibility, browser lifecycle matrix, real performance and admin and physical keyboard captures pending. |
| 34–37 | IMPLEMENTED BUT NOT FULLY VERIFIED | Checkpoint documentation only. Release acceptance is pending. |

## Reproduce

Use npm ci with the existing lockfile. Run npm run dev for local development. Run npm run typecheck, npm run lint, npm test and npm run build for verification. On a built checkout set PLAYWRIGHT_PRODUCTION=1 and use npm run test:e2e -- bilingual.spec.ts --trace=off with Chrome available. Playwright uses loopback port 3100. For deployment run npm run start behind HTTPS with server-only ADMIN_USERNAME and ADMIN_PASSWORD. See .env.example for optional Plausible variables. Keep the admin route disabled if unconfigured.

The App Router is in src/app, client views in src/components, simulation and rendering in src/game, local corpora in src/data, persistent state in src/stores and service adapters in src/lib. Tests live under tests/unit and tests/e2e.
