import type { ReactNode } from "react";

import { cn } from "../lib/cn";

export interface StatProps {
  /** Крупное значение: «30+», «1 из 6», «96%». */
  value: string;
  /** Единица рядом со значением: «%», «недель». Мелким кеглем. */
  unit?: string;
  label: string;
  /** Пояснение под подписью: одна-две строки. */
  note?: ReactNode;
  className?: string;
}

/**
 * Цифра-доказательство.
 *
 * Приём из референсов владельца (Biograph, Vexel AI): сначала число, потом
 * подпись, потом пояснение. Числа стоят рядом без карточек — ряд читается как
 * факт, а не как ещё три коробки. Жёлтым помечено только само число: акцент
 * один.
 */
export function Stat({ value, unit, label, note, className }: StatProps) {
  return (
    <div className={cn("pip-stat", className)}>
      <div className="pip-stat__value">
        {value}
        {unit ? <span className="pip-stat__unit">{unit}</span> : null}
      </div>
      <div className="pip-stat__label">{label}</div>
      {note ? <p className="pip-stat__note">{note}</p> : null}
    </div>
  );
}

export interface StatGridProps {
  items: StatProps[];
  /** Число колонок на широком экране: 2, 3 или 4. */
  columns?: 2 | 3 | 4;
  className?: string;
}

/** Ряд цифр: разделители — волосяные линии, карточек нет. */
export function StatGrid({ items, columns = 3, className }: StatGridProps) {
  return (
    <dl
      className={cn("pip-stat-grid", className)}
      data-columns={columns}
    >
      {items.map((item) => (
        <div key={item.label} className="pip-stat-grid__item">
          <dt className="pip-stat-grid__label">{item.label}</dt>
          <dd className="pip-stat-grid__value">
            {item.value}
            {item.unit ? <span className="pip-stat__unit">{item.unit}</span> : null}
          </dd>
          {item.note ? <p className="pip-stat__note">{item.note}</p> : null}
        </div>
      ))}
    </dl>
  );
}
