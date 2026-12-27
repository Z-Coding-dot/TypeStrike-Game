"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import { normalizeForTyping } from "@/game/utils/textNormalization";
import { useSpeech } from "@/hooks/useSpeech";
import { gameAudio } from "@/game/systems/AudioController";
import { useSound } from "@/hooks/useSound";

export function Practice() {
  const { language } = useI18n();
  return <Lesson key={language} />;
}

function Lesson() {
  const { language, t } = useI18n();
  const fa = language === "fa-AF";
  const examples = fa ? ["م", "ماه", "چای داغ است"] : ["m", "moon", "the moon shines"];
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState("");
  const [wrong, setWrong] = useState(false);
  const play = useSound();
  const speech = useSpeech();
  const target = examples[step];
  const done = typed === target;
  const select = (i: number) => {
    speech.cancel();
    setStep(i);
    setTyped("");
    setWrong(false);
  };
  const enter = (raw: string) => {
    const value = normalizeForTyping(raw, language);
    if (!target.startsWith(value)) {
      setWrong(true);
      play("mistake");
      return;
    }
    if (value.length > typed.length) {
      play(value === target ? "correct" : "shoot");
      if (fa && value === target) speech.speak(target);
      else if (fa) gameAudio.readDariPrefix(value);
    }
    setTyped(value);
    setWrong(false);
  };
  return (
    <section className="practice" id="practice">
      <div className="lesson-picker">
        <h2>{fa ? "پیش از بازی تمرین کن" : "Try a practice shot"}</h2>
        <p>{t("howStep2")}</p>
        <div className="lesson-buttons">
          {examples.map((example, i) => (
            <button key={example} type="button" aria-pressed={step === i} onClick={() => select(i)}>
              {t("level")} <bdi>{i+1}</bdi>
            </button>
          ))}
        </div>
      </div>
      <div className="practice-field" data-error={wrong}>
        <div aria-live="polite" className="practice-word">
          {done ? <><Check />{fa ? "آفرین" : "Target cleared"}</> :
            <bdi>{target.slice(typed.length).replace(/^ /, "␣")}</bdi>}
        </div>
        {done ? (
          <button className="ts-btn" onClick={() => select((step+1)%examples.length)}>
            {step === 2 ? t("playAgain") : (fa ? "تمرین بعدی" : "Next target")}
          </button>
        ) : (
          <div className="practice-entry">
            <input aria-label={fa ? "تمرین تایپ" : "Practice typing"} aria-invalid={wrong}
              placeholder={fa ? "اینجا تایپ کن" : "Type here"} value={typed}
              autoCorrect="off" autoComplete="off" autoCapitalize="none" spellCheck={false}
              onChange={event => enter(event.currentTarget.value)} />
            <button type="button" aria-label={t("restart")} onClick={() => select(step)}><RotateCcw size={18}/></button>
          </div>
        )}
        <small role="status">{wrong ? (fa ? "دوباره کوشش کن" : "Try that key again") : " "}</small>
      </div>
    </section>
  );
}
