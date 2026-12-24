import { expect, test } from "@playwright/test";

test("foundation renders without horizontal overflow", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Portfolio v2" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Foundation color tokens" })).toBeVisible();
  const result = await page.evaluate(() => ({
    viewport: window.innerWidth,
    width: document.documentElement.scrollWidth,
    brand: getComputedStyle(document.documentElement).getPropertyValue("--be-brand").trim().toLowerCase(),
  }));
  expect(result.width).toBeLessThanOrEqual(result.viewport);
  expect(result.brand).toBe("#1769ff");
});

test("reduced motion exposes the settled number", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByText("4", { exact: true }).last()).toBeVisible();
});

test("content is available without JavaScript", async ({ browser }, testInfo) => {
  const viewport = testInfo.project.use.viewport ?? { width: 390, height: 844 };
  const context = await browser.newContext({ javaScriptEnabled: false, viewport });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3000/");
    await expect(page.getByRole("heading", { name: "Portfolio v2" })).toBeVisible();
    await expect(page.getByText("reference viewport widths.")).toBeVisible();
  } finally {
    await context.close();
  }
});
