import { describe, expect, it, vi } from "vitest";
import { TargetManager } from "@/game/engine/TargetManager";
import { GameEngine } from "@/game/engine/GameEngine";
import { getLevelConfig } from "@/game/systems/LevelSystem";
import type { GameEngineCallbacks, GameStatus, TargetData } from "@/types/game";
import type { LanguageCode } from "@/types/language";

interface InternalEngine {
  targets: TargetData[];
  tick: (ms: number) => void;
  targetManagerFactory: typeof TargetManager;
  resolvedThisLevel: number;
  handleLifeLoss: (target: TargetData) => void;
}

function asInternal(engine: GameEngine): InternalEngine {
  return engine as unknown as InternalEngine;
}

function makeTarget(text: string, y = 100): TargetData {
  return {
    id: `target-${text}`,
    text,
    kind: "word",
    language: "en",
    x: 200,
    y,
    speed: 10,
    matchedGraphemes: 0,
  };
}

function createEngine(language: LanguageCode = "en") {
  const callbacks: GameEngineCallbacks = {
    onStatsChange: vi.fn(),
    onTargetsChange: vi.fn(),
    onStatusChange: vi.fn(),
    onInputReset: vi.fn(),
    onTargetDestroyed: vi.fn(),
    onLevelComplete: vi.fn(),
    onGameOver: vi.fn(),
    onLifeLost: vi.fn(),
    onError: vi.fn(),
  };
  const container = { clientWidth: 960, clientHeight: 600 } as HTMLElement;
  const engine = new GameEngine({
    container,
    mode: "words",
    language,
    settings: {
      soundEnabled: false,
      speechEnabled: false,
      speechRate: 1,
      speechVolume: 0.5,
      animationsEnabled: false,
    },
    callbacks,
  });
  return { engine, callbacks };
}

function statuses(callbacks: GameEngineCallbacks): GameStatus[] {
  const mock = callbacks.onStatusChange as ReturnType<typeof vi.fn>;
  return mock.mock.calls.map(([status]) => status as GameStatus);
}

describe("GameEngine (headless rules)", () => {
  it("transitions through start, pause, resume, and restart", () => {
    const { engine, callbacks } = createEngine();
    expect(engine.getStatus()).toBe("menu");

    engine.start();
    expect(engine.getStatus()).toBe("playing");
    expect(statuses(callbacks)).toEqual(["playing"]);

    engine.pause();
    expect(engine.getStatus()).toBe("paused");
    expect(engine.handleTyping("orbit").accepted).toBe(false);

    engine.resume();
    expect(engine.getStatus()).toBe("playing");
    expect(statuses(callbacks)).toEqual(["playing", "paused", "playing"]);

    engine.restart();
    expect(engine.getStats()).toMatchObject({
      score: 0,
      lives: 3,
      level: 1,
      combo: 0,
      targetsCompleted: 0,
    });
  });

  it("highlights a prefix and awards score only for an exact match", () => {
    const { engine, callbacks } = createEngine();
    engine.start();
    asInternal(engine).targets = [makeTarget("orbit")];

    const partial = engine.handleTyping("orb");
    expect(partial).toMatchObject({ accepted: true, correctDelta: 3, incorrectDelta: 0 });
    expect(engine.getTargets()[0].matchedGraphemes).toBe(3);
    expect(callbacks.onTargetDestroyed).not.toHaveBeenCalled();

    // Only the unshot suffix is matchable; each grapheme gets its own bullet.
    const exact = engine.handleTyping("it");
    expect(exact).toMatchObject({ accepted: true, matchedTargetId: "target-orbit", resetInput: true });
    expect(callbacks.onTargetDestroyed).toHaveBeenCalledTimes(1);
    expect(callbacks.onInputReset).toHaveBeenCalledTimes(2);
    expect(engine.getStats()).toMatchObject({
      score: 130,
      combo: 1,
      targetsCompleted: 1,
      accuracy: 100,
    });
    expect(engine.getTargets()).toHaveLength(0);

    const scoreBefore = engine.getStats().score;
    const wrong = engine.handleTyping("xyz");
    expect(wrong).toMatchObject({ accepted: false, correctDelta: 0, incorrectDelta: 3 });
    expect(engine.getStats().score).toBe(scoreBefore);
    expect(engine.getStats().accuracy).toBeLessThan(100);
  });

  it("clears the level with a bonus and advances to the next level", () => {
    const { engine, callbacks } = createEngine();
    engine.start();
    asInternal(engine).targets = [makeTarget("orbit")];
    asInternal(engine).resolvedThisLevel = getLevelConfig("words", 1).quota - 1;

    engine.handleTyping("orbit");

    expect(callbacks.onLevelComplete).toHaveBeenCalledWith(1);
    expect(engine.getStatus()).toBe("level-complete");
    expect(engine.getStats().score).toBe(130 + 300);
    expect(engine.getTargets()).toHaveLength(0);

    engine.advanceLevel();
    expect(engine.getStatus()).toBe("playing");
    expect(engine.getStats().level).toBe(2);
  });

  it("ends the game after three life losses", () => {
    const { engine, callbacks } = createEngine();
    engine.start();
    const target = makeTarget("orbit");

    asInternal(engine).handleLifeLoss(target);
    asInternal(engine).handleLifeLoss(target);
    expect(engine.getStatus()).toBe("playing");
    expect(callbacks.onLifeLost).toHaveBeenCalledTimes(2);

    asInternal(engine).handleLifeLoss(target);
    expect(engine.getStatus()).toBe("game-over");
    expect(callbacks.onLifeLost).toHaveBeenNthCalledWith(3, 0);
    expect(callbacks.onGameOver).toHaveBeenCalledTimes(1);
    expect(callbacks.onGameOver).toHaveBeenCalledWith(
      expect.objectContaining({ completed: false, highestLevel: 1, score: 0 }),
    );
    expect(statuses(callbacks)).toEqual(["playing", "game-over"]);
  });

  it("matches Persian targets typed with alternate Arabic letters", () => {
    const { engine, callbacks } = createEngine("fa-AF");
    engine.start();
    const target = { ...makeTarget("کتاب"), language: "fa-AF" as const, kind: "word" as const };
    asInternal(engine).targets = [target];

    expect(engine.handleTyping("كتاب")).toMatchObject({
      accepted: true,
      matchedTargetId: target.id,
      correctDelta: 4,
      incorrectDelta: 0,
    });
    expect(engine.getStats().correctChars).toBe(4);
    expect(callbacks.onTargetDestroyed).toHaveBeenCalledWith(expect.objectContaining({ text: "کتاب" }));
  });
});

it("simulates 30 active minutes with live positions and repeated restarts", () => {
  vi.useFakeTimers();
  const random = vi.spyOn(Math, "random").mockReturnValue(0.42);
  try {
    const { engine } = createEngine();
    const rules = asInternal(engine);
    // Do not retain 30 minutes of React snapshots in spy histories.
    const callbacks = (engine as unknown as { config: {callbacks: GameEngineCallbacks} }).config.callbacks;
    for (const key of Object.keys(callbacks) as (keyof GameEngineCallbacks)[]) {
      callbacks[key] = () => {};
    }
    rules.targetManagerFactory = TargetManager;
    engine.start();
    for (let run = 0; run < 20; run++) {
      engine.pause();
      engine.resume();
      engine.restart();
      expect(engine.getTargets()).toHaveLength(0);
    }
    let maxCount = 0;
    for (let frame = 0; frame < 18000; frame++) {
      vi.advanceTimersByTime(100);
      rules.tick(100);
      const targets = engine.getTargets();
      maxCount = Math.max(maxCount, targets.length);
      if (targets.length && frame % 10 === 0) {
        const y = targets[0].y;
        engine.pause();
        rules.tick(100);
        expect(engine.getTargets()[0].y).toBe(y);
        engine.resume();
        for (const target of targets) engine.handleTyping(target.text);
      }
      if (engine.getStatus() === "level-complete") engine.advanceLevel();
    }
    expect(engine.getStats().targetsCompleted).toBeGreaterThan(100);
    expect(engine.getStats().elapsedMs).toBeGreaterThanOrEqual(1799700);
    expect(maxCount).toBeLessThanOrEqual(6);
    expect(engine.getStats().lives).toBe(3);
    engine.destroy();
  } finally {
    random.mockRestore();
    vi.useRealTimers();
  }
}, 30000);

it("keeps the prefix across a typo and edits one grapheme at a time", () => {
  const { engine } = createEngine("fa-AF");
  engine.start();
  asInternal(engine).targets = [makeTarget("می‌روم")];
  for (const char of "مي‌") engine.handleTyping(char);
  expect(engine.getTargets()[0].matchedGraphemes).toBe(2);
  engine.editPrefix();
  expect(engine.getTargets()[0].matchedGraphemes).toBe(1);
  engine.handleTyping("x");
  engine.handleTyping("ی‌روم");
  expect(engine.getStats()).toMatchObject({targetsCompleted: 1, incorrectChars: 1});
});

it("erases only accepted characters and restores the full sentence on cancellation", () => {
  const { engine, callbacks } = createEngine();
  engine.start();
  const text = "Fly home.";
  asInternal(engine).targets = [{ ...makeTarget(text), kind: "sentence" }];
  for (const [key, suffix] of [["f","ly home."], ["x","ly home."], ["l","y home."], ["y"," home."], [" ","home."]]) {
    engine.handleTyping(key);
    expect(engine.getTargets()[0]).toMatchObject({ text, displayText: suffix });
  }
  engine.editPrefix();
  expect(engine.getTargets()[0].displayText).toBe(" home.");
  engine.editPrefix(true);
  expect(engine.getTargets()[0].displayText).toBe(text);
  engine.handleTyping("Fly home");
  expect(engine.getTargets()[0].displayText).toBe(".");
  engine.handleTyping(".");
  expect(engine.getTargets()).toHaveLength(0);
  expect(callbacks.onTargetDestroyed).toHaveBeenCalledWith(expect.objectContaining({ text }));
});

it("accepts the visible Dari suffix after a hidden half-space", () => {
  const { engine } = createEngine("fa-AF");
  engine.start();
  asInternal(engine).targets = [makeTarget("می‌روم")];
  engine.handleTyping("می");
  expect(engine.getTargets()[0].displayText).toBe("روم");
  for (const char of "روم") engine.handleTyping(char);
  expect(engine.getStats()).toMatchObject({ targetsCompleted: 1, incorrectChars: 0 });
});
