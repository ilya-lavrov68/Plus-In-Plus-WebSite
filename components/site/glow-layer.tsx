"use client";

import dynamic from "next/dynamic";

import {
  DEFAULT_FIELD_PRESET,
  FIELD_PALETTE,
  GRADIENT_FIELDS,
  type GradientFieldPreset,
} from "@/lib/gradient-fields";
import { cn } from "@/lib/utils";

/**
 * Слой свечения поверх градиентного поля.
 *
 * Владелец: dither убираем, hazeglow возвращаем. Поэтому здесь живёт ровно
 * одна «краска» библиотеки — мягкое поле без эффектов: `effect: "none"`,
 * `motion: "none"`, без растра, без ASCII, без реакции на указатель. Пиксельная
 * сетка, которую владелец и просил убрать, сюда не возвращается.
 *
 * Слоёв на странице два, как и договаривались: обычный CSS-градиент
 * (`GradientField`) даёт тон, этот слой добавляет свет. Третий слой не
 * появляется: карточки и полосы своего поля не рисуют.
 *
 * Библиотека грузится только в браузере (`ssr: false`): на сервере и в тестах
 * разметки она не нужна, и первый экран не ждёт её в HTML.
 */
const HazeglowCanvas = dynamic(
  () => import("hazeglow").then((module) => module.Hazeglow),
  { ssr: false },
);

/**
 * Краски и форма свечения выводятся из пресета поля: фон и свет — одна
 * композиция, а не два несвязанных градиента.
 */
function glowConfig(preset: GradientFieldPreset) {
  const field = GRADIENT_FIELDS[preset] ?? GRADIENT_FIELDS[DEFAULT_FIELD_PRESET];
  const [first, second] = field.spots;
  const paint = (color: string) =>
    (FIELD_PALETTE as Record<string, string>)[color] ?? color;

  return {
    version: 1 as const,
    seed: 17,
    shape: "blob" as const,
    center: [first.x / 100, first.y / 100] as [number, number],
    size: [first.size / 100, first.size / 100] as [number, number],
    roundness: 0.9,
    // Свечение должно быть мягче поля: резкая кромка читается как пятно.
    softness: 0.95,
    rotation: 0,
    rampDirection: 0.6,
    angle: 90,
    warp: 0.15,
    warpScale: 1.4,
    palette: [paint(first.color), paint(second.color)],
    background: FIELD_PALETTE.graphite,
    mesh: [],
    grain: 0.04,
    motion: "none" as const,
    speed: 0,
    loop: 0,
    hover: 0,
    hoverMode: "pull" as const,
    // Ни dither, ни ascii, ни другие растровые эффекты библиотеки.
    effect: "none" as const,
    effectSize: 4,
    effectAmount: 0,
  };
}

export function GlowLayer({
  preset = DEFAULT_FIELD_PRESET,
  intensity = 0.45,
  className,
}: {
  preset?: GradientFieldPreset;
  /** Плотность света: под текстом слой тише. */
  intensity?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      data-glow-layer={preset}
      style={{ opacity: intensity }}
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden",
        className,
      )}
    >
      <HazeglowCanvas config={glowConfig(preset)} className="size-full" />
    </div>
  );
}
