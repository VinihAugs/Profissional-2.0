import { test, expect } from "@playwright/test";
const path = "/lab/the-hiring-quest";
test("quest journey", async ({ page }) => {
  test.setTimeout(240000);
  const requests: string[] = [],
    errors: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("link", { name: /Hiring Quest/ }).click();
  await expect(page).toHaveTitle(/Hiring Quest/);
  expect(requests.some((u) => u.includes("/engine-"))).toBeFalsy();
  const game = page.locator(".quest"),
    world = page.locator(".world"),
    kbd = page.keyboard;
  const shot = async (name: string) => {
    await game.screenshot({ path: "test-results/" + name + ".png" });
  };
  const mode = (name: string, timeout = 8000) =>
    page.waitForFunction(
      (name) =>
        document.querySelector<HTMLElement>(".quest")?.dataset.mode === name,
      name,
      { timeout },
    );
  await page.getByText("Start game").click();
  await mode("Playing", 18000);
  await kbd.press("Escape");
  await mode("Paused");
  await kbd.press("Escape");
  await page.getByText("Exit", { exact: true }).click();
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByText("Start game").click();
  await mode("Playing");
  async function reach(x: number) {
    await page
      .waitForFunction(
        (x) =>
          Number(document.querySelector<HTMLElement>(".world")?.dataset.x) >= x,
        x,
        { timeout: 14000 },
      )
      .catch(async (e) => {
        throw Error(
          "target " +
            x +
            " at " +
            JSON.stringify(await world.evaluate((w) => ({ ...w.dataset }))) +
            String(e),
        );
      });
  }
  async function jump(x: number) {
    await reach(x);
    await kbd.press("Space", { delay: 100 });
  }
  async function move() {
    await kbd.down("Shift");
    await kbd.down("d");
  }
  async function release() {
    await kbd.up("d");
    await kbd.up("Shift");
  }
  for (let n = 0; n < 4; n++) {
    await expect(game).toHaveAttribute("data-stage", String(n));
    await mode("Playing");
    await move();
    if (n === 0) {
      await jump(567);
      await jump(864);
      await shot("home");
      await jump(1080);
    }
    if (n === 1) {
      await jump(448);
      await jump(720);
      await jump(970);
      await shot("library");
    }
    if (n === 2) {
      const before = await world.getAttribute("data-bridge");
      await jump(635);
      await jump(785);
      await reach(955);
      expect(await world.getAttribute("data-bridge")).not.toEqual(before);
      await shot("city");
      await jump(1085);
    }
    if (n === 3) {
      await jump(450);
      await jump(730);
      await jump(915);
      await reach(1510);
      await shot("office");
    }
    await mode("Collecting", 12000);
    await kbd.down("Space");
    await mode("Dialogue", 12000);
    await expect(page.locator(".inventory")).toContainText(n + 1 + "/4");
    const x = await world.getAttribute("data-x");
    await kbd.down("Space");
    await page.waitForTimeout(140);
    await kbd.up("Space");
    await mode("Dialogue");
    await expect(page.locator(".story p span")).toHaveText("");
    await shot("story" + n);
    expect(await world.getAttribute("data-x")).toBe(x);
    await release();
    await page
      .getByRole("dialog")
      .getByRole("button")
      .nth(n % 2)
      .click();
    await mode("Playing");
    await move();
    if (n === 0) {
      await mode("Dying");
      await release();
      await shot("fall");
      await mode("Playing");
      await expect(world).toHaveAttribute("data-checkpoint", "2");
      await expect(world).toHaveAttribute("data-x", "1440");
      await expect(page.locator(".inventory")).toContainText("1/4");
      await move();
      await jump(1490);
    }
    if (n === 1) await jump(1655);
    if (n === 2) await jump(2070);
    await mode("Stage Complete", 13000);
    await release();
    await shot("complete" + n);
    await mode("Transition");
    if (n === 1) await shot("transition");
  }
  await mode("Victory");
  await shot("victory");
  await expect(page.getByText("YOU FOUND YOUR NEXT DEVELOPER.")).toBeVisible();
  await expect(page.locator(".quest a").first()).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/viniciusaugusto3006/",
  );
  for (const url of ["/contact", "/projects"])
    await expect(page.locator('.quest a[href="' + url + '"]')).toBeVisible();
  await page.getByText("Play again").click();
  await mode("Playing");
  await expect(page.locator(".inventory")).toContainText("0/4");
  await page.getByText("Restart").click();
  await mode("Playing");
  await expect(page.locator("canvas")).toHaveCount(1);
  expect(errors).toEqual([]);
});
test.describe("mobile", () => {
  test.use({ hasTouch: true });
  test("retry, touch, languages, fullscreen and fallback", async ({ page }) => {
    await page.route("**/sprites/run.png", (r) => r.abort(), { times: 1 });
    await page.goto(path);
    await page.getByText("Start game").tap();
    await page.getByText("Retry").tap({ timeout: 15000 });
    const game = page.locator(".quest");
    await expect(game).toHaveAttribute("data-mode", "Playing");
    await page.getByText("Fullscreen").tap();
    await expect(game).toHaveClass(/wide/);
    await page.getByText("Window", { exact: true }).tap();
    await page.evaluate(() =>
      Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
        value: () => Promise.reject(),
      }),
    );
    await page.setViewportSize({ width: 844, height: 390 });
    await page.getByText("Fullscreen").tap();
    await expect(game).toHaveClass(/wide/);
    await page.screenshot({ path: "test-results/landscape.png" });
    await page.getByText("Window", { exact: true }).tap();
    for (const [width, language, title] of [
      [320, "1", "O começo"],
      [390, "2", "始まり"],
      [768, "0", "The Beginning"],
      [1440, "0", "The Beginning"],
    ] as const) {
      await page.setViewportSize({ width, height: 850 });
      await page.locator("select").first().selectOption(language);
      await page.locator(".toolbar button").nth(1).tap();
      await expect(game).toHaveAttribute("data-mode", "Playing");
      await expect(page.locator(".inventory")).toContainText(title);
      await page.locator(".pad button").last().tap();
      await page.waitForFunction(
        () =>
          Number(document.querySelector<HTMLElement>(".world")?.dataset.y) <
          320,
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({ path: "test-results/quest" + width + ".png" });
    }
  });
});

test("Portuguese typewriter and intentional advance", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(path);
  await page.locator("select").first().selectOption("1");
  await page.locator(".quest").screenshot({ path: "test-results/menu.png" });
  await page.getByText("Iniciar jogo").click();
  await expect(page.locator(".quest")).toHaveAttribute("data-mode", "Playing");
  await page.keyboard.down("ArrowRight");
  for (const x of [588, 890, 1090]) {
    await page.waitForFunction(
      (x) =>
        Number(document.querySelector<HTMLElement>(".world")?.dataset.x) >= x,
      x,
    );
    await page.keyboard.press("Space", { delay: 90 });
  }
  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 7000 });
  await page.keyboard.up("ArrowRight");
  await expect(page.locator(".story p span")).not.toHaveText("");
  await page.getByText("Mostrar texto").click();
  await expect(page.locator(".story p span")).toHaveText("");
  await expect(page.locator(".story p")).toContainText("Toda grande jornada");
  await page.getByRole("button", { name: /Continuar/ }).click();
  await expect(page.locator(".quest")).toHaveAttribute("data-mode", "Playing");
});
