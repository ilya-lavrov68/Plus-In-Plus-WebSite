"use client";

import { Hazeglow, type GradientConfig } from "hazeglow";
import { useSyncExternalStore } from "react";

/*
 * Холст монтируем только там, где WebGL2 действительно даёт кадр. Условие
 * совпадает с библиотечным (`failIfMajorPerformanceCaveat`): на машине без
 * GPU, в песочнице и в экономичном режиме браузера честнее оставить
 * CSS-слой, чем гонять пустые кадры. Ответ запоминаем на модуле — проверка
 * создаёт контекст, повторять её на каждый рендер незачем.
 */
let webglSupport: boolean | null = null;

function supportsWebgl2(): boolean {
  if (webglSupport !== null) return webglSupport;
  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2", {
      failIfMajorPerformanceCaveat: true,
    });
    webglSupport = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

/** Подписки нет: возможность холста не меняется на ходу. */
const subscribe = () => () => {};

/**
 * Фон продукта.
 *
 * Верхний слой — настоящий градиент hazeglow на WebGL2. Нижний — его
 * спокойный CSS-двойник из той же палитры: на машинах без WebGL2 первый
 * экран всё равно подсвечен, а не остаётся чёрным. Когда WebGL готов, канвас
 * закрывает собой двойника и дальше виден только он.
 */
export function GradientBackdrop({
  config,
  className,
}: {
  config: GradientConfig;
  className?: string;
}) {
  const webgl = useSyncExternalStore(subscribe, supportsWebgl2, () => false);

  /*
   * Двойник — один радиальный градиент из палитры владельца: он повторяет
   * пятно, но без маски и без второй композиции. Маска остаётся одна, в
   * `site-backdrop`, поэтому страница не тащит два тяжёлых слоя сразу.
   */
  const palette = config.palette.length ? config.palette : [config.background];
  /*
   * Палитра занимает первые 68 % радиуса, остаток — длинный выход в ноль.
   *
   * Раньше цвета шли до 78 %, а прозрачность наступала на 82 %: у большого
   * эллипса это сжатый в несколько десятков пикселей обрыв, и на экране
   * читалась дуга с резкой кромкой. Теперь свет уходит в темноту плавно.
   */
  const stops = [
    ...palette.map((color, index) => {
      const offset = Math.round((index / Math.max(1, palette.length - 1)) * 68);
      return `${color} ${offset}%`;
    }),
    "transparent 100%",
  ].join(", ");
  const [width, height] = config.size;
  const [centerX, centerY] = config.center;

  return (
    <div aria-hidden="true" className={className}>
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: config.background,
          backgroundImage: `radial-gradient(${Math.round(width * 100)}% ${Math.round(height * 100)}% at ${Math.round(centerX * 100)}% ${Math.round(centerY * 100)}%, ${stops})`,
        }}
      />
      {webgl ? (
        <Hazeglow config={config} className="relative size-full" />
      ) : null}
    </div>
  );
}
