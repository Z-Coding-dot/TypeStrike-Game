"use client";

import { useGameStore } from "@/stores/gameStore";
import { formatDuration } from "@/game/utils/gameCalculations";
import { X, Undo2, Keyboard, Pause, Play, Settings2 } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";
import { useI18n } from "@/hooks/useI18n";
import type { GameStatus } from "@/types/game";
import { TYPING_INPUT_ID } from "./TypingInput";

interface GameHUDProps {
  status: GameStatus;
  speechNotice: string | null;
  errorMessage: string | null;
  onSettings: () => void;
  onQuit: () => void;
  onCancel: () => void;
  onPauseToggle: () => void;
}

export function GameHUD({ status, onQuit, onSettings, onCancel, speechNotice, errorMessage, onPauseToggle }: GameHUDProps) {
  const { t } = useI18n();
  const stats = useGameStore(state => state.stats);
  const isPaused = status === "paused";

  return (
    <section
      aria-label={t("gameControls")}
      className="ts-hud w-full"
      data-testid="game-hud"
    >
      <div className="flex min-h-11 items-center justify-between gap-2 px-2 sm:px-3">
        <strong className="ts-numeric text-sm" data-testid="hud-score">
          {t("score")} <bdi>{stats.score}</bdi>
        </strong>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <IconButton type="button" aria-label={t("cancelTarget")} title={t("cancelTarget")}
            onClick={onCancel} disabled={status !== "playing"}>
            <Undo2 size={16} aria-hidden="true" />
          </IconButton>
          <IconButton type="button" aria-label={t("quit")} title={t("quit")}
            data-testid="quit-run" onClick={onQuit} disabled={status !== "playing"}>
            <X size={16} aria-hidden="true" />
          </IconButton>
          <IconButton
            type="button"
            aria-label={t("openKeyboard")}
            title={t("openKeyboard")}
            data-testid="focus-keyboard"
            className="sm:hidden"
            onClick={() => {
              if (typeof document !== "undefined") document.getElementById(TYPING_INPUT_ID)?.focus();
            }}
          >
            <Keyboard className="size-4" aria-hidden="true" />
          </IconButton>
          <IconButton
            type="button"
            onClick={onSettings}
            disabled={status !== "playing"}
            aria-label={t("settings")}
            title={t("settings")}
            data-testid="open-settings"
          >
            <Settings2 className="size-4" aria-hidden="true" />
          </IconButton>
          <IconButton
            type="button"
            aria-label={isPaused ? t("resume") : t("pause")}
            title={isPaused ? t("resume") : t("pause")}
            data-testid="pause-toggle"
            onClick={onPauseToggle}
            disabled={status === "menu" || status === "game-over"}
          >
            {isPaused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
          </IconButton>
        </div>
      </div>

      <dl className="flex flex-wrap justify-between gap-x-3 gap-y-1 px-3 pb-2 text-xs tabular-nums">
        {([
          ["level", stats.level], ["lives", stats.lives], ["wpm", stats.wpm],
          ["accuracy", stats.accuracy + "%"], ["combo", stats.combo], ["time", formatDuration(stats.elapsedMs)],
        ] as const).map(([key, value]) => (
          <div key={key} className="flex gap-1" data-testid={"hud-" + key}>
            <dt>{t(key)}</dt><dd dir="ltr" className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      {speechNotice ? (
        <p role="status" className="ts-hud-notice" data-testid="speech-notice">
          {speechNotice}
        </p>
      ) : null}
      {errorMessage ? (
        <p role="alert" className="ts-hud-notice ts-hud-notice-error" data-testid="game-error">
          {t("errorsTitle")}: {errorMessage}
        </p>
      ) : null}
    </section>
  );
}
