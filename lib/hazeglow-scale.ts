import type { GradientConfig } from "hazeglow";

/**
 * Пересчёт размера ячейки Hazeglow в CSS-пиксели.
 *
 * Библиотека рисует в backing-store с учётом `devicePixelRatio`, поэтому ячейка
 * в экранных пикселях остаётся той же: `cell_css = effectSize × min(css-сторона) / 1080`.
 * Считаем `effectSize` от измеренной стороны, чтобы ячейка была одинаковой по
 * восприятию и не превращалась в «пиксель монитора» на больших секциях.

 */
export const HAZEGLOW_CELL = {
  /**
   * Фон секции. 4 px — масштаб авторского градиента владельца: его палитра
   * рассчитана на мелкую сетку, где однобитный dither усредняется в свет.
   */
  section: 4,
  /** Первый экран: тот же масштаб, что и у остальных секций. */
  hero: 4,
  /** Знак ASCII на страницах софта: глиф должен читаться как глиф. */
  ascii: 44,
  /** Статичный кадр при наведении: та же сетка, что и в фоне. */
  hover: 4,
} as const;

/** Вернуть `effectSize` для целевой ячейки в CSS-пикселях. */
export function effectSizeFor(minSideCss: number, targetCss: number): number {
  const side = Math.max(160, Math.min(2048, minSideCss));
  const raw = Math.round((targetCss * 1080) / side);
  return Math.min(64, Math.max(2, raw));
}

/**
 * Площадь градиента: владелец попросил уменьшить её в 1.5 раза.
 *
 * Речь именно о форме: dither-клетка остаётся 4 CSS px и квадратной, а вот
 * сама форма занимает в полтора раза меньше поля — вокруг остаётся пустая
 * поверхность, и растр перестаёт читаться «большим массивом» шума.
 */
export const HAZEGLOW_FIELD_SCALE = 2 / 3;

/** Цвета, которые заменяются при сборке поля. */
const FIELD_COLORS: Record<string, string> = {
  // Кислотный жёлтый ушёл: акцентные ступени градиента — фисташка, а тёплая
  // последняя ступень остаётся кремовой (тон знака).
  "#ffff01": "#dcf4ca",
  "#e2e200": "#c4e8a8",
  "#ffef00": "#dcf4ca",
  "#ffff00": "#dcf4ca",
  "#fff200": "#dcf4ca",
  // Белое в градиенте — не заливка, а пустота: тон поверхности.
  "#ffffff": "#110f10",
  "#fff": "#110f10",
  "#fefefe": "#110f10",
  "#eeeeee": "#e9dcc0",
};

const hexKey = (value: string) => value.trim().toLowerCase();

/** Ступень формы в допустимом диапазоне библиотеки (0…1.5). */
function scaleSide(value: number): number {
  return Math.min(1.5, Math.max(0, Math.round(value * HAZEGLOW_FIELD_SCALE * 1000) / 1000));
}

/**
 * Правила поля поверх любого конфига — присланного владельцем или из пресета.
 *
 * Три вещи, и все — решения владельца:
 *   1. форма занимает в 1.5 раза меньше площади (клетка прежняя);
 *   2. мягкость растёт вместе с уменьшением формы: сжатая фигура иначе
 *      обрывается по границе своего прямоугольника и читается как
 *      вырезанный кусок, а не как поле;
 *   3. жёлтый становится кремовым, белое — тоном поверхности (пустотой).
 * Клетка, движение и остальные краски не трогаются.
 */
export function fieldRules(config: GradientConfig): GradientConfig {
  return {
    ...config,
    size: [scaleSide(config.size[0]), scaleSide(config.size[1])],
    softness: Math.min(1, Math.round((config.softness * 1.5 + 0.12) * 1000) / 1000),
    palette: config.palette.map((color) => FIELD_COLORS[hexKey(color)] ?? color),
    mesh: config.mesh.map(([x, y, color]) => [x, y, FIELD_COLORS[hexKey(color)] ?? color] as [number, number, string]),
  };
}
