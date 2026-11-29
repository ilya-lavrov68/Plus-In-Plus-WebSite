import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../lib/cn";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "default" | "signal" | "quiet";
  children?: ReactNode;
}

/** Метка: версия продукта, статус, категория. Текст всегда в верхнем регистре. */
export function Badge({ tone = "default", className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        "pip-badge",
        tone === "signal" && "pip-badge--signal",
        tone === "quiet" && "pip-badge--quiet",
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
