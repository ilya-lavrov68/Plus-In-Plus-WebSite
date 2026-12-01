/**
 * Пресеты фонового света.
 *
 * Свет рисует CSS-подложка `components/site/aurora-layer.tsx`: линейные
 * переливы и вуаль с размытием. Круговых градиентов в проекте нет — они
 * читаются кругами, а не светом, поэтому краски слоя заданы одной палитрой
 * в `glass.css`.
 *
 * Пресет — это подпись зоны (`data-aurora-layer`) и точка настройки, а не
 * набор красок: тон света на сайте один и тот же.
 */
export const GLOW_PALETTE = {
  cream: "#F4E4B8",
  brown: "#6B4A2F",
  blue: "#A0B2CF",
  graphite: "#2B292A",
} as const;

/** Зоны страниц: подпись для `data-glow-layer` и точка настройки. */
export type GlowPreset =
  | "hero"
  | "work"
  | "services"
  | "studio"
  | "journal"
  | "contact"
  | "product"
  | "legal"
  | "quiet";

/** Пресет по умолчанию: первый экран главной. */
export const DEFAULT_GLOW_PRESET: GlowPreset = "hero";
