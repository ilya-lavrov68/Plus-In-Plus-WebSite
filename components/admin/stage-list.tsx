import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

/** Приглушённые тона полос: цвет различает строки, но смысл несёт число. */
const TONES = [
  "var(--admin-tone-1)",
  "var(--admin-tone-2)",
  "var(--admin-tone-3)",
  "var(--admin-tone-4)",
  "var(--admin-tone-5)",
] as const;

export interface StageItem {
  label: string;
  value: number;
}

/**
 * Список этапов в духе правой колонки дашборда владельца.
 *
 * Строка — это подпись, число и полоса-показатель во всю ширину. Полосы
 * окрашены по кругу приглушённых тонов: цвет помогает различать строки, но
 * значение всегда написано числом, поэтому цвет не единственный носитель
 * смысла. Теней нет, глубина — только тон стекла и hairline.
 */
export function StageList({
  items,
  emptyLabel,
  formatValue = (value) => String(value),
  className,
}: {
  items: StageItem[];
  emptyLabel: string;
  formatValue?: (value: number) => string;
  className?: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-on-surface-variant">{emptyLabel}</p>;
  }

  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <ul className={cn("flex flex-col gap-3.5", className)}>
      {items.map((item, index) => {
        const tone = TONES[index % TONES.length];
        const share = Math.max(4, Math.round((item.value / max) * 100));
        return (
          <li
            key={item.label}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-2"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: tone }}
              />
              <span className="truncate text-sm text-on-surface">{item.label}</span>
            </span>
            <span className="text-sm font-medium tabular-nums text-on-surface">{formatValue(item.value)}</span>
            <span aria-hidden="true" className="admin-meter col-span-2 block h-2 w-full overflow-hidden rounded-full">
              <span
                className="admin-meter__fill block h-full rounded-full"
                style={{ width: `${share}%`, "--admin-tone": tone } as CSSProperties}
              />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
