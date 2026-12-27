"use client";

import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { useI18n } from "@/hooks/useI18n";
import { useLanguage } from "@/hooks/useLanguage";
import { requestGameAutostart } from "@/lib/clientSession";

export default function SettingsPage() {
  const { t } = useI18n();
  const { direction, language } = useLanguage();
  const router = useRouter();
  const fa = language === "fa-AF";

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

      <Header />
      <main className="ts-page-container preferences">
        <header>
          <h1>{t("settings")}</h1>
          <p className="lead">{t("settingsDescription")}</p>
          <nav className="settings-index" aria-label={t("settings")}>
            <a href="#display">{t("language")} &amp; {t("animations")}</a>
            <a href="#audio">{fa ? "موسیقی و صدا" : "Music & effects"}</a>
            <a href="#voice">{t("speech")}</a>
            <a href="#session">{fa ? "بازی و آمار" : "Game & statistics"}</a>
          </nav>
        </header>
        <SettingsPanel onRestart={restart} showHeader={false} />
      </main>

      <Footer />
    </div>
  );
}
