/**
 * Геометрия поверочного станка.
 *
 * Всё считается один раз при загрузке модуля: сервер отдаёт клиенту готовые
 * строки путей. Каретка собрана вокруг x = 0 и переносится группой, поэтому
 * её детали не пересчитываются при движении.
 */
import {
  corners,
  cylinder,
  haloOf,
  insetPlan,
  knurl,
  lineOnTop,
  planOutline,
  radialTicks,
  ring,
  sideArc,
  sideSeam,
  slabOf,
  topMatrix,
  topTicks,
  type Flat,
  type Plan,
  type Plane,
} from "../../iso/iso-kit";

import {
  BASE,
  BASE_H,
  BLOCK_CENTERS,
  BLOCK_D,
  BLOCK_H,
  BLOCK_W,
  BLOCK_Y,
  BOX,
  CARRIAGE_D,
  CARRIAGE_H,
  CARRIAGE_TOP,
  CARRIAGE_W,
  CARRIAGE_Z,
  DIAL_H,
  DIAL_R,
  DIAL_TOP,
  DIAL_Y,
  DIAL_Z,
  FOOT_H,
  P,
  POST,
  POST_X,
  PROBE_R,
  RAIL_D,
  RAIL_H,
  RAIL_Y,
  RAIL_Z,
  SHELF_D,
  SHELF_H,
  SHELF_Z,
  SLIDE,
  SLIDE_TOP,
  at,
} from "./view";

const solid = (plan: Plan, z: number, height: number, steps = 6, bevel = 0) =>
  slabOf(plan, z, height, P, steps, bevel);

const disc = (cx: number, cy: number, radius: number, z: number, height: number, steps = 32, bevel = 0) =>
  cylinder(cx, cy, radius, z, height, P, steps, bevel);

const join = (paths: string[]) => paths.join("");

const BASE_TOP = 0;

/* ── плита ─────────────────────────────────────────────────────────────── */

const FEET: Plane[] = corners(BASE, 24).map(([x, y]) => [x, y] as Plane);
const BASE_SCREWS: Plane[] = corners(BASE, 11);

const LABEL: Plan = { x: -142, y: 34, w: 64, d: 18, r: 2 };
const RULER_FROM = -60;
const RULER_TO = 138;
const RULER_Y = 54;

const RULER = topTicks(RULER_FROM, RULER_TO, 5, 5, RULER_Y, BASE_TOP, [3.4, 6], P, "x");

export const BASE_ART = {
  halo: haloOf(BASE, -BASE_H - FOOT_H, BASE_H, P),
  feet: FEET.map(([x, y]) => [disc(x, y, 9.4, -BASE_H - FOOT_H, 1.6, 28), disc(x, y, 7.2, -BASE_H - FOOT_H + 1.6, FOOT_H - 1.6, 28)]),
  slab: solid(BASE, -BASE_H, BASE_H, 10, 1.4),
  groove: planOutline(insetPlan(BASE, 5.5), BASE_TOP, P, 10),
  screws: BASE_SCREWS.map(([x, y]) => at([x, y, BASE_TOP])),
  screwRings: join(BASE_SCREWS.map(([x, y]) => ring(x, y, 2.4, BASE_TOP, P, 16))),
  plate: solid(LABEL, BASE_TOP, 0.9, 4, 0.3),
  plateLine: planOutline(insetPlan(LABEL, 1.8), BASE_TOP + 0.9, P, 5),
  plateRule: join(
    [0, 1, 2].map((row) =>
      lineOnTop([LABEL.x + 7, LABEL.y + 4 + row * 3.4], [LABEL.x + (row === 1 ? 38 : 51), LABEL.y + 4 + row * 3.4], BASE_TOP + 0.9, P),
    ),
  ),
  plateScrews: [at([LABEL.x + 3, LABEL.y + LABEL.d / 2, BASE_TOP + 0.9]), at([LABEL.x + LABEL.w - 3, LABEL.y + LABEL.d / 2, BASE_TOP + 0.9])],
  rulerBase: lineOnTop([RULER_FROM, RULER_Y], [RULER_TO, RULER_Y], BASE_TOP, P),
  rulerMinor: RULER.minor,
  rulerMajor: RULER.major,
  zero: join(
    BLOCK_CENTERS.map((cx) => lineOnTop([cx, RULER_Y], [cx, RULER_Y + 9], BASE_TOP, P)),
  ),
  zeroMarks: BLOCK_CENTERS.map((cx) => at([cx, RULER_Y + 10.5, BASE_TOP])),
};

/* ── направляющая и стойки ─────────────────────────────────────────────── */

const POST_PLANS: Plan[] = POST_X.map((x) => ({ x: x - POST / 2, y: RAIL_Y - POST / 2, w: POST, d: POST, r: 3 }));
const RAIL: Plan = { x: POST_X[0] - 6, y: RAIL_Y - RAIL_D / 2, w: POST_X[1] - POST_X[0] + 12, d: RAIL_D, r: 3 };
export const RAIL_TOP = RAIL_Z + RAIL_H;

const railTicks = topTicks(POST_X[0] + 12, POST_X[1] - 12, 6, 4, RAIL_Y - RAIL_D / 2, RAIL_TOP, [2.4, 4.4], P, "x");

export const RAIL_ART = {
  feet: POST_PLANS.map((plan) => solid(insetPlan(plan, -3.5), BASE_TOP, 3, 5, 0.4)),
  footScrews: POST_PLANS.flatMap((plan) => [
    at([plan.x - 1.4, plan.y + POST / 2, 3]),
    at([plan.x + POST + 1.4, plan.y + POST / 2, 3]),
  ]),
  posts: POST_PLANS.map((plan) => solid(plan, 3, RAIL_Z - 3, 5, 0.9)),
  postSeams: join(POST_PLANS.map((plan) => sideSeam(plan, 56, P, 5))),
  postCaps: POST_PLANS.map((plan) => solid(insetPlan(plan, 2), RAIL_Z - 1, 2.2, 4, 0.3)),
  rail: solid(RAIL, RAIL_Z, RAIL_H, 5, 1),
  railRim: sideSeam(RAIL, RAIL_Z + 2.6, P, 5),
  railTicks: railTicks.minor,
  railTickMajor: railTicks.major,
  railRule: lineOnTop([RAIL.x + 4, RAIL_Y - RAIL_D / 2], [RAIL.x + RAIL.w - 4, RAIL_Y - RAIL_D / 2], RAIL_TOP, P),
  stops: POST_X.map((x) => solid({ x: x - 2, y: RAIL_Y - RAIL_D / 2 - 4, w: 4, d: RAIL_D + 8, r: 1 }, RAIL_TOP, 2.6, 3, 0.3)),
  stopScrews: POST_X.map((x) => at([x, RAIL_Y, RAIL_TOP + 2.6])),
  box: solid(BOX, BASE_TOP, 9, 4, 0.6),
  boxLid: planOutline(insetPlan(BOX, 3), BASE_TOP + 9, P, 4),
  boxScrews: [at([BOX.x + 4, BOX.y + 4, BASE_TOP + 9]), at([BOX.x + BOX.w - 4, BOX.y + BOX.d - 4, BASE_TOP + 9])],
  boxGland: disc(BOX.x + 7, BOX.y + BOX.d / 2, 3, BASE_TOP + 9, 2.6, 16),
  cable: [at([POST_X[0] + 3, RAIL_Y + 2, 42]), at([-136, -2, 26]), at([BOX.x + BOX.w / 2, BOX.y + BOX.d / 2, BASE_TOP + 11.6])] as Flat[],
};

/* ── плитки этапов ─────────────────────────────────────────────────────── */

const blocks = BLOCK_CENTERS.map((cx, index) => {
  const plan: Plan = { x: cx - BLOCK_W / 2, y: BLOCK_Y - BLOCK_D / 2, w: BLOCK_W, d: BLOCK_D, r: 3 };
  return {
    index,
    plan,
    body: solid(plan, BASE_TOP, BLOCK_H, 5, 0.9),
    inset: planOutline(insetPlan(plan, 3.2), BLOCK_H, P, 5),
    edge: lineOnTop([cx, plan.y + BLOCK_D - 7], [cx, plan.y + BLOCK_D], BLOCK_H, P),
    corner: [at([plan.x + 4, plan.y + 4, BLOCK_H]), at([plan.x + plan.w - 4, plan.y + 4, BLOCK_H])],
    label: topMatrix([cx - 9, BLOCK_Y + 2], BLOCK_H, P, "x"),
  };
});

export const BLOCK_LIST = blocks;
export const BLOCK_COUNT = blocks.length;

/* ── каретка с индикатором (локальные координаты, x = 0) ───────────────── */

const BUSH_L: Plan = { x: -CARRIAGE_W / 2 - 3.4, y: RAIL_Y - CARRIAGE_D / 2 - 2, w: 7, d: CARRIAGE_D + 4, r: 2 };
const BUSH_R: Plan = { x: CARRIAGE_W / 2 - 3.6, y: RAIL_Y - CARRIAGE_D / 2 - 2, w: 7, d: CARRIAGE_D + 4, r: 2 };
const BODY: Plan = { x: -CARRIAGE_W / 2, y: RAIL_Y - CARRIAGE_D / 2, w: CARRIAGE_W, d: CARRIAGE_D, r: 3 };
const SHELF: Plan = { x: SLIDE.x, y: SLIDE.y, w: SLIDE.w, d: SHELF_D, r: 2 };
const JAW_L: Plan = { x: -DIAL_R - 2, y: DIAL_Y - 8, w: 6, d: 16, r: 1.5 };
const JAW_R: Plan = { x: DIAL_R - 4, y: DIAL_Y - 8, w: 6, d: 16, r: 1.5 };

const dialTicks = radialTicks(0, DIAL_Y, DIAL_R - 3, 40, 10, DIAL_TOP, [1.5, 3.6], P);

export const CARRIAGE_ART = {
  /* вертикальная штанга и полка под индикатор */
  slide: solid(SLIDE, SHELF_Z + SHELF_H, SLIDE_TOP - SHELF_Z - SHELF_H, 4, 0.8),
  slideSeams: join([82, 96, 110].map((z) => sideSeam(SLIDE, z, P, 4))),
  slideGib: solid({ x: SLIDE.x - 1.6, y: SLIDE.y + 3, w: 2, d: SLIDE.d - 6, r: 0.6 }, SHELF_Z + SHELF_H + 8, 66, 3),
  slideLock: disc(0, SLIDE.y - 1.2, 3.4, 100, 4, 20),
  slideLockDot: [at([0, SLIDE.y - 1.2, 104])],
  shelf: solid(SHELF, SHELF_Z, SHELF_H, 4, 0.7),
  shelfRib: lineOnTop([0, SHELF.y + 6], [0, SHELF.y + SHELF.d - 6], SHELF_Z + SHELF_H, P),
  shelfScrews: [at([0, SHELF.y + 9, SHELF_Z + SHELF_H]), at([0, SHELF.y + SHELF.d - 9, SHELF_Z + SHELF_H])],

  /* прижимные губки по бокам корпуса */
  jaws: [solid(JAW_L, DIAL_Z, 10, 3, 0.5), solid(JAW_R, DIAL_Z, 10, 3, 0.5)],
  jawScrews: [at([JAW_L.x + 3, DIAL_Y, DIAL_Z + 10]), at([JAW_R.x + 3, DIAL_Y, DIAL_Z + 10])],

  /* корпус индикатора: циферблат сверху */
  housing: disc(0, DIAL_Y, DIAL_R, DIAL_Z, DIAL_H, 56),
  housingFlange: disc(0, DIAL_Y, DIAL_R + 0.9, DIAL_Z, 1.6, 56),
  housingSeam: sideArc(0, DIAL_Y, DIAL_R, DIAL_Z + 7, P, 40),
  housingKnurl: knurl(0, DIAL_Y, DIAL_R, DIAL_TOP - 4.6, DIAL_TOP - 1.2, 48, P),
  bezel: ring(0, DIAL_Y, DIAL_R - 1.4, DIAL_TOP, P, 56),
  face: ring(0, DIAL_Y, DIAL_R - 3.4, DIAL_TOP, P, 56),
  inner: ring(0, DIAL_Y, DIAL_R - 8.2, DIAL_TOP, P, 56),
  ticksMinor: dialTicks.minor,
  ticksMajor: dialTicks.major,
  sectorDots: [0, 1, 2, 3].map((index) => {
    const angle = (index * Math.PI) / 2;
    return at([Math.sin(angle) * (DIAL_R - 6.6), DIAL_Y - Math.cos(angle) * (DIAL_R - 6.6), DIAL_TOP]);
  }),
  zeroScrew: disc(DIAL_R - 4.2, DIAL_Y + DIAL_R - 4.6, 1.5, DIAL_TOP, 0.8, 14),
  hub: disc(0, DIAL_Y, 3, DIAL_TOP, 2.6, 20),

  /* щуп на плитку */
  probe: disc(0, DIAL_Y, PROBE_R, BLOCK_H + 4, DIAL_Z - BLOCK_H - 4, 16),
  probeRing: ring(0, DIAL_Y, PROBE_R + 0.9, BLOCK_H + 10, P, 16),
  probeCollar: disc(0, DIAL_Y, 3.4, DIAL_Z - 4.4, 4.4, 24),
  probePad: disc(0, DIAL_Y, 3.8, BLOCK_H, 4, 28),

  /* каретка на направляющей */
  body: solid(BODY, CARRIAGE_Z, CARRIAGE_H, 5, 0.9),
  bodySeam: sideSeam(BODY, CARRIAGE_Z + 4.4, P, 5),
  bushes: [solid(BUSH_L, CARRIAGE_Z + 2, CARRIAGE_H - 4, 4, 0.6), solid(BUSH_R, CARRIAGE_Z + 2, CARRIAGE_H - 4, 4, 0.6)],
  bushScrews: [
    at([BUSH_R.x + 3.5, RAIL_Y - 5, CARRIAGE_TOP - 2]),
    at([BUSH_R.x + 3.5, RAIL_Y + 5, CARRIAGE_TOP - 2]),
    at([BUSH_L.x + 3.5, RAIL_Y - 5, CARRIAGE_TOP - 2]),
    at([BUSH_L.x + 3.5, RAIL_Y + 5, CARRIAGE_TOP - 2]),
  ],
  bodyScrews: [at([-11, BODY.y + 3.6, CARRIAGE_TOP]), at([11, BODY.y + 3.6, CARRIAGE_TOP]), at([-11, BODY.y + BODY.d - 3.6, CARRIAGE_TOP]), at([11, BODY.y + BODY.d - 3.6, CARRIAGE_TOP])],
  wheel: disc(0, RAIL_Y, 7.2, CARRIAGE_TOP, 6, 32),
  wheelKnurl: knurl(0, RAIL_Y, 7.2, CARRIAGE_TOP, CARRIAGE_TOP + 6, 24, P),
  wheelCap: disc(0, RAIL_Y, 4.4, CARRIAGE_TOP + 6, 1.6, 24),
  wheelDot: [at([0, RAIL_Y, CARRIAGE_TOP + 7.6])],
  plate: solid({ x: -9, y: BODY.y + BODY.d - 2.4, w: 18, d: 2.2, r: 0.6 }, CARRIAGE_TOP, 2.4, 3),
  cable: [
    at([DIAL_R - 3, DIAL_Y - 8, DIAL_TOP - 4]),
    at([DIAL_R + 6, DIAL_Y - 20, DIAL_TOP + 4]),
    at([4, SLIDE.y + 2, 100]),
  ] as Flat[],
};

