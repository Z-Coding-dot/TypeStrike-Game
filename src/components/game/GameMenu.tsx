"use client";

import { Play, Trophy } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import { useStatsStore } from "@/stores/statsStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { Orbit } from "./Orbit";

export function GameMenu({ onStart, ready, error }: {onStart: () => void; ready: boolean; error: string | null}) {
  const { t } = useI18n();
  const key = useSettingsStore(s => s.language + "/progressive");
  const score = useStatsStore(s => s.records?.[key]?.score);
  return (
    <section className="ts-page-container launch setup" data-testid="game-menu">
      <div className="intro">
        <p className="eyeline">{t("quickStart")}</p>
        <h1>{t("gamePageTitle")}</h1>
        <p className="lead">{t("feature1")} {t("howStep2")} {t("howStep3")}</p>
        <div className="actions">
          <button type="button" onClick={onStart} disabled={!ready} data-testid="start-game" className="ts-btn ts-btn-primary">
            <Play size={18} fill="currentColor" />{ready ? t("startGame") : t("loading")}
          </button>
          {score !== undefined && <span className="record"><Trophy size={16}/>{t("highScore")} {score}</span>}
        </div>
        {error && <p role="alert">{t("errorsTitle")} · {error}</p>}
        <noscript>{t("jsRequired")}</noscript>
      </div>
      <Orbit />
    </section>
  );
}
