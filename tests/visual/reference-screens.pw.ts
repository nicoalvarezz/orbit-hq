import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const screens = [
  ["Project details", "project-details", 669],
  ["Engineering HQ", "engineering-hq", 691],
  ["Knowledge library", "knowledge-library", 665],
  ["Learning studio", "learning-studio", 677],
  ["Fitness Lab", "fitness-lab", 655],
  ["Wealth HQ", "wealth-hq", 656],
  ["Household HQ", "household-hq", 646],
  ["Life HQ", "life-hq", 656],
  ["Agent operations", "agent-operations", 657]
] as const;

const storyUrl = (id: string) => `/iframe.html?id=screens-reference-screens--${id}&viewMode=story`;

for (const [title, id, referenceWidth] of screens) {
  test(`${title} candidate reference render @snapshot`, async ({ page }) => {
    await page.setViewportSize({ width: referenceWidth, height: 900 });
    await page.goto(storyUrl(id));
    await expect(page.getByRole("heading", { name: id === "project-details" ? "Orbit HQ" : title, exact: true }).first()).toBeVisible();
    await expect(page).toHaveScreenshot(`${id}-candidate.png`, { fullPage: true });
  });
  for (const width of [320, 390, 600, 768, 1024, 1440]) {
    test(`${title} renders without horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(storyUrl(id));
      await expect(page.getByRole("heading", { name: id === "project-details" ? "Orbit HQ" : title, exact: true }).first()).toBeVisible();
      const { content, viewport } = await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth
      }));
      expect(content).toBeLessThanOrEqual(viewport);
    });
  }

  test(`${title} has no critical accessibility violations`, async ({ page }) => {
    await page.goto(storyUrl(id));
    await expect(page.getByRole("heading", { name: id === "project-details" ? "Orbit HQ" : title, exact: true }).first()).toBeVisible();
    const result = await new AxeBuilder({ page }).include(".orbit-ui").analyze();
    expect(result.violations).toEqual([]);
  });
}

test("knowledge search filters topics", async ({ page }) => {
  await page.goto(storyUrl("knowledge-library"));
  await page.getByRole("textbox", { name: "Search notes, concepts and resources" }).fill("Databases");
  await expect(page.getByRole("button", { name: /Databases 42 notes/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Programming 64 notes/ })).toHaveCount(0);
});

test("household shopping list toggles without vault writes", async ({ page }) => {
  await page.goto(storyUrl("household-hq"));
  const item = page.getByRole("checkbox", { name: "Eggs" });
  await item.check();
  await expect(item).toBeChecked();
});

test("project detail tabs are keyboard navigable", async ({ page }) => {
  await page.goto(storyUrl("project-details"));
  await page.getByRole("tab", { name: "Overview" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Tasks" })).toHaveAttribute("aria-selected", "true");
});

test("wealth chart points are inspectable by keyboard", async ({ page }) => {
  await page.goto(storyUrl("wealth-hq"));
  await page.getByRole("button", { name: "Tracked net worth, point 1: 8" }).focus();
  await expect(page.getByRole("status").filter({ hasText: "Point 1: 8" })).toBeVisible();
});

test("wealth preview time ranges change the net-worth and investment series", async ({ page }) => {
  await page.goto(storyUrl("wealth-with-filters"));
  await expect(page.getByText("Illustrative preview data · Not connected to your vault")).toBeVisible();
  const netWorth = page.getByRole("group", { name: "Tracked net worth with 30 values" });
  await expect(netWorth).toBeVisible();
  await page.getByRole("tab", { name: "7 days" }).click();
  await expect(page.getByRole("group", { name: "Tracked net worth with 7 values" })).toBeVisible();
  await expect(page.getByRole("group", { name: "VUSA history with 7 values" })).toBeVisible();
  await page.getByRole("tab", { name: "All" }).click();
  await expect(page.getByRole("group", { name: "Tracked net worth with 120 values" })).toBeVisible();
  await page.getByRole("tab", { name: "90 days" }).click();
  await expect(page.getByRole("group", { name: "Tracked net worth with 90 values" })).toBeVisible();
});

test("wealth preview investment views are separately navigable by keyboard", async ({ page }) => {
  await page.goto(storyUrl("wealth-with-filters"));
  const investments = page.getByRole("tablist", { name: "Investments" });
  await investments.getByRole("tab", { name: "VUSA" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(investments.getByRole("tab", { name: "VWCE" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { name: "VWCE history" })).toBeVisible();
  for (const name of ["Bitcoin", "Solana", "Bank of Ireland pension", "Zurich pension"]) {
    await investments.getByRole("tab", { name }).click();
    await expect(page.getByRole("heading", { name: `${name} history` })).toBeVisible();
  }
});

for (const width of [320, 390, 600, 768, 1024, 1440]) {
  test(`wealth preview filters have no horizontal overflow at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(storyUrl("wealth-with-filters"));
    await expect(page.getByRole("tablist", { name: "Investments" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if ([320, 600, 1440].includes(width)) {
      await page.screenshot({ path: testInfo.outputPath(`wealth-filters-${width}.png`), fullPage: true });
    }
  });
}

test("wealth preview filters have no accessibility violations", async ({ page }) => {
  await page.goto(storyUrl("wealth-with-filters"));
  await expect(page.getByRole("tablist", { name: "Investments" })).toBeVisible();
  const result = await new AxeBuilder({ page }).include(".orbit-ui").analyze();
  expect(result.violations).toEqual([]);
});
