"use client";

import { Hazeglow, type GradientConfig } from "hazeglow";

/**
 * Фон продукта.
 *
 * Верхний слой — настоящий градиент hazeglow на WebGL2. Нижний — его
 * спокойный CSS-двойник из той же палитры: на машинах без WebGL2 (или когда
 * браузер экономит GPU) первый экран всё равно подсвечен, а не остаётся
 * чёрным. Когда WebGL готов, канвас закрывает собой двойника и дальше виден
 * только он.
 */
export function GradientBackdrop({
  config,
  className,
}: {
  config: GradientConfig;
  className?: string;
}) {
  /*
   * Маска живёт здесь, а не в разметке страниц: свет должен гаснуть к краям
   * полосы, но страница не обязана знать, каким градиентом это делается.
   */
  const fade =
    "radial-gradient(115% 85% at 72% 28%, black 10%, transparent 78%)";
  const palette = config.palette.length ? config.palette : [config.background];
  const stops = palette
    .map((color, index) => {
      const offset = Math.round(
        (index / Math.max(1, palette.length - 1)) * 100,
      );
      return `${color} ${offset}%`;
    })
    .join(", ");
  const [width, height] = config.size;
  const [centerX, centerY] = config.center;
  const edge = Math.round((1 - config.softness) * 55);

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{ maskImage: fade, WebkitMaskImage: fade }}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: config.background,
          backgroundImage: `linear-gradient(${config.angle}deg, ${stops})`,
          maskImage: `radial-gradient(${Math.round(width * 100)}% ${Math.round(height * 100)}% at ${Math.round(centerX * 100)}% ${Math.round(centerY * 100)}%, black ${edge}%, transparent 82%)`,
        }}
      />
      <Hazeglow config={config} className="relative size-full" />
    </div>
  );
}
