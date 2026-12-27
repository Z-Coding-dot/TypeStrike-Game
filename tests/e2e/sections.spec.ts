import { expect, test } from "@playwright/test";

test("practice rejects a miss and clears an English and Dari word", async ({ page }) => {
  await page.goto("/#practice");
  for (const [lang, word] of [["en","moon"],["fa","ماه"]]) {
    await page.getByTestId("language-" + lang).first().click();
    await page.locator(".lesson-buttons button").nth(1).click();
    const input = page.locator("#practice input");
    await input.fill("#");
    await expect(input).toHaveAttribute("aria-invalid","true");
    await input.fill(word[0]);
    await expect(page.locator(".practice-word")).toHaveText(word.slice(1));
    await input.fill(word);
    await expect(page.locator(".practice-field .ts-btn")).toBeVisible();
  }
});

test("settings previews music and stops playback when music is disabled", async ({ page }) => {
  await page.goto("/settings");
  const audio = page.locator(".sound-check audio");
  await page.locator(".sound-check button").first().click();
  await expect(audio).toHaveJSProperty("paused", false);
  await page.getByTestId("settings-music").click();
  await expect(audio).toHaveJSProperty("paused", true);
  await expect(page.locator(".sound-check button").first()).toBeDisabled();
});

test("the ship loader waits for the game and honors reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/game", {waitUntil:"commit"});
  await expect(page.getByTestId("start-game")).toBeEnabled({ timeout: 20000 });
  await expect(page.locator(".launch-loader")).toHaveCount(0);
  await expect(page.locator(".orbit")).toHaveCSS("animation-name","none");
});

test.describe("game loading before hydration", () => {
  test.use({ javaScriptEnabled: false });
  test("ship fires at three letters until ready", async ({ page }) => {
    await page.goto("/game");
    await expect(page.locator(".launch-loader")).toBeVisible();
    await expect(page.locator(".key-target")).toHaveCount(3);
    await expect(page.locator(".laser").first()).toHaveCSS("animation-name", "laser-fire");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".laser").first()).toHaveCSS("animation-name", "none");
  });
});
