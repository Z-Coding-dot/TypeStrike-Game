"use client";

import Link from "next/link";
import { Play, Trophy } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { useI18n } from "@/hooks/useI18n";
import { useStatsStore } from "@/stores/statsStore";

export default function HomePage() {
  const { t, language } = useI18n();
  const best = useStatsStore(s => s.records?.[language + "/progressive"]);
  return (
    <div className="shell">
      <main className="launch horizon">
        <div className="intro">
          <p className="eyeline">{t("heroKicker")}</p>
          <h1 data-testid="hero-title">{t("heroTitle")} <em>{t("strike")}</em></h1>
          <p className="lead">{t("heroDescription")}</p>
          <div className="actions">
            <Link href="/game" data-testid="play-now" className="ts-btn ts-btn-primary">
              <Play size={18} fill="currentColor" />{t("playNow")}
            </Link>
            <Link href="/about">{t("howToPlay")}</Link>
          </div>
          {best && <p className="record"><Trophy size={16}/>{t("highScore")} <bdi>{best.score}</bdi> · {t("bestWpm")} <bdi>{best.wpm}</bdi></p>}
        </div>
      </main>
      <Footer />
    </div>
  );
}
