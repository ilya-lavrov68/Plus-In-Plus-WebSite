import { DEFAULT_GLOW_PRESET, type GlowPreset } from "@/lib/glow-palette";
import { cn } from "@/lib/utils";

/**
 * Свет фона: градиентная подложка под размытием.
 *
 * Владелец: «нужен просто градиент на фоне с размытием — мягко и аккуратно».
 * Поэтому слой собран из двух частей:
 *
 * 1. подложка `.pip-aurora` — несколько широких линейных переливов разного
 *    наклона: тёплый вал из правого верхнего угла, холодная примесь снизу,
 *    ровный тёмный низ. Никаких кругов: все градиенты линейные, поэтому фон
 *    читается как свет из угла, а не как набор пятен;
 * 2. вуаль `.pip-aurora-veil` — прозрачный слой с размытием поверх краски.
 *    Именно она превращает переходы в мягкую дымку: размывается то, что под
 *    ней, а не рисуется новая краска.
 *
 * Слоёв ровно два, и они всегда идут парой: без вуали градиент выглядит
 * резче, чем нужно, без градиента вуали нечего растворять.
 *
 * Компонент серверный: ни холста, ни WebGL, ни загрузки в браузере — фон
 * есть в первом же кадре и одинаково выглядит везде, включая скриншоты без
 * аппаратного ускорения.
 */
export function AuroraLayer({
  preset = DEFAULT_GLOW_PRESET,
  intensity = 0.7,
  className,
}: {
  preset?: GlowPreset;
  /** Плотность света: под текстом слой тише. */
  intensity?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      data-aurora-layer={preset}
      style={{ opacity: intensity }}
      className={cn(
        // Слой живёт в своей полосе (первый экран), а не «прибит» к окну:
        // так он уезжает вместе с содержанием и не тянется под всей страницей.
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        className,
      )}
    >
      <span aria-hidden="true" data-aurora-paint="" className="pip-aurora absolute inset-0" />
      <span aria-hidden="true" data-aurora-veil="" className="pip-aurora-veil absolute inset-0" />
    </div>
  );
}
