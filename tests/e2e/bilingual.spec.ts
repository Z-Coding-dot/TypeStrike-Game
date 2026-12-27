import { expect, test } from "@playwright/test";

for (const language of ["fa", "en"]) {

  test(language + " progresses from letters to disappearing words and sentences", async ({ page }, info) => {
    test.setTimeout(120000);
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("/game");
    const byId = (id: string) => page.getByTestId(id).first();
    await expect(byId("start-game")).toBeEnabled({ timeout: 20000 });
    const activate = (id: string) => info.project.use.hasTouch ? byId(id).tap() : byId(id).click();
    if (language === "en") await activate("language-en");
    await expect(byId("language-" + language)).toHaveAttribute("aria-pressed", "true");
    await expect(byId("mode-selector")).toHaveCount(0);
    await expect(byId("start-game")).toBeEnabled();
    await activate("start-game");
    await expect(byId("typing-input")).toBeFocused();
    const scene = byId("game-scene");
    const score = async () => Number(await scene.getAttribute("data-score"));
    const seen = new Set<string>();
    const first = language === "fa" ? 10 : 6;
    const second = first + (language === "fa" ? 14 : 8);
    for (let i = 0; i < second + 10; i++) {
      const target = byId("target-item");
      await expect(target).toBeAttached({ timeout: 10000 });
      if (i === 0 || i === first || i === second) {
        await expect(page.getByTestId("target-item").nth(1)).toBeAttached({ timeout: 8000 });
      }
      const kind = await target.getAttribute("data-kind") ?? "";
      expect(kind).toBe(i < first ? "letter" : i < second ? (i % 2 ? "letter" : "word") :
        ["sentence","word","letter","word","word","word","word","sentence","word","letter"][i-second]);
      const text = await target.innerText();
      expect(text).toMatch(language === "fa" ? /\p{Script=Arabic}/u : /[a-z]/i);
      if (i === first - 1 || i === second - 1) {
        await page.waitForTimeout(1900);
        await expect(scene).toHaveAttribute("data-level", i === first - 1 ? "1" : "2");
        await expect(target).toHaveText(text);
        await expect(byId("level-notice")).toHaveCount(0);
      }
      const before = await score();
      await page.keyboard.insertText("#");
      expect(await score()).toBe(before);
      const chars = Array.from(text);
      if (kind !== "letter") {
        await page.keyboard.insertText(chars[0]);
        await expect(target).toHaveText(chars.slice(1).join(""));
        await page.keyboard.press("Backspace");
        await expect(target).toHaveText(text);
        await expect(target).toHaveAttribute("data-matched", "0");
      }
      if (!seen.has(kind)) {
        seen.add(kind);
        await page.screenshot({ path: "docs/screens/" + info.project.name + "-" + language + "-" + kind + ".png" });
        await activate("pause-toggle");
        await expect(scene).toHaveAttribute("data-status", "paused");
        await page.keyboard.press("Escape");
        if (await scene.getAttribute("data-status") === "paused") await activate("resume-game");
        await expect(byId("typing-input")).toBeFocused();
      }
      for (const char of chars) await page.keyboard.insertText(char);
      await expect.poll(score).toBeGreaterThan(before);
      await expect(scene).toHaveAttribute("data-lives", "3");
    }
    expect(errors).toEqual([]);
  });
}
