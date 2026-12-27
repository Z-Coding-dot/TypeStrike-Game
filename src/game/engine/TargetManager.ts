import starterTargets from "@/data/fa-AF/starter.json";
import lettersEn from "@/data/en/letters.json";
import sentencesEn from "@/data/en/sentences.json";
import wordsEn from "@/data/en/words.json";
import lettersFa from "@/data/fa-AF/letters.json";
import sentencesFa from "@/data/fa-AF/sentences.json";
import wordsFa from "@/data/fa-AF/words.json";
import type { LanguageDataset, SentenceEntry, WordEntry } from "@/types/content";
import { nextKind } from "@/game/systems/LevelSystem";
import { MODE_TO_TARGET_KIND } from "@/types/game";
import type { GameMode, LevelConfig, TargetData, TargetKind } from "@/types/game";
import type { LanguageCode } from "@/types/language";
import { clamp } from "@/lib/constants";
import { calculateLaneCenters, hasCrossedDangerBoundary } from "@/game/systems/CollisionSystem";
import { TARGET_HALF_HEIGHT } from "@/game/systems/GameGeometry";
import {
  DEFAULT_DIFFICULTY_CONFIG,
  difficultyWeightsForComplexity,
  pickDifficultyFromComplexity,
  scaleSpeedForWidth,
} from "@/game/systems/DifficultySystem";
import { graphemeLength, normalizeForComparison } from "@/game/utils/textNormalization";

/**
 * Datasets are authored as static JSON by the content agent. Casting narrows
 * the inferred `difficulty: number` to ContentDifficulty without changing data.
 */
const DATASETS: Record<LanguageCode, LanguageDataset> = {
  en: {
    letters: lettersEn as unknown as string[],
    words: wordsEn as unknown as WordEntry[],
    sentences: sentencesEn as unknown as SentenceEntry[],
  },
  "fa-AF": {
    letters: lettersFa as unknown as string[],
    words: wordsFa as unknown as WordEntry[],
    sentences: sentencesFa as unknown as SentenceEntry[],
  },
};

/** Safety net only: used if a dataset is empty, never as primary content. */
const FALLBACK_DATASETS: Record<LanguageCode, LanguageDataset> = {
  en: {
    letters: ["a", "e", "i", "o", "u", "s", "t", "r"],
    words: [
      { text: "orbit", difficulty: 1 },
      { text: "signal", difficulty: 2 },
      { text: "velocity", difficulty: 3 },
    ],
    sentences: [
      { text: "The signal is clear", difficulty: 1 },
      { text: "The ship crosses the quiet orbit", difficulty: 2 },
      { text: "Careful timing keeps every target in range", difficulty: 3 },
    ],
  },
  "fa-AF": {
    letters: ["ا", "ب", "پ", "ت", "چ", "ژ", "گ", "ک", "ی"],
    words: [
      { text: "سفینه", difficulty: 1 },
      { text: "درخشش", difficulty: 2 },
      { text: "سرعت", difficulty: 3 },
    ],
    sentences: [
      { text: "سفینه به آرامی حرکت میکند", difficulty: 1 },
      { text: "پرتو درخشانی در تاریکی دیده شد", difficulty: 2 },
      { text: "با تایپ درست هدف نابود شد", difficulty: 3 },
    ],
  },
};

export interface TargetManagerBounds {
  width: number;
  height: number;
  topY: number;
  gameOverY: number;
}

export interface TargetManagerOptions {
  mode: GameMode;
  language: LanguageCode;
  level: LevelConfig;
  bounds: TargetManagerBounds;
  onLifeLoss: (target: TargetData) => void;
  onTargetsChange?: (targets: TargetData[]) => void;
  /** Number of additional targets the engine still needs destroyed. */
  getSpawnBudget: () => number;
  random?: () => number;
}

const MIN_VERTICAL_GAP = 56;
const MAX_FRAME_DELTA_MS = 100;

/**
 * Owns target spawning, movement, lane allocation, and danger-boundary loss
 * detection. It contains no React or Phaser dependencies.
 */
export class TargetManager {
  private readonly mode: GameMode;
  private readonly language: LanguageCode;
  private waveIndex = 0;
  private readonly previousLevel = new Set<string>();
  private readonly seenThisLevel = new Set<string>();
  private readonly onLifeLoss: (target: TargetData) => void;
  private readonly onTargetsChange?: (targets: TargetData[]) => void;
  private readonly getSpawnBudget: () => number;
  private readonly random: () => number;

  private level: LevelConfig;
  private bounds: TargetManagerBounds;
  private targets: TargetData[] = [];
  private readonly destroying = new Set<string>();
  private laneCenters: number[] = [];
  private nextLane = 0;
  private sequence = 0;
  private spawnTimerMs = 0;
  private readonly pools = new Map<TargetKind, readonly WordEntry[]>();

  constructor(options: TargetManagerOptions) {
    this.mode = options.mode;
    this.language = options.language;
    this.level = options.level;
    this.bounds = { ...options.bounds };
    this.onLifeLoss = options.onLifeLoss;
    this.onTargetsChange = options.onTargetsChange;
    this.getSpawnBudget = options.getSpawnBudget;
    this.random = options.random ?? Math.random;
    this.loadPreviousDraw();
    this.recalculateLanes();
  }

  getTargets(): TargetData[] {
    return this.targets.map((target) => ({ ...target }));
  }

  setLevel(level: LevelConfig): void {
    this.level = level;
    this.pools.clear();
    this.waveIndex = 0;
    this.seenThisLevel.clear();
    this.loadPreviousDraw();
    this.spawnTimerMs = 0;
    this.recalculateLanes();
  }

  setBounds(bounds: Partial<TargetManagerBounds>): void {
    const old = this.bounds;
    this.bounds = { ...old, ...bounds };
    this.recalculateLanes();
    for (const target of this.targets) {
      const fraction = (target.y - old.topY) / Math.max(1, old.gameOverY - TARGET_HALF_HEIGHT - old.topY);
      target.y = this.bounds.topY + fraction * (this.bounds.gameOverY - TARGET_HALF_HEIGHT - this.bounds.topY);
      target.x *= this.bounds.width / old.width;
    }
    this.emitTargets();
  }

  /** Freezes a target until its projectile impact finalizes the shot. */
  markDestroying(id: string): boolean {
    const target = this.targets.find((item) => item.id === id);
    if (!target || this.destroying.has(id) || target.destroying) return false;
    this.destroying.add(id);
    target.destroying = true;
    return true;
  }

  /**
   * Applies one successful letter shot: one grapheme is gone, but the target
   * remains alive and moving until every grapheme has been shot.
   */
  applyLetterShot(
    id: string,
    remainingText: string,
    remainingGraphemes: number,
  ): TargetData | null {
    const target = this.targets.find((item) => item.id === id);
    if (!target) return null;

    target.text = remainingText;
    target.displayText = remainingText;
    target.remainingGraphemes = remainingGraphemes;
    target.matchedGraphemes = 0;
    target.destroying = false;
    this.destroying.delete(id);
    this.emitTargets();
    return { ...target };
  }

  /** Advances all targets and spawns new ones when the level still needs them. */
  update(deltaMs: number): void {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0) return;
    const dt = Math.min(deltaMs, MAX_FRAME_DELTA_MS);

    const distance = this.bounds.gameOverY - this.bounds.topY - TARGET_HALF_HEIGHT;
    const speed = this.mode === "progressive" ? distance * this.level.speed / 500
      : scaleSpeedForWidth(this.level.speed, this.bounds.width, DEFAULT_DIFFICULTY_CONFIG);
    let changed = false;

    let leader: TargetData | undefined;
    for (const target of this.targets) {
      target.speed = target.kind === "sentence"
        ? Math.min(speed, (this.bounds.gameOverY - this.bounds.topY - TARGET_HALF_HEIGHT) /
          (4 + graphemeLength(target.text) * 0.5))
        : speed;
      if (this.destroying.has(target.id)) continue;
      let step = target.speed * dt / 1000;
      // Keep faster followers from crossing a slower sentence as lanes converge.
      if (this.mode === "progressive" && leader) {
        step = Math.min(step, Math.max(0, leader.y - target.y - this.rowGap(leader.kind, target.kind)));
      }
      leader = target;
      const remaining = Math.max(1, this.bounds.gameOverY - TARGET_HALF_HEIGHT - target.y);
      target.x += (this.bounds.width / 2 - target.x) * Math.min(1, step / remaining);
      target.y += step;
    }

    const escaped = this.targets.filter(
      (target) =>
        !this.destroying.has(target.id) &&
        hasCrossedDangerBoundary(target.y, this.bounds.gameOverY, TARGET_HALF_HEIGHT),
    );

    if (escaped.length > 0) {
      const escapedIds = new Set(escaped.map((target) => target.id));
      this.targets = this.targets.filter((target) => !escapedIds.has(target.id));
      for (const id of escapedIds) {
        this.destroying.delete(id);
      }
      changed = true;
      // Notify after state is consistent; the engine may reset/clear on life loss.
      for (const target of escaped) this.onLifeLoss({ ...target });
    }

    if (this.targets.length === 0 && escaped.length > 0) {
      if (changed) this.emitTargets();
      return;
    }

    this.spawnTimerMs += dt;
    const interval = Math.max(120, this.level.spawnIntervalMs);

    while (this.spawnTimerMs >= interval) {
      if (this.getSpawnBudget() <= 0 || this.targets.length >= this.laneCenters.length) {
        this.spawnTimerMs = interval;
        break;
      }

      const target = this.spawnTarget(speed);
      if (!target) {
        this.spawnTimerMs = interval;
        break;
      }

      this.targets.push(target);
      changed = true;
      this.spawnTimerMs -= interval;
      if (this.mode === "progressive") break;
    }

    if (changed) this.emitTargets();
  }

  remove(id: string): TargetData | null {
    const index = this.targets.findIndex((target) => target.id === id);
    if (index < 0) return null;

    const [removed] = this.targets.splice(index, 1);
    this.destroying.delete(id);
    this.emitTargets();
    return { ...removed };
  }

  setMatched(id: string, matchedGraphemes: number): void {
    const target = this.targets.find((item) => item.id === id);
    if (!target) return;

    const max = graphemeLength(target.text);
    const next = clamp(Math.floor(matchedGraphemes), 0, max);
    if (target.matchedGraphemes === next) return;

    target.matchedGraphemes = next;
    this.emitTargets();
  }

  /** Clears stale prefixes from targets other than the active one. */
  clearOtherMatches(activeId: string): void {
    let changed = false;
    for (const target of this.targets) {
      if (target.id !== activeId && target.matchedGraphemes !== 0) {
        target.matchedGraphemes = 0;
        changed = true;
      }
    }
    if (changed) this.emitTargets();
  }

  clearMatched(): void {
    let changed = false;
    for (const target of this.targets) {
      if (target.matchedGraphemes !== 0) {
        target.matchedGraphemes = 0;
        changed = true;
      }
    }
    if (changed) this.emitTargets();
  }

  clear(): void {
    if (this.targets.length === 0) {
      this.destroying.clear();
      return;
    }
    this.targets = [];
    this.destroying.clear();
    this.spawnTimerMs = 0;
    this.emitTargets();
  }

  reset(): void {
    this.clear();
    this.sequence = 0;
    this.waveIndex = 0;
    this.seenThisLevel.clear();
    this.nextLane = 0;
    this.spawnTimerMs = 0;
    this.recalculateLanes();
  }

  private recalculateLanes(): void {
    const cap = this.mode === "progressive" ? Math.max(2, Math.floor(this.bounds.width / 140)) : this.level.maxConcurrent;
    const laneCount = this.mode === "sentences" ? 1 : Math.max(1, Math.min(cap, this.level.maxConcurrent));
    this.laneCenters = calculateLaneCenters(this.bounds.width, laneCount);
    this.nextLane = this.nextLane % laneCount;
  }

  private rowGap(a: TargetKind, b: TargetKind): number {
    return a === "sentence" || b === "sentence" ? 52 : 34;
  }

  private spawnTarget(speed: number): TargetData | null {
    const laneCount = this.laneCenters.length;
    if (laneCount === 0) return null;

    const kind = this.mode === "progressive"
      ? nextKind(this.level.level, this.waveIndex)
      : MODE_TO_TARGET_KIND[this.mode];
    const spawnY = this.bounds.topY;
    const previous = this.targets.at(-1);
    if (this.mode === "progressive" && previous &&
        previous.y - spawnY < this.rowGap(previous.kind, kind)) return null;
    let chosenLane = -1;

    for (let offset = 0; offset < laneCount; offset += 1) {
      const lane = (this.nextLane + offset) % laneCount;
      const x = this.laneCenters[lane];
      const blocked = this.targets.some(
        (target) =>
          Math.abs(target.x - x) < 110 && Math.abs(target.y - spawnY) < MIN_VERTICAL_GAP,
      );
      if (!blocked) {
        chosenLane = lane;
        break;
      }
    }

    if (chosenLane < 0) return null;

    const text = this.pickText(kind);
    if (!text) return null;

    this.nextLane = (chosenLane + 1) % laneCount;
    this.sequence += 1;
    this.waveIndex += 1;
    if (this.mode === "progressive") {
      this.seenThisLevel.add(text);
      try {
        sessionStorage.setItem(this.drawKey(), JSON.stringify([...this.seenThisLevel]));
      } catch { /* Private browsing can disable storage. */ }
    }

    return {
      id: `target-${this.mode}-${this.sequence}`,
      text,
      kind,
      language: this.language,
      x: kind === "sentence" ? this.bounds.width / 2 : this.laneCenters[chosenLane],
      y: spawnY,
      speed,
      matchedGraphemes: 0,
      displayText: text,
      baseText: text,
      ...(kind === "letter" ? { remainingGraphemes: graphemeLength(text) } : {}),
    };
  }

  /** Selects content that fits the current level's length and complexity. */
  private pickText(kind: TargetKind): string | null {
    const dataset = this.dataset(kind);
    const activeKeys = new Set<string>();

    for (const target of this.targets) {
      // A partially shot letter changes `text`; `baseText` keeps the original
      // unavailable until the whole target is destroyed.
      for (const text of [target.baseText, target.text]) {
        const key = normalizeForComparison(text ?? "", this.language);
        if (key) activeKeys.add(key);
      }
    }

    if (kind === "letter") {
      // Introduce a few keys at a time, starting with recorded Dari names.
      const letters = dataset.letters.filter(letter => /\p{Letter}/u.test(letter));
      const ordered = this.language === "fa-AF"
        ? [...letters.filter(l => starterTargets.includes(l)), ...letters.filter(l => !starterTargets.includes(l))]
        : letters;
      const limit = this.mode === "progressive" ? (this.language === "fa-AF" ? 12 : 6) + 4 * this.level.level : ordered.length;
      const pool = ordered.slice(0, limit).filter((letter) => {
        const key = normalizeForComparison(letter, this.language);
        const length = graphemeLength(key);
        return length > 0 && length >= this.level.minLength && length <= this.level.maxLength;
      });
      return this.pickUnused(pool, activeKeys);
    }

    let pool = this.pools.get(kind);
    if (!pool) {
      const mixed = this.mode === "progressive";
      const min = mixed ? (kind === "word" ? Math.min(6, 2 + Math.floor(this.level.level / 4)) : 8) : this.level.minLength;
      const max = mixed && kind === "sentence" ? 18 + 4 * (this.level.level - 3) : this.level.maxLength;
      const entries = kind === "word" ? dataset.words : dataset.sentences;
      const usable = entries.filter(entry => normalizeForComparison(entry.text, this.language));
      const inRange = usable.filter(entry => {
        const length = graphemeLength(normalizeForComparison(entry.text, this.language));
        return length >= min && length <= max;
      });
      pool = inRange.length ? inRange : usable;
      this.pools.set(kind, pool);
    }
    if (!pool.length) return null;

    // Never respawn text that is already on screen. If the pool is exhausted,
    // wait for a target to be destroyed instead of creating a visible twin.
    const fresh = pool.filter(
      (entry) => {
        const key = normalizeForComparison(entry.text, this.language);
        return !Array.from(activeKeys).some(active => key.startsWith(active) || active.startsWith(key));
      },
    );
    return this.pickWeighted(this.candidates(fresh, entry => entry.text))?.text ?? null;
  }

  private dataset(kind: TargetKind): LanguageDataset {
    const primary = DATASETS[this.language];
    const hasContent =
      (kind === "letter" && primary.letters.length > 0) ||
      (kind === "word" && primary.words.length > 0) ||
      (kind === "sentence" && primary.sentences.length > 0);
    return hasContent ? primary : FALLBACK_DATASETS[this.language];
  }

  private drawKey(): string {
    return "typestrike:draw:" + this.language + ":" + this.level.level;
  }

  private loadPreviousDraw(): void {
    if (this.mode !== "progressive") return;
    this.previousLevel.clear();
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(this.drawKey()) ?? "[]");
      if (Array.isArray(saved)) for (const text of saved) {
        if (typeof text === "string") this.previousLevel.add(text);
      }
    } catch { /* Draw normally when session storage is unavailable. */ }
  }

  // Draw without replacement. Prefer material absent from the last run.
  private candidates<T>(pool: T[], label: (item: T) => string): T[] {
    const unseen = pool.filter(item => !this.seenThisLevel.has(label(item)));
    const novel = unseen.filter(item => !this.previousLevel.has(label(item)));
    if (novel.length) return novel;
    const choices = unseen.length ? unseen : pool;
    const start = this.previousLevel.values().next().value;
    const alternative = choices.filter(item => label(item) !== start);
    return alternative.length ? alternative : choices;
  }

  private pickUnused(pool: readonly string[], activeKeys: Set<string>): string | null {
    const available = pool.filter((text) => {
      const key = normalizeForComparison(text, this.language);
      return key.length > 0 && !Array.from(activeKeys).some(active => active.startsWith(key) || key.startsWith(active));
    });
    if (available.length === 0) return null;
    const choices = this.candidates(available, text => text);
    return choices[Math.floor(clamp(this.random(), 0, 0.999999) * choices.length)] ?? null;
  }

  private pickWeighted(entries: readonly WordEntry[]): WordEntry | null {
    if (entries.length === 0) return null;

    const difficulty = pickDifficultyFromComplexity(this.level.complexity, this.random);
    const weights = difficultyWeightsForComplexity(this.level.complexity);
    const sameDifficulty = entries.filter((entry) => entry.difficulty === difficulty);
    const weightedPool = sameDifficulty.length > 0 ? sameDifficulty : entries;

    const total = weightedPool.reduce((sum, entry) => sum + weights[entry.difficulty - 1], 0);
    if (total <= 0) return weightedPool[0] ?? null;

    let roll = clamp(this.random(), 0, 0.999999) * total;
    for (const entry of weightedPool) {
      roll -= weights[entry.difficulty - 1];
      if (roll <= 0) return entry;
    }
    return weightedPool[weightedPool.length - 1] ?? null;
  }

  private emitTargets(): void {
    this.onTargetsChange?.(this.getTargets());
  }
}
