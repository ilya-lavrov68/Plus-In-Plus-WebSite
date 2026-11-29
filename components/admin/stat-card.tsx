import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * KPI-карточка: стеклянная панель вместо тональной плашки. Глубину даёт
 * размытие фона и hairline, тени в панели не используются вовсе.
 */
export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = false,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "admin-glass admin-hairline flex flex-col gap-3 rounded-2xl p-5",
        accent ? "text-on-surface" : "text-on-surface",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={cn(
            "font-mono text-[10px] font-medium tracking-[0.18em] uppercase",
            accent ? "text-on-surface" : "text-on-surface-variant",
          )}
        >
          {label}
        </p>
        {icon ? (
          <span aria-hidden="true" className={accent ? "text-on-surface" : "text-on-surface-variant"}>
            {icon}
          </span>
        ) : null}
      </div>
      <p className="text-[2rem] leading-none font-medium tracking-[-0.02em] tabular-nums">{value}</p>
      {hint ? (
        <p
          className={cn("text-xs leading-snug", accent ? "text-on-surface" : "text-on-surface-variant")}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("admin-glass admin-hairline rounded-2xl p-5 sm:p-6", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.16em] text-on-surface-variant uppercase">{title}</h2>
          {description ? (
            <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
