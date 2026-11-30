import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadProps {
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
 * Одна грамматика на все секции: крупное утверждение слева и лид справа.
 * Служебной строки «МЕТКА — линия» нет: прочерк и номер читались как орнамент
 * и спорили с полем растра. Имя раздела остаётся в разметке для скринридеров и
 * тестов, но не рисуется.
 */
export function SectionHead({
  label,
  heading,
  lead,
  action,
  meta,
  className,
}: SectionHeadProps) {
  return (
    <div className={cn(className)} data-section-label={label}>
      <span className="sr-only">{label}</span>
      <div className="grid gap-x-12 gap-y-5 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <h2 data-reveal="" className="type-headline text-balance">
            {heading}
          </h2>
          {meta ? (
            <div className="type-label mt-3 text-[var(--md-sys-color-on-surface-variant)]">{meta}</div>
          ) : null}
        </div>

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
