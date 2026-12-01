"use client";

import { Hazeglow, type GradientConfig } from "hazeglow";
import { useEffect, useState } from "react";

import { linkConfig, presetConfig, type HazeglowPreset } from "@/lib/hazeglow-presets";
import { effectSizeFor, fieldRules, HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { cn } from "@/lib/utils";

/**
 * Общий фон страницы.
 *
 * Один слой под всем содержимым: градиент владельца не повторяется в каждой
 * секции и между секциями нет швов. Слой закреплён по вьюпорту, поэтому при
 * прокрутке свет остаётся на месте, а контент едет поверх него.
 *
 * Читаемость решается не маской поверх градиента, а поверхностями: текстовые
 * блоки живут на карточках (`bg-card`), фон виден вокруг них.
 */
export function PageGlow({
  preset,
  link = null,
  variant = "ascii",
  cell = HAZEGLOW_CELL.ascii,
  intensity = 1,
  className,
}: {
  preset: HazeglowPreset;
  /** Ссылка на фон из админки продукта: приоритетнее пресета. */
  link?: string | null;
  variant?: "dither" | "ascii";
  cell?: number;
  /**
   * Прозрачность слоя. Краски остаются присланными; секция только решает, как
   * громко фон звучит под текстом (правило M3: контент важнее фона).
   */
  intensity?: number;
  className?: string;
}) {
  const [effectSize, setEffectSize] = useState(() => effectSizeFor(900, cell));
  // `?glow=full` — режим съёмки: слой разворачивается на всю высоту страницы,
  // чтобы полный кадр показал фон целиком, а не только в первом экране.
  const [pageHeight, setPageHeight] = useState<number | null>(null);

  useEffect(() => {
    const fullPage =
      new URLSearchParams(window.location.search).get("glow") === "full";
    const measure = () => {
      const height = fullPage
        ? document.documentElement.scrollHeight
        : window.innerHeight;
      setEffectSize(effectSizeFor(Math.min(window.innerWidth, height), cell));
      setPageHeight(fullPage ? height : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [cell]);

  // Фон продукта выбирается в админке ссылкой: у каждого продукта свой цвет.
  // Битая ссылка не ломает страницу — остаётся пресет.
  const colors = link ? linkConfig(link) : null;
  const fallback = colors ? null : presetConfig(preset);
  // Присланный градиент применяется как есть: краски, движение и база холста —
  // из ссылки. Размер клетки — единственное исключение: в редакторе `effectSize`
  // нормирован к 1080 px, поэтому на разных по высоте страницах растр выходил
  // разного масштаба. Считаем клетку от размера вьюпорта, чтобы dither был
  // одинаковым и в первом экране, и в полосах ниже.
  const base: GradientConfig = colors ?? fallback ?? {
    version: 1,
    seed: 3,
    shape: "pill",
    center: [0.5, 0.3],
    size: [0.9, 1],
    roundness: 0.45,
    softness: 0.22,
    rotation: 0,
    rampDirection: 0.55,
    angle: 90,
    warp: 0.6,
    warpScale: 1,
    palette: ["#110f10", "#2b292a", "#f4e4b8"],
    background: "#110f10",
    mesh: [],
    grain: 0.02,
    motion: "drift",
    speed: 0.3,
    loop: 0,
    hover: 0,
    hoverMode: "push",
    effect: variant === "ascii" ? "ascii" : "dither",
    effectSize,
    effectAmount: variant === "ascii" ? 0.85 : 1,
  };
  const config: GradientConfig = fieldRules({ ...base, effectSize });

  return (
    <div
      aria-hidden="true"
      data-page-glow=""
      style={
        pageHeight
          ? { position: "absolute", height: pageHeight, opacity: intensity }
          : { opacity: intensity }
      }
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden",
        className,
      )}
    >
      <Hazeglow config={config} className="size-full" />
    </div>
  );
}
