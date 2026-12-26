# TYPESTRIKE
## V2.0 — Complete Product Redesign, Gameplay Reconstruction & Engineering Requirements

**Project:** TypeStrike  
**Product:** Bilingual arcade typing game  
**Platform:** Responsive web application  
**Primary language:** Dari — دری (Afghanistan)  
**Secondary language:** English  
**Release objective:** Production-ready application  
**Development scope:** Full-stack audit, redesign, refactoring, reconstruction and optimization.

---

# 01. PRIMARY DEVELOPMENT DIRECTIVE

You are acting as a senior game developer, software architect, UI/UX designer, frontend engineer, backend engineer and quality assurance engineer.

TypeStrike is an existing project that is partially implemented but currently suffers from:

- Generic AI-generated visual design.
- Weak visual identity.
- Poor UI/UX quality.
- Unreliable typing mechanics.
- Incomplete word and sentence gameplay.
- Gameplay freezing or unexpectedly stopping.
- Insufficient gameplay polish.
- Potential architectural and state-management problems.
- Inadequate Dari typing experience.

Your responsibility is not to make superficial improvements to the existing interface.

Your responsibility is to transform TypeStrike into a complete, reliable, visually distinctive and professionally engineered arcade typing game.

You are authorized to:

- Redesign the entire frontend.
- Refactor or replace the existing game engine.
- Reconstruct gameplay systems.
- Replace unsuitable components.
- Reorganize the project architecture.
- Refactor backend functionality.
- Remove redundant dependencies.
- Replace broken implementations.
- Rewrite substantial portions of the codebase where justified.

Do not preserve bad architecture merely because it already exists.

However, do not unnecessarily rewrite stable, tested functionality. Every major architectural replacement must have a technical justification.

Prioritize:

1. Gameplay correctness and stability.
2. Dari and English typing correctness.
3. User experience.
4. Visual quality.
5. Performance.
6. Maintainability.
7. Business infrastructure.

Do not stop after redesigning the landing page.

The entire application must work.

---

# 02. MANDATORY REFERENCES AND DESIGN RESOURCES

## 2.1 Glisse — Liquid Glass

Repository:

https://github.com/Z-Coding-dot/glisse

Documentation:

https://glisse.kelvinzhang.ca/

Study the repository, component documentation, examples and included agent skill.

The library can be installed using:

```bash
npm install glisse
```

The upstream agent skill installation documented by the project is:

```bash
npx skills add 0kzh/glisse
```

Inspect existing dependencies and installed skills before installation.

Use Glisse components where technically appropriate.

Required design inspiration:

- Apple-inspired Liquid Glass.
- Translucent floating controls.
- Adaptive surface materials.
- Refined borders and highlights.
- Natural depth.
- Responsive tactile interactions.
- Smooth control transitions.
- Premium native-application aesthetics.

Suitable applications:

- Navigation.
- Settings panels.
- Pause menus.
- Floating toolbars.
- Language selectors.
- Mode selectors.
- Dialogs.
- Switches.
- Sound controls.
- Selected HUD elements.

Do not apply expensive blur, refraction or transparency effects to every moving target.

Gameplay text must remain highly readable.

Provide lightweight visual fallbacks for unsupported browsers and low-performance devices.

## 2.2 Awesome DESIGN.md

Repository:

https://github.com/VoltAgent/awesome-design-md

Study relevant design systems before implementing any redesigned interface.

Recommended references:

- Linear: precision, minimalism and hierarchy.
- Raycast: premium controls and keyboard-first interaction.
- Apple-inspired design: materials and interaction quality.
- ElevenLabs: cinematic dark presentation.
- Vercel: typography, restraint and consistency.

Do not combine unrelated design systems randomly.

Extract appropriate principles and create a unique TypeStrike design system.

Create a root-level:

```text
DESIGN.md
```

This document must become the authoritative visual specification for the entire project.

It must define:

- Brand identity.
- Color palette.
- Typography.
- Layout.
- Spacing.
- Surface materials.
- Border treatments.
- Shadows.
- Iconography.
- Component variants.
- Motion.
- Responsive behavior.
- Accessibility.
- RTL behavior.
- Gameplay visual language.
- Explicit design anti-patterns.

## 2.3 UI UX Pro Max

Repository:

https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

Use the existing skill if available.

Otherwise, follow its documented installation procedure:

```bash
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max
```

Read the actual skill instructions.

Use its design research, design-system generation and accessibility validation workflows.

Do not claim to have used the skill without actually executing its applicable workflow.

## 2.4 ZType

Reference:

https://zty.pe/

Study its actual playable experience.

Analyze:

- Typing responsiveness.
- Target acquisition.
- Character-by-character feedback.
- Enemy movement.
- Projectile behavior.
- Target destruction.
- Wave progression.
- Gameplay pacing.
- Visual clarity.
- Minimal interface.
- Restart experience.
- Continuous player engagement.

Use ZType as a gameplay benchmark, not as a product to clone.

Do not copy proprietary assets, branding, music or source code without appropriate permission.

TypeStrike must have its own identity.

---

# 03. EXISTING PROJECT AUDIT

Before modifying the application, inspect the entire repository.

Review:

- Folder structure.
- Dependencies and lockfiles.
- Existing components.
- Game engine.
- Game loop.
- State management.
- Input event handling.
- Target generation.
- Target matching.
- Unicode normalization.
- Sentence validation.
- Collision detection.
- Level progression.
- Timers.
- Animation lifecycle.
- Audio and speech.
- Responsive behavior.
- Backend and authentication.
- Existing tests.
- Build configuration.

Reproduce the reported gameplay failures.

Investigate possible causes, including:

- Stale React closures.
- Duplicate event listeners.
- Duplicate game instances.
- React Strict Mode lifecycle problems.
- Incorrect timer cleanup.
- Invalid target states.
- Input focus loss.
- Incorrect input resets.
- Unicode mismatches.
- Broken composition handling.
- Race conditions.
- Animation-dependent state transitions.
- Empty target queues.
- Unhandled exceptions.
- Incorrect pause/resume behavior.
- Memory leaks.

These are investigation areas, not assumed root causes.

Create:

```text
docs/AUDIT.md
```

Document:

- Confirmed bugs.
- Root causes.
- Reproduction steps.
- Architectural weaknesses.
- Components that can be retained.
- Components that require replacement.
- Proposed technical changes.

Preserve existing user data and working features where possible.

Never destructively remove unrelated project files.

---

# 04. PRODUCT VISION

TypeStrike is a fast, satisfying, bilingual space-combat typing game.

The player defends a spaceship against approaching targets by typing letters, words and complete sentences.

Every correctly typed character should feel like a meaningful gameplay action.

The experience must combine:

- Arcade combat.
- Typing education.
- Skill progression.
- Immediate visual feedback.
- Responsive controls.
- Natural Dari language content.
- Professional presentation.

The player must be able to open the website and begin playing without registration, unnecessary onboarding or account creation.

The game must not feel like a conventional typing test placed inside a decorative space-themed container.

---

# 05. VISUAL IDENTITY

## 5.1 Design concept

Design direction:

**Cinematic Minimalism × Liquid Glass × Precision Arcade**

The application should feel:

- Refined.
- Immersive.
- Fast.
- Modern.
- Technically sophisticated.
- Visually restrained.
- Purpose-built for gaming.

Avoid generic cyberpunk styling.

Avoid turning the game into a SaaS dashboard.

## 5.2 Proposed color system

Use these as initial design tokens, subject to contrast and visual validation:

| Token | Value | Purpose |
|---|---|---|
| Background | #080A10 | Application background |
| Surface | #11151E | Elevated surfaces |
| Surface elevated | #191F2B | Panels |
| Primary text | #F1F5F9 | Main content |
| Secondary text | #9CA8BA | Supporting content |
| Primary accent | #66D9EF | Energy and interaction |
| Secondary accent | #8B9CF6 | Limited secondary accents |
| Success | #5DE2A5 | Correct typing |
| Warning | #F4BC65 | Approaching danger |
| Error | #FF647C | Errors and life loss |

Use semantic design tokens rather than hardcoded colors throughout components.

## 5.3 Typography

English:

- Inter or an equally suitable modern interface font.
- Tabular numerals for scores and timers.
- Optional monospace typography for limited numerical HUD elements.

Dari:

- Vazirmatn or another verified high-quality Persian-script font.
- Natural letter shaping.
- Comfortable line height.
- No inappropriate letter spacing.
- Excellent readability at small sizes.

Self-host optimized fonts where licensing permits.

## 5.4 Spacing and components

Use a consistent spacing scale:

```text
4 / 8 / 12 / 16 / 24 / 32 / 48 / 64
```

Use purposeful corner radii.

Not every component should be a pill.

Not every section should be a card.

Use consistent Lucide or custom SVG icons.

Do not use emoji as interface icons.

## 5.5 Prohibited design patterns

Do not use:

- Generic AI-generated landing page templates.
- Excessive bento grids.
- Repetitive card layouts.
- Random purple-blue gradients.
- Oversized marketing headlines.
- Excessive neon outlines.
- Glass effects on every component.
- Decorative blobs.
- Unnecessary floating elements.
- Fake testimonials.
- Fake player counts.
- Fake statistics.
- Unnecessary badges.
- Excessive explanatory text.
- Gratuitous animations.
- Inconsistent icon sets.
- Large empty areas that reduce gameplay space.

Every visible element must serve a functional or deliberate artistic purpose.

---

# 06. APPLICATION EXPERIENCE

## 6.1 Home page

Create a compact, cinematic entry experience.

Required elements:

- Distinctive TypeStrike logo and wordmark.
- Minimal navigation.
- English/Dari language selector.
- Primary Play button.
- Three game-mode options.
- Interactive or animated gameplay preview.
- Personal best statistics when available.
- Brief gameplay instructions.
- Settings access.
- Minimal footer.

The gameplay preview should communicate what TypeStrike actually does.

Avoid unnecessary marketing sections.

The player should be able to start a game within two interactions.

Remember the previously selected language and game mode.

For first-time visitors, use Dari as the default language while keeping English immediately accessible.

## 6.2 Game setup

Provide a compact setup interface containing:

- Gameplay language.
- Game mode.
- Starting difficulty.
- Sound preference.
- Speech preference.
- Start game action.

Recommended starting difficulties:

- Beginner.
- Standard.
- Expert.

Starting difficulty adjusts the initial pacing but does not disable progressive difficulty.

Do not require setup before every game if preferences already exist.

## 6.3 Game screen

The game screen is the primary product experience.

It must be designed around the playfield rather than around surrounding cards.

Required layout:

```text
┌──────────────────────────────────────────┐
│ TypeStrike   Mode   Language   Settings  │
├──────────────────────────────────────────┤
│ Score       Wave       Lives       Pause │
│                                          │
│           APPROACHING TARGETS            │
│                                          │
│              GAMEPLAY AREA               │
│                                          │
│                 SPACESHIP                │
│                                          │
├──────────────────────────────────────────┤
│             Typing interface             │
│ WPM        Accuracy        Combo         │
└──────────────────────────────────────────┘
```

This is a structural reference, not a fixed visual template.

The gameplay area must occupy the majority of the usable screen.

Required HUD information:

- Score.
- Current wave.
- Lives.
- Wave progress.
- WPM.
- Accuracy.
- Combo.
- Elapsed active gameplay time.

Keep secondary information visually subordinate.

## 6.4 Pause menu

Opening the pause menu must freeze gameplay correctly.

Provide:

- Resume.
- Restart.
- Settings.
- Return home.

Confirm destructive actions when an active session would be lost.

The pause menu may use a refined Liquid Glass surface.

## 6.5 Results screen

Display:

- Final score.
- Highest wave.
- Targets destroyed.
- Correct characters.
- Incorrect characters.
- Accuracy.
- Average WPM.
- Peak WPM.
- Active gameplay duration.
- Personal best comparison.
- Play again.
- Change mode.
- Return home.

Use real session statistics.

Never fabricate results.

---

# 07. CORE GAMEPLAY LOOP

The game must operate continuously and predictably.

Core sequence:

```text
Initialize session
        ↓
Start wave
        ↓
Spawn targets
        ↓
Move targets toward danger boundary
        ↓
Receive player input
        ↓
Acquire or update target lock
        ↓
Validate typed character
        ↓
Trigger combat feedback
        ↓
Complete target
        ↓
Award score and update statistics
        ↓
Continue spawning
        ↓
Complete wave
        ↓
Start next wave
```

If a target reaches the danger boundary, deduct one life.

If lives reach zero, end the session.

Gameplay must never wait for:

- Speech synthesis.
- Audio playback.
- Projectile animation.
- Particle effects.
- Analytics requests.
- Network requests.
- React UI transitions.

All nonessential side effects must be asynchronous and isolated from the core simulation.

---

# 08. GAME ENGINE ARCHITECTURE

Prefer retaining Phaser 3 if the existing implementation can be made reliable.

Use a custom Canvas-based engine only if the audit demonstrates a meaningful technical advantage.

Do not maintain two competing game engines.

The engine must have a single authoritative simulation state.

React should manage application interfaces.

The game engine should manage:

- Simulation time.
- Target movement.
- Target lifecycle.
- Spawning.
- Collision.
- Combat.
- Wave progression.
- Game rules.

Do not use React component state to update every moving object on every frame.

Use a fixed simulation timestep or a properly controlled delta-time system.

Prevent:

- Duplicate animation loops.
- Unbounded frame deltas.
- Multiple simultaneous game instances.
- Stale scene references.
- Duplicate event subscriptions.
- Uncontrolled timers.

Use deterministic, seedable random generation in automated tests.

The engine must be testable independently from visual rendering.

---

# 09. GAME STATE MACHINE

Implement explicit game states.

```text
BOOT
MENU
READY
COUNTDOWN
PLAYING
PAUSED
WAVE_TRANSITION
GAME_OVER
RESULTS
DESTROYED
```

Define permitted transitions.

Examples:

```text
READY → COUNTDOWN → PLAYING
PLAYING → PAUSED → PLAYING
PLAYING → WAVE_TRANSITION → PLAYING
PLAYING → GAME_OVER → RESULTS
RESULTS → READY
```

Reject invalid transitions.

Pause must preserve:

- Target positions.
- Remaining lives.
- Target lock.
- Input progress.
- Wave progress.
- Simulation time.
- Spawn schedule.

Restart must reset all session-specific state.

Navigating away must dispose of the engine and its resources.

The application must not rely on refreshing the page to recover from ordinary game-state transitions.

---

# 10. TARGET LIFECYCLE

Each target must have a unique identifier.

Recommended model:

```ts
interface Target {
  id: string;
  displayText: string;
  normalizedText: string;
  graphemes: string[];
  language: "en" | "fa-AF";
  position: { x: number; y: number };
  velocity: { x: number; y: number };
  progress: number;
  state: TargetState;
  difficulty: number;
  spawnedAt: number;
}
```

Target states:

```text
SPAWNING
ACTIVE
LOCKED
COMPLETED
DESTROYING
DESTROYED
MISSED
```

Each target may be completed or missed only once.

A completed target must immediately become non-collidable.

A destruction animation must not delay score updates or target availability.

Duplicate completion events must never award duplicate points.

Remove expired targets and their associated rendering resources.

---

# 11. TYPING AND TARGET ACQUISITION SYSTEM

This is a critical requirement.

Replace any existing unreliable input or target-matching implementation.

## 11.1 Character-by-character gameplay

The game must respond immediately to correctly typed characters.

Do not require the player to type an entire word and press Enter.

Default behavior:

- First valid input begins target acquisition.
- Subsequent input advances target progress.
- Correct characters trigger visual feedback.
- Incorrect characters trigger subtle error feedback.
- Completing the final required character destroys the target automatically.

## 11.2 Multiple active targets

The player must be able to acquire any visible active target.

Example:

```text
space
speed
star
```

Typing `s` creates three valid candidates.

Typing `sp` narrows the candidates to `space` and `speed`.

Typing `spe` identifies `speed`.

The system must support ambiguous prefixes without randomly locking the player onto an unintended target.

Required algorithm:

1. Maintain a normalized input prefix.
2. Identify active targets matching that prefix.
3. Highlight eligible candidates.
4. Lock onto a target when the prefix becomes unambiguous.
5. Continue validating against the locked target.
6. Complete the target when all required graphemes are matched.
7. Reset acquisition state.
8. Immediately accept input for the next target.

When multiple targets have identical complete text, resolve the match deterministically using danger proximity, then spawn order.

Avoid spawning identical targets or strict prefix conflicts simultaneously where practical.

If one complete target is also a prefix of another, use an explicit deterministic resolution policy. Prefer preventing these conflicts at spawn time.

## 11.3 Incorrect input

Incorrect input must:

- Increment incorrect-character statistics.
- Trigger brief error feedback.
- Reset the relevant combo according to game rules.
- Preserve valid typing progress.
- Never award points.
- Never freeze gameplay.
- Never remove a life directly.

An incorrect character should not permanently contaminate the accepted input prefix.

The player must be able to continue typing the expected character.

## 11.4 Backspace and cancellation

Support:

- Backspace to remove the most recently accepted grapheme.
- Recalculation of candidate targets.
- Explicit cancellation of the current target lock.
- Recovery when the locked target is missed.

Provide an accessible mobile equivalent for target cancellation.

Backspace must not generate negative statistics.

## 11.5 Input focus

Use a real HTML input or textarea.

Do not rely exclusively on Phaser keyboard events.

The typing surface must:

- Support physical keyboards.
- Support mobile virtual keyboards.
- Support Dari keyboard layouts.
- Support Unicode input.
- Remain accessible.
- Preserve focus during normal gameplay.
- Restore focus after appropriate menu interactions.

Do not force focus while the user is interacting with settings or accessibility controls.

Handle:

- `beforeinput`.
- `input`.
- `compositionstart`.
- `compositionupdate`.
- `compositionend`.
- Relevant keyboard events.

Prevent duplicate processing between keyboard and input events.

Disable unwanted autocorrect, capitalization and spelling assistance where browser support allows.

Do not use deprecated key-code-based validation.

Handle paste and bulk input explicitly. Disable pasted text from awarding competitive gameplay points, while preserving legitimate IME and accessibility input.

## 11.6 Input latency

Correct input should produce visible feedback by the next practical rendered frame.

Target completion must not wait for network operations or animations.

Rapid typing must not lose characters.

---

# 12. GAME MODES

Implement three fully independent, tested gameplay modes.

All three modes must support both Dari and English.

## 12.1 Letter Strike

Individual letters approach the player.

Features:

- Multiple active letter targets.
- Immediate matching.
- Immediate destruction.
- Gradual introduction of more difficult characters.
- Language-specific letter datasets.
- Progressive spawn frequency.

Test all required Dari letters.

Do not treat JavaScript UTF-16 indices as visible characters.

## 12.2 Word Strike

Multiple moving words approach the player.

Features:

- Prefix-based target acquisition.
- Character-by-character validation.
- Live typing progress.
- Automatic target completion.
- Increasing word complexity.
- Increasing movement speed.
- Multiple simultaneous targets.

The player must be able to destroy consecutive targets without pressing Enter or manually resetting the input.

The game must not stop after the first word.

## 12.3 Sentence Strike

Sentence mode must have dedicated gameplay balancing.

It must not simply reuse Word Strike with longer strings.

Required behavior:

- Full sentence validation.
- Correct space handling.
- Correct punctuation handling.
- Natural Dari sentence rendering.
- Continuous progress across multiple words.
- No input reset at individual word boundaries.
- Clear sentence progress.
- Longer available completion time.
- Responsive sentence presentation.

Example English target:

```text
Practice makes progress.
```

Example Dari target:

```text
من هر روز کتاب می‌خوانم.
```

Typing the first word must not complete the sentence.

Only completion of the entire required sentence should destroy the target.

Display the active sentence in a dedicated readable targeting area when necessary, while maintaining its association with the moving enemy.

On small screens, use one primary sentence target at a time.

Increase sentence complexity gradually.

Never create an unreadable battlefield filled with overlapping long sentences.

---

# 13. DARI-FIRST LANGUAGE SUPPORT

Dari is a primary product requirement, not an optional translation.

Use:

```text
Dari: fa-AF
English: en
```

Use `prs-AF` when appropriate for compatible speech services.

Player-facing language names:

```text
دری
English
```

Do not label Dari as Farsi or Iranian Persian in the player-facing interface.

## 13.1 Localization

Localize:

- Navigation.
- Buttons.
- Settings.
- Instructions.
- Error messages.
- Game modes.
- Results.
- Accessibility labels.
- Empty states.
- Speech notifications.

Use centralized translation dictionaries.

Do not scatter hardcoded translated strings throughout components.

Example mode labels:

- حروف
- واژه‌ها
- جمله‌ها

Use natural Afghan Dari terminology.

Have the content reviewed by a competent Dari speaker before claiming linguistic validation.

## 13.2 RTL

When Dari is selected:

```html
<html lang="fa-AF" dir="rtl">
```

English uses LTR.

Support mixed-direction content with proper directional isolation.

Use CSS logical properties.

Do not reverse strings manually.

Do not mirror the entire game canvas.

Gameplay coordinates and physical movement should remain independent of interface direction.

## 13.3 Unicode normalization

Create one authoritative text-normalization module.

Requirements:

- Unicode NFC normalization.
- Arabic kaf and Persian kaf compatibility.
- Arabic yeh and Persian yeh compatibility.
- Controlled whitespace normalization.
- Explicit punctuation policy.
- Explicit ZWNJ policy.
- Grapheme-aware segmentation.

Use `Intl.Segmenter` where supported and a tested fallback where necessary.

Preserve the original display text separately from normalized matching text.

Do not aggressively remove characters in ways that change meaning.

Test:

```text
ک / ك
ی / ي
می‌روم
می روم
آ
ء
ؤ
ئ
```

Allow approved ZWNJ variants where linguistically appropriate, but do not globally treat every space, ZWNJ and missing separator as interchangeable.

Support Dari punctuation:

```text
، ؛ ؟ .
```

Support Persian and Latin numerals according to the documented matching policy.

## 13.4 Text rendering

Dari text must render with correct contextual shaping.

Do not split every Dari letter into an isolated visual span if doing so breaks joining behavior.

Use shaping-preserving highlighting techniques.

If Phaser text rendering cannot reliably satisfy the requirements, implement synchronized HTML target labels or another verified rendering approach.

Test real rendering, not merely string equality.

---

# 14. LANGUAGE DATASETS

Use local, validated datasets.

Core gameplay must not depend on an external API or AI-generated content at runtime.

Minimum release datasets per language:

- Complete supported letter inventory.
- 500 unique words.
- 150 unique sentences.

Organize content into difficulty categories:

```text
beginner
intermediate
advanced
expert
```

Dari datasets must include natural Afghan vocabulary.

Examples:

```text
کتاب
مکتب
شاگرد
استاد
دانشگاه
پوهنتون
موتر
شفاخانه
دوستی
آموزش
```

Example sentences:

```text
امروز هوا بسیار خوب است.
شاگردان به مکتب می‌روند.
من هر روز کتاب می‌خوانم.
ما برای آیندهٔ بهتر تلاش می‌کنیم.
```

These are illustrative entries, not the complete dataset.

Requirements:

- No accidental duplicates.
- No empty strings.
- No malformed Unicode.
- No offensive or inappropriate content.
- No mechanical translation of the English dataset.
- Appropriate vocabulary progression.
- Natural sentence structure.
- Valid difficulty metadata.

Create automated dataset validation.

Document the origin and licensing of externally sourced content.

---

# 15. SPACESHIP AND COMBAT DESIGN

Create an original TypeStrike spaceship.

It should be visually distinctive and professionally designed.

Use original or appropriately licensed assets.

Required effects:

- Subtle idle movement.
- Engine glow.
- Cannon activation.
- Directional firing.
- Energy projectiles.
- Target hit feedback.
- Destruction particles.
- Life-loss feedback.

Correct characters should produce lightweight combat feedback.

Completing a target should produce a more satisfying destruction effect.

The spaceship should visually aim toward the selected target.

Do not make the player wait for the spaceship to rotate or fire before accepting more input.

Avoid excessive screen shake.

Provide reduced-motion alternatives.

---

# 16. TARGET MOVEMENT AND SPAWNING

Targets should enter from appropriate positions and approach a clearly defined danger boundary.

Implement:

- Smooth delta-time-based movement.
- Responsive spawn regions.
- Target size measurement.
- Collision-safe initial placement.
- Lane or spatial separation.
- Readability-aware positioning.
- Maximum active-target limits.
- Predictable difficulty scaling.

Do not spawn targets outside readable bounds.

Do not allow targets to overlap excessively.

Longer text must receive more horizontal space and appropriate travel time.

Calculate sentence difficulty using grapheme count and expected typing time.

If no valid spawn position exists, defer spawning rather than freezing the game or creating overlapping targets.

---

# 17. WAVE AND DIFFICULTY SYSTEM

Implement endless progressive waves.

There must be no artificial maximum wave number.

Initial tuning:

| Wave | Word quota | Maximum active words |
|---|---:|---:|
| 1 | 6 | 2 |
| 2 | 8 | 2 |
| 3 | 10 | 3 |
| 4 | 12 | 3 |
| 5 | 14 | 4 |
| 6+ | Progressive | Device-aware cap |

Use separate balancing configurations for letters, words and sentences.

Difficulty may increase through:

- Movement speed.
- Spawn frequency.
- Active target count.
- Text length.
- Vocabulary complexity.
- Punctuation complexity.

Do not increase all difficulty parameters aggressively at the same time.

Apply reasonable upper bounds to speed and simultaneous targets.

The wave number may increase indefinitely, but the game must remain technically stable.

Wave completion rules:

1. Spawn the configured wave quota.
2. Track completed and missed targets.
3. Resolve every target.
4. Award the wave completion bonus if the player survives.
5. Show a brief nonblocking transition.
6. Begin the next wave.

Do not leave the game waiting indefinitely for a target that no longer exists.

---

# 18. LIVES AND GAME OVER

Each new session begins with three lives.

Rules:

- One missed target deducts one life.
- Incorrect typing does not directly deduct lives.
- Each target can deduct a life only once.
- Completed targets cannot cause collisions.
- Lives cannot become negative.
- Zero lives immediately ends gameplay.

On game over:

- Stop spawning.
- Stop simulation.
- Disable gameplay input processing.
- Finalize statistics.
- Cancel obsolete audio and speech.
- Display results.

Restart must create a clean session without duplicate listeners, timers or game instances.

---

# 19. SCORING AND STATISTICS

Create one authoritative scoring system.

Initial scoring:

| Action | Points |
|---|---:|
| Letter completed | 10 |
| Word completed | 100 |
| Sentence completed | 250 |
| Wave completed | 300 |

Additional bonuses may include:

- Text complexity.
- Accuracy.
- Combo.
- Difficulty.

All bonuses must be documented and bounded.

Do not award score twice for a target.

## Combo

- Consecutive successful targets increase combo.
- Incorrect input or missed targets reset combo.
- Apply a configurable, capped multiplier.
- Display combo without distracting from typing.

## WPM

Use the conventional five-character word definition.

```text
WPM = (correct character attempts / 5)
      ÷ active gameplay minutes
```

Document that grapheme clusters are used as the character unit.

Exclude paused time and wave-transition time.

Use a defined rolling measurement window for live and peak WPM.

Avoid unstable peak WPM values during the first few seconds.

## Accuracy

```text
Accuracy = correct character attempts
           ÷ total character attempts × 100
```

Exclude navigation keys, backspace and noncommitted composition events.

Incorrect attempts remain recorded even when corrected.

Handle zero-input sessions without NaN or Infinity.

Track:

- Correct attempts.
- Incorrect attempts.
- Targets completed.
- Targets missed.
- Average WPM.
- Peak WPM.
- Accuracy.
- Highest wave.
- Highest combo.
- Active session duration.

---

# 20. AUDIO AND TEXT-TO-SPEECH

Create independent audio and speech systems.

## Sound effects

Provide:

- Correct typing feedback.
- Incorrect typing feedback.
- Projectile sound.
- Target destruction.
- Life loss.
- Wave completion.
- Game over.
- Subtle interface feedback.

Use appropriately licensed or original audio.

Unlock audio after user interaction.

Provide independent volume and mute controls.

## Speech

Read completed targets aloud when speech is enabled and a compatible voice is available.

Use the browser Web Speech API as the initial provider.

Voice preference:

English:

```text
en-US
en-GB
Other suitable English voices
```

Dari:

```text
prs-AF
fa-AF
fa-IR as an explicitly identified fallback
```

Never use an unrelated English voice to pronounce Dari.

A Persian fallback must not be represented as a native Dari voice.

Implement:

- Voice discovery.
- `voiceschanged` handling.
- Voice selection.
- Speech rate.
- Speech volume.
- Bounded speech queue.
- Stale utterance cancellation.
- Error handling.

Speech must never block the game loop.

If targets are completed faster than they can be spoken, discard stale queued speech according to a documented policy.

If a compatible voice is unavailable, display a clear localized message and allow gameplay to continue.

Keep the speech provider replaceable for future native Dari TTS integration.

---

# 21. RESPONSIVE DESIGN

Support:

- Small mobile devices.
- Large mobile devices.
- Tablets.
- Laptops.
- Desktop monitors.
- Portrait and landscape orientations.

Test at minimum:

```text
320 × 568
390 × 844
768 × 1024
1024 × 768
1440 × 900
1920 × 1080
```

## Desktop

- Large central playfield.
- Compact HUD.
- Optional side advertisement slots.
- No unnecessary sidebars.
- Comfortable keyboard interaction.

## Mobile

Mobile must be a first-class experience.

Requirements:

- Real virtual keyboard support.
- Input remains visible when keyboard opens.
- Playfield adapts to available viewport.
- No accidental horizontal scrolling.
- No clipped targets.
- No inaccessible controls.
- Appropriate safe-area handling.
- Reduced simultaneous target counts when necessary.
- Readable sentence presentation.

Use dynamic viewport units and Visual Viewport information where appropriate.

Do not resize or recreate the entire game instance on every keyboard-related viewport change.

Touch controls should generally be at least 44 × 44 CSS pixels.

---

# 22. SETTINGS

Provide a consistent settings experience.

Required controls:

- Interface language.
- Gameplay language.
- Game mode.
- Starting difficulty.
- Sound effects.
- Sound volume.
- Speech.
- Speech voice.
- Speech rate.
- Speech volume.
- Reduced motion.
- Visual effects quality.
- Restart.
- Reset local statistics.

Language and mode changes that invalidate an active session must require confirmation.

Settings must persist locally.

Opening settings during gameplay must pause the simulation.

---

# 23. LOCAL PLAYER STATISTICS

Public players must not require accounts.

Use versioned LocalStorage data for:

- Language preferences.
- Game mode.
- Difficulty.
- Audio settings.
- Visual settings.
- Highest scores.
- Highest waves.
- Best WPM.
- Personal accuracy records.
- Recent session history.

Separate records by language and game mode.

Validate stored data before use.

Handle:

- Corrupted data.
- Storage quota errors.
- Disabled storage.
- Schema migrations.
- Missing preferences.

Limit retained session history to a reasonable size.

Provide a reset option with confirmation.

---

# 24. ADVERTISEMENT ARCHITECTURE

Advertising is a future monetization feature.

Do not integrate live advertisements during this release.

Create reusable advertisement placement components.

Supported placements:

- Desktop left.
- Desktop right.
- Bottom banner.
- Non-game content pages.

Advertisement infrastructure must:

- Never interrupt gameplay.
- Never cover typing controls.
- Never introduce unexpected layout shifts.
- Never consume essential mobile gameplay space.
- Remain independent from the game engine.

Hide inactive advertisement placeholders from the public interface by default.

Do not display empty boxes labeled Advertisement throughout the finished game.

---

# 25. BACKEND ARCHITECTURE

Do not introduce a backend dependency into the core gameplay loop.

The public game must remain playable without a database connection.

Backend responsibilities should be limited to justified server-side features, such as:

- Analytics.
- Owner authentication.
- Admin dashboard.
- Future configuration management.
- Future monetization integrations.

Do not add unnecessary microservices.

Prefer existing stable infrastructure where appropriate.

If backend functionality requires reconstruction, document the reason and migration strategy.

Use:

- Server-side validation.
- Environment variables.
- Secure secret management.
- Appropriate rate limiting.
- Structured error handling.
- Minimal data collection.

Never expose administrative credentials or secrets to the browser.

---

# 26. ANALYTICS

Implement a privacy-conscious analytics abstraction.

Supported events:

```text
page_view
game_started
game_completed
game_abandoned
mode_selected
language_selected
wave_completed
settings_changed
```

Useful aggregate metrics:

- Game sessions.
- Completion rate.
- Session duration.
- Mode popularity.
- Language popularity.
- Average wave reached.
- Device category.

Never collect:

- Raw keystrokes.
- Actual player-entered text.
- Unnecessary personal information.
- Sensitive device information.

Analytics must not block gameplay.

Handle failed requests without disrupting the user.

Do not fabricate analytics data.

---

# 27. PRIVATE ADMIN DASHBOARD

Retain or reconstruct the private `/admin` dashboard.

Public users must not have signup or login requirements.

The admin dashboard must have proper server-side authentication and authorization.

Protect both:

- Admin pages.
- Administrative API endpoints.

Do not rely on client-side route protection.

Do not use hardcoded frontend passwords.

Dashboard metrics may include:

- Page views.
- Visitors where supported.
- Game sessions.
- Completed sessions.
- Average session duration.
- Dari versus English usage.
- Game mode distribution.
- Average waves reached.
- Device categories.
- Advertisement metrics when available.

Display real data only.

If no analytics provider is configured, show a professional empty state.

Do not expose unprotected admin functionality while authentication remains unconfigured.

---

# 28. TECHNOLOGY STACK

Preferred stack:

| Technology | Responsibility |
|---|---|
| Next.js App Router | Application framework |
| React | Application UI |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Glisse | Selected Liquid Glass controls |
| Phaser 3 | Game rendering and simulation integration |
| Zustand | Shared application state |
| Framer Motion | Non-game UI transitions |
| Web Audio API | Audio effects |
| Web Speech API | Speech synthesis |
| LocalStorage | Local preferences and records |
| Vitest | Unit and integration testing |
| Playwright | Browser testing |

Use compatible stable versions.

Do not blindly upgrade every dependency.

Avoid introducing libraries that duplicate existing responsibilities.

Load browser-only game code on the client.

Prevent SSR and hydration errors.

---

# 29. PROJECT ARCHITECTURE

Recommended structure:

```text
typestrike/
├── DESIGN.md
├── AGENTS.md
├── requirements.md
├── README.md
├── docs/
│   ├── AUDIT.md
│   ├── ARCHITECTURE.md
│   ├── GAMEPLAY.md
│   ├── LANGUAGE.md
│   └── TEST_REPORT.md
├── public/
│   ├── fonts/
│   ├── assets/
│   │   ├── ships/
│   │   ├── effects/
│   │   └── backgrounds/
│   └── audio/
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── game/
│   │   ├── about/
│   │   ├── admin/
│   │   └── api/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── game/
│   │   ├── settings/
│   │   └── admin/
│   ├── game/
│   │   ├── core/
│   │   ├── engine/
│   │   ├── rendering/
│   │   ├── input/
│   │   ├── targeting/
│   │   ├── combat/
│   │   ├── modes/
│   │   ├── waves/
│   │   ├── scoring/
│   │   ├── audio/
│   │   └── speech/
│   ├── data/
│   │   ├── en/
│   │   └── fa-AF/
│   ├── i18n/
│   ├── hooks/
│   ├── stores/
│   ├── services/
│   ├── server/
│   ├── styles/
│   ├── types/
│   └── utils/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
└── .env.example
```

Adapt the structure to the actual project.

Do not create unnecessary empty abstractions.

Keep game rules, rendering, input, application state and backend services clearly separated.

---

# 30. PERFORMANCE AND STABILITY

Performance is a release requirement.

Targets:

- Smooth 60 FPS on capable devices.
- Graceful degradation toward 30 FPS on weaker devices.
- Responsive typing during visual effects.
- No unbounded memory growth.
- No duplicated simulation loops.
- No recurring unhandled exceptions.

Implement:

- Object pooling where beneficial.
- Bounded particle counts.
- Adaptive visual quality.
- Efficient text rendering.
- Device-pixel-ratio limits where necessary.
- Lazy loading.
- Optimized fonts.
- Asset preloading.
- Resource cleanup.
- Throttled HUD updates.
- Efficient React subscriptions.

Pause gameplay when the page becomes hidden.

On return, require a predictable resume action or clearly documented resume behavior.

Do not allow background-tab timing changes to cause instant collisions or lost lives.

Core gameplay must continue after initial loading even if the network becomes unavailable.

---

# 31. ACCESSIBILITY

Target WCAG 2.2 AA for applicable interface components.

Implement:

- Semantic HTML.
- Accessible buttons.
- Keyboard navigation.
- Visible focus indicators.
- Proper form labels.
- Sufficient contrast.
- Screen-reader-compatible menus.
- Accessible dialogs.
- Reduced-motion support.
- Non-color-only feedback.
- Clear localized error messages.

Provide accessible instructions explaining the real-time gameplay mechanics.

Do not claim full accessibility of the real-time game without appropriate testing.

Avoid flashing effects that could create accessibility risks.

---

# 32. TESTING REQUIREMENTS

The project must not be considered complete because the development server starts.

## 32.1 Unit tests

Test:

- Unicode normalization.
- Grapheme segmentation.
- English matching.
- Dari matching.
- Ambiguous prefixes.
- Duplicate targets.
- Target locking.
- Target cancellation.
- Incorrect input recovery.
- Backspace.
- Sentence spaces.
- Sentence punctuation.
- ZWNJ.
- Scoring.
- Combo.
- WPM.
- Accuracy.
- Lives.
- Wave progression.
- State transitions.
- Voice selection.
- Dataset validation.

## 32.2 Integration tests

Test:

- Input-to-engine communication.
- Target completion events.
- Collision and life management.
- Wave transitions.
- Pause/resume.
- Restart.
- Engine destruction.
- Audio failure isolation.
- Speech failure isolation.
- Analytics failure isolation.
- LocalStorage migration.

## 32.3 Browser tests

Use Playwright.

Test all six language-mode combinations:

| Language | Letters | Words | Sentences |
|---|---|---|---|
| Dari | Required | Required | Required |
| English | Required | Required | Required |

For each combination:

- Start a session.
- Complete multiple consecutive targets.
- Enter incorrect characters.
- Recover from incorrect input.
- Complete a wave.
- Pause.
- Resume.
- Lose a life.
- Restart.
- Verify results.

Test Chromium, Firefox and WebKit where supported.

## 32.4 Regression tests for existing failures

Create explicit tests proving:

- The game does not stop after one word.
- The game does not stop after the first sentence word.
- Multiple targets can be acquired correctly.
- Rapid typing does not lose input.
- Incorrect input does not permanently block progress.
- Sentence spaces are accepted.
- Sentence punctuation is accepted.
- Dari characters are accepted.
- Target completion does not trigger duplicate scoring.
- Wave progression never waits for destroyed targets.
- Speech failure does not freeze gameplay.
- Restart does not duplicate game instances.

## 32.5 Stress testing

Perform:

- At least 30 minutes of continuous automated gameplay simulation.
- At least 100 consecutive target completions.
- At least 20 consecutive restarts.
- Repeated pause/resume cycles.
- Repeated language and mode changes.
- Repeated viewport resizing.
- Background-tab and visibility transitions.
- Audio and speech failure scenarios.

Verify that:

- Target counts remain bounded.
- Timers remain bounded.
- Event subscriptions do not accumulate.
- Memory usage does not exhibit sustained unbounded growth.
- Gameplay remains responsive.

## 32.6 Manual testing

Perform actual interactive gameplay.

Test:

- Real Dari keyboard input.
- Real English keyboard input.
- Mobile virtual keyboards.
- RTL rendering.
- Mixed-direction text.
- Mobile sentence gameplay.
- Visual quality.
- Audio quality.
- Interaction responsiveness.

Do not represent browser emulation as physical-device testing.

Document any devices or platforms that could not be tested.

---

# 33. VISUAL QUALITY ASSURANCE

Capture screenshots of the finished application.

Required screens:

- Home page.
- Game setup.
- Active Letter Strike.
- Active Word Strike.
- Active Sentence Strike.
- Dari gameplay.
- English gameplay.
- Pause menu.
- Settings.
- Results.
- Admin dashboard.
- Mobile gameplay with keyboard visible.

Review against:

- DESIGN.md.
- Glisse design principles.
- Selected professional design references.
- UI UX Pro Max checklist.
- Responsive requirements.
- Accessibility requirements.

Reject any screen that appears generic, inconsistent, overcrowded or visually unfinished.

Do not use screenshots as a substitute for functional testing.

---

# 34. IMPLEMENTATION PHASES

## Phase 1 — Audit

- Inspect repository.
- Reproduce bugs.
- Identify root causes.
- Document architectural decisions.
- Establish regression tests.

## Phase 2 — Design foundation

- Study mandatory references.
- Activate design skills.
- Create DESIGN.md.
- Establish brand identity.
- Define reusable components.
- Design desktop and mobile experiences.

## Phase 3 — Core gameplay reconstruction

- Fix or replace engine architecture.
- Implement state machine.
- Implement target lifecycle.
- Implement reliable input processing.
- Implement target acquisition.
- Implement movement and collision.
- Establish deterministic tests.

## Phase 4 — Language and game modes

- Implement all three modes.
- Implement Dari and English localization.
- Implement Unicode-safe validation.
- Implement RTL.
- Expand and validate datasets.

## Phase 5 — Gameplay polish

- Design original spaceship.
- Implement combat effects.
- Implement scoring.
- Implement waves.
- Implement audio.
- Implement speech.
- Tune difficulty.

## Phase 6 — Complete UI/UX

- Rebuild home page.
- Rebuild game screen.
- Rebuild settings.
- Rebuild pause menu.
- Rebuild results.
- Implement responsive behavior.
- Integrate appropriate Liquid Glass components.

## Phase 7 — Business infrastructure

- Local statistics.
- Advertisement architecture.
- Analytics.
- Protected admin dashboard.

## Phase 8 — Verification

- Run type checks.
- Run linting.
- Run unit tests.
- Run integration tests.
- Run browser tests.
- Run stress tests.
- Conduct manual gameplay testing.
- Conduct visual review.
- Fix confirmed defects.

## Phase 9 — Delivery

- Production build.
- Documentation.
- Test report.
- Deployment instructions.
- Known limitations.

Do not skip unfinished phases.

---

# 35. DEFINITION OF DONE

The release is complete only when the following conditions are verified.

## Gameplay

- [ ] Letter Strike works in both languages.
- [ ] Word Strike works in both languages.
- [ ] Sentence Strike works in both languages.
- [ ] Multiple consecutive targets can be completed.
- [ ] Character-by-character feedback works.
- [ ] Target acquisition is deterministic.
- [ ] Incorrect input recovery works.
- [ ] No known reproducible gameplay freezes.
- [ ] Waves progress correctly.
- [ ] Lives work correctly.
- [ ] Game over works.
- [ ] Restart works reliably.
- [ ] Pause and resume preserve state.

## Dari

- [ ] Natural Dari localization.
- [ ] Correct RTL layout.
- [ ] Correct contextual letter shaping.
- [ ] Unicode-safe matching.
- [ ] Real Dari keyboard input.
- [ ] Sentence spaces and punctuation.
- [ ] ZWNJ handling.
- [ ] Validated language datasets.
- [ ] Honest speech availability reporting.

## Design

- [ ] Original TypeStrike visual identity.
- [ ] Documented DESIGN.md.
- [ ] Mandatory references studied.
- [ ] Appropriate Glisse integration.
- [ ] Professional gameplay interface.
- [ ] Consistent typography.
- [ ] Consistent spacing.
- [ ] Responsive desktop and mobile layouts.
- [ ] Reduced-motion support.
- [ ] No generic template appearance.

## Engineering

- [ ] Production build succeeds.
- [ ] Type checking passes.
- [ ] Linting passes.
- [ ] Unit tests pass.
- [ ] Integration tests pass.
- [ ] Browser tests pass.
- [ ] Stress tests pass.
- [ ] No known critical memory leaks.
- [ ] No recurring uncaught exceptions.
- [ ] No duplicate game loops.
- [ ] Documentation is complete.

## Business

- [ ] No public account requirement.
- [ ] Local player records work.
- [ ] Advertisement architecture exists.
- [ ] Analytics abstraction works.
- [ ] Admin access is protected.
- [ ] No fabricated analytics.

---

# 36. MANDATORY AGENT BEHAVIOR

You must:

1. Read this entire specification before implementation.
2. Inspect the existing repository.
3. Reproduce the reported bugs.
4. Identify root causes before applying fixes.
5. Study all mandatory references.
6. Create the TypeStrike design system.
7. Implement real functionality.
8. Preserve stable functionality where appropriate.
9. Replace fundamentally broken architecture where necessary.
10. Treat Dari support as a primary requirement.
11. Test every game mode independently.
12. Test actual gameplay rather than only screenshots.
13. Fix regressions before moving forward.
14. Document major technical decisions.
15. Avoid unnecessary dependencies.
16. Avoid fake data and unfinished placeholder functionality.
17. Avoid suppressing errors instead of fixing them.
18. Avoid weakening or deleting tests merely to make them pass.
19. Report unavailable tools, credentials and testing environments.
20. Continue implementation until the release criteria are satisfied or explicitly documented blockers prevent completion.

Do not respond with only a development plan.

Do not stop after creating DESIGN.md.

Do not stop after redesigning the interface.

Do not stop after fixing one gameplay mode.

Do not claim that the application is complete without verification.

---

# 37. FINAL DELIVERY REQUIREMENTS

Provide:

- Executive summary of completed work.
- Confirmed original bugs and root causes.
- Architecture changes.
- Design-system decisions.
- Implemented features.
- Removed or replaced dependencies.
- Final project structure.
- Installation instructions.
- Environment configuration.
- Development commands.
- Production build commands.
- Deployment instructions.
- Automated test results.
- Manual test results.
- Performance measurements.
- Desktop and mobile screenshots.
- Known limitations.
- Remaining blockers, if any.

Include a requirement-by-requirement completion report.

Distinguish:

```text
IMPLEMENTED AND VERIFIED
IMPLEMENTED BUT NOT FULLY VERIFIED
BLOCKED
NOT IMPLEMENTED
```

Do not classify untested functionality as verified.

---

# FINAL PRODUCT STANDARD

TypeStrike must become a polished, responsive, reliable and distinctive bilingual arcade typing game.

It must deliver:

- The responsiveness and gameplay satisfaction associated with ZType.
- The refined interface materials associated with Glisse.
- The visual consistency of professional documented design systems.
- Native-quality Dari typing support.
- Reliable English typing support.
- Maintainable software architecture.
- Verified production-level functionality.

TypeStrike must not feel like an AI-generated prototype.

It must feel like a real game that users would voluntarily return to play.

Build the product. Test the product. Fix the product. Deliver the product.