import { describe, expect, it } from "vitest";
import { TargetManager } from "@/game/engine/TargetManager";
import { getLevelConfig } from "@/game/systems/LevelSystem";
import { SHIP_CENTER_FROM_BOTTOM, TARGET_HALF_HEIGHT } from "@/game/systems/GameGeometry";
import type { LanguageCode } from "@/types/language";

function advance(manager: TargetManager, milliseconds: number): void {
  const step = 100;
  let remaining = milliseconds;
  while (remaining > 0) {
    manager.update(Math.min(step, remaining));
    remaining -= step;
  }
}

function createManager(language: LanguageCode) {
  const losses: string[] = [];
  const budget = { value: 10 };
  const manager = new TargetManager({
    mode: "words",
    language,
    level: getLevelConfig("words", 1),
    bounds: { width: 960, height: 600, topY: 28, gameOverY: 82 },
    onLifeLoss: (target) => losses.push(target.text),
    getSpawnBudget: () => budget.value,
    random: () => 0.2,
  });
  return { manager, losses, budget };
}

describe("TargetManager", () => {
  for (const language of ["en", "fa-AF"] as const) {
    it(`spawns ${language} content, moves it and reports boundary loss`, () => {
      const { manager, losses } = createManager(language);

      advance(manager, 1500);
      const [target] = manager.getTargets();
      expect(target).toBeDefined();
      expect(target.language).toBe(language);
      expect(target.y).toBe(28);

      advance(manager, 1000);
      expect(losses).toContain(target.text);
      expect(manager.getTargets()).toHaveLength(0);
    });
  }

  it("never spawns duplicate active text when the eligible pool is exhausted", () => {
    const losses: string[] = [];
    const manager = new TargetManager({
      mode: "letters",
      language: "en",
      level: {
        ...getLevelConfig("letters", 1),
        minLength: 1,
        maxLength: 1,
        maxConcurrent: 30,
        spawnIntervalMs: 10,
      },
      bounds: { width: 960, height: 600, topY: 28, gameOverY: 100_000 },
      onLifeLoss: (target) => losses.push(target.text),
      getSpawnBudget: () => 30,
      random: () => 0.2,
    });

    advance(manager, 4000);
    const targets = manager.getTargets();

    expect(targets.length).toBeGreaterThan(10);
    expect(new Set(targets.map((target) => target.text)).size).toBe(targets.length);
    expect(losses).toEqual([]);
  });

  it("freezes a completed target so it cannot cross the boundary before impact", () => {
    const { manager, losses, budget } = createManager("fa-AF");
    advance(manager, 1500);
    const [target] = manager.getTargets();
    expect(manager.markDestroying(target.id)).toBe(true);
    expect(manager.markDestroying(target.id)).toBe(false);
    budget.value = 0;

    const frozenY = target.y;
    advance(manager, 5000);

    expect(losses).toEqual([]);
    expect(manager.getTargets()[0]).toMatchObject({ id: target.id, y: frozenY, destroying: true });
  });

  it("costs a life when a target hits the ship", () => {
    const losses: string[] = [];
    const budget = { value: 1 };
    const manager = new TargetManager({
      mode: "words",
      language: "en",
      level: {
        ...getLevelConfig("words", 1),
        speed: 100,
        spawnIntervalMs: 100,
        maxConcurrent: 1,
        quota: 1,
      },
      bounds: {
        width: 1000,
        height: 600,
        topY: 28,
        gameOverY: 600 - SHIP_CENTER_FROM_BOTTOM,
      },
      onLifeLoss: (target) => losses.push(target.id),
      getSpawnBudget: () => budget.value,
      random: () => 0.2,
    });

    advance(manager, 120);
    budget.value = 0;
    const [target] = manager.getTargets();
    expect(target).toBeDefined();

    const shipY = 600 - SHIP_CENTER_FROM_BOTTOM;
    advance(manager, 5000);
    expect(losses).toEqual([]);
    expect(manager.getTargets()).toHaveLength(1);
    expect(manager.getTargets()[0].y).toBeLessThan(shipY - TARGET_HALF_HEIGHT);

    advance(manager, 300);
    expect(losses).toEqual([target.id]);
    expect(manager.getTargets()).toHaveLength(0);
  });
});

it("sends words behind moving sentences and restarts the mixed sequence on a new wave", () => {
  const manager = new TargetManager({
    mode: "progressive", language: "en",
    level: getLevelConfig("progressive", 3),
    bounds: {width: 960, height: 600, topY: 28, gameOverY: 600},
    getSpawnBudget: () => 20, random: () => 0.2, onLifeLoss: () => {},
  });
  advance(manager, 4100);
  const [sentence] = manager.getTargets();
  expect(manager.getTargets().map(t => t.kind)).toEqual(["sentence", "word"]);
  expect(sentence).toMatchObject({kind: "sentence", x: 480});
  manager.remove(sentence.id);
  advance(manager, 1800);
  expect(manager.getTargets().map(t => t.kind)).toEqual(["word", "letter"]);
  manager.reset();
  manager.setLevel(getLevelConfig("progressive", 1));
  advance(manager, 3500);
  expect(manager.getTargets().map(t => t.kind)).toEqual(["letter", "letter"]);
});

it.each(["en", "fa-AF"] as const)("aims %s words at the ship and accelerates each wave", language => {
  const level = getLevelConfig("progressive", 2);
  const hits: number[] = [];
  const manager = new TargetManager({
    mode: "progressive", language, level,
    bounds: {width: 900, height: 600, topY: 28, gameOverY: 600 - SHIP_CENTER_FROM_BOTTOM},
    getSpawnBudget: () => 1, random: () => 0.2, onLifeLoss: t => hits.push(t.x),
  });
  advance(manager, level.spawnIntervalMs);
  const [word] = manager.getTargets();
  expect(word.kind).toBe("word");
  expect(word.x).not.toBe(450);
  advance(manager, 8000);
  expect(Math.abs(manager.getTargets()[0].x - 450)).toBeLessThan(Math.abs(word.x - 450));
  expect(hits).toEqual([]);
  advance(manager, 7300);
  expect(hits).toEqual([450]);
  expect(level.speed).toBeGreaterThan(getLevelConfig("progressive", 1).speed);
  expect(level.speed).toBeLessThan(getLevelConfig("progressive", 3).speed);
});

it.each(["en", "fa-AF"] as const)("expands %s lessons without repeating early targets", language => {
  const level = getLevelConfig("progressive", 1);
  const manager = new TargetManager({
    mode: "progressive", language, level,
    bounds: {width: 900, height: 600, topY: 28, gameOverY: 568},
    getSpawnBudget: () => 1, random: () => 0, onLifeLoss: () => {},
  });
  for (const wave of [1, 2, 3]) {
    const config = getLevelConfig("progressive", wave, language);
    manager.setLevel(config);
    const seen = new Set<string>();
    for (let i = 0; i < config.quota; i++) {
      advance(manager, config.spawnIntervalMs);
      const [target] = manager.getTargets();
      seen.add(target.text);
      manager.remove(target.id);
    }
    expect(seen.size).toBe(config.quota);
  }
});
