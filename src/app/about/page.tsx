"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { useI18n } from "@/hooks/useI18n";

export default function AboutPage() {
  const { t } = useI18n();
  return (
    <div className="shell">
      <main className="ts-page-container journal">
        <header>
          <p className="eyeline">TypeStrike</p>
          <h1 data-testid="about-title">{t("aboutTitle")}</h1>
          <p className="lead">{t("aboutBody")}</p>
          <Link href="/game" className="ts-btn ts-btn-primary"><Play size={17}/>{t("playNow")}</Link>
        </header>
        <article className="manual">
          <h2>{t("howToPlay")}</h2>
          <ol>
            {(["howStep1","howStep2","howStep3"] as const).map((key,i) =>
              <li key={key}><span dir="ltr">0{i+1}</span>{t(key)}</li>)}
          </ol>
          <h2>{t("aboutStoryTitle")}</h2>
          <p className="lead">{t("aboutStoryBody")}</p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
