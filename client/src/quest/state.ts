export const stages = ["home", "university", "japan", "technology"] as const;
export const items = ["pen", "notebook", "laptop", "contract"] as const;
export const root = "/game/hiring-quest/";
export function initial() {
  return { stage: 0, count: 0, done: false };
}
export type Progress = ReturnType<typeof initial>;
export function collect(s: Progress, item: string) {
  return !s.done && s.stage === s.count && items[s.stage] === item
    ? { ...s, count: s.count + 1 }
    : s;
}
export function leave(s: Progress) {
  if (s.done || s.stage === s.count) return s;
  return s.count === items.length
    ? { ...s, done: true }
    : { ...s, stage: s.stage + 1 };
}
