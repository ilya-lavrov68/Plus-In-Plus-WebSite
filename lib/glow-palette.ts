/**
 * Палитра и пресеты живого свечения.
 *
 * Решение владельца: на фоне живут только градиенты hazeglow. CSS-пятна
 * (`radial-gradient`) убраны из проекта целиком — они читаются кругами, а не
 * светом. Поэтому здесь не осталось ни одной краски для CSS: только имена
 * пресетов и палитра студии, из которой `components/site/glow-layer.tsx`
 * собирает конфигурацию шейдера.
 *
 * Пресет — это подпись зоны (`data-glow-layer`), а не набор красок: цвет
 * задаётся палитрой ниже, чтобы свет на сайте был одним и тем же.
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
