"use client";

import Link from "@/components/layout/FlightLink";
import { Play } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useI18n } from "@/hooks/useI18n";
import { getLevelConfig } from "@/game/systems/LevelSystem";

export default function AboutPage() {
  const { t, language } = useI18n();
  const fa = language === "fa-AF";
  const lessons = fa ? ["حرف‌ها", "واژه‌ها", "جمله‌ها"] : ["Letters", "Words", "Sentences"];
  const samples = fa ? ["م", "ماه", "چای داغ است"] : ["m", "moon", "the moon shines"];
  const commands = [
    ["Space", fa ? "فاصله را تایپ کن" : "Type a space"],
    ["Backspace", fa ? "حرف قبلی را برگردان" : "Restore the last letter"],
    ["Esc", t("pause") + " / " + t("resume")],
  ];
  return (
    <div className="shell">
      <Header />
      <main className="ts-page-container handbook">
        <header>
          <p className="eyeline">{t("about")} · <bdi>TypeStrike</bdi></p>
          <h1 data-testid="about-title">{t("aboutTitle")}</h1>
          <p className="lead">{t("aboutBody")}</p>
        </header>
        <div className="guide-layout">
          <section>
            <h2>{t("howToPlay")}</h2>
            <ol className="guide-path">
              {(["howStep1","howStep2","howStep3"] as const).map((key,i) =>
                <li key={key}>
                  <span dir="ltr">0{i+1}</span>
                  <div>
                    <h3>{lessons[i]}</h3>
                    <p>{t(key)}</p>
                    <div className="guide-sample">
                      <bdi>{samples[i]}</bdi>
                      <small>{getLevelConfig("progressive",i+1,language).quota} {fa ? "هدف" : "targets"}</small>
                    </div>
                  </div>
                </li>)}
            </ol>
          </section>
          <aside>
            <h2>{fa ? "کلیدهای بازی" : "Keyboard guide"}</h2>
            <dl>{commands.map(([key, action]) =>
              <div key={key}><dt><kbd dir="ltr" className="ts-kbd">{key}</kbd></dt><dd>{action}</dd></div>
            )}</dl>
            <p>{fa ? "اشتباه تایپی جان کم نمی‌کند. برخورد هر هدف با سفینه یک جان کم می‌کند." : "A typo costs accuracy. A target hitting your ship costs a life."}</p>
            <Link href="/#practice">{fa ? "تمرین بدون امتیاز" : "Practice without scoring"}</Link>
          </aside>
        </div>
        <div className="guide-launch">
          <h2>{t("gamePageTitle")}</h2>
          <Link href="/game" className="ts-btn ts-btn-primary"><Play size={18}/>{t("playNow")}</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
