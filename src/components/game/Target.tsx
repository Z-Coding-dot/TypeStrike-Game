"use client";

import { directionForLanguage } from "@/types/language";
import type { TargetData } from "@/types/game";

interface TargetProps {
  target: TargetData;
}

/**
 * Accessible DOM mirror of a Phaser target. The active word or sentence is
 * highlighted while its per-letter bullets are in flight; sentences wrap
 * instead of being truncated so long text stays readable.
 */
export function Target({ target }: TargetProps) {
  const direction = directionForLanguage(target.language);
  const isSentence = target.kind === "sentence";
  const active = (target.matchedGraphemes ?? 0) > 0 || target.destroying === true;

  return (
    <li
      data-testid="target-item"
      data-kind={target.kind}
      data-target-id={target.id}
      data-matched={target.matchedGraphemes ?? 0}
      data-x={target.x.toFixed(1)}
      data-y={target.y.toFixed(1)}
      dir={direction}
      lang={target.language}
      className={`ts-target-chip max-w-full border px-2.5 py-1 text-xs leading-snug ${
        active
          ? "border-[var(--color-primary)] font-semibold text-[var(--color-primary)]"
          : "border-[var(--border-default)] text-[var(--text-strong)]"
      } ${isSentence ? "whitespace-normal break-words" : "truncate whitespace-nowrap"}`}
    >
      {target.displayText ?? target.text}
    </li>
  );
}
