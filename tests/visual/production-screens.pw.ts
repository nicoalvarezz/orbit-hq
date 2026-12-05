import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const stories = [
  ["production-home", "Orbit HQ"],
  ["production-projects", "Projects"],
  ["production-wealth", "Wealth HQ"]
] as const;
const url = (screen: string, state: string) => `/iframe.html?id=screens-${screen}--${state}&viewMode=story`;

for (const [screen, heading] of stories) {
  for (const width of [320, 390, 600, 768, 1024, 1440]) {
    test(`${screen} live composition fits ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url(screen, "recorded-values"));
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (width === 320 || width === 600) {
        await page.screenshot({ path: testInfo.outputPath(`${screen}-${width}.png`), fullPage: true });
      }
    });
  }
  test(`${screen} recorded and empty states are accessible`, async ({ context }) => {
    for (const state of ["recorded-values", "empty-vault"].map((item) => screen === "production-wealth" && item === "empty-vault" ? "no-recorded-values" : item)) {
      const page = await context.newPage();
      await page.goto(url(screen, state));
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
      expect((await new AxeBuilder({ page }).include(".orbit-ui").analyze()).violations).toEqual([]);
      await page.close();
    }
  });
}

test("production wealth ranges and investments use dated values and empty states", async ({ page }) => {
  await page.goto(url("production-wealth", "recorded-values"));
  await page.getByRole("tablist", { name: "Time range" }).getByRole("tab", { name: "7 days" }).click();
  await expect(page.getByRole("group", { name: "Tracked net worth with 3 values" })).toBeVisible();
  await page.getByRole("tablist", { name: "Investments" }).getByRole("tab", { name: "Bitcoin" }).click();
  await expect(page.getByRole("heading", { name: "Bitcoin history" })).toBeVisible();
  await page.goto(url("production-wealth", "no-recorded-values"));
  await expect(page.getByText("No net-worth values recorded in this period.")).toBeVisible();
  await expect(page.getByText("No VUSA values recorded in this period.")).toBeVisible();
});

test("production projects hide unsupported creation and next-action affordances", async ({ page }) => {
  await page.goto(url("production-projects", "recorded-values"));
  await expect(page.getByRole("button", { name: "New project" })).toHaveCount(0);
  await expect(page.getByText("Next action")).toHaveCount(0);
  await page.goto(url("production-projects", "empty-vault"));
  await expect(page.getByText("No projects found in the configured project notes.")).toBeVisible();
});
