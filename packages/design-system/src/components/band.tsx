import type { ReactNode } from "react";

import { cn } from "../lib/cn";

export interface BandProps {
  id?: string;
  /** Шапка полосы: `SectionHead`. */
  head?: ReactNode;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}

/** Полоса страницы: вертикальный ритм и контейнер. Тело полосы задаёт вызывающий. */
export function Band({ id, head, children, className, innerClassName }: BandProps) {
  return (
    <section id={id} className={cn("pip-band", className)}>
      <div className={cn("pip-band__inner", innerClassName)}>
        {head}
        {children}
      </div>
    </section>
  );
}
