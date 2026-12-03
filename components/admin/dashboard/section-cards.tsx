import { ArrowDownRight, ArrowRight, ArrowUpRight } from "@/components/ui/icons";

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
 * Верхний ряд метрик — четыре цифры в один ряд (план §6.4).
 *
 * Сверху — подпись моно 11px, в середине — число 28px, которое видно с
 * расстояния, справа от подписи — дельта текстом, а не плашкой: цвет и
 * стрелка уже несут направление, третьего носителя не нужно.
 */
export function SectionCards({ cards }: { cards: SectionCardMetric[] }) {
  return (
    <div className="admin-kpi">
      {cards.map((card) => {
        /*
         * Стрелка — признак тренда. У плоских карточек в правой колонке стоит
         * период («30 дней»), и стрелка читалась как «рост на 30 дней».
         */
        const Icon = card.direction === "flat" ? null : TREND_ICONS[card.direction];
        return (
          <article
            key={card.label}
            className="admin-card flex flex-col gap-3 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[11px] leading-tight tracking-[0.12em] uppercase text-white/50">
                {card.label}
              </p>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 text-[11px] tabular-nums",
                  card.direction === "up" && "text-[var(--pip-accent-signal)]",
                  card.direction === "down" && "text-on-surface",
                  card.direction === "flat" && "text-on-surface-variant",
                )}
              >
                {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : null}
                {card.delta}
              </span>
            </div>

            <p className="text-[1.75rem] leading-none font-medium tracking-[-0.02em] tabular-nums whitespace-nowrap text-white">
              {card.value}
            </p>

            <div className="mt-auto flex flex-col gap-0.5 text-[11px] leading-snug">
              <p className="line-clamp-2 text-on-surface-variant">{card.hint}</p>
              <p className="line-clamp-2 text-on-surface-variant/85">{card.footer}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
