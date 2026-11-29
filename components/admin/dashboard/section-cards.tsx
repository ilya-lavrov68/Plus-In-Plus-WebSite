import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

export interface SectionCardMetric {
  label: string;
  value: string;
  /** Направление тренда: вверх, вниз или без изменений. */
  direction: "up" | "down" | "flat";
  /** Изменение в процентах, уже отформатированное. */
  delta: string;
  /** Пояснение к тренду: что именно изменилось. */
  hint: string;
  /** Нижняя строка карточки. */
  footer: string;
  /** Ряд для спарклайна: последние значения метрики. */
  spark?: number[];
}

const TREND_ICONS = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  flat: ArrowRight,
} as const;

/**
 * Мини-график на карточке: столбики последних значений.
 *
 * Столбик честнее сглаженной линии: видно, что это дискретные дни, а не
 * непрерывный поток. Высота относится к максимуму ряда, поэтому карточки
 * сравнмы только внутри себя — рядом всегда стоит само число.
 */
function SparkBars({ values }: { values: number[] }) {
  const points = values.slice(-28);
  if (points.length < 2) return null;
  const max = Math.max(...points, 1);
  return (
    <span aria-hidden="true" className="flex h-8 items-end justify-between gap-[3px]">
      {points.map((value, index) => (
        <span
          key={index}
          className="admin-meter__fill w-1.5 shrink-0 rounded-sm"
          style={{ height: `${Math.max(4, Math.round((value / max) * 100))}%`, opacity: 0.3 + 0.7 * (index / points.length) }}
        />
      ))}
    </span>
  );
}

/**
 * Верхний ряд метрик — стеклянные панели с крупным числом.
 *
 * Иерархия карточки повторяет дашборд владельца: сверху тихая подпись, в
 * середине — число, которое видно с расстояния, снизу — форма ряда и
 * пояснение. Фон панели полупрозрачный, кромку держит hairline: тени запрещены.
 */
export function SectionCards({ cards }: { cards: SectionCardMetric[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 @xl/main:grid-cols-2 @7xl/main:grid-cols-4">
      {cards.map((card) => {
        const Icon = TREND_ICONS[card.direction];
        return (
          <article
            key={card.label}
            className="admin-glass admin-hairline flex flex-col gap-4 rounded-2xl p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[10px] leading-tight font-medium tracking-[0.14em] whitespace-nowrap text-on-surface-variant uppercase">
                {card.label}
              </p>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] tabular-nums transition-colors duration-200",
                  card.direction === "up" && "bg-primary-container text-on-primary-container",
                  card.direction === "down" && "bg-surface-container-high text-on-surface",
                  card.direction === "flat" && "bg-on-surface/6 text-on-surface-variant",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {card.delta}
              </span>
            </div>

            <p className="text-[1.85rem] leading-none font-medium tracking-[-0.03em] tabular-nums whitespace-nowrap text-on-surface sm:text-[2.1rem]">
              {card.value}
            </p>

            <div className="mt-auto flex flex-col gap-2.5">
              {card.spark ? <SparkBars values={card.spark} /> : null}
              <div className="flex flex-col gap-0.5 text-[11px] leading-snug">
                <p className="text-on-surface-variant">{card.hint}</p>
                <p className="text-on-surface-variant/70">{card.footer}</p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
