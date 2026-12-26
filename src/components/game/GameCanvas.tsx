"use client";

import { useEffect, type RefObject } from "react";
import { ShieldAlert } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import type { GameRenderer, GameStatus, TargetData } from "@/types/game";
import { Spaceship } from "./Spaceship";
import { Target } from "./Target";
import { focusTypingInput } from "./TypingInput";

interface GameCanvasProps {
  containerRef: RefObject<HTMLDivElement | null>;
  targets: TargetData[];
  status: GameStatus;
  feedback: "idle" | "success" | "error";
  firing: boolean;
  shotCount: number;
  impactCount: number;
  renderer: GameRenderer;
  score: number;
  level: number;
  lives: number;
}

/**
 * Owns the DOM node handed to Phaser. Phaser is the only visible renderer for
 * moving targets; React keeps a screen-reader mirror of the same targets so
 * assistive technology can read them without painting a second copy.
 */
export function GameCanvas({
  containerRef,
  targets,
  status,
  feedback,
  firing,
  shotCount,
  impactCount,
  renderer,
  score,
  level,
  lives,
}: GameCanvasProps) {
  const { t } = useI18n();

  useEffect(() => {
    const viewport = window.visualViewport;
    const stage = containerRef.current?.parentElement;
    if (!viewport || !stage) return;
    const resize = () => stage.style.setProperty("--play-viewport", viewport.height + "px");
    resize();
    viewport.addEventListener("resize", resize);
    return () => viewport.removeEventListener("resize", resize);
  }, [containerRef]);

  const boundaryClass =
    feedback === "error"
      ? "ts-game-stage-error"
      : feedback === "success"
        ? "ts-game-stage-success"
        : "ts-game-stage-idle";

  return (
    <section
      aria-label={t("game")}
      data-testid="game-scene"
      data-status={status}
      data-shot-count={shotCount}
      data-impact-count={impactCount}
      data-renderer={renderer}
      data-score={score}
      data-level={level}
      data-lives={lives}
      onClick={() => {
        if (status === "playing") focusTypingInput(true);
      }}
      className={`ts-game-stage relative h-[clamp(260px,calc(100dvh-250px),900px)] w-full min-w-0 cursor-text overflow-hidden rounded-[var(--radius-lg)] ${boundaryClass}`}
    >
      <div className="ts-game-stage-grid pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

      {/* Phaser mounts its canvas into this container; React never renders into it. */}
      <div
        ref={containerRef}
        className="absolute inset-0 z-[1] min-w-[280px] min-h-[240px]"
        data-testid="phaser-container"
        aria-hidden="true"
      />

      {/* Accessible mirror only. Phaser draws the visible moving targets. */}
      <div className="ts-sr-only" data-testid="target-mirror">
        <ul
          className="ts-target-list"
          aria-label={t("targets")}
          data-testid="target-list"
        >
          {targets.length === 0 ? (
            <li className="ts-target-empty flex items-center gap-2 text-xs text-[var(--text-subtle)]" data-testid="target-list-empty">
              <ShieldAlert className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{status === "menu" ? t("startGame") : t("typeHere")}</span>
            </li>
          ) : (
            targets.map((target) => <Target key={target.id} target={target} />)
          )}
        </ul>
      </div>

      <Spaceship firing={firing} />
    </section>
  );
}
