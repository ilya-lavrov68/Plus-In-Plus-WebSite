import type { ElementType, HTMLAttributes, ReactNode } from "react";

import { cn } from "../lib/cn";

export type GlassTone = "base" | "strong" | "quiet" | "rail" | "chip" | "lift";

export interface GlassPanelProps extends HTMLAttributes<HTMLElement> {
  /**
   * Плотность тона. `base` — рабочая панель, `strong` — шапка и шторки,
   * `lift` — карточки и композеры поверх панелей.
   */
  tone?: GlassTone;
  as?: ElementType;
  children?: ReactNode;
}

const TONE_CLASS: Record<GlassTone, string> = {
  base: "pip-glass",
  strong: "pip-glass-strong",
  quiet: "pip-glass-quiet",
  rail: "pip-glass-rail",
  chip: "pip-glass-chip",
  lift: "pip-glass-lift",
};

/**
 * Матовая стеклянная панель — эталон материала системы.
 *
 * Тон + `backdrop-filter`, без рамок, теней и свечения. Панель ставится под
 * текст и действия поверх цветного поля (dither, фото, видео), чтобы контраст
 * не зависел от того, что под ней.
 *
 * Правило бюджета: не больше трёх стеклянных слоёв в одном экране — каждый
 * слой это отдельный blur-проход.
 */
export function GlassPanel({
  tone = "base",
  as,
  className,
  children,
  ...rest
}: GlassPanelProps) {
  const Component = as ?? "div";
  return (
    <Component className={cn(TONE_CLASS[tone], className)} {...rest}>
      {children}
    </Component>
  );
}
