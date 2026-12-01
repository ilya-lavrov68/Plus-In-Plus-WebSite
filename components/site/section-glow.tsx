"use client";

import { Hazeglow, type GradientConfig } from "hazeglow";
import { useEffect, useRef, useState } from "react";

import { presetConfig, type HazeglowPreset } from "@/lib/hazeglow-presets";
import { effectSizeFor, fieldRules, HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { cn } from "@/lib/utils";

/**
 * Фоновый шейдер секции.
 *
 * Правила проекта (`project-design-system` §2):
 * - эффект живёт под контентом, без резких границ; краски и мягкость
 *   градиента не переписываются — блок просто растянут на всю секцию;
 * - ячейка крупная: 20–24 CSS px, а не «пиксель монитора»;
 * - оранжевый — последняя ступень палитры, поэтому работает акцентом;
 * - на страницах софта и ИТ-продуктов эффект `ascii`, на остальном сайте —
 *   `dither`; на одной странице один эффект.
 */
type SectionGlowVariant = "dither" | "ascii";

/**
 * Ряд из семи ступеней по одной кремовой оси: от тона поверхности до
 * Butter Cream.
 *
 * Скачок оттенка между ступенями при крупной ячейке давал цветные точки:
 * каналы квантовались независимо. Один тёплый тон, семь шагов по светлоте —
 * и растр остаётся кремовым при любом размере клетки.
 */
const PALETTE = [
  "#110f10",
  "#1b1712",
  "#262017",
  "#3a3123",
  "#5c5038",
  "#9c8a62",
  "#f4e4b8",
];

function buildConfig(
  variant: SectionGlowVariant,
  effectSize: number,
  preset: HazeglowPreset,
  field?: Partial<GradientConfig>,
): GradientConfig {
  const ascii = variant === "ascii";
  // Краски берутся из присланного градиента, правила проекта — поверх него.
  const colors = presetConfig(preset);
  const builtIn: GradientConfig = {
    version: 1,
    seed: ascii ? 61 : 47,
    shape: ascii ? "blob" : "pill",
    center: [0.74, 0.5],
    size: ascii ? [0.95, 0.95] : [0.8, 0.85],
    roundness: 0.9,
    softness: 0.7,
    rotation: 24,
    rampDirection: 0.9,
    angle: 108,
    warp: 0.04,
    warpScale: 1.3,
    palette: PALETTE,
    background: "#110f10",
    mesh: [],
    grain: 0.02,
    // Фон живёт: медленный поток, а не статичная картинка.
    motion: "flow",
    speed: 0.3,
    loop: 0,
    hover: 0,
    hoverMode: "pull",
    effect: ascii ? "ascii" : "dither",
    effectSize,
    effectAmount: ascii ? 0.9 : 1,
  };
  if (!colors) return field ? { ...builtIn, ...field } : builtIn;
  // Присланный градиент применяется ровно так, как собран в редакторе: краски,
  // число ступеней, зерно, движение и база холста — из ссылки. Исключение одно:
  // размер клетки. В редакторе `effectSize` нормирован к 1080 px, поэтому на
  // короткой секции растр мельчает, а в первом экране остаётся крупным — один и
  // тот же бренд выглядел двумя разными текстурами. Клетка считается от размера
  // блока (`effectSizeFor`), чтобы dither был одинаковым по всему сайту.
  return { ...colors, ...(field ?? {}), effectSize };
}

interface SectionGlowProps {
  className?: string;
  variant?: SectionGlowVariant;
  /**
   * Чей это фон. У каждой секции свой градиент владельца; пока ссылки нет —
   * берётся фон сайта, а не придуманный агентом.
   */
  preset?: HazeglowPreset;
  /** Ячейка в CSS-пикселях: по умолчанию крупная печатная. */
  cell?: number;
  /** Прозрачность слоя: чем плотнее текст над ним, тем тише фон. */
  intensity?: number;
  /** Форма и поведение поверх красок секции: только то, что задала секция. */
  field?: Partial<GradientConfig>;
}

/** Сторона поля по умолчанию: с неё считается `effectSize`, пока размер неизвестен. */
const REFERENCE_SIDE = 720;

export function SectionGlow({
  className,
  variant = "dither",
  preset = "site",
  cell = HAZEGLOW_CELL.section,
  intensity = 0.55,
  field,
}: SectionGlowProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [effectSize, setEffectSize] = useState(() => effectSizeFor(720, cell));

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const measure = () => {
      const rect = host.getBoundingClientRect();
      const minSide = Math.min(rect.width, rect.height) || REFERENCE_SIDE;
      // Клетка всегда квадратная и всегда стандартная: 4 CSS px. Увеличенное
      // поле не должно «растягивать» растр — масштаб задаёт форму градиента
      // (`center`/`size`), а не размер пикселя.
      setEffectSize(effectSizeFor(minSide, cell));
      host.style.setProperty("--pip-glow-cell", `${cell}px`);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, [cell]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
      style={{ opacity: intensity }}
    >
      <Hazeglow
        config={fieldRules(buildConfig(variant, effectSize, preset, field))}
        className="size-full"
      />
    </div>
  );
}
