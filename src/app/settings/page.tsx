"use client";

import { useRouter } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { useI18n } from "@/hooks/useI18n";
import { useLanguage } from "@/hooks/useLanguage";
import { requestGameAutostart } from "@/lib/clientSession";

export default function SettingsPage() {
  const { t } = useI18n();
  const { direction, language } = useLanguage();
  const router = useRouter();

  const restart = () => {
    requestGameAutostart();
    router.push("/game");
  };

  return (
    <div
      className="flex min-h-dvh flex-col bg-[var(--layer-app)]"
      dir={direction}
      lang={language}
      data-testid="settings-page"
    >

      <main className="ts-page-container journal">
        <header>
          <p className="eyeline">TypeStrike</p>
          <h1>{t("settings")}</h1>
          <p className="lead">{t("settingsDescription")}</p>
        </header>
        <SettingsPanel onRestart={restart} showHeader={false} />
      </main>

      <Footer />
    </div>
  );
}
