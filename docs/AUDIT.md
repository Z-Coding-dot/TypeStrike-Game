# TypeStrike gameplay audit

## Reproductions

- Seed the scene with space, speed and star. Commit s. The original engine selected one target and cleared all other matches. Subsequent input could switch to another word's suffix. The new regression checks all three highlights, narrowing, an incorrect key and two consecutive completions.
- Withhold the Phaser impact callback after typing orbit. The previous score was zero instead of 130 until impact or timeout. Frozen targets and duplicate-text exclusion depended on projectile cleanup. The new engine consumes the target on the final committed character. Projectiles only signal visual and audio events.
- Inspect TargetManager.update between spawns. It moves internal objects without publishing snapshots every frame. GameScene used copied positions from the previous notification. Read the manager's live positions for each render and throttle the DOM mirror to 250 ms between events.
- Type می‌روم one key at a time. Segmenting each commit independently split ی from the join control attached to it. Match normalized strings and count grapheme boundaries across the full prefix. Arabic ك maps to ک, distinct from گ. Persian numerals match ASCII. Ordinary spaces and punctuation are significant. ZWNJ remains significant.
- Browser testing produced ۴ in Letter Strike. The inventory includes digits and separators. Restrict spawns to Unicode letters. Keep the inventory intact for existing consumers.
- The original spawn budget counted kills only, granting replacement spawns on misses. Both outcomes now advance the wave. A third miss ends play.
- Empty ad containers occupied the playfield and emitted impressions. The inactive component now returns null.

These defects do not establish one universal cause for every reported freeze. The original first-word lockup was not independently reproduced on a physical keyboard.

## Architecture

Retain Phaser, Next.js client boundaries, Zustand, local datasets, server proxy and audio adapters. GameEngine owns the accepted prefix, candidate IDs, statistics and session clock. TargetManager owns movement and collision. Phaser draws intact labels with directional progress bars. React handles menus and committed input. The scene can still use Canvas if WebGL is unavailable.

Exact matches take precedence. Among identical matches the greatest y wins, followed by spawn order. New targets cannot steal an existing prefix. Backspace recalculates candidates, Ctrl/Command + Backspace or the release button clears progress. A wrong commit resets combo. Live speed uses the last 15 active seconds with a 5 second minimum denominator. Peak sampling starts after 5 seconds. Results use the full active session. A word earns 100 plus 15 per grapheme beyond three, a sentence 250 plus 10 beyond eight, a letter 10. Combo adds 5 percent per previous success up to 2x. Each surviving wave awards 300.
