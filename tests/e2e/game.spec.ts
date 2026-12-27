import { expect, test, type Page } from "@playwright/test";

import { reachWave } from "./progression";

async function openGame(page: Page): Promise<void> {
  await page.goto("/game");
  await expect(page.getByTestId("game-page")).toBeVisible();
  await page.getByTestId("language-en").first().click();
}

async function startGame(page: Page, wave = 1): Promise<void> {
  await openGame(page);
  await expect(page.getByTestId("start-game")).toBeEnabled({ timeout: 20_000 });
  await page.getByTestId("start-game").click();
  await expect(page.getByTestId("game-menu")).toHaveCount(0);
  await expect(page.getByTestId("typing-input")).toBeAttached();
  await expect(page.getByTestId("typing-input")).toBeFocused();
  await reachWave(page, wave);
}

async function readStat(page: Page, name: "score" | "level" | "lives" | "shot-count" | "impact-count"): Promise<number> {
  const value = await page.getByTestId("game-scene").getAttribute(`data-${name}`);
  return Number(value ?? 0) || 0;
}

async function typeTarget(page: Page, text: string): Promise<void> {
  const input = page.getByTestId("typing-input");
  await input.focus();
  await page.keyboard.insertText(text);
}

/** Types a target and waits for one projectile per grapheme to land and score. */
async function typeAndDestroy(page: Page, text: string): Promise<void> {
  const impactsBefore = await readStat(page, "impact-count");
  const expectedImpacts = Math.max(1, Array.from(text).length);
  await typeTarget(page, text);
  await expect.poll(() => readStat(page, "impact-count")).toBe(impactsBefore + expectedImpacts);
  await expect(page.getByTestId("typing-input")).toHaveValue("");
}

test("game starts without authentication", async ({ page }) => {
  await openGame(page);
  await expect(page.getByTestId("game-menu")).toBeVisible();
  await expect(page.getByTestId("start-game")).toBeEnabled({ timeout: 20_000 });
  await expect(page).not.toHaveURL(/login|signin/);
});

test("one run starts on letters without a mode picker", async ({ page }) => {
  await startGame(page);
  await expect(page.getByTestId("mode-selector")).toHaveCount(0);
  await expect(page.getByTestId("game-scene")).toBeVisible();
  await expect(page.getByTestId("target-item").first()).toHaveAttribute("data-kind","letter");
});

test("active HUD stays minimal and the typing input is unobtrusive", async ({ page }) => {
  await startGame(page);

  for (const testId of ["hud-score", "hud-level", "hud-wpm", "hud-accuracy", "hud-time", "hud-lives", "hud-combo"]) {
    await expect(page.getByTestId(testId)).toBeVisible();
  }
  await expect(page.getByText("LANGUAGE", { exact: true })).toHaveCount(0);
  await expect(page.getByTestId("language-selector")).toHaveCount(0);
  await expect(page.getByRole("progressbar")).toHaveCount(0);
  await expect(page.getByTestId("pause-toggle")).toBeVisible();
  await page.getByTestId("open-settings").click();
  await expect(page.getByTestId("game-scene")).toHaveAttribute("data-status", "paused");
  await expect(page.getByTestId("settings-panel")).toBeVisible();
  await page.getByRole("button", { name: "Close settings" }).click();
  await page.getByTestId("resume-game").click();
  await expect(page.getByTestId("typing-input")).toBeFocused();

  const inputClass = await page.getByTestId("typing-input").getAttribute("class");
  expect(inputClass).toContain("ts-sr-only");
  await expect(page.getByTestId("typing-card")).toHaveCount(0);
});

test("level completion advances automatically with a non-blocking notice", async ({ page }) => {
  await startGame(page);
  await expect.poll(() => readStat(page, "level")).toBe(1);

  // The first wave introduces six single letters.
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const scene = page.getByTestId("game-scene");
    if (
      (await scene.getAttribute("data-status")) === "level-complete" ||
      (await page.getByTestId("level-notice").count()) > 0
    ) {
      break;
    }
    const target = page.getByTestId("target-item").first();
    await expect(target).toBeVisible({ timeout: 20_000 });
    await typeAndDestroy(page, (await target.innerText()).trim());
  }

  const notice = page.getByTestId("level-notice");
  await expect(notice).toBeVisible({ timeout: 10_000 });
  await expect(notice).toContainText("Entering level");
  await expect(notice).toContainText("2");
  await expect.poll(() => readStat(page, "level")).toBe(2);
  await expect(page.getByTestId("level-complete")).toHaveCount(0);
  await expect(page.getByTestId("next-level")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByTestId("typing-input")).toBeAttached();
  await expect(page.getByTestId("typing-input")).toBeFocused();
});

test("the word being typed is highlighted after the first correct grapheme", async ({ page }) => {
  await startGame(page, 2);
  const target = page.getByTestId("target-item").first();
  await expect(target).toBeVisible({ timeout: 20_000 });

  const readClass = async () => (await target.getAttribute("class")) ?? "";
  expect(await readClass()).not.toContain("text-[var(--color-primary)]");
  expect(await readClass()).not.toContain("font-semibold");

  await typeTarget(page, (await target.innerText()).trim().slice(0, 1));
  await expect(target).toHaveAttribute("data-matched", "1");
  expect(await readClass()).toContain("text-[var(--color-primary)]");
  expect(await readClass()).toContain("font-semibold");
});

test("the DOM target mirror is accessible but never painted as a second target", async ({ page }) => {
  await startGame(page);
  const mirror = page.getByTestId("target-mirror");
  await expect(mirror).toBeAttached();

  const hidden = await mirror.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const style = window.getComputedStyle(node);
    return box.width <= 1 && box.height <= 1 && style.overflow === "hidden";
  });
  expect(hidden).toBe(true);
});

test("correct typing fires a visible shot before scoring on impact", async ({ page }) => {
  await startGame(page);
  const target = page.getByTestId("target-item").first();
  await expect(target).toBeVisible({ timeout: 20_000 });
  const targetText = (await target.innerText()).trim();
  expect(targetText.length).toBeGreaterThan(0);

  const scoreBefore = await readStat(page, "score");
  const shotsBefore = await readStat(page, "shot-count");
  const impactsBefore = await readStat(page, "impact-count");
  const expectedShots = Array.from(targetText).length;

  await typeTarget(page, targetText);

  await expect.poll(() => readStat(page, "shot-count")).toBe(shotsBefore + expectedShots);
  await expect.poll(() => readStat(page, "impact-count")).toBe(impactsBefore + expectedShots);
  await expect.poll(() => readStat(page, "score")).toBeGreaterThan(scoreBefore);
  await expect(page.getByTestId("typing-input")).toHaveValue("");
});

test("shoot and impact sounds are requested as separate effects", async ({ page }) => {
  test.setTimeout(60_000);
  const requests: string[] = [];
  await page.route("**/sounds/effects/*.wav", async (route) => {
    requests.push(route.request().url().split("/").pop() ?? "");
    await route.continue();
  });

  await startGame(page);
  const target = page.getByTestId("target-item").first();
  await expect(target).toBeVisible({ timeout: 20_000 });
  await typeAndDestroy(page, (await target.innerText()).trim());

  await expect.poll(() => requests.includes("shoot.wav")).toBe(true);
  await expect.poll(() => requests.includes("impact.wav")).toBe(true);
});

test("incorrect typing does not award points and does not lock the input", async ({ page }) => {
  await startGame(page);
  const target = page.getByTestId("target-item").first();
  await expect(target).toBeVisible({ timeout: 20_000 });
  const before = await readStat(page, "score");

  await typeTarget(page, "zzzzzz-definitely-not-a-target");
  await page.waitForTimeout(500);
  expect(await readStat(page, "score")).toBe(before);

  // The invalid value must be released; the next correct word still fires.
  const targetText = (await target.innerText()).trim();
  await typeAndDestroy(page, targetText);
  expect(await readStat(page, "score")).toBeGreaterThan(before);
});

test("game initializes and accepts typing when animations are disabled", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/settings");
  const toggle = page.getByTestId("settings-animations");
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");

  await startGame(page);
  await expect(page.getByTestId("game-error")).toHaveCount(0);
  const target = page.getByTestId("target-item").first();
  await expect(target).toBeVisible({ timeout: 20_000 });
  await typeAndDestroy(page, (await target.innerText()).trim());
});

test("targets reaching the ship remove a life, and three losses trigger game over", async ({ page }) => {
  // Headless mobile WebGL can throttle Phaser frames well below real-device
  // speed, so give the simulated arena enough time to lose all three lives.
  test.setTimeout(240_000);
  await startGame(page);
  await expect.poll(() => readStat(page, "lives")).toBe(3);

  // Targets advance on Phaser's animation frames; no fake clock is needed.
  await expect.poll(() => readStat(page, "lives"), { timeout: 90_000 }).toBeLessThan(3);
  await expect.poll(() => page.getByTestId("results-overlay").count(), { timeout: 120_000 }).toBe(1);
  await expect.poll(() => readStat(page, "lives")).toBe(0);
});

test("typing focus returns after pause and after a stray keypress", async ({ page }) => {
  await startGame(page);
  const input = page.getByTestId("typing-input");
  await expect(input).toBeFocused();

  await page.getByTestId("pause-toggle").click();
  await expect(page.getByTestId("pause-overlay")).toBeVisible();
  await expect(input).not.toBeFocused();

  await page.getByTestId("resume-game").click();
  await expect(page.getByTestId("pause-overlay")).toHaveCount(0);
  await expect(input).toBeFocused();

  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press("a");
  await expect(input).toBeFocused();
});

test("restart resets score, lives and the input", async ({ page }) => {
  await openGame(page);
  await expect(page.getByTestId("start-game")).toBeEnabled({ timeout: 20_000 });
  await page.getByTestId("start-game").click();
  await expect(page.getByTestId("pause-toggle")).toBeEnabled();

  await page.getByTestId("pause-toggle").click();
  await expect(page.getByTestId("pause-overlay")).toBeVisible();
  await page.getByTestId("quit-game").click();
  await expect(page.getByTestId("cancel-run-action")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("quit-game")).toBeFocused();
  await page.getByTestId("restart-game").click();
  await page.getByTestId("confirm-run-action").click();

  await expect(page.getByTestId("pause-overlay")).toHaveCount(0);
  await expect.poll(() => readStat(page, "score")).toBe(0);
  await expect.poll(() => readStat(page, "lives")).toBe(3);
  await expect(page.getByTestId("typing-input")).toHaveValue("");
});

test("canvas reports a usable renderer and hides ad placeholder text", async ({ page }) => {
  await startGame(page);
  const renderer = await page.getByTestId("game-scene").getAttribute("data-renderer");
  expect(["WebGL", "Canvas"]).toContain(renderer);

  await expect(page.locator(".ts-ad-slot")).toHaveCount(0);
  await expect(page.getByText("Advertisement", { exact: true })).toHaveCount(0);
});

test("letter target fires exactly one bullet for one correct letter", async ({ page }) => {
  await startGame(page);
  await expect(page.getByTestId("target-item").first()).toBeVisible({ timeout: 20_000 });

  const scoreBefore = await readStat(page, "score");
  const shotsBefore = await readStat(page, "shot-count");
  const impactsBefore = await readStat(page, "impact-count");
  const letter = (await page.getByTestId("target-item").first().innerText()).trim().slice(0, 1);

  await typeTarget(page, letter);
  await expect.poll(() => readStat(page, "shot-count")).toBe(shotsBefore + 1);
  await expect.poll(() => readStat(page, "impact-count")).toBe(impactsBefore + 1);
  await expect.poll(() => readStat(page, "score")).toBeGreaterThan(scoreBefore);

  await page.waitForTimeout(350);
  expect(await readStat(page, "shot-count")).toBe(shotsBefore + 1);
  expect(await readStat(page, "impact-count")).toBe(impactsBefore + 1);
  expect(await readStat(page, "score")).toBeGreaterThan(scoreBefore);
});

for (const mode of ["words", "sentences"] as const) {
  test(`${mode} wave fires one visible shot per grapheme and shows progress`, async ({ page }) => {
    test.setTimeout(90000);
    await startGame(page, mode === "words" ? 2 : 3);
    const target = page.getByTestId("target-item").first();
    await expect(target).toBeVisible({ timeout: 20_000 });
    const text = (await target.innerText()).trim();
    const graphemes = Array.from(text);
    expect(graphemes.length).toBeGreaterThan(1);

    const shotsBefore = await readStat(page, "shot-count");
    const impactsBefore = await readStat(page, "impact-count");
    await typeTarget(page, graphemes[0]);
    await expect.poll(() => readStat(page, "shot-count")).toBe(shotsBefore + 1);
    await expect.poll(() => readStat(page, "impact-count")).toBe(impactsBefore + 1);
    await expect(target).toHaveAttribute("data-matched", "1");

    await typeTarget(page, graphemes.slice(1).join(""));
    await expect.poll(() => readStat(page, "shot-count")).toBe(shotsBefore + graphemes.length);
    await expect.poll(() => readStat(page, "impact-count")).toBe(impactsBefore + graphemes.length);
    await page.waitForTimeout(350);
    expect(await readStat(page, "shot-count")).toBe(shotsBefore + graphemes.length);
    expect(await readStat(page, "impact-count")).toBe(impactsBefore + graphemes.length);
  });
}

test("sentence targets wrap instead of being clipped", async ({ page }) => {
  await startGame(page, 3);
  const target = page.getByTestId("target-item").first();
  await expect(target).toBeVisible({ timeout: 20_000 });
  await expect(target).toHaveClass(/whitespace-normal/);
  expect(await target.textContent()).toBe((await target.innerText()).trim());
});

test("Dari starter speech plays without an installed voice", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", { value: undefined });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = async function () {
      await play.call(this);
      if (this.src.includes("/sounds/dari/")) document.body.dataset.spoken = this.src;
    };
  });
  await page.goto("/game");
  await page.getByTestId("start-game").click();
  const letter = await page.getByTestId("target-item").first().innerText();
  await typeTarget(page, letter);
  await expect(page.locator("body")).toHaveAttribute("data-spoken", /dari\/\d+\.wav$/);
});

test("music follows pause and each typing outcome plays a distinct cue", async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = async function () {
      await play.call(this);
      document.body.dataset.cues = (document.body.dataset.cues ?? "") + this.src + " ";
      if (this.loop) {
        document.body.dataset.music = "playing";
        this.onpause = () => { document.body.dataset.music = "paused"; };
      }
    };
  });
  await startGame(page);
  const body = page.locator("body");
  await expect(body).toHaveAttribute("data-music", "playing");
  const target = page.getByTestId("target-item").first();
  const letter = await target.innerText();
  await typeTarget(page, "#");
  await expect(body).toHaveAttribute("data-cues", /mistake\.wav/);
  await typeTarget(page, letter);
  for (const cue of ["type", "shoot", "correct"]) {
    await expect(body).toHaveAttribute("data-cues", new RegExp("/" + cue + "[.]wav"));
  }
  await page.getByTestId("pause-toggle").click();
  await expect(body).toHaveAttribute("data-music", "paused");
  await page.getByTestId("resume-game").click();
  await expect(body).toHaveAttribute("data-music", "playing");
});

for (const language of ["fa", "en"]) {
  test(language + " HUD quit opens a modal and restart draws a new letter", async ({ page }) => {
    const byId = (id: string) => page.getByTestId(id).first();
    await page.goto("/game");
    await byId("language-" + language).click();
    await byId("start-game").click();
    const first = await byId("target-item").innerText();
    await byId("quit-run").click();
    await expect(page.locator("dialog")).toBeVisible();
    await expect(byId("game-scene")).toHaveAttribute("data-status", "paused");
    await byId("cancel-run-action").click();
    await expect(byId("target-item")).toHaveText(first);
    await byId("restart-game").click();
    await byId("confirm-run-action").click();
    await expect(byId("target-item")).toBeAttached();
    expect(await byId("target-item").innerText()).not.toBe(first);
    await byId("quit-run").click();
    await byId("confirm-run-action").click();
    await expect(page).toHaveURL("/");
  });
}
