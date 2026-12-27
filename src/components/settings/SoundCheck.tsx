"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import { useSettingsStore } from "@/stores/settingsStore";
import { MUSIC_VOLUME } from "@/game/systems/AudioController";
import { useSound } from "@/hooks/useSound";

export function SoundCheck() {
  const { language } = useI18n();
  const music = useSettingsStore(s => s.musicEnabled);
  const effects = useSettingsStore(s => s.soundEnabled);
  const play = useSound();
  const player = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const fa = language === "fa-AF";
  useEffect(() => {
    const audio = player.current;
    const stop = () => audio?.pause();
    if (!music) stop();
    window.addEventListener("blur", stop);
    return () => {
      stop();
      window.removeEventListener("blur", stop);
    };
  }, [music]);
  return (
    <div className="sound-check">
      <audio ref={player} src="/sounds/valley.wav" preload="none" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" disabled={!music} aria-pressed={playing} onClick={() => {
        const audio = player.current;
        if (!audio) return;
        if (!audio.paused) return audio.pause();
        setFailed(false);
        audio.volume = MUSIC_VOLUME;
        void audio.play().catch(() => setFailed(true));
      }}>
        {playing ? <Square size={14}/> : <Play size={14}/>}
        {fa ? "شنیدن موسیقی" : "Preview music"}
      </button>
      <button type="button" disabled={!effects} onClick={() => play("correct")}>{fa ? "درست" : "Correct hit"}</button>
      <button type="button" disabled={!effects} onClick={() => play("mistake")}>{fa ? "اشتباه" : "Mistake"}</button>
      {failed && <small role="alert">{fa ? "موسیقی پخش نشد" : "Preview unavailable"}</small>}
    </div>
  );
}
