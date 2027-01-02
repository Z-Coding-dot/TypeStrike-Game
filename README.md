# TypeStrike

A bilingual (English / Persian(Dari)) arcade typing game. Type incoming letters,
words, and sentences to fire an energy cannon, destroy targets, and improve
speed and accuracy. Players can start immediately — there is no public signup
or login.

---

## 1. Implemented features

### Gameplay
- Use the practice area below the home scene to try letters, words and sentences without affecting scores. About shows the first three lessons and keyboard commands. Settings includes music and effect previews.
- Phaser 3 game scene with a neon spaceship, starfield, energy cannon,
  projectiles, explosions, and targets that converge on the ship.
- Multiple targets approach the ship together, starting with two at a time. Level one has six English or ten Dari letters. Level two adds short
  words. Level three introduces sentences between groups of shorter targets.
  Correct shots erase characters immediately. Space matches ␣ and Backspace
  restores the last accepted character.
- Real HTML `<input>` for typing (IME/composition aware), Escape to pause.
- Three lives; a life is lost only when a target hits the ship, never
  for a typing mistake. Three losses end the run and show full results.
- Unbounded, configurable level progression: more targets, faster movement,
  longer and less common vocabulary, and more complex sentences.
- Central scoring: 10/100/250 points per letter/word/sentence, 300-point level
  bonus, accuracy bonus, and a capped combo multiplier. WPM uses the
  conventional five-character word; accuracy is based on actual key attempts.
- Results screen with score, highest level, targets, correct/incorrect
  characters, accuracy, average/best WPM, duration, restart, and home actions.
- Separate controls for effects, background music and read-aloud. A 40-second
  instrumental loop plays during a run. Typing, incorrect input and completed
  targets have distinct cues. Pausing the game pauses the soundtrack.

### Languages
- English (`en`, LTR) and Persian Dari (`fa-AF`, RTL) throughout the app.
- Vazirmatn for Persian and Inter for English, bundled locally.
- Document `lang`/`dir`, navigation, headings, modals, results, input, and
  Phaser target labels all follow the selected direction. Strings are never
  reversed.
- NFC normalization, Unicode grapheme segmentation, Arabic/Persian kaf and yeh
  equivalence for matching, preserved punctuation and meaningful ZWNJ, and
  composition-safe validation.
- Datasets: 145 English words / 42 sentences and 143 Persian words / 42
  sentences, organized into three difficulty tiers, plus letter sets including
  Persian-specific characters and ZWNJ.
- Dari uses 576 bundled recordings, including all playable letters, word targets,
  sentences and words inside sentences. Read-aloud announces accepted letters,
  words at spaces and full targets on completion. Fast input keeps the latest
  pending cue and gives completed targets priority. Music softens during speech.
  English uses the browser Web Speech API. The recording index in
  `src/data/fa-AF/recordings.json` maps each entry to its numbered WAV file.
  Keep existing indices stable when adding new clips.

### Interface and platform
- Responsive mobile-first layout: side ad slots on desktop, centered game on
  tablet, full-width game and bottom ad on mobile; no horizontal overflow and
  at least 44 × 44 px touch targets.
- Reusable UI primitives, settings panel, animated transitions with Framer
  Motion, reduced-motion support, semantic markup, focus states, and screen
  reader labels.
- AdSlot placeholders for left, right, bottom, and content placements. They
  never overlay gameplay and are ready for a future ad provider.
- LocalStorage-backed preferences and statistics (language, sound, music,
  speech, animations, high score, highest level, history) with graceful
  fallback when storage is unavailable, plus a statistics reset action.

### Analytics and owner dashboard

See [Owner analytics](docs/ANALYTICS.md) for SQLite storage, login, privacy, deployment and metric definitions. The footer icon opens the private dashboard.

---

## 2. Technology stack

| Concern | Technology |
| --- | --- |
| Framework | Next.js 16.4 (App Router, React 19, TypeScript 5.9) |
| Styling | Tailwind CSS 4 with shared design tokens |
| Game | Phaser 3.90 |
| State | Zustand 5 |
| Animation | Framer Motion 14 |
| Icons | Lucide React |
| Speech | Browser Web Speech API |
| Storage | Browser LocalStorage for player preferences and scores, SQLite for private analytics |
| Lint | ESLint 9 with Next.js flat config |

Design was produced with the **UI UX Pro Max** skill. See
`design-system/typestrike/MASTER.md` for the generated system,
`design-system/typestrike/ADAPTATION.md` for the requirements-driven override
(minimal futuristic neon, cyan/blue/purple on deep navy), and
`src/styles/design-tokens.css` for the tokens used by components.

---

## 3. Setup

Requirements: Node.js 24+ and npm 10+.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Press Ctrl+C to stop the server. On Windows PowerShell, use `npm.cmd` if script execution is restricted.

The public game runs without an environment file. For the dashboard, copy `.env.example` to `.env.local` if it does not already exist, set owner credentials, and restart the server. See [Owner analytics](docs/ANALYTICS.md) before enabling collection.

Fonts and sounds are bundled under `public/`, so no assets are downloaded at
runtime. The script `node scripts/generate-sounds.mjs` regenerates the original effects only. The new cues and soundtrack are edited Sound recordings.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Server-side credentials for `/admin`. If either is unset, access is denied. |
| `NEXT_PUBLIC_ANALYTICS_PROVIDER` | Set to `plausible` to enable event forwarding. |
| `NEXT_PUBLIC_ANALYTICS_SITE_ID` | Plausible site domain. |
| `NEXT_PUBLIC_ANALYTICS_ENABLED` | Enable first-party reporting at build time. |
| `ANALYTICS_DB`, `ANALYTICS_DAYS` | Persistent SQLite path and retention. |

Use long random credentials and serve `/admin` over HTTPS in production.

---

## 4. Commands

```bash
npm run dev          # development server
npm run build        # production build
npm run start        # serve the production build
npm run typecheck    # TypeScript check
npm run lint         # ESLint
npm run verify       # typecheck, lint, and build
```

---

## 5. Folder structure

```text
public/
  fonts/{inter,vazirmatn}/          locally bundled woff2 fonts
  sounds/{effects,interface}/       generated WAV effects
scripts/generate-sounds.mjs
src/
  app/                              layout, home, game, about, admin, 404, icon
  components/
    ui/                             Button, Card, IconButton, Modal, ProgressBar
    layout/                         Header, Footer, AdSlot, ClientProviders
    game/                           board, canvas, HUD, input, menus, results
    settings/                       language and settings panel
    dashboard/                      admin layout, metrics, chart
  game/
    engine/                         GameEngine, GameScene, TargetManager
    systems/                        collision, scoring, level, difficulty, speech
    utils/                          text normalization, validation, calculations
  data/{en,fa-AF}/                  letters, words, sentences
  hooks/                            i18n, language, speech, sound, stats
  stores/                           game, settings, statistics
  lib/                              analytics, admin analytics, Plausible, i18n,
                                    constants, safe storage
  styles/design-tokens.css
  types/                            game, language, content, analytics
  app/api/                          event ingestion and owner reports
design-system/typestrike/            generated design system + adaptation
```

---

## 6. Deployment

Build with `npm run build` and serve with `npm run start`. Owner analytics requires a persistent writable SQLite volume on a single Node 24+ server.

---

## 7. Known limitations

- Speech quality depends on the operating system and browser voices. Persian
  pronunciation may be unavailable on some devices; the game stays playable and
  shows an explanatory notice rather than using an English voice.
- Advertisement slots are placeholders only; no live ad network is connected.
- Statistics are per browser via LocalStorage. There are no player accounts or
  cross-device sync, by design.
- Country reporting prioritizes a trusted hosting header and labels browser time zone estimates separately.

## 8. Recommended next steps

- Review synthetic pronunciation with Dari-speaking players as vocabulary grows.
- Add a real advertising adapter behind the existing `AdSlot` boundary.
- Add more analytics providers and historical reporting once traffic exists.
- Expand and balance both datasets using real player telemetry (never raw
  keystrokes), then tune level curves from that data.
- Run a real-device accessibility and performance pass, especially for Persian
  keyboard layouts and low-end mobile GPUs.
- Add optional authenticated cloud sync if cross-device statistics become a
  product requirement.
