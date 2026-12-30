import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function mockSpeech(page: Page) {
  await page.addInitScript(() => {
    class Recognition {
      lang = "";
      onresult?: (event: { results: { transcript: string }[][] }) => void;
      onerror?: () => void;
      onend?: () => void;
      start() {
        document.body.dataset.speech = this.lang;
        window.addEventListener("phrase", this.receive);
      }
      receive = (e: Event) => {
        const transcript = (e as CustomEvent<string>).detail;
        if (transcript === "error") this.onerror?.();
        else if (transcript === "end") this.onend?.();
        else
          this.onresult?.({
            results: [[{ transcript: "ignored" }], [{ transcript }]],
          });
      };
      abort() {
        document.body.dataset.speech = "stopped";
        window.removeEventListener("phrase", this.receive);
      }
    }
    Object.defineProperty(window, "SpeechRecognition", { value: Recognition });
  });
  await page.goto("/secret");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator("body")).not.toHaveAttribute("data-speech");
}
async function say(page: Page, text: string) {
  await page.evaluate(
    (phrase) =>
      window.dispatchEvent(new CustomEvent("phrase", { detail: phrase })),
    text,
  );
}
test("choice, keyboard and pointer without speech", async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ["SpeechRecognition", "webkitSpeechRecognition"])
      Object.defineProperty(window, name, { value: undefined });
  });
  await page.goto("/secret");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Enable microphone")).toHaveCount(0);
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
  ).toEqual([]);
  if (process.env.CAPTURE)
    await page.screenshot({ path: "docs/secret-choice.png" });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Change mode" })).toBeFocused();
  const wall = page.locator(".flash-wall");
  await wall.hover({ position: { x: 195, y: 220 } });
  await expect(wall).toHaveAttribute("data-inside", "true");
  await expect(page.locator(".flash-mask")).toHaveCSS(
    "background-image",
    /radial-gradient/,
  );
  if (process.env.CAPTURE)
    await page.screenshot({ path: "docs/secret-pointer.png" });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(wall).toHaveAttribute("data-lit", "true");
  await expect(wall.locator("article")).toHaveCount(3);
});
test("voice commands, exclusive modes and release on exit", async ({
  page,
}) => {
  await mockSpeech(page);
  const enable = page.getByRole("button", { name: "Enable microphone" });
  await enable.click();
  const wall = page.locator(".flash-wall");
  await expect(page.locator("body")).toHaveAttribute("data-speech", "en-US");
  await wall.hover();
  await expect(wall).not.toHaveAttribute("data-inside");
  if (process.env.CAPTURE)
    await page.screenshot({ path: "docs/secret-voice.png" });
  await say(page, "LIGHT UP");
  await expect(wall).toHaveAttribute("data-lit", "true");
  await say(page, "disappear");
  await expect(page.locator(".flash-copy")).toHaveCSS("opacity", "0");
  await say(page, "appear");
  await expect(page.locator(".flash-copy")).toHaveCSS("opacity", "1");
  await say(page, "switch off");
  await expect(wall).toHaveAttribute("data-lit", "false");
  await page.getByRole("button", { name: "Stop microphone" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-speech", "stopped");
  await page.getByRole("button", { name: "Change mode" }).click();
  await enable.click();
  await page.locator(".flash-back").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("body")).toHaveAttribute("data-speech", "stopped");
});
test("speech errors, language changes and hidden tabs never restart capture", async ({
  page,
}) => {
  await mockSpeech(page);
  const body = page.locator("body");
  await page.getByText("Enable microphone").click();
  await say(page, "error");
  await expect(page.getByRole("status")).toContainText("Voice unavailable");
  await expect(body).toHaveAttribute("data-speech", "stopped");
  await page.getByText("Change mode").click();
  await page.getByText("Enable microphone").click();
  await page.locator("header select").selectOption("1");
  await expect(body).toHaveAttribute("data-speech", "stopped");
  await page.getByText("Ativar microfone").click();
  await expect(body).toHaveAttribute("data-speech", "pt-BR");
  await say(page, "acender");
  await expect(page.locator(".flash-wall")).toHaveAttribute("data-lit", "true");
  await page.locator("header select").selectOption("2");
  await expect(body).toHaveAttribute("data-speech", "stopped");
  await page.getByText("マイクを有効にする").click();
  await expect(body).toHaveAttribute("data-speech", "ja-JP");
  await say(page, "点灯");
  await expect(page.locator(".flash-wall")).toHaveAttribute("data-lit", "true");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(body).toHaveAttribute("data-speech", "stopped");
});
test("touch keeps the beam visible on a narrow screen", async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 320, height: 700 },
    reducedMotion: "reduce",
  });
  try {
    await page.goto("http://127.0.0.1:4173/secret");
    await page.getByText("Mouse or touch").tap();
    await page.locator(".flash-wall").tap({ position: { x: 100, y: 120 } });
    await expect(page.locator(".flash-wall")).toHaveAttribute(
      "data-inside",
      "true",
    );
    await expect(page.locator(".flash-mask")).toHaveCSS(
      "background-image",
      /180px/,
    );
  } finally {
    await page.close();
  }
});
