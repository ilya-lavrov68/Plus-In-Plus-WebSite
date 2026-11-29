import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadProps {
  /** Номер полосы на главной: один и тот же порядок на всех экранах. */
  index: string;
  /** Короткое имя раздела — та же строка, что в навигации. */
  label: string;
  heading: ReactNode;
  lead?: ReactNode;
  /** Действие под лидом: тихая ссылка или ряд кнопок. */
  action?: ReactNode;
  /** Мета на линии: статус, количество, год. */
  meta?: ReactNode;
  className?: string;
}

/**
 * Шапка полосы главной.
 *
 * Одна грамматика на все секции: номер, имя раздела, прочерчивающаяся линия,
 * крупное утверждение слева и лид справа. Шапка держит ритм страницы, а
 * содержимое полос ниже каждый раз другое — карточки, лестница работ,
 * строки процесса: повторяется система, не тело.
 */
export function SectionHead({
  index,
  label,
  heading,
  lead,
  action,
  meta,
  className,
}: SectionHeadProps) {
  return (
    <div className={cn(className)}>
      <div className="flex items-center gap-4">
        <span className="type-label tabular-nums text-signal">{index}</span>
        <span className="type-label text-[var(--md-sys-color-on-surface-variant)]">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="rule-draw h-px flex-1 bg-[var(--md-sys-color-outline-variant)]"
        />
        {meta ? (
          <div className="type-label hidden shrink-0 text-[var(--md-sys-color-on-surface-variant)] md:block">
            {meta}
          </div>
        ) : null}
      </div>

      <div className="mt-8 grid gap-x-12 gap-y-5 lg:grid-cols-12 lg:items-end">
        <h2 data-reveal="" className="type-headline text-balance lg:col-span-8">
          {heading}
        </h2>

        {lead || action ? (
          <div
            data-reveal=""
            data-reveal-delay={80}
            className="flex flex-col items-start gap-5 lg:col-span-4 lg:pb-1"
          >
            {lead ? (
              <p className="type-body text-muted-foreground">{lead}</p>
            ) : null}
            {action}
          </div>
        ) : null}
      </div>
    </div>
  );
}
