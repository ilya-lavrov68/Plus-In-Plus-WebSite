"use client";

import { Hazeglow } from "hazeglow";

import { HERO_HAZE } from "@/lib/haze-preset";
import { cn } from "@/lib/utils";

/**
 * Живой свет первого экрана: пресет hazeglow, нарисованный на GPU.
 *
 * Владелец (итерация 33): «вместо своих некрасивых кругов в hero возьми этот
 * пресет, без изменения». Поэтому здесь нет ни подгонки красок, ни второго
 * слоя поверх: конфиг лежит целиком в `lib/haze-preset.ts`, а компонент только
 * ставит холст в полосу первого экрана.
 *
 * Что делает за нас библиотека: рисует WebGL2, останавливает цикл вне экрана и
 * в скрытой вкладке, ограничивает плотность пикселей двойкой и под
 * `prefers-reduced-motion` показывает статичный кадр вместо движения.
 *
 * Что делаем мы: полосу задаёт первый экран — слой привязан к кадру продукта,
 * поэтому свет не заезжает под текст при любой длине заголовка и на любой
 * ширине; а тон секции равен `background` пресета, так что шва между холстом
 * и полосой нет, и без WebGL2 остаётся ровный тон, а не дыра. Слой
 * декоративный: `aria-hidden`, `pointer-events-none`.
 */
export function HeroHaze({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      data-hero-haze={HERO_HAZE.seed}
      className={cn("pointer-events-none absolute -z-10 overflow-hidden", className)}
    >
      <Hazeglow config={HERO_HAZE} className="absolute inset-0" />
    </div>
  );
}
