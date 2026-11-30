import type { ReactNode } from "react";

import { cn } from "../lib/cn";

export interface SectionHeadProps {
  /** Короткая метка справа от имени раздела: счётчик, год, статус. */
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
 * Крупное утверждение — акцент, лид — объяснение. Метка раздела и волосяная
 * линия из шапки убраны: «УСЛУГИ —————» читалось как орнамент, а не как
 * навигация. Имя раздела остаётся в `data-section-label` и скрытой подписи для
 * скринридеров, но не рисуется.
 */
export function SectionHead({
  label,
  title,
  lead,
  action,
  className,
}: SectionHeadProps) {
  return (
    <div className={cn("pip-section-head", className)} data-section-label={label}>
      <span className="pip-visually-hidden">{label}</span>
      <div className="pip-section-head__title">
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
