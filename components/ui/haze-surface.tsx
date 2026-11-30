"use client";

import { Hazeglow, type GradientConfig } from "hazeglow";
import * as React from "react";

import { dissolveEdge, FIELD_BASE, FIELD_SOFTNESS } from "@/lib/hazeglow-field";
import { effectSizeFor } from "@/lib/hazeglow-scale";
import { cn } from "@/lib/utils";

/**
 * Градиентная поверхность проекта.
 *
 * Правило: градиент в интерфейсе всегда рисует hazeglow, а не CSS
 * `linear-gradient`. Причина практическая — у библиотеки есть неподвижный
 * режим (`motion: "none"`), растр dither и реакция на указатель, поэтому одна
 * и та же «краска» работает и как фон секции, и как заливка карточки.
 *
 * Наборы ниже — единственные разрешённые краски интерфейса:
 *   • `brand`   — фирменная линия подвала: лайм → оранжевый → фиолетовый;
 *   • `violet`  — выбранная карточка панели: фиолетовый на фиолетовом;
 *   • `news`    — сниппет новостей в шапке: холодная база и тёплый центр;
 *   • `slate`   — нейтральный медиа-слот: графит без цвета, чтобы пустое
 *                 место не спорило с содержанием.
 *
 * Поверхность статична по умолчанию: движение живёт только в первом экране.
 * `hover` включает реакцию на указатель — она нужна подвалу и карточке
 * новостей, но не списку панели, где под курсором ссылки.
 *
 * Кромку поверхности растворяет сам шейдер (`softness` + шум `warp`), база
 * холста равна тону поверхности из дизайн-системы. CSS-масок нет: владелец
 * запретил растворять элементы маской.
 */
export type HazePreset = "brand" | "violet" | "news" | "slate";

const PRESETS: Record<HazePreset, GradientConfig> = {
  brand: {
    version: 1,
    seed: 17,
    shape: "band",
    center: [0.5, 0.62],
    size: [1.3, 0.95],
    roundness: 0.55,
    softness: 0.96,
    rotation: 0,
    rampDirection: 0.75,
    angle: 92,
    warp: 0.22,
    warpScale: 1.4,
    palette: ["#0a0b0a", "#2c2c0c", "#7a7a06", "#ffff01", "#ff9d1f", "#ff5f01", "#9b2cff"],
    background: "#08090b",
    mesh: [],
    grain: 0.14,
    motion: "none",
    speed: 0,
    loop: 0,
    hover: 0,
    hoverMode: "pull",
    effect: "dither",
    effectSize: 8,
    effectAmount: 0.9,
  },
  violet: {
    version: 1,
    seed: 29,
    shape: "band",
    center: [0.2, 0.1],
    size: [1.15, 1.1],
    roundness: 0.6,
    softness: 0.7,
    rotation: -18,
    rampDirection: 0.9,
    angle: 135,
    warp: 0.12,
    warpScale: 1.6,
    palette: ["#8b6bff", "#6d4bef", "#4b34b8", "#2f2278"],
    background: "#2f2278",
    mesh: [],
    grain: 0.06,
    motion: "none",
    speed: 0,
    loop: 0,
    hover: 0,
    hoverMode: "pull",
    effect: "dither",
    effectSize: 3,
    effectAmount: 0.35,
  },
  news: {
    version: 1,
    seed: 41,
    shape: "blob",
    center: [0.62, 0.4],
    size: [1.1, 1.1],
    roundness: 0.85,
    softness: 0.9,
    rotation: 12,
    rampDirection: 0.7,
    angle: 110,
    warp: 0.2,
    warpScale: 1.3,
    palette: ["#0b1416", "#123338", "#1d5a55", "#3f7f4a", "#ff8a1f", "#ff5f01"],
    background: "#0b1416",
    mesh: [],
    grain: 0.1,
    motion: "none",
    speed: 0,
    loop: 0,
    hover: 0,
    hoverMode: "pull",
    effect: "dither",
    effectSize: 5,
    effectAmount: 0.6,
  },
  slate: {
    version: 1,
    seed: 53,
    shape: "band",
    center: [0.55, 0.5],
    size: [1.2, 1.05],
    roundness: 0.7,
    softness: 0.85,
    rotation: -8,
    rampDirection: 0.8,
    angle: 120,
    warp: 0.16,
    warpScale: 1.5,
    palette: ["#0b0b0d", "#16161a", "#212126", "#2c2c33", "#38383f"],
    background: "#0b0b0d",
    mesh: [],
    grain: 0.1,
    motion: "none",
    speed: 0,
    loop: 0,
    hover: 0,
    hoverMode: "pull",
    effect: "dither",
    effectSize: 9,
    effectAmount: 0.7,
  },
};

/**
 * Поверхности «в открытом поле»: у них база совпадает с тоном страницы, чтобы
 * кромка холста гасла в фон. Закрытые поверхности (карточка, плашка новостей)
 * лежат в своей рамке, поэтому им база нужна своя — фирменная или холодная.
 */
const OPEN_SURFACES: HazePreset[] = ["brand", "slate"];

export interface HazeSurfaceProps {
  preset: HazePreset;
  /** Целевая клетка растра в CSS-пикселях: 3–6 для карточек, 8–12 для полей. */
  cell?: number;
  /** Реакция на указатель: 0 — выключена. */
  hover?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function HazeSurface({
  preset,
  cell = 6,
  hover = 0,
  className,
  style,
}: HazeSurfaceProps) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [effectSize, setEffectSize] = React.useState<number | null>(null);
  // Без WebGL2 (старые машины, выключенное железное ускорение, headless-съёмка)
  // холст молчит. Тогда рисуем тихую подложку тех же красок, чтобы поверхность
  // не превращалась в чёрный прямоугольник.
  const [unsupported, setUnsupported] = React.useState(false);
  // Холст поднимается только когда поверхность попала в кадр: длинная страница
  // иначе открывала бы десяток GL-контекстов разом.
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      setEffectSize(effectSizeFor(Math.min(rect.width, rect.height), cell));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, [cell]);

  const config = React.useMemo<GradientConfig>(
    () =>
      dissolveEdge(
        { ...PRESETS[preset], effectSize: effectSize ?? PRESETS[preset].effectSize },
        {
          hover,
          softness: Math.max(PRESETS[preset].softness, FIELD_SOFTNESS),
          background: OPEN_SURFACES.includes(preset)
            ? FIELD_BASE
            : PRESETS[preset].background,
        },
      ),
    [preset, hover, effectSize],
  );

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={cn("absolute inset-0 overflow-hidden", className)}
      style={{
        backgroundColor: unsupported ? "transparent" : PRESETS[preset].background,
        ...style,
      }}
    >
      {effectSize && visible && !unsupported ? (
        <Hazeglow
          config={config}
          className="size-full"
          onUnsupported={() => setUnsupported(true)}
        />
      ) : null}
      {unsupported ? (
        <span
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: `radial-gradient(120% 130% at 28% 18%, ${PRESETS[preset].palette[1]}, transparent 62%), radial-gradient(90% 90% at 82% 88%, ${PRESETS[preset].palette[PRESETS[preset].palette.length - 2]}, transparent 68%)`,
          }}
        />
      ) : null}
    </div>
  );
}
