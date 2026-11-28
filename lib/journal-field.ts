import type { GradientConfig } from "hazeglow";

/**
 * Поле полосы «Журнал» — собрано рандомайзером, но не цветами.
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

/** Поле полосы: считается один раз и применяется к секции. */
export const JOURNAL_FIELD = journalField();
