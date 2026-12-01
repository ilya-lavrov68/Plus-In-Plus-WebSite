/**
 * Пресеты фоновых градиентов.
 *
 * Решение владельца: dither отменяется — на его месте обычные CSS-градиенты.
 * Здесь живут краски, а форма и движение — в `components/site/gradient-field.tsx`.
 *
 * Правила (план §2.2):
 * - палитра студии: Butter Cream `#F4E4B8`, тёплый коричневый `#6B4A2F`,
 *   холодный синий `#A0B2CF`, графит `#2B292A`; белый не используется —
 *   только прозрачность;
 * - форма — два больших мягких пятна (60–120 vmax) и один линейный «подкрас»,
 *   ни сетки, ни точек;
 * - фон декоративный: под текстом либо чистый холст, либо плашка `#0A0A0A`
 *   без блюра. Поэтому прозрачность пятен низкая, а `intensity` у слоя — ≤ 0.6.
 */

/** Палитра студии: всё остальное в поле — прозрачность. */
export const FIELD_PALETTE = {
  cream: "#F4E4B8",
  brown: "#6B4A2F",
  blue: "#A0B2CF",
  graphite: "#2B292A",
} as const;

/** Пятно поля: центр в процентах, диаметр в vmax и плотность. */
export interface FieldSpot {
  /** Центр по горизонтали, %. */
  x: number;
  /** Центр по вертикали, %. */
  y: number;
  /** Диаметр пятна в vmax: 60–120 — большая мягкая форма, а не «фонарь». */
  size: number;
  color: keyof typeof FIELD_PALETTE | (string & {});
  /** Плотность в центре пятна, 0–1. */
  alpha: number;
}

export interface FieldConfig {
  spots: [FieldSpot, FieldSpot];
  /** Линейный подкрас поверх пятен: угол и две краски. */
  wash?: { angle: number; from: string; to: string; alpha: number };
}

/**
 * Восемь пресетов по типам страниц плюс `quiet` для форм.
 *
 * Каждый пресет — это характер полосы: главная тёплая и глубокая, работы
 * холоднее и тише, журнал почти без цвета. Пятна ставятся по краям, чтобы
 * центр экрана оставался чистым холстом под заголовком.
 */
export const GRADIENT_FIELDS = {
  /** Главная: тёплое пятно справа сверху и графит слева снизу. */
  hero: {
    spots: [
      { x: 76, y: 12, size: 110, color: FIELD_PALETTE.brown, alpha: 0.62 },
      { x: 8, y: 78, size: 90, color: FIELD_PALETTE.graphite, alpha: 0.9 },
    ],
    wash: { angle: 180, from: FIELD_PALETTE.cream, to: "transparent", alpha: 0.05 },
  },
  /** Работы: холод вместо тёплого — кадры должны звучать громче фона. */
  work: {
    spots: [
      { x: 88, y: 8, size: 96, color: FIELD_PALETTE.blue, alpha: 0.3 },
      { x: 6, y: 84, size: 84, color: FIELD_PALETTE.graphite, alpha: 0.85 },
    ],
  },
  /** Услуги: один тёплый угол, остальное — холст. */
  services: {
    spots: [
      { x: 22, y: 6, size: 84, color: FIELD_PALETTE.brown, alpha: 0.5 },
      { x: 84, y: 74, size: 76, color: FIELD_PALETTE.graphite, alpha: 0.8 },
    ],
  },
  /** Студия: мягкий крем как «бумага». */
  studio: {
    spots: [
      { x: 70, y: 22, size: 100, color: FIELD_PALETTE.cream, alpha: 0.16 },
      { x: 10, y: 86, size: 88, color: FIELD_PALETTE.brown, alpha: 0.42 },
    ],
  },
  /** Журнал: почти ничего, чтобы читался текст. */
  journal: {
    spots: [
      { x: 92, y: 4, size: 70, color: FIELD_PALETTE.graphite, alpha: 0.75 },
      { x: 4, y: 92, size: 70, color: FIELD_PALETTE.brown, alpha: 0.32 },
    ],
  },
  /** Контакты: тёплый низ — форма стоит на холсте. */
  contact: {
    spots: [
      { x: 50, y: 104, size: 104, color: FIELD_PALETTE.brown, alpha: 0.55 },
      { x: 94, y: 12, size: 70, color: FIELD_PALETTE.graphite, alpha: 0.7 },
    ],
  },
  /** Продукт: холодная пара — софт, а не студия. */
  product: {
    spots: [
      { x: 84, y: 16, size: 100, color: FIELD_PALETTE.blue, alpha: 0.34 },
      { x: 6, y: 72, size: 82, color: FIELD_PALETTE.graphite, alpha: 0.9 },
    ],
  },
  /** Правовые и служебные страницы: фон почти отсутствует. */
  legal: {
    spots: [
      { x: 96, y: 6, size: 64, color: FIELD_PALETTE.graphite, alpha: 0.6 },
      { x: 0, y: 96, size: 64, color: FIELD_PALETTE.graphite, alpha: 0.6 },
    ],
  },
  /** Формы и кабинет: поле не спорит с полями ввода. */
  quiet: {
    spots: [
      { x: 82, y: 10, size: 72, color: FIELD_PALETTE.graphite, alpha: 0.7 },
      { x: 14, y: 94, size: 72, color: FIELD_PALETTE.graphite, alpha: 0.7 },
    ],
  },
} satisfies Record<string, FieldConfig>;

export type GradientFieldPreset = keyof typeof GRADIENT_FIELDS;

/** Пресет по умолчанию для страницы, где ничего не выбрано явно. */
export const DEFAULT_FIELD_PRESET: GradientFieldPreset = "quiet";

const HEX = /^#[0-9a-f]{6}$/i;

/** Цвет пятна в `rgba()`: прозрачность задаётся пресетом, а не краской. */
export function spotColor(spot: FieldSpot): string {
  const color = HEX.test(spot.color) ? spot.color : FIELD_PALETTE.graphite;
  const [r, g, b] = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${spot.alpha})`;
}

/**
 * CSS `background-image` поля: два радиальных пятна и подкрас.
 *
 * Слои только радиальные и линейный — никакой сетки, растра и canvas.
 * Проценты считаются внутри слоя, а слой шире секции: поэтому пятно,
 * поставленное у края, уходит за кромку и не обрывается линией.
 */
export function fieldBackground(field: FieldConfig): string {
  const layers = field.spots.map(
    (spot) =>
      `radial-gradient(circle ${spot.size}vmax at ${spot.x}% ${spot.y}%, ${spotColor(spot)} 0%, transparent 70%)`,
  );
  if (field.wash) {
    const { angle, from, to, alpha } = field.wash;
    const [r, g, b] = [1, 3, 5].map((index) => parseInt(from.slice(index, index + 2), 16));
    layers.push(
      `linear-gradient(${angle}deg, rgba(${r}, ${g}, ${b}, ${alpha}) 0%, ${to} 60%)`,
    );
  }
  return layers.join(", ");
}
