import { test, expect } from "@playwright/test";
test("lab and flashlight load only on navigation", async ({ page }) => {
  const modules: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "script") modules.push(new URL(r.url()).pathname);
  });
  await page.goto("/");
  expect(modules.some((x) => /\/(Secret|Lab)-/.test(x))).toBe(false);
  await page.locator("header nav a[href='/lab']").click();
  await expect(page.locator("h1")).toHaveText("Creative Lab");
  expect(modules.some((x) => /\/Lab-/.test(x))).toBe(true);
  expect(modules.some((x) => /\/Secret-/.test(x))).toBe(false);
  await expect(
    page.getByRole("link", { name: /The Hiring Quest/ }),
  ).toBeVisible();
  await expect(
    page.locator(".experiment").last().locator("button"),
  ).toHaveCount(0);
  await page.getByRole("link", { name: /Beyond the Surface/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(modules.some((x) => /\/Secret-/.test(x))).toBe(true);
  await page.keyboard.press("Escape");
  await page.locator(".flash-back").click();
  await expect(page).toHaveURL(/\/lab$/);
  await page.goto("/secret");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page).toHaveTitle(/Beyond the Surface/);
});
test("mobile navigation with keyboard and localized pages", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto("/");
  const toggle = page.locator(".toggle");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator("header nav a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  for (const [option, label] of [
    ["1", "Laboratório"],
    ["2", "クリエイティブラボ"],
  ]) {
    await page.locator("header select").selectOption(option);
    await toggle.click();
    await page.getByRole("link", { name: label, exact: true }).click();
    await expect(page.locator("header nav")).toBeHidden();
    await expect(page).toHaveURL(/\/lab$/);
    for (const url of [
      "/",
      "/about",
      "/contact",
      "/projects",
      "/projects/genesis",
      "/lab",
    ]) {
      await page.goto(url);
      await expect(page.locator("h1")).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        url,
      ).toBeLessThanOrEqual(320);
    }
  }
});
test("adjacent cases support direct navigation", async ({ page }) => {
  await page.goto("/projects/genesis");
  await page.locator(".siblings a").last().click();
  await expect(page.locator("h1")).toHaveText("YODA COMMS");
  await page.locator(".siblings a").first().click();
  await expect(page.locator("h1")).toHaveText("Genesis Ecommerce");
});
