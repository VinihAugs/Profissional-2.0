import type Phaser from "phaser";
import type { Level, Floor } from "./levels";
import { stages } from "./state";
export function scenery(
  scene: Phaser.Scene,
  l: Level,
  n: number,
  reduce: boolean,
) {
  const view = scene.scale.width;
  const image = scene.add
    .image(0, 0, stages[n])
    .setOrigin(0)
    .setScrollFactor(0);
  // Keep the painted aspect ratio and leave the source sheet border off camera.
  image.setScale(Math.max((view + 24) / image.width, 414 / image.height));
  image.y = -17;
  for (const layer of l.layers ?? [])
    scene.add
      .image(0, 0, layer.texture)
      .setOrigin(0)
      .setScrollFactor(reduce ? 0 : layer.factor);
  const g = scene.add.graphics();
  function rect(x: number, y: number, w: number, h: number, c: number, a = 1) {
    g.fillStyle(c, a).fillRect(x, y, w, h);
  }
  for (const [x, end] of l.hazards) {
    if (n === 0) {
      rect(x, 365, end - x, 31, 0x3497b1);
      rect(x, 365, end - x, 3, 0xb8ffff);
    } else
      for (let k = x; k < end; k += 18) {
        rect(k, 365, 13, 31, 0x11223a);
        rect(k + 2, 369, 6, 2, l.trim);
      }
  }
  if (n === 1) {
    for (let x = 990; x < 1350; x += 120) {
      rect(x, 41, 118, 115, 0x472733, 0.65);
      for (let y = 50; y <= 120; y += 32) {
        for (let k = 6; k < 112; k += 10)
          rect(
            x + k,
            y + (k % 7),
            8,
            26 - (k % 7),
            [0xb06450, 0x7da7a4, 0xe2ac61][((k / 10) | 0) % 3],
          );
        rect(x, y + 26, 118, 4, l.trim);
      }
    }
  }
  if (l.interior) {
    const x = l.interior;
    rect(x, 0, l.width - x, 396, 0x12213c, 0.35);
    for (let k = x; k < l.width; k += 148) {
      rect(k, 55, 141, 191, 0x8ed4ff, 0.16);
      rect(k, 54, 141, 3, l.trim, 0.7);
      rect(k + 24, 26, 100, 4, 0xffefc8);
    }
    rect(1630, 254, 205, 10, 0xe9ad7a);
    rect(1640, 264, 185, 38, 0x482f31);
    for (const k of [1580, 1860]) {
      rect(k, 241, 12, 61, 0x172237);
      rect(k, 274, 43, 8, 0x172237);
    }
  }
  for (const [x, y] of l.checkpoints.slice(1)) {
    rect(x, y - 48, 3, 48, 0xf5ead6);
    g.fillStyle(l.trim).fillTriangle(
      x + 3,
      y - 48,
      x + 26,
      y - 40,
      x + 3,
      y - 31,
    );
  }
  const platforms = l.platforms.map(([a, b, y, travel]) => {
    const board = scene.add.graphics();
    const h = y >= 300 ? 100 : 21;
    board.fillStyle(l.wall).fillRoundedRect(0, 0, b - a, h, 5);
    board.fillStyle(l.trim).fillRoundedRect(0, 0, b - a, 6, 3);
    for (let k = 9; k < b - a - 9; k += n < 2 ? 28 : 48) {
      board.fillStyle(l.trim, 0.52).fillRect(k, 10, n < 2 ? 3 : 22, 3);
      if (n === 0 && h > 30)
        board.fillStyle(0x41302a, 0.48).fillRect(k, 20, 23, 12);
    }
    if (travel)
      for (let k = 20; k < b - a; k += 38)
        board.fillStyle(0xffe8aa).fillTriangle(k, 9, k + 8, 13, k, 17);
    board.setPosition(a, y);
    return { a, b, y, travel, board };
  });
  return (seconds: number, scroll: number): Floor[] => {
    image.x =
      -(image.displayWidth - view) * (reduce ? 0.5 : scroll / (l.width - view));
    return platforms.map(({ a, b, y, travel, board }) => {
      const x = a + (travel ? Math.sin(seconds * 1.65) * travel : 0),
        dx = x - board.x;
      board.x = x;
      return [x, x + b - a, y, dx];
    });
  };
}
