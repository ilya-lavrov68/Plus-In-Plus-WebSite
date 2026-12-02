import type { GradientConfig } from "hazeglow";

/**
 * Свет первого экрана — пресет владельца из генератора hazeglow.
 *
 * Источник:
 * https://hazeglow.dev/generator#c=eyJ2ZXJzaW9uIjoxLCJzZWVkIjoxNzA1MTgzMiwic2hhcGUiOiJiYW5kIiwi…
 * (полная ссылка — в `docs/redesign/liner-plan.md` §12.5).
 *
 * Значения перенесены как есть, без правок: это решение владельца, а не
 * отправная точка. Менять их можно только новым пресетом из генератора —
 * тест `tests/hero-haze.test.cjs` падает, если набор разойдётся с ссылкой.
 *
 * Итерация 35: владелец прислал тот же пресет с фисташковой краской вместо
 * тёплого оранжевого (#f07a2a → #dcf4ca). Остальные значения не изменились ни
 * на единицу — это видно по сегменту ссылки выше.
 *
 * `Hazeglow` — клиентский компонент библиотеки: рисует WebGL2, уважает
 * `prefers-reduced-motion` (статичный кадр без движения) и системную тему,
 * останавливает цикл вне экрана и в скрытой вкладке, ограничивает DPR двойкой.
 */
export const HERO_HAZE: GradientConfig = {
  version: 1,
  seed: 17051832,
  shape: "band",
  center: [0.5, 0.556],
  size: [1, 0.565],
  roundness: 0.635,
  softness: 0.416,
  rotation: 0,
  rampDirection: 0.802,
  angle: 84,
  warp: 0.487,
  warpScale: 1.272,
  palette: ["#e59cf4", "#dcf4ca", "#8f9cf4", "#2a52f0", "#1232e0", "#050e7a"],
  background: "#01020a",
  mesh: [],
  grain: 0.4,
  motion: "flow",
  speed: 1,
  loop: 0,
  hover: 0,
  hoverMode: "push",
  effect: "none",
  effectSize: 4,
  effectAmount: 0.15,
};
