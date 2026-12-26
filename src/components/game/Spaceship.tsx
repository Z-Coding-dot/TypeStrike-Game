"use client";



/** Compact DOM representation of the player ship; Phaser draws the live ship. */
export function Spaceship({ firing = false }: { firing?: boolean }) {
  return (
    <div
      className="pointer-events-none absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
      aria-hidden="true"
      data-testid="spaceship"
    >
      <span className={firing ? "h-px w-12 bg-[var(--color-primary)]" : "h-px w-8 bg-[var(--color-primary)] opacity-40"} />
    </div>
  );
}
