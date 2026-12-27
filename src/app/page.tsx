"use client";

import Link from "@/components/layout/FlightLink";
import { Practice } from "@/components/game/Practice";
import { BookOpen, Play, ChevronDown } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useI18n } from "@/hooks/useI18n";
import { useStatsStore } from "@/stores/statsStore";

export default function HomePage() {
  const { t, language } = useI18n();
  const best = useStatsStore(s => s.records?.[language + "/progressive"]);
  return (
    <div className="shell home">
      <Header />
      <main>
      <section className="launch horizon">
        <div className="intro">
          <p className="eyeline">{t("heroKicker")}</p>
          <h1 data-testid="hero-title">{t("heroTitle")} <span>{t("strike")}</span></h1>
          <p className="lead">{t("heroDescription")}</p>
          <div className="actions">
            <Link href="/game" data-testid="play-now" className="ts-btn ts-btn-primary">
              <Play size={18} fill="currentColor" />{t("playNow")}
            </Link>
            <Link href="/about" className="guide-link"><BookOpen size={18} aria-hidden="true"/>{t("howToPlay")}</Link>
          </div>
        </div>
        <a href="#practice" className="practice-jump">
          {language === "en" ? "Practice here" : "اینجا تمرین کن"} <ChevronDown size={18}/>
        </a>
      </section>
      <div className="ts-page-container hangar">
        {best && <dl className="personal-records">
          {([["highScore",best.score],["highestLevel",best.wave],["bestWpm",best.wpm]] as const).map(([label,value]) =>
            <div key={label}><dt>{t(label)}</dt><dd dir="ltr">{value}</dd></div>)}
        </dl>}
        <Practice />
      </div>
      </main>
      <Footer />
    </div>
  );
}
