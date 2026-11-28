import type { GradientConfig } from "hazeglow";

/**
 * Поля полос главной — собраны рандомайзером, но не цветами.
 *
 * Владелец разрешил не ждать ссылку из редактора и собрать поле самому, но
 * потребовал: случайность не трогает цвета. Поэтому генератор выбирает только
 * геометрию и характер движения в узких диапазонах, а палитру, базу холста,
 * зерно и растр оставляет пресету студии — оранжевый остаётся акцентом.
 *
 * Зерно фиксировано: один и тот же seed даёт один и тот же кадр, иначе сервер и
 * браузер нарисовали бы разное и гидрация разошлась бы.
 */
const SEED = 0x5eed2026;

/** Детерминированный ГПСЧ: тот же seed — тот же кадр на сервере и в браузере. */
function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Случайная, но повторяемая геометрия секции.
 *
 * Границы выбраны так, чтобы поле оставалось спокойной подложкой под списком:
 * без крупных пятен в центре текста и без быстрого движения.
 */
export function journalField(seed: number = SEED): Partial<GradientConfig> {
  const random = mulberry32(seed);
  const between = (min: number, max: number) =>
    Number((min + random() * (max - min)).toFixed(3));
  const oneOf = <Value,>(values: readonly Value[]): Value =>
    values[Math.min(values.length - 1, Math.floor(random() * values.length))];

  return {
    // Полоса, а не пятно: свет живёт за шапкой секции и не залезает в список.
    shape: oneOf(["band", "pill"] as const),
    center: [between(0.38, 0.62), between(0.2, 0.3)],
    size: [between(0.58, 0.8), between(0.16, 0.26)],
    roundness: between(0.4, 0.8),
    softness: between(0.6, 0.9),
    rotation: Math.round(between(0, 18)),
    warp: between(0.03, 0.1),
    motion: oneOf(["flow", "drift"] as const),
    speed: between(0.06, 0.14),
    hover: 0,
  };
}

/**
 * Поле финальной полосы.
 *
 * Тот же рандомайзер, другой характер: свет шире и ниже, потому что под ним
 * стоит крупный заголовок и две ссылки, а не таблица. Движение медленнее —
 * последний экран не должен спорить с кнопкой.
 */
export function closingField(seed: number = SEED + 7): Partial<GradientConfig> {
  const random = mulberry32(seed);
  const between = (min: number, max: number) =>
    Number((min + random() * (max - min)).toFixed(3));
  const oneOf = <Value,>(values: readonly Value[]): Value =>
    values[Math.min(values.length - 1, Math.floor(random() * values.length))];

  return {
    // Широкая низкая полоса по центру: свет ложится под заголовком и не
    // уезжает диагональю под кнопки.
    shape: oneOf(["pill", "band"] as const),
    center: [between(0.42, 0.58), between(0.6, 0.74)],
    size: [between(0.86, 1.12), between(0.26, 0.38)],
    roundness: between(0.55, 0.9),
    softness: between(0.78, 0.95),
    rotation: Math.round(between(0, 14)),
    warp: between(0.04, 0.12),
    motion: oneOf(["flow", "drift"] as const),
    speed: between(0.05, 0.1),
    hover: 0,
  };
}

/** Поле полосы «Журнал»: считается один раз и применяется к секции. */
export const JOURNAL_FIELD = journalField();

/** Поле финальной полосы. */
export const CLOSING_FIELD = closingField();
