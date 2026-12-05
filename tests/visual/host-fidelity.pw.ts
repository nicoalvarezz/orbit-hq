import { expect, test } from "@playwright/test";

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
      await page.addStyleTag({ content: `
        html { font-size: 12px; --font-interface: system-ui;
          --background-primary: #202034; --background-secondary: #171728;
          --text-normal: #aabbcc; }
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
        canvas: "rgb(24, 28, 35)",
        fontSize: "16px",
        contentMax: "1120px"
      });
      expect(observed.fontFamily).toContain("Inter Variable");
      if (screen !== "production-wealth") expect(observed.surface).toBe("rgb(40, 44, 56)");
      expect(observed.width).toBeLessThanOrEqual(width);
      if (width === 1085) {
        await page.screenshot({ path: testInfo.outputPath(`${screen}-host-dark-1085.png`), fullPage: true });
      }
    });
  }
}
