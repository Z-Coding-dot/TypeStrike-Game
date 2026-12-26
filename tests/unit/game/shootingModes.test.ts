import { describe, expect, it, vi } from "vitest";
import { GameEngine } from "@/game/engine/GameEngine";
import type { GameEngineCallbacks, GameMode, TargetData } from "@/types/game";

interface ShotRecord {
  target: TargetData;
  final: boolean;
}

interface InternalEngine {
  targets: TargetData[];
  impact: (target: TargetData) => void;
  scene: unknown;
}

function asInternal(engine: GameEngine): InternalEngine {
  return engine as unknown as InternalEngine;
}

function makeTarget(text: string, kind: TargetData["kind"], id: string): TargetData {
  return {
    id,
    text,
    displayText: text,
    baseText: text,
    kind,
    language: "en",
    x: 200,
    y: 100,
    speed: 0,
    matchedGraphemes: 0,
    ...(kind === "letter" ? { remainingGraphemes: Array.from(text).length } : {}),
  };
}

function createEngine(mode: GameMode, autoImpact = true) {
  const callbacks: GameEngineCallbacks = {
    onStatsChange: vi.fn(),
    onTargetsChange: vi.fn(),
    onStatusChange: vi.fn(),
    onInputReset: vi.fn(),
    onTargetDestroyed: vi.fn(),
    onShotFired: vi.fn(),
    onShotImpact: vi.fn(),
    onLevelComplete: vi.fn(),
    onGameOver: vi.fn(),
    onLifeLost: vi.fn(),
    onError: vi.fn(),
  };
  const container = { clientWidth: 960, clientHeight: 600 } as HTMLElement;
  const engine = new GameEngine({
    container,
    mode,
    language: "en",
    settings: {
      soundEnabled: false,
      speechEnabled: false,
      speechRate: 1,
      speechVolume: 0.5,
      animationsEnabled: true,
    },
    callbacks,
  });
  const shots: ShotRecord[] = [];

  const scene = {
    playDestroy: (target: TargetData, final: boolean) => {
      shots.push({ target: { ...target }, final });
      callbacks.onShotFired?.(target);
      if (autoImpact) {
        callbacks.onShotImpact?.(target);
      }
    },
    playLifeLost: () => undefined,
    playLevelComplete: () => undefined,
    clearTargets: () => undefined,
    setPaused: () => undefined,
    setLanguage: () => undefined,
    setAnimationsEnabled: () => undefined,
  };
  asInternal(engine).scene = scene;
  asInternal(engine).impact = target => callbacks.onShotImpact?.(target);

  return { engine, callbacks, shots };
}

function impact(engine: GameEngine, target: TargetData): void {
  asInternal(engine).impact(target);
}

function mockOf(callback: unknown) {
  return callback as ReturnType<typeof vi.fn>;
}

describe("mode-specific shooting", () => {
  it("fires one bullet per correctly typed grapheme and keeps the target visible until the last lands", () => {
    const { engine, callbacks, shots } = createEngine("letters", false);
    engine.start();
    asInternal(engine).targets = [makeTarget("ab", "letter", "letters-1")];

    const first = engine.handleTyping("a");
    expect(first).toMatchObject({ accepted: true, resetInput: true });
    expect(shots).toHaveLength(1);
    expect(shots[0]).toMatchObject({ final: false });
    expect(callbacks.onTargetDestroyed).not.toHaveBeenCalled();
    expect(engine.getStats().score).toBe(0);

    impact(engine, shots[0].target);
    // The original stays intact while the first character disappears.
    expect(engine.getTargets()).toMatchObject([
      { id: "letters-1", text: "ab", displayText: "b", matchedGraphemes: 1 },
    ]);

    engine.handleTyping("b");
    expect(shots).toHaveLength(2);
    expect(shots[1]).toMatchObject({ final: true });
    impact(engine, shots[1].target);

    expect(mockOf(callbacks.onTargetDestroyed)).toHaveBeenCalledTimes(1);
    expect(mockOf(callbacks.onTargetDestroyed)).toHaveBeenCalledWith(
      expect.objectContaining({ text: "ab", baseText: "ab" }),
    );
    expect(engine.getStats()).toMatchObject({ score: 15, targetsCompleted: 1 });
    expect(engine.getTargets()).toHaveLength(0);
  });

  it("does not fire a second bullet while a target's shot is still in flight", () => {
    const { engine, callbacks, shots } = createEngine("letters", false);
    engine.start();
    asInternal(engine).targets = [makeTarget("a", "letter", "letters-1")];

    expect(engine.handleTyping("a")).toMatchObject({ accepted: true, resetInput: true });
    const duplicate = engine.handleTyping("a");

    expect(shots).toHaveLength(1);
    // Rejected input is released so the player can immediately try another target.
    expect(duplicate).toMatchObject({ accepted: false, resetInput: true });
    expect(mockOf(callbacks.onInputReset)).toHaveBeenCalledTimes(2);
    expect(engine.getTargets()).toHaveLength(0);
    expect(engine.getStats().targetsCompleted).toBe(1);
  });

  it("resolves twins in spawn order with no impact delay", () => {
    const { engine, callbacks, shots } = createEngine("words", false);
    engine.start();
    asInternal(engine).targets = [
      makeTarget("orbit", "word", "words-1"),
      makeTarget("orbit", "word", "words-2"),
    ];

    expect(engine.handleTyping("orbit")).toMatchObject({ accepted: true, resetInput: true });
    expect(shots).toHaveLength(5);

    const twin = engine.handleTyping("orbit");
    expect(twin).toMatchObject({ accepted: true, matchedTargetId: "words-2", resetInput: true });
    expect(shots).toHaveLength(10);
    expect(shots[0].target.id).toBe("words-1");
    expect(mockOf(callbacks.onInputReset)).toHaveBeenCalledTimes(2);
  });

  it("fires one projectile per grapheme of a word and scores only on the last", () => {
    const { engine, callbacks, shots } = createEngine("words");
    engine.start();
    asInternal(engine).targets = [makeTarget("orbit", "word", "words-1")];

    const partial = engine.handleTyping("orb");
    expect(partial).toMatchObject({ accepted: true, resetInput: true });
    expect(shots).toHaveLength(3);
    expect(shots.map((shot) => shot.final)).toEqual([false, false, false]);
    expect(callbacks.onTargetDestroyed).not.toHaveBeenCalled();
    expect(engine.getTargets()[0].matchedGraphemes).toBe(3);

    engine.handleTyping("it");
    expect(shots).toHaveLength(5);
    expect(shots[4].final).toBe(true);
    expect(mockOf(callbacks.onTargetDestroyed)).toHaveBeenCalledTimes(1);
    expect(engine.getStats()).toMatchObject({ score: 130, targetsCompleted: 1 });

    for (const shot of shots) impact(engine, shot.target);
    expect(mockOf(callbacks.onTargetDestroyed)).toHaveBeenCalledTimes(1);
    expect(engine.getStats().score).toBe(130);
  });

  it("does not spend a valid prefix when the rest of the typed value is wrong", () => {
    const { engine, callbacks, shots } = createEngine("words", false);
    engine.start();
    asInternal(engine).targets = [makeTarget("orbit", "word", "words-1")];

    const typo = engine.handleTyping("orbx");
    expect(typo).toMatchObject({ accepted: false, resetInput: true });
    expect(shots).toHaveLength(0);
    expect(engine.getTargets()[0].matchedGraphemes).toBe(0);
    expect(mockOf(callbacks.onInputReset)).toHaveBeenCalledTimes(1);

    expect(engine.handleTyping("orbit")).toMatchObject({ accepted: true, resetInput: true });
    expect(shots).toHaveLength(5);
    expect(shots[4].target).toMatchObject({ id: "words-1", matchedGraphemes: 5, destroying: true });
    expect(engine.getTargets()).toHaveLength(0);
  });

  it("settles a shot frozen by a pause without awarding it twice", () => {
    const { engine, callbacks, shots } = createEngine("words", false);
    engine.start();
    asInternal(engine).targets = [makeTarget("orbit", "word", "words-1")];

    engine.handleTyping("orbit");
    expect(shots).toHaveLength(5);
    expect(callbacks.onTargetDestroyed).toHaveBeenCalledTimes(1);

    engine.pause();
    for (const shot of shots) impact(engine, shot.target);
    expect(mockOf(callbacks.onTargetDestroyed)).toHaveBeenCalledTimes(1);
    expect(engine.getStats().score).toBe(130);
    expect(engine.getTargets()).toHaveLength(0);
    expect(engine.getStatus()).toBe("paused");

    for (const shot of shots) impact(engine, shot.target);
    expect(mockOf(callbacks.onTargetDestroyed)).toHaveBeenCalledTimes(1);
    expect(engine.getStats().score).toBe(130);
  });

  it("settles the shot even when the shot-fired callback throws", () => {
    const { engine, callbacks, shots } = createEngine("words", false);
    engine.start();
    asInternal(engine).targets = [makeTarget("orbit", "word", "words-1")];
    mockOf(callbacks.onShotFired).mockImplementationOnce(() => {
      throw new Error("sound failed");
    });

    const attempt = engine.handleTyping("orbit");

    expect(attempt).toMatchObject({ accepted: true, resetInput: true });
    expect(shots).toHaveLength(5);
    for (const shot of shots) impact(engine, shot.target);
    expect(engine.getStats().targetsCompleted).toBe(1);
    expect(engine.getTargets()).toHaveLength(0);
    expect(mockOf(callbacks.onError)).toHaveBeenCalledTimes(1);
    expect(mockOf(callbacks.onError)).toHaveBeenCalledWith("sound failed");
  });

  it("fires one projectile per grapheme of a sentence", () => {
    const { engine, callbacks, shots } = createEngine("sentences");
    engine.start();
    const sentence = "The signal is clear.";
    asInternal(engine).targets = [makeTarget(sentence, "sentence", "sentences-1")];

    engine.handleTyping("The signal");
    expect(shots).toHaveLength(10);
    expect(callbacks.onTargetDestroyed).not.toHaveBeenCalled();
    expect(engine.getTargets()[0].matchedGraphemes).toBe(10);

    engine.handleTyping(" is clear.");
    expect(shots).toHaveLength(20);
    expect(shots[19].final).toBe(true);
    expect(mockOf(callbacks.onShotFired)).toHaveBeenCalledTimes(20);
    expect(mockOf(callbacks.onTargetDestroyed)).toHaveBeenCalledTimes(1);
    expect(engine.getStats().targetsCompleted).toBe(1);
    expect(engine.getTargets()).toHaveLength(0);
  });
});

it("narrows shared prefixes and scores without waiting for impact", () => {
  const { engine, shots } = createEngine("words", false);
  engine.start();
  asInternal(engine).targets = ["space","speed","star"].map(text => makeTarget(text,"word",text));
  engine.handleTyping("s");
  expect(engine.getTargets().map(t => t.matchedGraphemes)).toEqual([1,1,1]);
  engine.handleTyping("p");
  expect(engine.getTargets().map(t => t.matchedGraphemes)).toEqual([2,2,0]);
  engine.handleTyping("x");
  engine.handleTyping("eed");
  expect(engine.getStats()).toMatchObject({targetsCompleted:1, incorrectChars:1});
  engine.handleTyping("star");
  expect(engine.getStats().targetsCompleted).toBe(2);
  for (const shot of shots) impact(engine, shot.target);
  expect(engine.getStats().targetsCompleted).toBe(2);
});

it("settles a word even if the renderer never reports impact", () => {
  const {engine} = createEngine("words", false);
  engine.start();
  asInternal(engine).targets = [makeTarget("orbit","word","one")];
  engine.handleTyping("orbit");
  expect(engine.getStats().score).toBe(130);
});
