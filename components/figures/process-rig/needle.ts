/**
 * Стрелка индикатора: 361 готовый путь, по одному на градус.
 *
 * Стрелка лежит в плоскости циферблата, а поворот в этой плоскости не
 * совпадает с поворотом на экране (изометрия — не подобие), поэтому пути
 * считаются на сервере. Клиент выбирает путь по текущему углу: шаг в один
 * градус на конце стрелки — четверть пикселя, шага не видно.
 */
import { pathOf, type Plane } from "../../iso/iso-kit";

import { DIAL_TOP, DIAL_Y, at } from "./view";

const TIP = 14.6;
const TAIL = 2.8;
const HALF = 1.9;
const SHOULDER = 3.6;

function pathAt(degrees: number) {
  const angle = (degrees * Math.PI) / 180;
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const px = -dy;
  const py = dx;
  const points: Plane[] = [
    [-dx * TAIL, -dy * TAIL],
    [dx * SHOULDER + px * HALF, dy * SHOULDER + py * HALF],
    [dx * TIP, dy * TIP],
    [dx * SHOULDER - px * HALF, dy * SHOULDER - py * HALF],
  ];
  return pathOf(
    points.map(([x, y]) => at([x, DIAL_Y + y, DIAL_TOP + 0.08])),
    true,
  );
}

export const NEEDLE_PATHS = Array.from({ length: 361 }, (_, degrees) => pathAt(degrees));
