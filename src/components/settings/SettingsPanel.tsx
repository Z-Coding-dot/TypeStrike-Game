"use client";

import { Music2, MessageSquare, RotateCcw, Settings2, Clapperboard, Trash, Volume2, X } from "lucide-react";
import { RunDialog } from "@/components/game/RunDialog";
import { useState, useId, type ReactNode } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/hooks/useI18n";
import { useGameStore } from "@/stores/gameStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useStatsStore } from "@/stores/statsStore";
import { SoundCheck } from "./SoundCheck";
import { LanguageSelector } from "./LanguageSelector";
import { ShieldCheck } from "lucide-react";
import { setMeasurementPreference, useMeasurementPreference } from "@/lib/measurementPreference";

export interface SettingsPanelProps {
  compact?: boolean;
  onClose?: () => void;
  /** Overrides the default restart event (used by the standalone settings page). */
  onRestart?: () => void;
  /** Set false when the surrounding page already provides the heading. */
  showHeader?: boolean;
}

interface ToggleRowProps {
  label: string;
  onText: string;
  offText: string;
  checked: boolean;
  icon: ReactNode;
  testId: string;
  onChange: (checked: boolean) => void;
}

function ToggleRow({ label, onText, offText, checked, icon, testId, onChange }: ToggleRowProps) {
  const labelId = useId();

  return (
    <div className="flex min-h-11 items-center justify-between gap-3 setting-row">
      <span className="flex min-w-0 items-center gap-2 text-sm text-[var(--text-default)]">
        <span aria-hidden="true" className="shrink-0 text-[var(--text-subtle)]">
          {icon}
        </span>
        <span id={labelId} className="min-w-0 break-words">
          {label}
        </span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        data-testid={testId}
        onClick={() => onChange(!checked)}
        className="flex min-h-11 min-w-16 shrink-0 cursor-pointer items-center justify-end gap-2 rounded-md px-1 text-xs text-[var(--text-subtle)] transition-colors duration-200 hover:text-[var(--text-strong)] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <span aria-hidden="true" className="whitespace-nowrap">
          {checked ? onText : offText}
        </span>
        <span
          aria-hidden="true"
          className={[
            "relative block h-6 w-11 shrink-0 rounded-full border transition-colors duration-200",
            checked
              ? "border-[var(--border-accent)] bg-[var(--surface-selected)]"
              : "border-[var(--border-strong)] bg-[var(--surface-hover)]",
          ].join(" ")}
        >
          <span
            className={[
              "absolute top-0.5 block size-5 rounded-full bg-current transition-all duration-200",
              checked ? "text-[var(--color-primary)]" : "text-[var(--text-muted)]",
            ].join(" ")}
            style={{ insetInlineStart: checked ? "calc(100% - 1.375rem)" : "0.125rem" }}
          />
        </span>
      </button>
    </div>
  );
}

interface SliderRowProps {
  label: string;
  value: number;
  displayValue: string;
  min: number;
  max: number;
  step: number;
  testId: string;
  onChange: (value: number) => void;
}

function SliderRow({ label, value, displayValue, min, max, step, testId, onChange }: SliderRowProps) {
  const inputId = useId();

  return (
    <div className="setting-row">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <label htmlFor={inputId} className="min-w-0 text-sm text-[var(--text-default)]">
          {label}
        </label>
        <span dir="ltr" className="ts-numeric shrink-0 text-xs text-[var(--text-subtle)]">
          {displayValue}
        </span>
      </div>
      <input
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        data-testid={testId}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-11 w-full cursor-pointer accent-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2"
      />
    </div>
  );
}

export function SettingsPanel({
  compact = false,
  onClose,
  onRestart: onRestartRequested,
  showHeader = true,
}: SettingsPanelProps) {
  const { t, language } = useI18n();
  const fa = language === "fa-AF";
  const measurement = useMeasurementPreference();
  const speechNotice = useGameStore((state) => state.speechNotice);
  const musicEnabled = useSettingsStore(state => state.musicEnabled);
  const setMusicEnabled = useSettingsStore(state => state.setMusicEnabled);
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const speechEnabled = useSettingsStore((state) => state.speechEnabled);
  const speechRate = useSettingsStore((state) => state.speechRate);
  const speechVolume = useSettingsStore((state) => state.speechVolume);
  const animationsEnabled = useSettingsStore((state) => state.animationsEnabled);
  const setSoundEnabled = useSettingsStore((state) => state.setSoundEnabled);
  const setSpeechEnabled = useSettingsStore((state) => state.setSpeechEnabled);
  const setSpeechRate = useSettingsStore((state) => state.setSpeechRate);
  const setSpeechVolume = useSettingsStore((state) => state.setSpeechVolume);
  const setAnimationsEnabled = useSettingsStore((state) => state.setAnimationsEnabled);
  const resetStatistics = useStatsStore((state) => state.resetStatistics);

  const restartGame = () => {
    if (onRestartRequested) onRestartRequested();
    else window.dispatchEvent(new CustomEvent("typestrike:restart"));
    onClose?.();
  };

  const [resetOpen, setResetOpen] = useState(false);

  return (
    <section
      aria-label={t("settings")}
      data-testid="settings-panel"
      className={[
        "ts-panel w-full max-w-full",
        compact ? "gap-3 p-3" : "gap-5 p-4 sm:p-5",
        "grid",
      ].join(" ")}
    >
      {showHeader ? (
        <div className="flex items-center gap-2 border-b border-[var(--border-default)] pb-3">
          <Settings2 aria-hidden="true" size={18} className="shrink-0 text-[var(--text-subtle)]" />
          <h2 className="min-w-0 text-base font-semibold text-[var(--text-strong)]">{t("settings")}</h2>
          {onClose ? (
            <IconButton
              aria-label="Close settings"
              icon={<X size={18} />}
              onClick={onClose}
              className="ms-auto"
            />
          ) : null}
        </div>
      ) : null}

      {speechNotice ? (
        <p
          role="status"
          aria-live="polite"
          dir="auto"
          className="rounded-md border border-[var(--border-accent)] bg-[var(--surface-selected)] px-3 py-2 text-sm text-[var(--text-strong)]"
        >
          {speechNotice}
        </p>
      ) : null}

      <div className="setting-groups grid min-w-0 gap-3">
        <section id="display" className="setting-block">
          <h3>{t("language")}</h3>
          <LanguageSelector />
          <ToggleRow
            label={t("animations")}
            onText={t("on")}
            offText={t("off")}
            checked={animationsEnabled}
            icon={<Clapperboard size={18} />}
            testId="settings-animations"
            onChange={setAnimationsEnabled}
          />
        </section>
        <section id="audio" className="setting-block">
          <h3>{t("music")} · {t("sound")}</h3>
          <ToggleRow
            label={t("sound")}
            onText={t("on")}
            offText={t("off")}
            checked={soundEnabled}
            icon={<Volume2 size={18} />}
            testId="settings-sound"
            onChange={setSoundEnabled}
          />
          <ToggleRow
            label={t("music")}
            onText={t("on")}
            offText={t("off")}
            checked={musicEnabled}
            icon={<Music2 size={18} />}
            testId="settings-music"
            onChange={setMusicEnabled}
          />
          {!compact && <SoundCheck />}
        </section>
        <section id="voice" className="setting-block">
          <h3>{t("speech")}</h3>
          <ToggleRow
            label={t("speech")}
            onText={t("on")}
            offText={t("off")}
            checked={speechEnabled}
            icon={<MessageSquare size={18} />}
            testId="settings-speech"
            onChange={setSpeechEnabled}
          />
          <SliderRow
            label={t("speechRate")}
            value={speechRate}
            displayValue={`${speechRate.toFixed(1)}×`}
            min={0.5}
            max={2}
            step={0.1}
            testId="settings-rate"
            onChange={setSpeechRate}
          />
          <SliderRow
            label={t("speechVolume")}
            value={speechVolume}
            displayValue={`${Math.round(speechVolume * 100)}%`}
            min={0}
            max={1}
            step={0.05}
            testId="settings-volume"
            onChange={setSpeechVolume}
          />
        </section>
        {!compact && measurement !== "disabled" && (
          <section className="setting-block">
            <h3>{fa ? "حریم خصوصی" : "Privacy"}</h3>
            {measurement === "blocked" ? (
              <p>{fa ? "مرورگر شما جمع‌آوری آمار را غیرفعال کرده است." : "Your browser has disabled TypeStrike analytics."}</p>
            ) : (
              <>
                <ToggleRow
                  label={fa ? "اشتراک آمار ناشناس با تایپ‌استرایک" : "Share anonymous statistics with TypeStrike"}
                  onText={t("on")}
                  offText={t("off")}
                  checked={measurement === "on"}
                  icon={<ShieldCheck size={18} />}
                  testId="settings-measurement"
                  onChange={setMeasurementPreference}
                />
                <p className="text-sm text-[var(--text-subtle)]">
                  {fa
                    ? "برای بهبود بازی، آمار بازدید، عملکرد بازی و کشور تقریبی را ثبت می‌کنیم. کشور ممکن است از منطقهٔ زمانی مرورگر تخمین شود. شناسهٔ تصادفی مرورگر پس از ۹۰ روز منقضی می‌شود. متن تایپ‌شده فرستاده نمی‌شود. با خاموش کردن این گزینه، شناسه حذف می‌شود."
                    : "Share visits, game performance and approximate country, which may be estimated from your browser’s time zone. Typed text stays on your device. Your random browser ID expires after 90 days or when you turn this off."}
                </p>
              </>
            )}
          </section>
        )}
        <div id="session" className="flex flex-wrap gap-2 border-t border-[var(--border-default)] pt-3">
          <Button variant="secondary" icon={<RotateCcw size={18} />} onClick={restartGame}>
            {t("restart")}
          </Button>
          <Button variant="danger" icon={<Trash size={18} />} onClick={() => setResetOpen(true)}>
            {t("resetStats")}
          </Button>
        </div>
      </div>
      {resetOpen && <RunDialog action="resetStats" onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          setResetOpen(false);
          resetStatistics();
        }} />}
    </section>
  );
}
