import type { ReactNode } from "react";

import { cn } from "../lib/cn";

export interface SectionHeadProps {
  /** Номер полосы в ритме страницы: 02, 03, 04… */
  index?: string;
  /** Имя раздела: «Услуги», «Работы», «Связь». */
  label: string;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/**
 * Шапка полосы — ритм длинной страницы.
 *
 * Номер и имя раздела дают счёт, крупное утверждение — акцент, лид — объяснение.
 * Одинаковая шапка у всех полос допустима: одинаковыми не должны быть тела.
 */
export function SectionHead({
  index,
  label,
  title,
  lead,
  action,
  className,
}: SectionHeadProps) {
  return (
    <div className={cn("pip-section-head", className)}>
      <div className="pip-section-head__title">
        <div className="pip-section-head__rail">
          {index ? <span className="pip-section-head__index">{index}</span> : null}
          <span className="pip-section-head__label">{label}</span>
          <span className="pip-rule" aria-hidden="true" />
        </div>
        <h2 className="pip-type-headline">{title}</h2>
      </div>

      {lead || action ? (
        <div className="pip-section-head__lead pip-stack" style={{ gap: "var(--md-sys-spacing-6)" }}>
          {lead ? <p className="pip-type-body pip-measure" style={{ color: "var(--md-sys-color-on-surface-variant)" }}>{lead}</p> : null}
          {action}
        </div>
      ) : null}
    </div>
  );
}
