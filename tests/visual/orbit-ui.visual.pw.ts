import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const screens = [
  {
    id: "home",
    path: "/iframe.html?id=screens-01-home-dashboard--reference&viewMode=story",
    referenceWidth: 653
  },
  {
    id: "projects",
    path: "/iframe.html?id=screens-02-project-portfolio--reference&viewMode=story",
    referenceWidth: 665
  }
] as const;
const responsiveWidths = [320, 390, 600, 768, 1024, 1440];

for (const screen of screens) {
  test(`${screen.id} reference render @snapshot`, async ({ page }) => {
    await page.setViewportSize({ width: screen.referenceWidth, height: 900 });
    await page.goto(screen.path);
    await page.locator(".orbit-ui").waitFor();

    await expect(page).toHaveScreenshot(`${screen.id}-reference.png`, { fullPage: true });

    const accessibility = await new AxeBuilder({ page }).include(".orbit-ui").analyze();
    expect(accessibility.violations).toEqual([]);
  });

  for (const width of responsiveWidths) {
    test(`${screen.id} has no overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(screen.path);
      await page.locator(".orbit-ui").waitFor();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth
      }));
      expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
    });
  }
}

test("home task completion is keyboard-accessible", async ({ page }) => {
  await page.goto(screens[0].path);
  const task = page.getByRole("checkbox", { name: "Complete reactive API investigation" });
  await task.focus();
  await page.keyboard.press("Space");
  await expect(task).toBeChecked();
});

test("project filter exposes and restores the active subset", async ({ page }) => {
  await page.goto(screens[1].path);
  const filter = page.getByRole("button", { name: "Show active projects only" });
  await filter.click();
  await expect(page.getByRole("heading", { name: "Active projects" })).toBeVisible();
  await expect(page.getByText("Rust Search Engine")).toHaveCount(0);
  await page.getByRole("button", { name: "Show all projects" }).click();
  await expect(page.getByText("Rust Search Engine")).toBeVisible();
});
