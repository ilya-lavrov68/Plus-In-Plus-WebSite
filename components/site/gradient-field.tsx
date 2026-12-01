import { cn } from "@/lib/utils";
import {
  DEFAULT_FIELD_PRESET,
  fieldBackground,
  GRADIENT_FIELDS,
  type GradientFieldPreset,
} from "@/lib/gradient-fields";

/**
 * Фоновое поле секции.
 *
 * Замена dither-поля: два мягких радиальных пятна и линейный подкрас, всё —
 * обычный CSS. Ни одного пиксельного холста и ни строки клиентского JS: слой
 * рисуется сервером,
 * движение делает одна CSS-анимация, а при `prefers-reduced-motion` она
 * выключается.
 *
 * Слой шире секции (`-inset-[12%]`) и дрейфует на несколько процентов, поэтому
 * кромка пятна никогда не совпадает с кромкой блока и не читается полосой.
 * Само поле декоративное: `aria-hidden` и `pointer-events-none`.
 *
 * `fixed` ставит поле на весь экран. Так первый экран не обрывает фон по своей
 * нижней кромке: под кадром продукта поле продолжается тем же тоном, и шва
 * между полосами не видно.
 */
export function GradientField({
  preset = DEFAULT_FIELD_PRESET,
  className,
  intensity = 1,
  fixed = false,
}: {
  preset?: GradientFieldPreset;
  className?: string;
  /** Плотность слоя: под плотным текстом поле тише. */
  intensity?: number;
  /** Поле на весь экран вместо поля в границах секции. */
  fixed?: boolean;
}) {
  const field = GRADIENT_FIELDS[preset];

  return (
    <div
      aria-hidden="true"
      data-gradient-field={preset}
      className={cn(
        "pointer-events-none inset-0 -z-10 overflow-hidden",
        fixed ? "fixed" : "absolute",
        className,
      )}
      style={{ opacity: intensity }}
    >
      <div
        className="pip-field-drift absolute -inset-[12%]"
        style={{ backgroundImage: fieldBackground(field) }}
      />
    </div>
  );
}
