import { cn } from "@/lib/utils";

interface TickerProps {
  items: string[];
  className?: string;
}

/**
 * Бегущая строка из настоящих направлений студии.
 *
 * Лента — единственное движение в покое первого экрана, поэтому она тихая:
 * только текст, квадратная метка и линейный ход. Дубликат разметки скрыт от
 * скринридеров, на наведении лента останавливается, при
 * `prefers-reduced-motion` движение выключается и остаётся статичная строка.
 */
export function Ticker({ items, className }: TickerProps) {
  if (!items.length) return null;

  const row = (duplicate: boolean) => (
    <ul
      aria-hidden={duplicate || undefined}
      className="flex shrink-0 items-center"
    >
      {items.map((item, index) => (
        <li
          key={`${item}-${index}`}
          className="flex shrink-0 items-center gap-6 pr-6"
        >
          <span className="type-label whitespace-nowrap text-[var(--md-sys-color-on-surface-variant)]">
            {item}
          </span>
          <span aria-hidden="true" className="block size-1 bg-signal" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className={cn("group relative flex overflow-hidden", className)}>
      <div className="ticker-track flex w-max group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
