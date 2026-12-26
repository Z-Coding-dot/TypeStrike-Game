import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

for (const [path, id] of [["/", "hero-title"], ["/game", "game-menu"]]) {
  test(path + " renders before hydration", async ({ page }) => {
    await page.goto(path);
    const content = page.getByTestId(id);
    await expect(content).toBeVisible();
    await expect(content).toBeInViewport();
    // Playwright visibility alone accepts elements with opacity zero.
    expect(await content.evaluate(node => {
      for (let el: Element | null = node; el; el = el.parentElement) {
        if (Number(getComputedStyle(el).opacity) === 0) return false;
      }
      return true;
    })).toBe(true);
  });
}
