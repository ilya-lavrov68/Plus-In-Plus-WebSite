"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import {
  DEFAULT_GLOW_PRESET,
  GLOW_PALETTE,
  type GlowPreset,
} from "@/lib/glow-palette";
import { cn } from "@/lib/utils";

/**
 * Живое свечение фона.
 *
 * Владелец: dither не нужен, а hazeglow — нужен, «для красоты»: на фоне
 * должен быть медленно текущий шейдер, как у Liner. Поэтому здесь цветная
 * сетка (`shape: "mesh"`), которая переливается (`motion: "flow"`) и слегка
 * тянется за курсором (`hover`). Растровых эффектов нет: `effect: "none"`,
 * `effectAmount: 0` — ни dither, ни ascii, ни пикселей.
 *
 * Слой один: CSS-градиентов в проекте больше нет, поэтому свет приходит
 * только отсюда. Карточки и полосы своего поля не рисуют.
 *
 * Если шейдер недоступен (в браузере выключено аппаратное ускорение, WebGL2
 * заблокирован политикой), библиотека честно сообщает об этом через
 * `onUnsupported`. Тогда на месте света остаётся ровная тональная подложка —
 * не «свечение» и не круги, а просто тёмный низ и чуть более тёплый верх:
 * страница не превращается в чёрный прямоугольник.
 *
 * Библиотека грузится только в браузере (`ssr: false`): на сервере и в тестах
 * разметки холст не нужен, первый экран не ждёт её в HTML.
 */
const HazeglowCanvas = dynamic(
  () => import("hazeglow").then((module) => module.Hazeglow),
  { ssr: false },
);

/**
 * Точки сетки собраны из палитры студии: тёплый свет уходит к правой кромке,
 * холодная примесь — вниз, а колонка текста остаётся тёмной.
 *
 * Краски студии тёмные (графит, коричневый), поэтому в сетку идут их
 * светлые ступени: шейдер смешивает цвета в Oklab, и на чёрном холсте
 * получается мягкое тёплое переливание, а не плоская заливка.
 */
const MESH_TINTS: Record<string, [string, string]> = {
  [GLOW_PALETTE.cream]: ["#F4E4B8", "#C9A96A"],
  [GLOW_PALETTE.brown]: ["#8A5A32", "#5C3A24"],
  [GLOW_PALETTE.blue]: ["#7C90B4", "#46536B"],
  [GLOW_PALETTE.graphite]: ["#3A3738", "#171617"],
};

function glowConfig() {
  const tint = (color: string, step: 0 | 1) =>
    (MESH_TINTS[color] ?? [color, color])[step];

  return {
    version: 1 as const,
    seed: 17,
    shape: "mesh" as const,
    center: [0.5, 0.5] as [number, number],
    size: [1.2, 1.2] as [number, number],
    roundness: 0.9,
    softness: 0.8,
    rotation: 0,
    rampDirection: 0.7,
    angle: 90,
    warp: 0.35,
    warpScale: 1.2,
    palette: [tint(GLOW_PALETTE.brown, 0), tint(GLOW_PALETTE.cream, 0)],
    background: "#000000",
    mesh: [
      // Свет живёт по правому краю и верхней кромке: там под ним нет текста.
      [0.84, 0.04, "#8A5A32"] as [number, number, string],
      [0.99, 0.46, "#7A5426"] as [number, number, string],
      [0.6, 0.28, "#5A4630"] as [number, number, string],
      // Колонка с заголовком и лидом остаётся тёмной: контраст текста важнее.
      [0.28, 0.1, "#241D16"] as [number, number, string],
      [0.16, 0.6, "#131313"] as [number, number, string],
      // Холодная примесь внизу — переливание, а не одна тёплая клякса.
      [0.55, 0.98, "#3C4A5C"] as [number, number, string],
      [0.9, 0.86, "#2B2B2B"] as [number, number, string],
    ],
    // Зерно как у плёнки: убирает полосы на 8-битных экранах, но это не растр.
    grain: 0.22,
    // Медленное переливание: скорость меньше единицы, чтобы не мигало.
    motion: "flow" as const,
    speed: 0.35,
    loop: 0,
    // Свет слегка тянется за курсором — именно «живой» фон, а не картинка.
    hover: 0.25,
    hoverMode: "pull" as const,
    effect: "none" as const,
    effectSize: 8,
    effectAmount: 0,
  };
}

export function GlowLayer({
  preset = DEFAULT_GLOW_PRESET,
  intensity = 0.7,
  className,
}: {
  preset?: GlowPreset;
  /** Плотность света: под текстом слой тише. */
  intensity?: number;
  className?: string;
}) {
  // Свет рисует GPU. Если его нет, остаётся плоская подложка — см. комментарий
  // к компоненту; переключаемся один раз, повторных попыток не делаем.
  const [supported, setSupported] = React.useState(true);

  return (
    <div
      aria-hidden="true"
      data-glow-layer={preset}
      style={{ opacity: intensity }}
      className={cn(
        // Слой живёт в своей полосе (первый экран), а не «прибит» к окну:
        // так он уезжает вместе с содержанием и не тянется под всей страницей.
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden",
        className,
      )}
    >
      {supported ? (
        <HazeglowCanvas
          config={glowConfig()}
          className="size-full"
          onUnsupported={() => setSupported(false)}
        />
      ) : (
        <span
          aria-hidden="true"
          data-glow-fallback=""
          className="absolute inset-0 bg-[linear-gradient(160deg,var(--pip-elevated)_0%,var(--pip-canvas)_55%)]"
        />
      )}
      {/*
        Вуаль поверх света: прозрачный слой с размытием. Он не рисует краску, а
        растворяет то, что под ним, поэтому шейдер читается мягким пятном, а не
        набором цветных полос. Высота слоя — та же, что у света.
      */}
      <span aria-hidden="true" data-glow-veil="" className="pip-glow-veil pointer-events-none absolute inset-0" />
    </div>
  );
}
