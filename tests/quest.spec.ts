import { test, expect } from "@playwright/test";
const path = "/lab/the-hiring-quest";
test("quest journey", async ({ page }) => {
  test.setTimeout(260000);
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  page.on("pageerror", (e) => console.error(e));
  await page.goto("/");
  await page.getByRole("link", { name: /Hiring Quest/ }).click();
  await expect(page).toHaveTitle(/Hiring Quest/);
  expect(requests.some((u) => u.includes("/engine-"))).toBeFalsy();
  await page.getByText("Start game").click();
  await expect(page.locator(".pad button").first()).toBeEnabled({
    timeout: 15000,
  });
  await page.keyboard.press("Escape");
  await expect(page.getByText("Paused", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByText("Exit", { exact: true }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByText("Start game").click();
  await expect(page.locator(".pad button").first()).toBeEnabled();
  const hud = page.locator(".inventory");
  await page.keyboard.down("d");
  await page.keyboard.down("Shift");
  await page.keyboard.down("Space");
  for (let j = 1; j <= 4; j++) {
    await expect(hud).toContainText(j + "/4", { timeout: 55000 });
    await page.screenshot({ path: "test-results/stage" + j + ".png" });
  }
  await expect(page.getByText("YOU FOUND YOUR NEXT DEVELOPER.")).toBeVisible({
    timeout: 35000,
  });
  await expect(page.locator(".quest a").first()).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/viniciusaugusto3006/",
  );
  for (const url of ["/contact", "/projects"])
    await expect(page.locator('.quest a[href="' + url + '"]')).toBeVisible();
  await page.getByText("Play again").click();
  await expect(hud).toContainText("0/4");
});
test.describe("mobile", () => {
  test.use({ hasTouch: true });
  test("retry and resize", async ({ page }) => {
    await page.route("**/sprites/run.png", (r) => r.abort(), { times: 1 });
    await page.goto(path);
    await page.getByText("Start game").tap();
    await page.getByText("Retry").tap({ timeout: 15000 });
    await expect(page.locator(".pad button").first()).toBeEnabled();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await page
        .locator("select")
        .first()
        .selectOption(width === 320 ? "1" : width === 390 ? "2" : "0");
      await page.locator(".quest button").nth(5).tap();
      await expect(page.locator(".pad button").first()).toBeEnabled();
      await page.locator(".pad button").nth(1).tap();
      await page.waitForTimeout(400);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({ path: "test-results/quest" + width + ".png" });
    }
  });
});
