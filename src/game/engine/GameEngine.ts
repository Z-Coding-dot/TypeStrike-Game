import type * as Phaser from "phaser";
import {
  INITIAL_STATS,
  type EngineConfig,
  type GameEngineApi,
  type GameResult,
  type GameRenderer,
  type GameSettings,
  type GameStats,
  type GameStatus,
  type TargetData,
  type TypingAttemptResult,
} from "@/types/game";
import { getLevelConfig } from "@/game/systems/LevelSystem";
import { ScoringSystem } from "@/game/systems/ScoringSystem";
import {
  calculateAccuracy,
  calculateWpm,
} from "@/game/utils/gameCalculations";
import {
  graphemeLength,
  normalizeForTyping,
  normalizedGraphemes,
  toGraphemes,
} from "@/game/utils/textNormalization";
import { getGameArenaGeometry, MIN_ARENA_HEIGHT, MIN_ARENA_WIDTH } from "@/game/systems/GameGeometry";
import type { TargetManager, TargetManagerBounds } from "./TargetManager";
import type { GameScene } from "./GameScene";

const EMPTY_ATTEMPT: TypingAttemptResult = {
  accepted: false,
  matchedTargetId: null,
  resetInput: false,
  correctDelta: 0,
  incorrectDelta: 0,
};

const MIN_CANVAS_WIDTH = MIN_ARENA_WIDTH;
const MIN_CANVAS_HEIGHT = MIN_ARENA_HEIGHT;
const STATS_EMIT_INTERVAL_MS = 250;
const SCENE_READY_TIMEOUT_MS = 5000;

/**
 * Headless game-rules facade. Phaser is loaded only in `init()`, so the rules
 * can be unit tested without a DOM or canvas.
 */
export class GameEngine implements GameEngineApi {
  private readonly config: EngineConfig;
  private settings: GameSettings;
  private readonly scoring = new ScoringSystem();

  private status: GameStatus = "menu";
  private stats: GameStats = { ...INITIAL_STATS };
  private targets: TargetData[] = [];
  private levelConfig = getLevelConfig("words", 1);

  private targetManager: TargetManager | null = null;
  private targetManagerFactory: typeof TargetManager | null = null;
  private phaserGame: Phaser.Game | null = null;
  private scene: GameScene | null = null;
  private phaserModule: typeof import("phaser") | null = null;
  private sceneClass: typeof GameScene | null = null;

  private renderer: GameRenderer = "pending";
  private sceneReady = false;
  private sceneReadyPromise: Promise<void> = Promise.resolve();
  private resolveSceneReady: (() => void) | null = null;
  private bootAttempt = 0;
  private renderAttempt = 0;
  private removeContextLostListener: (() => void) | null = null;
  private shotSequence = 0;

  private initialized = false;
  private destroyed = false;
  private resolvedThisLevel = 0;
  private levelCompletePending = false;
  private prefix = "";
  private readonly suffixes = new Map<string, string>();
  private candidates = new Set<string>();

  private readonly recentHits: { at: number; count: number }[] = [];
  private startedAt: number | null = null;
  private elapsedBeforePause = 0;
  private lastStatsEmitAt = 0;

  constructor(config: EngineConfig) {
    this.config = config;
    this.settings = { ...config.settings };
    this.levelConfig = getLevelConfig(config.mode, 1, config.language);
  }

  /**
   * Dynamically loads Phaser, validates the renderer, and waits for the scene
   * to start. A framebuffer probe runs before Phaser boots so unsupported or
   * zero-sized WebGL configurations fall back to Canvas instead of throwing
   * `Framebuffer status: Incomplete Attachment`.
   */
  async init(): Promise<void> {
    if (this.initialized || this.destroyed) return;

    const bootAttempt = ++this.bootAttempt;
    const container = this.config.container;
    const width = Math.max(MIN_CANVAS_WIDTH, container.clientWidth || 960);
    const height = Math.max(MIN_CANVAS_HEIGHT, container.clientHeight || 600);

    try {
      const [phaserModule, sceneModule, managerModule] = await Promise.all([
        import("phaser"),
        import("./GameScene"),
        import("./TargetManager"),
      ]);
      if (this.destroyed || bootAttempt !== this.bootAttempt) return;

      this.phaserModule = phaserModule;
      this.sceneClass = sceneModule.GameScene;
      this.targetManagerFactory = managerModule.TargetManager;

      const useWebGL = canCreateWebGLFramebuffer(width, height);
      this.renderer = useWebGL ? "WebGL" : "Canvas";
      this.config.callbacks.onRendererChange?.(this.renderer);

      try {
        await this.bootRenderer(width, height, useWebGL ? phaserModule.WEBGL : phaserModule.CANVAS);
      } catch (bootError) {
        if (!useWebGL || this.destroyed || bootAttempt !== this.bootAttempt) throw bootError;
        // Phaser may still fail asynchronously on a driver-specific framebuffer
        // configuration. Retry once with the universally available Canvas renderer.
        this.renderer = "Canvas";
        this.config.callbacks.onRendererChange?.("Canvas");
        await this.bootRenderer(width, height, phaserModule.CANVAS);
      }

      if (this.destroyed || bootAttempt !== this.bootAttempt) return;
      this.initialized = true;
    } catch (error) {
      this.renderer = this.renderer === "WebGL" ? "WebGL" : "Canvas";
      // Keep initialization failures observable in the browser console; the
      // game UI error is only a summary and must not hide the original stack.
      console.error("TypeStrike: game engine initialization failed", error);
      this.config.callbacks.onError(
        error instanceof Error ? error.message : "Failed to initialize the game engine",
      );
      throw error;
    }
  }

  /** Creates one Phaser game and resolves only once its scene is rendering. */
  private async bootRenderer(width: number, height: number, rendererType: number): Promise<void> {
    const Phaser = this.phaserModule;
    const SceneClass = this.sceneClass;
    const container = this.config.container;
    if (!Phaser || !SceneClass) throw new Error("Phaser modules are not loaded");

    this.removeContextLostListener?.();
    this.removeContextLostListener = null;
    this.phaserGame?.destroy(true);
    this.phaserGame = null;
    for (const canvas of Array.from(container.querySelectorAll("canvas"))) canvas.remove();

    const attempt = ++this.renderAttempt;
    this.sceneReady = false;
    this.sceneReadyPromise = new Promise<void>((resolve) => {
      this.resolveSceneReady = resolve;
    });

    this.scene = new SceneClass({
      onFrame: (deltaMs) => {
        if (attempt === this.renderAttempt) this.tick(deltaMs);
      },
      getTargets: () => this.getTargets(),
      onReady: () => {
        if (attempt === this.renderAttempt) this.markSceneReady();
      },
      onResize: (sceneWidth, sceneHeight) => {
        if (attempt === this.renderAttempt) this.updateBounds(sceneWidth, sceneHeight);
      },
      onShotFired: (target) => {
        if (attempt === this.renderAttempt) this.config.callbacks.onShotFired?.(target);
      },
      onShotImpact: (target) => {
        if (attempt !== this.renderAttempt) return;
        try {
          this.config.callbacks.onShotImpact?.(target);
        } catch (error) {
          this.config.callbacks.onError(
            error instanceof Error ? error.message : "Shot impact failed",
          );
        }
      },
    });
    this.scene.setAnimationsEnabled(this.settings.animationsEnabled);
    this.scene.setLanguage(this.config.language);

    const game = new Phaser.Game({
      type: rendererType,
      parent: container,
      width,
      height,
      backgroundColor: "#090E16",
      scale: {
        mode: Phaser.Scale.RESIZE,
        width,
        height,
        min: { width: MIN_CANVAS_WIDTH, height: MIN_CANVAS_HEIGHT },
      },
      render: { antialias: rendererType === Phaser.WEBGL, pixelArt: false, transparent: false },
      audio: { noAudio: true },
      scene: [this.scene],
    });
    this.phaserGame = game;

    try {
      await this.waitForSceneReady();
    } catch (error) {
      game.destroy(true);
      if (this.phaserGame === game) this.phaserGame = null;
      throw error;
    }
  }

  private waitForSceneReady(): Promise<void> {
    let timeout: ReturnType<typeof setTimeout> | null = null;
    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      timeout = setTimeout(
        () => reject(new Error("Game renderer did not start; using Canvas fallback")),
        SCENE_READY_TIMEOUT_MS,
      );
    });
    return Promise.race([this.sceneReadyPromise, timeoutPromise]).finally(() => {
      if (timeout !== null) clearTimeout(timeout);
    });
  }

  private markSceneReady(): void {
    if (this.sceneReady) return;
    this.sceneReady = true;
    if (this.phaserGame && this.renderer === "WebGL") this.watchContextLoss(this.phaserGame);
    this.resolveSceneReady?.();
    this.config.callbacks.onSceneReady?.();
  }

  private watchContextLoss(game: Phaser.Game): void {
    const canvas = game.canvas;
    if (!canvas || typeof canvas.addEventListener !== "function") return;
    const onLost = () => {
      void this.switchToCanvas();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    this.removeContextLostListener = () => canvas.removeEventListener("webglcontextlost", onLost);
  }

  /** Recreates the renderer with Canvas after a WebGL context failure. */
  private async switchToCanvas(): Promise<void> {
    if (this.destroyed || this.renderer !== "WebGL" || !this.phaserModule) return;
    const container = this.config.container;
    const width = Math.max(MIN_CANVAS_WIDTH, container.clientWidth || 960);
    const height = Math.max(MIN_CANVAS_HEIGHT, container.clientHeight || 600);
    const wasPaused = this.status === "paused";


    this.renderer = "Canvas";
    this.config.callbacks.onRendererChange?.("Canvas");
    try {
      await this.bootRenderer(width, height, this.phaserModule.CANVAS);
      if (this.destroyed) return;
      this.scene?.setPaused(wasPaused || this.status !== "playing");
    } catch (error) {
      this.config.callbacks.onError(
        error instanceof Error ? error.message : "Canvas renderer failed to start",
      );
    }
  }

  private updateBounds(width: number, height: number): void {
    const geometry = getGameArenaGeometry(width, height);
    this.targetManager?.setBounds({
      width: geometry.width,
      height: geometry.height,
      topY: geometry.spawnY,
      gameOverY: geometry.gameOverY,
    });
  }

  start(): void {
    if (this.destroyed || this.status === "playing" || this.status === "paused") return;

    this.resetSession();
    this.startClock();
    this.ensureTargetManager();
    this.scene?.setPaused(false);
    this.scene?.setLanguage(this.config.language);
    this.setStatus("playing");
    this.emitStats();
    this.emitTargets();
  }

  pause(): void {
    if (this.status !== "playing") return;
    this.freezeClock();
    this.scene?.setPaused(true);
    this.setStatus("paused");
  }

  resume(): void {
    if (this.status !== "paused") return;
    this.startClock();
    this.scene?.setPaused(false);
    this.setStatus("playing");
  }

  advanceLevel(): void {
    if (this.status !== "level-complete") return;

    const nextLevel = this.stats.level + 1;
    this.targets = [];
    this.resolvedThisLevel = 0;
    this.levelCompletePending = false;
    this.prefix = "";
    this.candidates.clear();
    this.suffixes.clear();
    this.levelConfig = getLevelConfig(this.config.mode, nextLevel, this.config.language);
    this.stats = { ...this.stats, level: nextLevel, waveProgress: 0 };

    this.targetManager?.clear();
    this.targetManager?.setLevel(this.levelConfig);
    this.scene?.clearTargets(true);
    this.scene?.setPaused(false);

    this.startClock();
    this.setStatus("playing");
    this.emitStats();
    this.emitTargets();
  }

  restart(): void {
    if (this.destroyed) return;

    this.resetSession();
    this.startClock();
    this.scene?.clearTargets(true);
    this.scene?.setPaused(false);
    this.setStatus("playing");
    this.emitStats();
    this.emitTargets();
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.bootAttempt += 1;
    this.renderAttempt += 1;
    this.resolveSceneReady?.();

    this.freezeClock();
    this.targetManager?.clear();
    this.targetManager = null;
    this.targetManagerFactory = null;
    this.scene?.clearTargets(true);
    this.removeContextLostListener?.();
    this.removeContextLostListener = null;
    this.phaserGame?.destroy(true);
    this.phaserGame = null;
    this.scene = null;
    this.phaserModule = null;
    this.sceneClass = null;
    this.initialized = false;
  }

  getRenderer(): GameRenderer {
    return this.renderer;
  }

  handleTyping(value: string): TypingAttemptResult {
    if (this.status !== "playing" || this.destroyed) return { ...EMPTY_ATTEMPT };

    const language = this.config.language;
    const input = normalizeForTyping(value, language);
    if (!input) return { ...EMPTY_ATTEMPT };
    let prefix = normalizeForTyping(this.prefix + input, language);
    const count = normalizedGraphemes(input, language).length;
    let matches = this.matching(prefix);
    // A half-space is joined to the preceding Dari grapheme and is no longer
    // visible after the shot. Accept the next letter with or without that joiner.
    if (!matches.length && language === "fa-AF" && this.prefix && /^\p{Letter}/u.test(input)) {
      prefix = this.prefix + "\u200c" + input;
      matches = this.matching(prefix);
    }
    if (!matches.length) {
      this.stats.combo = 0;
      this.stats.incorrectChars += count;
      this.stats.totalAttempts += count;
      this.refreshDerivedStats();
      this.emitStats();
      this.config.callbacks.onInputReset();
      return { ...EMPTY_ATTEMPT, resetInput: true, incorrectDelta: count };
    }

    // Stable sort preserves spawn order for equal danger. Exact wins over longer prefixes.
    const exact = matches.filter(t => normalizeForTyping(t.text, language) === prefix);
    const target = (exact.length ? exact : matches).sort((a,b) => b.y - a.y)[0];
    const total = graphemeLength(target.text);
    const progress = graphemeLength(prefix);
    const previous = graphemeLength(this.prefix);
    const correctDelta = Math.max(0, progress - previous);
    if (correctDelta) this.recentHits.push({ at: this.getElapsedMs(), count: correctDelta });
    this.stats.correctChars += correctDelta;
    this.stats.totalAttempts += correctDelta;
    this.setPrefix(prefix, matches);
    this.config.callbacks.onInputReset();
    this.refreshDerivedStats();
    this.emitStats();

    for (let step = previous + 1; step <= progress; step++) {
      const final = step === progress && exact.length > 0;
      const shot = { ...target, shotId: target.id + "-" + ++this.shotSequence,
        matchedGraphemes: step, remainingGraphemes: total - step, destroying: final };
      try {
        this.scene?.playDestroy(shot, final);
      } catch (error) {
        this.config.callbacks.onError(error instanceof Error ? error.message : "Shot animation failed");
      }
    }
    if (exact.length) {
      this.setPrefix("", []);
      this.completeTarget(target);
    }
    return { accepted: true, matchedTargetId: exact.length || matches.length === 1 ? target.id : null,
      ...(language === "fa-AF" && !exact.length && correctDelta ? { spokenPrefix: prefix } : {}),
      resetInput: true, correctDelta, incorrectDelta: 0 };
  }

  private matching(prefix: string, editing = false): TargetData[] {
    return this.getTargets().filter(t =>
      !t.destroying && (editing || !this.prefix || this.candidates.has(t.id)) &&
      normalizeForTyping(t.text, this.config.language).startsWith(prefix));
  }

  private setPrefix(prefix: string, matches: TargetData[]): void {
    this.prefix = prefix;
    this.candidates = new Set(matches.map(t => t.id));
    const progress = graphemeLength(prefix);
    this.suffixes.clear();
    for (const target of matches) {
      // Keep the original casing and joined script. Only the label changes.
      const suffix = toGraphemes(target.text).slice(progress).join("");
      this.suffixes.set(target.id, suffix);
    }
    this.emitTargets();
  }

  editPrefix(cancel = false): void {
    if (this.status !== "playing" || this.destroyed) return;
    const prefix = cancel ? "" : normalizedGraphemes(this.prefix, this.config.language).slice(0,-1).join("");
    this.setPrefix(prefix, prefix ? this.matching(prefix, true) : []);
  }

  private completeTarget(target: TargetData): void {
    const destroyed = this.targetManager?.remove(target.id) ?? this.removeLocalTarget(target.id);
    if (!destroyed) return;
    const scoreText = destroyed.baseText ?? destroyed.text;
    const breakdown = this.scoring.scoreTarget(
      destroyed.kind,
      graphemeLength(scoreText),
      this.stats.combo,
    );
    const combo = this.stats.combo + 1;

    this.stats = {
      ...this.stats,
      score: this.stats.score + breakdown.total,
      combo,
      maxCombo: Math.max(this.stats.maxCombo, combo),
      targetsCompleted: this.stats.targetsCompleted + 1,
    };
    this.stats.waveProgress = ++this.resolvedThisLevel;
    this.refreshDerivedStats();
    this.emitStats();
    this.emitTargets();
    try {
      this.config.callbacks.onTargetDestroyed({
        ...destroyed,
        text: scoreText,
        displayText: scoreText,
        destroying: false,
      });
    } catch (error) {
      console.warn("Completion feedback failed", error);
    }

    if (this.resolvedThisLevel < this.levelConfig.quota) return;
    if (this.status === "playing") {
      this.completeLevel();
      return;
    }
    // Defer the level banner until the player resumes; scoring still settles.
    this.levelCompletePending = true;
  }

  updateSettings(settings: GameSettings): void {
    this.settings = { ...settings };
    this.scene?.setAnimationsEnabled(settings.animationsEnabled);
  }

  getStats(): GameStats {
    return { ...this.stats };
  }

  getTargets(): TargetData[] {
    const current = this.targetManager?.getTargets() ?? this.targets;
    const progress = graphemeLength(this.prefix);
    return current.map(t => ({
      ...t,
      displayText: this.suffixes.get(t.id) ?? t.text,
      matchedGraphemes: this.candidates.has(t.id) ? progress : 0,
    }));
  }

  getStatus(): GameStatus {
    return this.status;
  }

  /** Called by GameScene once per rendered frame. */
  private tick(deltaMs: number): void {
    if (this.status !== "playing" || this.destroyed) return;

    this.targetManager?.update(deltaMs);

    const now = Date.now();
    if (now - this.lastStatsEmitAt >= STATS_EMIT_INTERVAL_MS) {
      this.refreshDerivedStats();
      this.emitStats();
      // Movement mutates manager targets in place; refresh the accessible DOM
      // mirror so its coordinates follow the rendered scene.
      this.emitTargets();
      this.lastStatsEmitAt = now;
    }
  }

  private ensureTargetManager(): void {
    if (this.targetManager || !this.targetManagerFactory) return;

    this.targetManager = new this.targetManagerFactory({
      mode: this.config.mode,
      language: this.config.language,
      level: this.levelConfig,
      bounds: this.getBounds(),
      onLifeLoss: (target) => this.handleLifeLoss(target),
      onTargetsChange: (targets) => this.acceptTargets(targets),
      getSpawnBudget: () => this.getSpawnBudget(),
    });
  }

  private resetSession(): void {
    this.recentHits.length = 0;
    this.stats = { ...INITIAL_STATS };
    this.targets = [];
    this.resolvedThisLevel = 0;
    this.levelCompletePending = false;
    this.prefix = "";
    this.candidates.clear();
    this.suffixes.clear();
    this.elapsedBeforePause = 0;
    this.startedAt = null;
    this.levelConfig = getLevelConfig(this.config.mode, 1, this.config.language);

    this.targetManager?.reset();
    this.targetManager?.setLevel(this.levelConfig);
    this.scene?.clearTargets(true);
  }

  private handleLifeLoss(target: TargetData): void {
    if (this.status !== "playing") return;

    this.targets = this.targets.filter((item) => item.id !== target.id);
    const lives = Math.max(0, this.stats.lives - 1);
    this.stats = { ...this.stats, lives, combo: 0 };
    this.suffixes.delete(target.id);
    if (this.candidates.delete(target.id) && !this.candidates.size) this.prefix = "";
    this.stats.waveProgress = ++this.resolvedThisLevel;
    this.scene?.playLifeLost();
    this.config.callbacks.onLifeLost(lives);
    this.config.callbacks.onInputReset();
    this.refreshDerivedStats();
    this.emitStats();
    this.emitTargets();

    if (lives === 0) this.gameOver(false);
    else if (this.resolvedThisLevel >= this.levelConfig.quota) this.completeLevel();
  }

  private completeLevel(): void {
    if (this.status !== "playing" || this.resolvedThisLevel < this.levelConfig.quota) return;
    if (this.targets.length || this.targetManager?.getTargets().length) return;
    this.levelCompletePending = true;
    this.freezeClock();
    this.refreshDerivedStats();

    this.stats = {
      ...this.stats,
      score: this.stats.score + this.scoring.levelCompletionBonus(),
      combo: 0,
    };

    this.targetManager?.clear();
    this.targets = [];
    this.scene?.clearTargets(true);
    this.scene?.playLevelComplete();

    this.emitStats();
    this.emitTargets();
    this.config.callbacks.onLevelComplete(this.stats.level);
    this.setStatus("level-complete");
  }

  private gameOver(completed: boolean): void {
    if (this.status === "game-over") return;

    this.freezeClock();
    this.refreshDerivedStats();
    this.targetManager?.clear();
    this.targets = [];
    this.scene?.clearTargets(true);

    const result: GameResult = {
      mode: this.config.mode,
      language: this.config.language,
      score: this.stats.score,
      highestLevel: this.stats.level,
      targetsCompleted: this.stats.targetsCompleted,
      correctChars: this.stats.correctChars,
      incorrectChars: this.stats.incorrectChars,
      accuracy: this.stats.accuracy,
      averageWpm: calculateWpm(this.stats.correctChars, this.stats.elapsedMs),
      bestWpm: this.stats.bestWpm,
      durationMs: this.stats.elapsedMs,
      completed,
      finishedAt: new Date().toISOString(),
    };

    this.emitTargets();
    this.config.callbacks.onGameOver(result);
    this.setStatus("game-over");
  }

  private getSpawnBudget(): number {
    if (this.status !== "playing" || this.levelCompletePending) return 0;
    return Math.max(0, this.levelConfig.quota - this.resolvedThisLevel - this.targets.length);
  }

  private getBounds(): TargetManagerBounds {
    const container = this.config.container;
    const geometry = getGameArenaGeometry(
      container?.clientWidth || 960,
      container?.clientHeight || 600,
    );
    return {
      width: geometry.width,
      height: geometry.height,
      topY: geometry.spawnY,
      gameOverY: geometry.gameOverY,
    };
  }

  private removeLocalTarget(id: string): TargetData | null {
    const index = this.targets.findIndex((target) => target.id === id);
    if (index < 0) return null;
    const [removed] = this.targets.splice(index, 1);
    this.targets = [...this.targets];
    return removed;
  }

  private acceptTargets(targets: readonly TargetData[]): void {
    this.targets = targets.map((target) => ({ ...target }));
    this.emitTargets();
  }

  private setStatus(status: GameStatus): void {
    this.status = status;
    this.config.callbacks.onStatusChange(status);
  }

  private emitStats(): void {
    this.config.callbacks.onStatsChange({ ...this.stats });
  }

  private emitTargets(): void {
    this.config.callbacks.onTargetsChange(this.getTargets());
  }

  private refreshDerivedStats(): void {
    const elapsedMs = this.getElapsedMs();
    while (this.recentHits.length && this.recentHits[0].at <= elapsedMs - 15000) {
      this.recentHits.shift();
    }
    const recent = this.recentHits.reduce((sum, hit) => sum + hit.count, 0);
    const wpm = calculateWpm(recent, Math.max(5000, Math.min(elapsedMs, 15000)));
    this.stats = {
      ...this.stats,
      elapsedMs,
      wpm,
      bestWpm: elapsedMs < 5000 ? 0 : Math.max(this.stats.bestWpm, wpm),
      accuracy: calculateAccuracy(this.stats.correctChars, this.stats.incorrectChars),
    };
  }

  private startClock(): void {
    this.startedAt = Date.now();
    this.lastStatsEmitAt = this.startedAt;
  }

  private freezeClock(): void {
    if (this.startedAt !== null) {
      this.elapsedBeforePause += Date.now() - this.startedAt;
      this.startedAt = null;
    }
  }

  private getElapsedMs(): number {
    return this.elapsedBeforePause + (this.startedAt === null ? 0 : Date.now() - this.startedAt);
  }
}

/**
 * Creates the same kind of color framebuffer Phaser uses internally. This
 * catches `Incomplete Attachment` before Phaser boots and lets the engine pick
 * the Canvas renderer on constrained GPUs, zero-sized parents or high DPRs.
 */
function canCreateWebGLFramebuffer(width: number, height: number): boolean {
  if (typeof document === "undefined") return false;

  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  let texture: WebGLTexture | null = null;
  let framebuffer: WebGLFramebuffer | null = null;

  try {
    const canvas = document.createElement("canvas");
    const attributes: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
    };
    gl =
      (canvas.getContext("webgl2", attributes) as WebGL2RenderingContext | null) ??
      (canvas.getContext("webgl", attributes) as WebGLRenderingContext | null);
    if (!gl || gl.isContextLost()) return false;

    const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0;
    if (maxTextureSize > 0 && (width > maxTextureSize || height > maxTextureSize)) return false;

    texture = gl.createTexture();
    framebuffer = gl.createFramebuffer();
    if (!texture || !framebuffer) return false;

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  } catch {
    return false;
  } finally {
    // Always release the probe context; otherwise repeated page loads exhaust
    // the browser's WebGL context limit and later games fail to boot.
    if (gl) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (framebuffer) gl.deleteFramebuffer(framebuffer);
      if (texture) gl.deleteTexture(texture);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  }
}
