export type Text = [string, string, string];
export type Floor = [number, number, number, number?];
export type Level = {
  title: Text;
  place: Text;
  hint: Text;
  finish: Text;
  width: number;
  platforms: Floor[];
  hazards: [number, number][];
  checkpoints: [number, number][];
  goal: [number, number];
  exit: number;
  trim: number;
  wall: number;
  sign: number;
  interior?: number;
  layers?: { texture: string; factor: number }[];
};
export const levels: Level[] = [
  {
    title: ["The Beginning", "O começo", "始まり"],
    place: ["Home", "Casa", "家"],
    hint: [
      "Jump the garden stream",
      "Pule o riacho do jardim",
      "小川を飛び越えよう",
    ],
    finish: ["Next · University", "A seguir · Universidade", "次へ · 大学"],
    width: 2100,
    trim: 0x94bb69,
    wall: 0x624333,
    sign: 350,
    platforms: [
      [0, 630, 340],
      [680, 1550, 340],
      [1600, 2100, 340],
      [930, 1120, 285],
      [1190, 1420, 272],
    ],
    hazards: [
      [630, 680],
      [1550, 1600],
    ],
    checkpoints: [
      [48, 340],
      [775, 340],
      [1440, 340],
      [1680, 340],
    ],
    goal: [1300, 272],
    exit: 2000,
  },
  {
    title: ["Knowledge", "Conhecimento", "知識"],
    place: ["Library", "Biblioteca", "図書館"],
    hint: [
      "Climb the library steps",
      "Suba os degraus da biblioteca",
      "図書館の階段を上ろう",
    ],
    finish: ["Next · Japan", "A seguir · Japão", "次へ · 日本"],
    width: 2370,
    trim: 0xe4b773,
    wall: 0x623741,
    sign: 620,
    platforms: [
      [0, 1710, 340],
      [1760, 2370, 340],
      [505, 805, 275],
      [775, 1040, 211],
      [1010, 1360, 148],
      [1380, 1560, 220],
      [1570, 1680, 282],
    ],
    hazards: [[1710, 1760]],
    checkpoints: [
      [48, 340],
      [450, 340],
      [1420, 340],
      [1810, 340],
    ],
    goal: [1190, 148],
    exit: 2260,
  },
  {
    title: ["The Developer", "O desenvolvedor", "開発者"],
    place: ["Skywalk", "Passarela", "空中歩道"],
    hint: [
      "Ride the moving platform",
      "Embarque na plataforma móvel",
      "動く足場に乗ろう",
    ],
    finish: [
      "Next · Tech district",
      "A seguir · Distrito tecnológico",
      "次へ · テック街",
    ],
    width: 2690,
    trim: 0xff8867,
    wall: 0x262742,
    sign: 520,
    platforms: [
      [0, 720, 340],
      [680, 840, 285],
      [810, 1170, 248, 60],
      [1150, 1490, 220],
      [1440, 1690, 283],
      [1490, 2130, 340],
      [2180, 2690, 340],
      [1750, 1940, 266, 40],
    ],
    hazards: [
      [720, 1490],
      [2130, 2180],
    ],
    checkpoints: [
      [48, 340],
      [610, 340],
      [1270, 220],
      [1590, 340],
      [2250, 340],
    ],
    goal: [1320, 220],
    exit: 2570,
  },
  {
    title: ["The Opportunity", "A oportunidade", "チャンス"],
    place: ["Interview room", "Sala de entrevistas", "面接室"],
    hint: ["Enter the office", "Entre no escritório", "オフィスに入ろう"],
    finish: ["Journey complete", "Jornada concluída", "旅の終わり"],
    width: 2160,
    trim: 0x69e4e4,
    wall: 0x182746,
    sign: 1240,
    interior: 1050,
    platforms: [
      [0, 515, 340],
      [565, 1030, 340],
      [780, 990, 284],
      [950, 1450, 241],
      [1410, 2160, 302],
    ],
    hazards: [
      [515, 565],
      [1030, 1410],
    ],
    checkpoints: [
      [48, 340],
      [665, 340],
      [1110, 241],
      [1550, 302],
    ],
    goal: [1730, 302],
    exit: 2050,
  },
];
