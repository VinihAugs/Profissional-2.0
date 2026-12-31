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
type Sheet = {
  frameWidth: number;
  frameHeight: number;
  frames: number;
  fps: number;
};
const width = 4800,
  floor = 324;
export function start(
  parent: HTMLElement,
  keys: Map<string, string>,
  report: (s: Progress) => void,
  fail: () => void,
) {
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
            this.load.spritesheet(key, root + "sprites/" + key + ".png", sheet);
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
            key === "jump"
              ? { frames: [0, 1, 2, 2, 4, 5] }
              : { end: sheet.frames - 1 },
          ),
          frameRate: sheet.fps,
          repeat: ["jump", "interact", "victory"].includes(key) ? 0 : -1,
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
        view = this.scale.width;
      const bg = this.add
        .image(0, 0, stages[n])
        .setOrigin(0)
        .setScrollFactor(0);
      bg.setScale(Math.max((view + 100) / bg.width, 384 / bg.height));
      bg.y = (384 - bg.displayHeight) * 0.55;
      this.add
        .rectangle(0, 0, view, 384, 0x10162b, 0.22)
        .setOrigin(0)
        .setScrollFactor(0);
      const terrain = this.add.graphics();
      const ledges: number[][] = [];
      function platform(x: number, end: number, y: number) {
        ledges.push([x, end, y]);
        terrain
          .fillStyle(0x152036)
          .fillRoundedRect(x, y, end - x, y === floor ? 80 : 18, 6);
        terrain.fillStyle(0xf8bc61).fillRoundedRect(x, y, end - x, 5, 2);
        for (let i = x + 14; i < end - 10; i += 44)
          terrain.fillStyle(0x43516b).fillRect(i, y + 9, 12, 3);
      }
      let last = 0;
      for (const gap of [840 + n * 110, 2190 - n * 70, 4020 + n * 85]) {
        platform(last, gap, floor);
        last = gap + 62;
      }
      platform(last, width, floor);
      const goal = 3090 + n * 95;
      platform(380, 580, 254);
      platform(1510, 1730, 242);
      platform(goal - 170, goal + 170, 252);
      const prize = this.add.image(goal, 213, items[n]);
      prize.setScale(58 / Math.max(prize.width, prize.height));
      const halo = this.add.graphics();
      halo.lineStyle(3, 0xffda89).strokeCircle(goal, 213, 36);
      const exit = this.add.text(width - 105, 245, "➜", {
        fontSize: "52px",
        backgroundColor: "#182138",
        color: "#ffd482",
      });
      const hero = this.add.sprite(60, floor, "idle").setOrigin(0.5, 122 / 128);
      const camera = this.cameras.main.setBounds(0, 0, width, 384);
      let vy = 0,
        safe = 60,
        grounded = true,
        lock = 0,
        won = false;
      report(state);
      this.update = (_time: number, delta: number) => {
        if (lock > 0) {
          lock -= delta;
          if (lock <= 0 && won) report(state);
          return;
        }
        if (won) return;
        const held = new Set(keys.values()),
          dir = Number(held.has("right")) - Number(held.has("left"));
        const dt = Math.min(delta, 40) / 1000;
        if (held.has("jump") && grounded) {
          vy = -485;
          grounded = false;
          hero.play("jump");
        }
        const running = held.has("run");
        hero.x = Phaser.Math.Clamp(
          hero.x + dir * dt * (running ? 162 : 130),
          14,
          width - 24,
        );
        if (dir) hero.flipX = dir < 0;
        if (hero.y <= floor) {
          for (const [a, b, y] of ledges) {
            if (y === floor && hero.x >= a + 30 && hero.x <= b - 30)
              safe = hero.x;
          }
        }
        const prev = hero.y;
        vy += 1130 * dt;
        hero.y += vy * dt;
        grounded = false;
        for (const [a, b, y] of ledges) {
          if (hero.x < a - 9 || hero.x > b + 9 || prev > y || hero.y < y)
            continue;
          hero.y = y;
          vy = 0;
          grounded = true;
          if (y === floor && hero.x > a + 25 && hero.x < b - 25) safe = hero.x;
          break;
        }
        if (hero.y > 465) {
          hero.setPosition(safe, floor);
          vy = 0;
          grounded = true;
        }
        if (grounded)
          hero.play(dir ? (running ? "run" : "walk") : "idle", true);
        else if (hero.anims.currentAnim?.key !== "jump") hero.play("jump");
        camera.scrollX = Phaser.Math.Clamp(
          hero.x - view * 0.36,
          0,
          width - view,
        );
        if (!reduced) bg.x = (-100 * camera.scrollX) / (width - view);
        if (
          prize.visible &&
          Math.abs(hero.x - goal) < 44 &&
          hero.y <= 266 &&
          hero.y >= 140
        ) {
          state = collect(state, items[n]);
          halo.clear();
          prize.setVisible(false);
          exit.setText("➜");
          exit.setColor("#75ffcf");
          report(state);
          hero.y = 252;
          vy = 0;
          grounded = true;
          hero.play("interact");
          lock = 800;
        }
        if (hero.x >= width - 90 && grounded) {
          const next = leave(state);
          if (next === state) {
            exit.setText("←");
            return;
          }
          state = next;
          if (state.done) {
            won = true;
            lock = 1250;
            hero.play("victory");
          } else this.scene.restart();
        }
      };
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: Math.max(384, Math.min(880, parent.clientWidth)),
    height: 384,
    loader: { maxRetries: 0 },
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    scene: [Boot, Play],
    banner: false,
  });
  return game;
}
