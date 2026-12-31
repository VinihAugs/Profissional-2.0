export type Mode =
  | "Menu"
  | "Loading"
  | "Playing"
  | "Collecting"
  | "Dialogue"
  | "Dying"
  | "Respawning"
  | "Stage Complete"
  | "Transition"
  | "Victory"
  | "Paused"
  | "Error";
export interface Session {
  mode: Mode;
  paused: boolean;
  language: number;
  keys: Map<string, string>;
}
