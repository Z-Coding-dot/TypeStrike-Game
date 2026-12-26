import { expect, type Page } from "@playwright/test";

/** Reach real targets through play without injecting state or selecting a mode. */
export async function reachWave(page: Page, wave: number) {
  const scene = page.getByTestId("game-scene");
  for (let n = 1; n < wave; n++) {
    await expect(scene).toHaveAttribute("data-level", String(n));
    for (let i = 0; i < 2 + n * 2; i++) {
      const target = page.getByTestId("target-item").first();
      await expect(target).toBeAttached({timeout:10000});
      const id = await target.getAttribute("data-target-id");
      await page.keyboard.insertText(await target.innerText());
      await expect(page.locator('[data-target-id="' + id + '"]')).toHaveCount(0);
    }
    await expect(scene).toHaveAttribute("data-level", String(n+1));
    await expect(scene).toHaveAttribute("data-lives", "3");
  }
}
