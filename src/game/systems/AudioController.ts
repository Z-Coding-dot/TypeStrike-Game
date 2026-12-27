import dariRecordings from "@/data/fa-AF/recordings.json";
import { SpeechSystem, type SpeechStatus } from "@/game/systems/SpeechSystem";
import type { LanguageCode } from "@/types/language";

export type SoundName =
  | "type"
  | "mistake"
  | "correct"
  | "shoot"
  | "impact"
  | "target-destroy"
  | "level-complete"
  | "life-lost"
  | "game-over"
  | "button-press"
  | "button-hover";

const SOUND_URLS: Record<SoundName, string> = {
  type: "/sounds/effects/type.wav",
  mistake: "/sounds/effects/mistake.wav?v=2",
  correct: "/sounds/effects/correct.wav",
  shoot: "/sounds/effects/shoot.wav",
  impact: "/sounds/effects/impact.wav",
  "target-destroy": "/sounds/effects/target-destroy.wav",
  "level-complete": "/sounds/effects/level-complete.wav",
  "life-lost": "/sounds/effects/life-lost.wav",
  "game-over": "/sounds/effects/game-over.wav",
  "button-press": "/sounds/interface/button-press.wav",
  "button-hover": "/sounds/interface/button-hover.wav",
};

export const MUSIC_VOLUME = 0.54;
const EFFECT_VOLUMES: Partial<Record<SoundName, number>> = {
  type: 0.16, correct: 0.3, shoot: 0.24, mistake: 0.68,
};
const dariIndex = new Map(dariRecordings.map((key, i) => [key, i]));
type DariCue = { text: string; priority: number };

const MAX_ACTIVE_SOUNDS = 8;

/**
 * One owner for every game sound and for the single Web Speech instance.
 *
 * Components may come and go (route changes, Strict Mode remounts, renderer
 * restarts) without leaving speech or effects running. Cancellation is
 * guarded by clip identity so a queued request from an old session cannot speak
 * after a new one starts.
 */
export class GameAudioController {
  private music: HTMLAudioElement | null = null;
  private soundEnabled = true;
  private speechEnabled = true;
  private rate = 1;
  private volume = 0.8;

  private recording: HTMLAudioElement | null = null;
  private pendingCue: DariCue | null = null;
  private activePriority = 0;
  private speech: SpeechSystem | null = null;
  private readonly activeSounds = new Set<HTMLAudioElement>();
  private disposed = false;

  // Start in the button handler, before engine initialization yields to the browser.
  beginRun(musicEnabled: boolean): void {
    this.cancelSpeech();
    this.stopSounds();
    this.setMusic(musicEnabled);
  }

  setMusic(playing: boolean): void {
    if (!playing) {
      this.music?.pause();
      return;
    }
    if (this.disposed || typeof Audio === "undefined") return;
    if (!this.music) {
      this.music = new Audio("/sounds/valley.wav");
      this.music.loop = true;
      this.music.volume = this.recording ? MUSIC_VOLUME * 0.28 : MUSIC_VOLUME;
    }
    if (this.music.paused) void this.music.play().catch((error: unknown) => {
      // A blocked autoplay is retried on the next key or pointer gesture.
      if (error instanceof DOMException && ["AbortError", "NotAllowedError"].includes(error.name)) return;
      console.warn("TypeStrike: music playback failed", error);
    });
  }

  configureSound(enabled: boolean): void {
    this.soundEnabled = enabled;
    if (!enabled) this.stopSounds();
  }

  configureSpeech(options: { enabled: boolean; rate: number; volume: number }): void {
    this.speechEnabled = options.enabled;
    this.rate = options.rate;
    this.volume = options.volume;

    if (this.recording) {
      this.recording.volume = this.volume;
      this.recording.playbackRate = this.rate;
    }
    const system = this.speech;
    if (!this.speechEnabled) this.cancelSpeech();
    if (!system) return;
    system.setRate(this.rate);
    system.setVolume(this.volume);
    system.setEnabled(this.speechEnabled);
  }

  /** Lazily creates the only SpeechSystem instance used by the app. */
  private ensureSpeech(): SpeechSystem | null {
    if (this.disposed || typeof window === "undefined") return null;
    if (!this.speech) {
      this.speech = new SpeechSystem({
        enabled: this.speechEnabled,
        rate: this.rate,
        volume: this.volume,
      });
    }
    return this.speech;
  }

  getSpeechStatus(): SpeechStatus {
    const system = this.ensureSpeech();
    if (system) return system.getStatus();
    return {
      supported: false,
      enabled: this.speechEnabled,
      persianVoiceAvailable: false,
      englishVoiceAvailable: false,
      activeVoiceName: null,
      reason: null,
    };
  }

  subscribeSpeech(listener: (status: SpeechStatus) => void): () => void {
    const system = this.ensureSpeech();
    if (!system) return () => undefined;
    const unsubscribe = system.subscribe(listener);
    listener(system.getStatus());
    return unsubscribe;
  }

  readDariPrefix(prefix: string): void {
    // At a space, read the entire preceding word, including any half-spaces.
    const word = prefix.match(/([\p{Letter}\u200c]+)[،.!؟]? $/u)?.[1];
    const letter = prefix.match(/\p{Letter}$/u)?.[0];
    const text = word ?? letter?.replace("أ", "ا");
    if (text) this.playDari({ text, priority: word ? 1 : 0 });
  }

  speak(text: string, language: LanguageCode): void {
    if (this.disposed || !this.speechEnabled) return;
    if (language === "fa-AF") {
      this.playDari({ text, priority: 2 });
      return;
    }
    if (this.recording) this.cancelSpeech();
    this.ensureSpeech()?.speak(text, language);
  }

  private playDari(cue: DariCue): void {
    if (this.disposed || !this.speechEnabled || typeof window === "undefined") return;

    // Keep only the latest relevant cue. Never let rapid keys repeatedly
    // restart speech before the player can hear a syllable.
    if (this.recording && (this.activePriority > 0 || cue.priority === 0)) {
      if (!this.pendingCue || cue.priority >= this.pendingCue.priority) this.pendingCue = cue;
      return;
    }
    this.pendingCue = null;
    this.recording?.pause();
    this.recording = null;
    const index = dariIndex.get(cue.text);
    if (index === undefined || typeof Audio === "undefined") {
      this.ensureSpeech()?.speak(cue.text, "fa-AF");
      return;
    }

    const clip = new Audio("/sounds/dari/" + index + ".wav");
    this.recording = clip;
    this.activePriority = cue.priority;
    clip.volume = this.volume;
    clip.playbackRate = this.rate;
    if (this.music) this.music.volume = MUSIC_VOLUME * 0.28;
    const finish = (failed: boolean) => {
      if (this.recording !== clip) return;
      this.recording = null;
      if (this.music) this.music.volume = MUSIC_VOLUME;
      const next = this.pendingCue;
      this.pendingCue = null;
      if (next) this.playDari(next);
      else if (failed) this.ensureSpeech()?.speak(cue.text, "fa-AF");
    };
    clip.onended = () => finish(false);
    clip.onerror = () => finish(true);
    void clip.play().catch(() => finish(true));
  }

  /** Invalidates pending speech and stops any utterance in all queues. */
  cancelSpeech(): void {
    this.pendingCue = null;
    if (this.music) this.music.volume = MUSIC_VOLUME;
    this.recording?.pause();
    this.recording = null;
    this.speech?.cancel();
    if (typeof window === "undefined") return;
    try {
      window.speechSynthesis?.cancel();
    } catch (error) {
      // A broken provider must never interrupt gameplay or navigation.
      console.warn("TypeStrike: speech cancellation failed", error);
    }
  }

  play(name: SoundName): void {
    if (this.disposed || !this.soundEnabled || typeof window === "undefined") return;
    try {
      const audio = new Audio(SOUND_URLS[name]);
      audio.volume = EFFECT_VOLUMES[name] ?? 0.45;
      this.activeSounds.add(audio);
      if (this.activeSounds.size > MAX_ACTIVE_SOUNDS) {
        const oldest = this.activeSounds.values().next().value;
        if (oldest) this.stopSound(oldest);
      }

      const finish = () => {
        this.stopSound(audio);
      };
      audio.onended = finish;
      audio.onerror = finish;
      void audio.play().catch((error: unknown) => {
        // stopAll() intentionally interrupts playback; that AbortError is not
        // a blocked sound and should not spam the console on tab close.
        const abortedByUs =
          error instanceof DOMException &&
          error.name === "AbortError" &&
          !this.activeSounds.has(audio);
        if (!abortedByUs) console.warn("TypeStrike: sound playback was blocked", error);
        finish();
      });
    } catch (error) {
      // Sound is optional; gameplay must continue when audio is blocked.
      console.warn("TypeStrike: sound effect could not be created", error);
    }
  }

  stopSounds(): void {
    for (const audio of Array.from(this.activeSounds)) this.stopSound(audio);
    this.activeSounds.clear();
  }

  private stopSound(audio: HTMLAudioElement): void {
    audio.onended = null;
    audio.onerror = null;
    try {
      audio.pause();
      audio.src = "";
    } catch (error) {
      // Ignore already-released elements, but keep the reason observable.
      console.warn("TypeStrike: sound cleanup failed", error);
    }
    this.activeSounds.delete(audio);
  }

  /** Stops speech and every effect; safe to call on any route transition. */
  stopAll(): void {
    this.setMusic(false);
    this.cancelSpeech();
    this.stopSounds();
  }

  /** Used only by tests/hot reload when the whole controller is discarded. */
  destroy(): void {
    if (this.disposed) return;
    this.stopAll();
    this.speech?.destroy();
    this.speech = null;
    this.disposed = true;
  }
}

/** Shared singleton: no component creates its own speech or audio pool. */
export const gameAudio = new GameAudioController();
