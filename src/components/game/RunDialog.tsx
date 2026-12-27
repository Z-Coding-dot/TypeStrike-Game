"use client";

import { Button } from "glisse";
import { LogOut, RotateCcw, Languages, Trash2 } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";

export function RunDialog({ action, onCancel, onConfirm }: {
  action: "quit" | "restart" | "language" | "resetStats";
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { t } = useI18n();
  const Icon = { quit: LogOut, restart: RotateCcw, language: Languages, resetStats: Trash2 }[action];
  const title = { quit: "quitTitle", restart: "restartTitle", language: "switchLanguageTitle", resetStats: "resetStats" } as const;
  return (
    <dialog
      ref={node => { if (node && !node.open) node.showModal(); }}
      onClose={onCancel}
      className="ts-overlay-card m-auto w-[min(24rem,92vw)] p-6 text-center text-[var(--text-strong)] shadow-2xl backdrop:bg-[#080c21]/85 backdrop:backdrop-blur-md"
      aria-labelledby="run-action-title"
      aria-describedby="run-action-description"
    >
      <div className="mx-auto grid size-14 place-items-center rounded-full border border-rose-300/30 bg-rose-400/10 text-rose-300">
        <Icon size={26} aria-hidden="true" />
      </div>
      <h2 id="run-action-title" className="mt-4 text-2xl font-bold">
        {t(title[action])}
      </h2>
      <p id="run-action-description" className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
        {t(action === "resetStats" ? "resetStatsConfirm" : "progressWarning")}
      </p>
      <form method="dialog" className="mt-6 grid grid-cols-2 gap-3">
        <Button type="submit" size="lg" data-testid="cancel-run-action">{t("cancel")}</Button>
        <Button type="button" size="lg" variant="filled" tint="#be3452"
          data-testid="confirm-run-action" onClick={onConfirm}>
          {action === "language" ? t("switchLanguage") : t(action)}
        </Button>
      </form>
    </dialog>
  );
}
