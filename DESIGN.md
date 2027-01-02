# TypeStrike visual system

TypeStrike helps English and Dari readers practise typing by defending a ship. The interface takes its cues from a flight console. Keep the controls steady and the numbers easy to scan while targets move.

## Identity and composition

The twin strokes form a T in motion. The home screen pairs this mark with the language description above a single headline. Leave room for the horizon and ship below the actions. The game menu uses an orbital illustration alongside a three-step flight plan. Give the player one Start action.

Center the main links in the header between the wordmark and language selector. Keep the dashboard link in the footer. During a run, keep the controls beside the score. The playfield is at most 900px wide. The canvas uses physical coordinates in both directions.

## Color and type

Use #090d25 for the night sky, #131937 for raised surfaces, #2b3354 for dividers and #f1f5f9 for primary text. Peach #ffac86 identifies the main action and score. Mint #97f2dc echoes the ship trails in the mountain scene and marks active links and game readings. Keep artwork and game effects separate from control styling. Use labels and shapes alongside color.

Use Inter for English and Vazirmatn for Dari. Keep Arabic letters joined and limit tighter tracking to English headlines. Isolate keyboard names and numbers in mixed text. Use tabular figures for scores and times. Render keyboard hints as keycaps and use Lucide for action icons.

## Layout and access

Use a 4px spacing scale, 8px control corners and 12px panel corners. Give controls a 44px touch target. Separate individual settings and dashboard readings with rules. Keep the main content within 1160px. Stack guide and setup columns on narrow screens. Mirror reading order for Dari while keeping the logo and media symbols unchanged.

Keep headings, primary actions and navigation visible before hydration. Respect reduced motion. Keep the artwork still. Use short entrance transitions, a loading indicator during initialization and a small shake on incorrect input. Honor the animation toggle and system motion preference.

## Design reference

This project used [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The color, typography and layout choices above are specific to TypeStrike.

## Page structure

Home pairs the full-height scene with an unscored practice area and personal records when available. About uses a vertical lesson path, keyboard reference and launch banner. Settings pairs section links with grouped controls and sound previews. The footer provides quick access to practice, instructions, dashboard and the top of the page.

During route or game initialization, the ship aims at three localized letter keys. Keep this tied to real loading time. With reduced motion or animations disabled, show the same artwork at rest.

## Owner analytics

Use #090d21 for the workspace, #121832 for tables and #2b3354 for separators. Reserve mint for visitor readings and peach for session areas. Keep blur on the drawer backdrop and use translucent control fills with a one-pixel inner highlight. Use tabular figures, shared time axes and labeled changes. Keep wide tables scrollable inside their panels.
