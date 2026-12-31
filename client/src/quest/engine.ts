import Phaser from "phaser";
import {
  root,
  items,
  stages,
  collect,
  leave,
  initial,
  type Progress,
} from "./state";
import { bindPoses, type Sheet } from "./poses";
import { levels } from "./levels";
import { scenery } from "./world";
import type { Mode, Session } from "./session";

export function start(
  parent: HTMLElement,
  session: Session,
  report: (s: Progress, mode: Mode) => void,
  fail: () => void,
) {
  const keys = session.keys;
  let state = initial(),
    failed = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  class Boot extends Phaser.Scene {
    constructor() {
      super("boot");
    }
    preload() {
      this.load.on("loaderror", () => {
        failed = true;
        fail();
      });
      this.load.json("poses", root + "manifest.json");
      this.load.once(
        "filecomplete-json-poses",
        (_key: string, _type: string, data: Record<string, Sheet>) => {
          for (const [key, sheet] of Object.entries(data))
            this.load.spritesheet(key, root + sheet.file, sheet);
        },
      );
      stages.forEach((k) => this.load.image(k, root + "scenes/" + k + ".webp"));
      items.forEach((k) => this.load.image(k, root + "items/" + k + ".png"));
    }
    create() {
      if (failed) return;
      for (const [key, sheet] of Object.entries(
        this.cache.json.get("poses") as Record<string, Sheet>,
      )) {
        this.anims.create({
          key,
          frames: this.anims.generateFrameNumbers(
            key,
            sheet.sequence
              ? { frames: sheet.sequence }
              : { end: sheet.frames - 1 },
          ),
          frameRate: sheet.fps,
          repeat: ["idle", "walk", "run"].includes(key) ? -1 : 0,
        });
      }
      this.scene.start("play");
    }
  }
  class Play extends Phaser.Scene {
    constructor() {
      super("play");
    }
    create() {
      const n = state.stage,
        level = levels[n],
        view = this.scale.width;
      const draw = scenery(this, level, n, reduced);
      const label = this.add.text(
        level.sign,
        n === 1 ? 10 : 96,
        level.place[session.language],
        {
          fontFamily: "sans-serif",
          fontSize: "17px",
          backgroundColor: "#152137",
          color: "#ffe4aa",
          padding: { x: 10, y: 6 },
        },
      );
      const [gx, gy] = level.goal;
      const halo = this.add
        .circle(gx, gy - 42, 36, 0x261c32, 0.74)
        .setStrokeStyle(3, 0xffdb86);
      const prize = this.add
        .image(gx, gy - 42, items[n])
        .setDisplaySize(56, 56);
      const ey = n === 3 ? 302 : 340;
      this.add
        .rectangle(level.exit, ey - 50, 68, 100, 0x172339, 0.85)
        .setStrokeStyle(4, level.trim);
      const exit = this.add
        .text(level.exit, ey - 55, "←", { fontSize: "42px", color: "#ffdb94" })
        .setOrigin(0.5);
      const hero = this.add.sprite(48, 340, "idle");
      const sheets: Record<string, Sheet> = this.cache.json.get("poses");
      bindPoses(hero, sheets, reduced);
      const deathDuration =
        (sheets.death.sequence?.length ?? sheets.death.frames) /
        sheets.death.fps;
      const camera = this.cameras.main.setBounds(0, 0, level.width, 396);
      let vy = 0,
        grounded = true,
        standing = 0,
        checkpoint = 0,
        elapsed = 0,
        clock = 0,
        jumpHeld = false;
      const sparks = Array.from({ length: 10 }, () =>
        this.add.circle(0, 0, 3, level.trim).setVisible(false),
      );
      function enter(mode: Mode) {
        elapsed = 0;
        keys.clear();
        jumpHeld = false;
        session.mode = mode;
        report(state, mode);
      }
      function play(key: string) {
        hero.play(key, true);
      }
      enter("Playing");
      this.update = (_time: number, delta: number) => {
        if (session.paused) {
          hero.anims.pause();
          return;
        }
        if (hero.anims.isPaused) hero.anims.resume();
        const dt = Math.min(delta, 45) / 1000;
        elapsed += dt;
        label.setText(level.place[session.language]);
        parent.dataset.x = String(Math.round(hero.x));
        parent.dataset.y = String(Math.round(hero.y));
        parent.dataset.checkpoint = String(checkpoint);
        const mode = session.mode;
        if (mode === "Dialogue") return;
        if (mode === "Collecting") {
          if (!reduced) prize.y = gy - 44 - 55 * Math.min(1, elapsed / 0.8);
          if (elapsed >= 0.82) {
            prize.setVisible(false);
            state = collect(state, items[n]);
            exit.setText("➜");
            play("idle");
            enter("Dialogue");
          }
          return;
        }
        if (mode === "Dying") {
          const t = Math.min(1, elapsed / (deathDuration + 0.35));
          hero.alpha =
            1 - Phaser.Math.Clamp((elapsed - deathDuration) / 0.35, 0, 1);
          if (!reduced)
            sparks.forEach((p, j) =>
              p
                .setVisible(true)
                .setPosition(
                  hero.x + Math.cos(j * 2.4) * t * 56,
                  350 - Math.sin(t * Math.PI) * 45 + j * 4,
                )
                .setAlpha(1 - t),
            );
          if (t >= 1) {
            sparks.forEach((p) => p.setVisible(false));
            const [x, y] = level.checkpoints[checkpoint];
            hero.setPosition(x, y);
            hero.flipX = false;
            vy = 0;
            standing = -1;
            grounded = false;
            play("idle");
            camera.scrollX = Phaser.Math.Clamp(
              x - view * 0.35,
              0,
              level.width - view,
            );
            draw(clock, camera.scrollX);
            enter("Respawning");
          }
          return;
        }
        if (mode === "Respawning") {
          hero.alpha = Math.min(1, elapsed * 2.5);
          if (elapsed >= 0.4) enter("Playing");
          return;
        }
        if (mode === "Stage Complete") {
          if (elapsed > 2.35) enter("Transition");
          return;
        }
        if (mode === "Transition") {
          if (elapsed > 1.15) {
            state = leave(state);
            if (state.done) enter("Victory");
            else this.scene.restart();
          }
          return;
        }
        if (mode !== "Playing") return;
        clock += dt;
        const ledges = draw(clock, camera.scrollX);
        parent.dataset.bridge = String(Math.round(ledges[2][0]));
        if (!reduced && prize.visible)
          prize.y = gy - 42 + Math.sin(clock * 3) * 4;
        const held = new Set(keys.values()),
          dir = Number(held.has("right")) - Number(held.has("left"));
        if (grounded && standing >= 0) hero.x += ledges[standing][3] ?? 0;
        const tap = keys.delete("tap");
        if ((tap || held.has("jump")) && !jumpHeld && grounded) {
          vy = hero.y < 180 ? -360 : -525;
          grounded = false;
          play("jump");
        }
        jumpHeld = held.has("jump");
        const running = held.has("run");
        hero.x = Phaser.Math.Clamp(
          hero.x + dir * dt * (running ? 162 : 119),
          14,
          level.width - 22,
        );
        if (dir) hero.flipX = dir < 0;
        const prev = hero.y;
        vy += 1100 * dt;
        hero.y += vy * dt;
        grounded = false;
        let landing = Infinity;
        for (const [index, [a, b, y]] of ledges.entries()) {
          if (
            hero.x < a - 9 ||
            hero.x > b + 9 ||
            prev > y ||
            hero.y < y ||
            y >= landing
          )
            continue;
          standing = index;
          landing = y;
        }
        if (landing < Infinity) {
          hero.y = landing;
          vy = 0;
          grounded = true;
          level.checkpoints.forEach(([x, y], j) => {
            if (y === hero.y && hero.x >= x && j > checkpoint) checkpoint = j;
          });
          play(dir ? (running ? "run" : "walk") : "idle");
        } else if (hero.anims.currentAnim?.key !== "jump") play("jump");
        camera.scrollX = Phaser.Math.Clamp(
          hero.x - view * 0.35,
          0,
          level.width - view,
        );
        if (hero.y > 384) {
          vy = 0;
          hero.y = 384;
          play("death");
          enter("Dying");
          return;
        }
        if (
          prize.visible &&
          Math.abs(hero.x - gx) < 46 &&
          grounded &&
          hero.y === gy
        ) {
          halo.setVisible(false);
          play("interact");
          enter("Collecting");
          return;
        }
        if (grounded && hero.x >= level.exit - 25 && state.count > n) {
          play("victory");
          enter("Stage Complete");
        }
      };
    }
  }

  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: Math.max(400, Math.min(740, parent.clientWidth)),
    height: 396,
    loader: { maxRetries: 0 },
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    scene: [Boot, Play],
    banner: false,
  });
  return game;
}
