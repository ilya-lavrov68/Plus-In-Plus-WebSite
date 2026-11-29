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
 * Имя раздела даёт счёт, крупное утверждение — акцент, лид — объяснение.
 * Служебных номеров полос («05», «06») в системе нет: они читались как грязь
 * на чистом поле и ничего не сообщали читателю.
 */
export function SectionHead({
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
