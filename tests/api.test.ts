import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/create-app";
import { verify } from "../server/turnstile";
import { contact } from "../shared/routes";
import { initial, collect, leave, items } from "../client/src/quest/state";
test("quest locks exits and collects each item once in order", () => {
  let s = initial();
  assert.equal(collect(s, "contract"), s);
  for (const item of items) {
    assert.equal(leave(s), s);
    const next = collect(s, item);
    assert.equal(next.count, s.count + 1);
    assert.equal(collect(next, item), next);
    s = leave(next);
  }
  assert.equal(s.done, true);
  assert.equal(leave(s), s);
  assert.deepEqual(initial(), { stage: 0, count: 0, done: false });
});
const payload = {
  name: "Test",
  email: "test@example.org",
  message: "Sample message",
  turnstileToken: "test",
};
test("contact input rejects honeypot and extra fields", () => {
  for (const extra of [
    { website: "spam" },
    { message: " " },
    { email: "bad" },
    { id: 1 },
    { turnstileToken: "" },
  ])
    assert.equal(contact.safeParse({ ...payload, ...extra }).success, false);
});
test("API with isolated services", async (t) => {
  let calls = 0;
  const deps = {
    configured: () => true,
    verify: async () => true,
    save: async () => {
      calls++;
    },
    notify: async () => {
      throw Error("private");
    },
  };
  const { httpServer } = await createApp(deps);
  await new Promise<void>((resolve) =>
    httpServer.listen(0, "127.0.0.1", resolve),
  );
  t.after(() => {
    httpServer.close();
  });
  const addr = httpServer.address();
  assert(addr && typeof addr !== "string");
  const base = "http://127.0.0.1:" + addr.port + "/api/";
  for (const [path, status] of [
    ["health", 200],
    ["projects", 200],
    ["projects/1", 200],
    ["projects/1a", 400],
    ["projects/22", 404],
    ["projects?limit=-1", 400],
  ] as const)
    assert.equal((await fetch(base + path)).status, status);
  const post = (body = payload) =>
    fetch(base + "contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  assert.equal(
    (await post({ ...payload, message: "x".repeat(17000) })).status,
    413,
  );
  deps.configured = () => false;
  assert.equal((await post()).status, 503);
  deps.configured = () => true;
  deps.verify = async () => false;
  assert.equal((await post()).status, 403);
  deps.verify = async () => {
    throw Error("timeout");
  };
  assert.equal((await post()).status, 503);
  deps.verify = async () => true;
  const response = await post();
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { saved: true });
  assert.equal((await post()).status, 429);
  assert.equal(calls, 1);
});
test("invalid contact bodies are rejected before provider calls", async (t) => {
  const { httpServer } = await createApp({
    configured: () => false,
    verify: async () => false,
    save: async () => {},
    notify: async () => {},
  });
  await new Promise<void>((resolve) =>
    httpServer.listen(0, "127.0.0.1", resolve),
  );
  t.after(() => {
    httpServer.close();
  });
  const addr = httpServer.address();
  assert(addr && typeof addr !== "string");
  const response = await fetch(
    "http://127.0.0.1:" + addr.port + "/api/contact",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...payload, message: { invalid: true } }),
    },
  );
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { code: "invalid" });
});
test("Turnstile checks hostname and action with mocked fetch", async (t) => {
  process.env.TURNSTILE_SECRET_KEY = "test";
  process.env.TURNSTILE_HOSTNAME = "example.org";
  let action = "other",
    hostname = "example.org";
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ action, hostname, success: true }),
  );
  assert.equal(await verify("test"), false);
  action = "contact";
  assert.equal(await verify("test"), true);
  hostname = "other";
  assert.equal(await verify("test"), false);
});

test("quest animation manifest matches the RGBA sheets and playable frame ranges", async () => {
  const { readFile } = await import("node:fs/promises");
  const root = "client/public/game/hiring-quest/";
  const manifest: Record<string, import("../client/src/quest/poses").Sheet> =
    JSON.parse(await readFile(root + "manifest.json", "utf8"));
  for (const key of [
    "idle",
    "walk",
    "run",
    "jump",
    "interact",
    "death",
    "victory",
  ]) {
    const sheet = manifest[key],
      png = await readFile(root + sheet.file);
    assert.equal(png.readUInt32BE(16), sheet.frameWidth * sheet.frames, key);
    assert.equal(png.readUInt32BE(20), sheet.frameHeight, key);
    assert.equal(png[25], 6, key);
    assert.ok(sheet.scale > 0 && sheet.fps > 0);
    assert.ok(sheet.origin.every((v) => v >= 0 && v <= 1));
    for (const frame of sheet.sequence ?? [])
      assert.ok(
        Number.isInteger(frame) && frame >= 0 && frame < sheet.frames,
        key,
      );
    for (const [index, adjust] of Object.entries(sheet.adjust ?? {})) {
      assert.ok(+index >= 0 && +index < sheet.frames);
      assert.ok((adjust.top ?? 0) < (adjust.bottom ?? sheet.frameHeight));
    }
  }
});
