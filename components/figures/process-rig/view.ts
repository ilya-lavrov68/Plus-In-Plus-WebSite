/**
 * Мир поверочного станка: константы и проекция.
 *
 * Единицы — условные пиксели мира, x и y лежат на плите, z идёт вверх.
 * Все размеры выведены из одного чертежа, поэтому детали стыкуются: плитки
 * стоят на плите, щуп опускается ровно на плитку, кронштейн касается корпуса
 * индикатора, направляющая лежит на стойках.
 */
import { boxCorners, fitProjection, iso, type Flat, type Plan, type Point3 } from "../../iso/iso-kit";

export const WIDTH = 680;
export const HEIGHT = 470;
export const AZIMUTH = 56;
const PAD = 12;

export const BASE: Plan = { x: -150, y: -72, w: 300, d: 144, r: 12 };
export const BASE_H = 14;
export const FOOT_H = 6;

/** Плитки этапов: четыре центра по x, глубина одна. */
export const BLOCK_CENTERS = [-90, -30, 30, 90];
export const BLOCK_W = 48;
export const BLOCK_D = 40;
export const BLOCK_Y = 12;
export const BLOCK_H = 18;
export const BLOCK_TOP = BLOCK_H;

export const RAIL_Y = -44;
export const RAIL_D = 10;
export const RAIL_Z = 126;
export const RAIL_H = 12;

export const POST_X = [-132, 132];
export const POST = 16;

export const CARRIAGE_W = 38;
export const CARRIAGE_D = 20;
export const CARRIAGE_Z = 120;
export const CARRIAGE_H = 24;
export const CARRIAGE_TOP = CARRIAGE_Z + CARRIAGE_H;

export const SLIDE: Plan = { x: -7, y: -40, w: 14, d: 12, r: 2 };
export const SLIDE_TOP = 126;
export const SHELF_Z = 44;
export const SHELF_H = 6;
export const SHELF_D = 58;

export const DIAL_Y = 12;
export const DIAL_R = 20;
export const DIAL_Z = 50;
export const DIAL_H = 18;
export const DIAL_TOP = DIAL_Z + DIAL_H;

export const PROBE_R = 1.4;

/** Терминальная коробка на плите в левом дальнем углу. */
export const BOX: Plan = { x: -146, y: -30, w: 28, d: 22, r: 2 };

const fitPoints: Point3[] = [
  ...boxCorners(BASE, -BASE_H - FOOT_H, 0),
  ...boxCorners({ x: POST_X[0] - POST / 2, y: RAIL_Y - POST / 2, w: POST_X[1] - POST_X[0] + POST, d: POST, r: 0 }, RAIL_Z, RAIL_Z + RAIL_H + 8),
  [0, DIAL_Y, CARRIAGE_TOP + 8],
];

export const P = fitProjection(fitPoints, WIDTH, HEIGHT, {
  pad: PAD,
  azimuth: AZIMUTH,
  elevation: 30,
});

export const at = (point: Point3): Flat => iso(point, P);

const ORIGIN = at([0, 0, 0]);
const diff = (a: Flat, b: Flat): Flat => [a[0] - b[0], a[1] - b[1]];
export const EX = diff(at([1, 0, 0]), ORIGIN);
export const EZ = diff(at([0, 0, 1]), ORIGIN);

const round = (value: number) => Math.round(value * 100) / 100;

/** Перенос уже собранной группы на dx по x: так ходит каретка. */
export const shiftX = (dx: number) => `translate(${round(EX[0] * dx)} ${round(EX[1] * dx)})`;
