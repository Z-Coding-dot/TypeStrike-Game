"use client";

import { Play, Trophy } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import { useStatsStore } from "@/stores/statsStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { LaunchLoader } from "./LaunchLoader";
import { Orbit } from "./Orbit";

export function GameMenu({ onStart, ready, error }: {onStart: () => void; ready: boolean; error: string | null}) {
  const { t, language } = useI18n();
  const key = useSettingsStore(s => s.language + "/progressive");
  const score = useStatsStore(s => s.records?.[key]?.score);
  const stages = language === "fa-AF"
    ? ["حرف‌ها", "واژه‌ها", "جمله‌ها"]
    : ["Letters", "Words", "Sentences"];
  return (
    <section className="ts-page-container launch setup" data-testid="game-menu">
      <div className="intro">
        <p className="eyeline">{t("quickStart")}</p>
        <h1>{t("gamePageTitle")}</h1>
        <p className="lead">{t("howStep3")}</p>
        <ol className="flight-plan" aria-label={t("quickStart")}>
          {stages.map((stage, i) => (
            <li key={stage}>
              <span>{t("level")} <bdi>{i + 1}</bdi></span>
              <strong>{stage}</strong>
            </li>
          ))}
        </ol>
        <p className="flight-tip">{t("howStep2")}</p>
        <div className="actions">
          <button type="button" onClick={onStart} disabled={!ready} data-testid="start-game" className="ts-btn ts-btn-primary">
            <Play size={18} fill="currentColor" />{t("startGame")}
          </button>
          {score !== undefined && <span className="record"><Trophy size={16}/>{t("highScore")} <bdi>{score}</bdi></span>}
        </div>
        {error && <p role="alert">{t("errorsTitle")} · {error}</p>}
        <noscript>{t("jsRequired")}</noscript>
      </div>
      <div className="launch-preview">{ready || error ? <Orbit /> : <LaunchLoader />}</div>
    </section>
  );
}
