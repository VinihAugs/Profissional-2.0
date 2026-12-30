import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { catalog } from "../shared/catalog";
test("keyboard, language and filters", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.locator("header select").selectOption("1");
  await page
    .getByRole("link", { name: "Explorar projetos", exact: false })
    .click();
  await expect(page.locator("main")).toBeFocused();
  await page.locator("main select").selectOption("Vue");
  await expect(page.locator("article")).toHaveCount(1);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await page.locator("header select").selectOption("2");
  await expect(page.locator("h1")).toHaveText("プロジェクト");
});
test("direct routes keep localized titles with trailing slashes", async ({
  page,
}) => {
  await page.goto("/about/");
  await expect(page).toHaveTitle("About | VINICIUS.DEV");
  await page.locator("header select").selectOption("1");
  await expect(page).toHaveTitle("Sobre | VINICIUS.DEV");
  await page.goto("/projects/genesis/");
  await expect(page).toHaveTitle("Genesis Ecommerce | VINICIUS.DEV");
  await expect(page.locator("meta[name=description]")).toHaveAttribute(
    "content",
    /Loja com carrinho/,
  );
});
test("storage denied and missing routes", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error();
      },
    }),
  );
  for (const path of ["/missing", "/projects/unknown"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toHaveText("404");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  }
});
for (const width of [320, 390, 768, 1440])
  test("layout " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/projects",
      "/about",
      "/contact",
      "/lab",
      "/lab/beyond-the-surface",
      "/secret",
      ...catalog.map((p) => "/projects/" + p.slug),
    ]) {
      await page.goto(path);
      if (path === "/secret" || path === "/lab/beyond-the-surface")
        await page
          .getByRole("dialog")
          .getByRole("button", { name: "Mouse or touch" })
          .click();
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator("h1")).not.toHaveText("404");
      await page.evaluate(async () => {
        await Promise.all(
          Array.from(document.images, async (img) => {
            img.loading = "eager";
            await img.decode();
            if (
              img.naturalWidth !== Number(img.getAttribute("width")) ||
              img.naturalHeight !== Number(img.getAttribute("height"))
            )
              throw Error(img.src);
          }),
        );
      });
      const p = catalog.find((x) => path.endsWith("/" + x.slug));
      if (p) {
        await expect(page.locator(".cta")).toHaveAttribute("href", p.link);
        await expect(page.locator(".actions a").last()).toHaveAttribute(
          "href",
          p.repo,
        );
      }
      if (path === "/secret" || path === "/lab/beyond-the-surface")
        await page.getByRole("button", { name: "Reveal" }).click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(width);
      if (width === 1440 || (width === 390 && path === "/")) {
        const result = await new AxeBuilder({ page }).analyze();
        expect(
          result.violations.map((x) => [x.id, x.nodes.map((n) => n.target)]),
          path,
        ).toEqual([]);
      }
      if (process.env.CAPTURE) {
        await page.screenshot({
          path:
            "docs/visual/" +
            (path.slice(1).replace("/", "-") || "home") +
            "-" +
            width +
            ".png",
          fullPage: true,
        });
      }
    }
  });
test("mocked contact, expiry, failure and success", async ({ page }) => {
  await page.route("https://challenges.cloudflare.com/**", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: `window.turnstile={render(el,opts){window.expire=opts['expired-callback'];opts.callback("fake");return "1"},remove(){}}`,
    }),
  );
  let status = 403;
  await page.route("**/api/contact", (r) =>
    status ? r.fulfill({ status, json: { saved: true } }) : r.abort("timedout"),
  );
  await page.goto("http://127.0.0.1:4174/contact");
  const send = page.getByRole("button", { name: "Send" });
  await expect(send).toBeEnabled();
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
  ).toEqual([]);
  await page.evaluate("window.expire()");
  await expect(send).toBeDisabled();
  await page.getByText("Retry verification").click();
  await page.fill("[name=name]", "Tester");
  await page.fill("[name=email]", "tester@example.org");
  await page.fill("textarea", "Sample message");
  for (const [code, txt] of [
    [403, "Verification"],
    [429, "15 minutes"],
    [0, "uncertain"],
    [201, "saved"],
  ] as const) {
    status = code;
    await send.click();
    await expect(page.getByRole("status")).toContainText(txt);
  }
});
