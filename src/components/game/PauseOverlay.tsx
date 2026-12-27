"use client";

import { RunDialog } from "./RunDialog";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "glisse";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { Home, Play, RotateCcw, Settings2 } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";

interface PauseOverlayProps {
  action: "quit" | "restart" | null;
  setAction: (action: "quit" | "restart" | null) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

export function PauseOverlay({ action, setAction, settingsOpen, setSettingsOpen, onResume, onRestart, onQuit }: PauseOverlayProps) {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="ts-overlay fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      data-testid="pause-overlay"
    >
      <div style={{ opacity: action ? 0 : 1 }} className="ts-overlay-card my-auto w-full max-w-sm p-6 text-center">
        <span className="ts-eyebrow-chip mx-auto" aria-hidden="true">
          {t("brandTagline")}
        </span>
        <h2 id="pause-title" className="mt-4 text-xl font-bold text-[var(--text-strong)]">
          {t("pause")}
        </h2>
        {settingsOpen ? (
          <SettingsPanel compact onClose={() => setSettingsOpen(false)}
            onRestart={() => { setAction("restart"); }} />
        ) : (
        <div className="mt-5 flex flex-col gap-2">
          <Button size="lg" type="button" style={{ minHeight: 44 }} data-testid="resume-game" onClick={onResume} variant="filled" tint="#126582">
            <Play className="size-4" aria-hidden="true" />
            {t("resume")}
          </Button>
          <Button size="lg" type="button" style={{ minHeight: 44 }} data-testid="restart-game" onClick={() => { setAction("restart"); }} >
            <RotateCcw className="size-4" aria-hidden="true" />
            {t("restart")}
          </Button>
          <Button size="lg" type="button" style={{ minHeight: 44 }} onClick={() => setSettingsOpen(true)}>
            <Settings2 size={16} aria-hidden="true" />
            {t("settings")}
          </Button>
          <Button size="lg" type="button" style={{ minHeight: 44 }} data-testid="quit-game" onClick={() => { setAction("quit"); }} destructive>
            <Home className="size-4" aria-hidden="true" />
            {t("quit")}
          </Button>
        </div>
        )}
      </div>
      {action && <RunDialog action={action} onCancel={() => setAction(null)}
        onConfirm={() => {
          setAction(null);
          if (action === "quit") onQuit();
          else onRestart();
        }} />}
    </motion.div>
  );
}
