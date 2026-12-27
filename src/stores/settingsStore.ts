import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { STORAGE_KEYS } from "@/lib/constants";
import { safeStateStorage } from "@/lib/storage";
import type { GameSettings } from "@/types/game";
import type { LanguageCode } from "@/types/language";

interface SettingsState extends GameSettings {
  language: LanguageCode;
  hydrated: boolean;
  musicEnabled: boolean;
  setMusicEnabled: (enabled: boolean) => void;
  setLanguage: (language: LanguageCode) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSpeechEnabled: (enabled: boolean) => void;
  setSpeechRate: (rate: number) => void;
  setSpeechVolume: (volume: number) => void;
  setAnimationsEnabled: (enabled: boolean) => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: "fa-AF",
      soundEnabled: true,
      musicEnabled: true,
      setMusicEnabled: (musicEnabled) => set({ musicEnabled }),
      speechEnabled: true,
      speechRate: 1,
      speechVolume: 0.8,
      animationsEnabled: true,
      hydrated: false,
      setLanguage: (language) => set({ language }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setSpeechEnabled: (speechEnabled) => set({ speechEnabled }),
      setSpeechRate: (speechRate) => set({ speechRate }),
      setSpeechVolume: (speechVolume) => set({ speechVolume }),
      setAnimationsEnabled: (animationsEnabled) => set({ animationsEnabled }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: STORAGE_KEYS.settings,
      storage: createJSONStorage(() => safeStateStorage),
      skipHydration: true,
      merge: (saved, current) => {
        if (!saved || typeof saved !== "object") return current;
        const data = saved as Partial<SettingsState>;
        const next = { ...current };
        if (data.language === "en" || data.language === "fa-AF") next.language = data.language;
        for (const key of ["musicEnabled", "soundEnabled", "speechEnabled", "animationsEnabled"] as const) {
          if (typeof data[key] === "boolean") next[key] = data[key];
        }
        if (typeof data.speechVolume === "number" && data.speechVolume >= 0 && data.speechVolume <= 1)
          next.speechVolume = data.speechVolume;
        if (typeof data.speechRate === "number" && data.speechRate >= 0.1 && data.speechRate <= 10)
          next.speechRate = data.speechRate;
        return next;
      },
      partialize: ({ language, musicEnabled, soundEnabled, speechEnabled, speechRate, speechVolume, animationsEnabled }) => ({
        language,
        musicEnabled,
        soundEnabled,
        speechEnabled,
        speechRate,
        speechVolume,
        animationsEnabled,
      }),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);

export function selectGameSettings(state: SettingsState): GameSettings {
  return {
    soundEnabled: state.soundEnabled,
    speechEnabled: state.speechEnabled,
    speechRate: state.speechRate,
    speechVolume: state.speechVolume,
    animationsEnabled: state.animationsEnabled,
  };
}
