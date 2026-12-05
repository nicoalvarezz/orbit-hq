import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// Load the plugin's legacy CSS alongside the Storybook component styles. Its
// selectors must not accidentally reshape the adopted Orbit UI components.
const legacyStyles = readFileSync(new URL("../../frontend/src/styles/orbit.css", import.meta.url), "utf8")
  .replace(/^@import .*;$/gm, "");

const screens = [
  ["production-home", "Orbit HQ"],
  ["production-projects", "Projects"],
  ["production-wealth", "Wealth HQ"]
] as const;

for (const [screen, title] of screens) {
  for (const width of [320, 390, 600, 768, 1024, 1085, 1440]) {
    test(`${screen} keeps the approved dark scale in an Obsidian-sized root at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/iframe.html?id=screens-${screen}--recorded-values&viewMode=story`);
      await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
      await page.addStyleTag({ content: legacyStyles });
      await page.addStyleTag({ content: `
        html { font-size: 12px; --font-interface: system-ui;
          --background-primary: #202034; --background-secondary: #171728;
          --text-normal: #aabbcc; }
        h1, h2, h3, strong { color: #00aaff; }
      ` });
      await page.locator(".orbit-ui").evaluate((element) => element.setAttribute("data-theme", "auto"));
      await page.evaluate(() => document.fonts.ready);
      const observed = await page.locator(".orbit-ui").evaluate((element) => {
        const styles = getComputedStyle(element);
        const card = element.querySelector<HTMLElement>(".orbit-card");
        return {
          canvas: styles.backgroundColor,
          fontSize: styles.fontSize,
          fontFamily: styles.fontFamily,
          contentMax: styles.getPropertyValue("--orbit-content-max").trim(),
          surface: card ? getComputedStyle(card).backgroundColor : null,
          width: document.documentElement.scrollWidth
        };
      });
      expect(observed).toMatchObject({
        canvas: "rgb(30, 30, 46)",
        fontSize: "16px",
        contentMax: "1120px"
      });
      expect(observed.fontFamily).toContain("Inter Variable");
      await expect(page.getByRole("heading", { name: title, exact: true })).toHaveCSS("color", "rgb(238, 238, 238)");
      if (screen !== "production-wealth") expect(observed.surface).toBe("rgb(40, 44, 56)");
      if (screen === "production-home") {
        await expect(page.getByRole("region", { name: "Daily summary" }).locator("strong").first())
          .toHaveCSS("color", "rgb(238, 238, 238)");
      }
      expect(observed.width).toBeLessThanOrEqual(width);
      if (screen === "production-wealth") {
        const chart = page.getByRole("group", { name: "Tracked net worth", exact: true }).locator("svg");
        const card = page.getByRole("group", { name: "Tracked net worth", exact: true }).locator("xpath=ancestor::section[1]");
        const chartBox = await chart.boundingBox();
        const cardBox = await card.boundingBox();
        expect(chartBox?.width).toBeGreaterThan((cardBox?.width ?? 0) * 0.8);
        expect(chartBox?.height).toBeGreaterThan(50);
      }
      if (width === 1085) {
        await page.screenshot({ path: testInfo.outputPath(`${screen}-host-dark-1085.png`), fullPage: true });
      }
    });
  }
}

test("wealth tabs keep Orbit selection and keyboard focus without Obsidian's mouse focus ring", async ({ page }) => {
  await page.goto("/iframe.html?id=screens-production-wealth--recorded-values&viewMode=story");
  await page.addStyleTag({ content: `
    button:focus { outline: 2px solid red; box-shadow: 0 0 0 3px red; }
  ` });
  const solana = page.getByRole("tab", { name: "Solana" });
  await solana.click();
  await expect(solana).toHaveAttribute("aria-selected", "true");
  await expect(solana).toHaveCSS("outline-style", "none");
  await expect(solana).toHaveCSS("box-shadow", "none");
  await solana.press("ArrowRight");
  const pension = page.getByRole("tab", { name: "Bank of Ireland pension" });
  await expect(pension).toHaveAttribute("aria-selected", "true");
  await expect(pension).toBeFocused();
  await expect(pension).toHaveCSS("outline-style", "solid");
  await expect(pension).toHaveCSS("outline-color", "rgb(180, 183, 250)");
  await expect(pension).toHaveCSS("box-shadow", "none");
});
