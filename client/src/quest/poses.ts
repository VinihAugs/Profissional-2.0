import type Phaser from "phaser";

type Adjustment = {
  top?: number;
  bottom?: number;
  foot?: number;
  center?: number;
  lift?: number;
};
export type Sheet = {
  file: string;
  frameWidth: number;
  frameHeight: number;
  frames: number;
  fps: number;
  origin: [number, number];
  scale: number;
  sequence?: number[];
  adjust?: Record<string, Adjustment>;
};

// Sheet indices are zero-based. Cropping affects rendering only, never the
// collision point. The source alpha remains untouched.
export function bindPoses(
  hero: Phaser.GameObjects.Sprite,
  sheets: Record<string, Sheet>,
  reduced: boolean,
) {
  function align() {
    const sheet = sheets[hero.texture.key];
    const { frameWidth: w, frameHeight: h, origin, scale } = sheet;
    const pose = sheet.adjust?.[hero.frame.name];
    const top = pose?.top ?? 0,
      bottom = pose?.bottom ?? h;
    if (top || bottom !== h) hero.setCrop(0, top, w, bottom - top);
    else hero.setCrop();
    const center = pose?.center ?? origin[0] * w;
    const foot = pose?.foot ?? origin[1] * h;
    const lift = reduced ? 0 : (pose?.lift ?? 0);
    hero
      .setOrigin((hero.flipX ? w - center : center) / w, (foot + lift) / h)
      .setScale(scale);
  }
  hero.on("animationstart", align);
  hero.on("animationupdate", align);
  align();
}
