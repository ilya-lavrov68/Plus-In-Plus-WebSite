import Link from "next/link";
import { Search, X } from "@/components/ui/icons";

/**
 * Инструменты серверных таблиц кабинета.
 *
 * Поиск, фильтр и страницы живут в адресе, а не в состоянии компонента:
 * ссылку на «оплаченные заказы за март» можно переслать, а кнопка «назад»
 * возвращает к предыдущему запросу. Форма поиска — обычный GET, поэтому
 * работает и до гидрации.
 *
 * Здесь только разметка: данные и разбиение на страницы делает страница.
 */

/** Строка поиска: отправляет `q`, сохраняя остальные параметры адреса. */
export function TableSearch({
  action,
  queryName = "q",
  value,
  placeholder,
  label,
  clearLabel,
  hidden = {},
}: {
  action: string;
  queryName?: string;
  value: string;
  placeholder: string;
  label: string;
  clearLabel: string;
  /** Параметры, которые нужно сохранить при новом поиске (статус и т.п.). */
  hidden?: Record<string, string | undefined>;
}) {
  return (
    <div className="flex items-center gap-2">
      <form action={action} className="relative min-w-0 flex-1 sm:max-w-xs">
        {Object.entries(hidden).map(([name, hiddenValue]) =>
          hiddenValue ? (
            <input key={name} type="hidden" name={name} value={hiddenValue} />
          ) : null,
        )}
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-on-surface-variant"
          aria-hidden="true"
        />
        <input
          type="search"
          name={queryName}
          defaultValue={value}
          placeholder={placeholder}
          aria-label={label}
          className="admin-field h-9 w-full pr-8 pl-8 text-[13px] text-white"
        />
        <button
          type="submit"
          aria-label={label}
          className="absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-md text-on-surface-variant transition-colors hover:bg-on-surface/10 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Search className="size-3" aria-hidden="true" />
        </button>
      </form>
      {value ? (
        <Link
          href={action}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] text-on-surface-variant transition-colors hover:bg-on-surface/8 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <X className="size-3" aria-hidden="true" />
          {clearLabel}
        </Link>
      ) : null}
    </div>
  );
}

export type TableTab = { href: string; label: string; count?: number; active: boolean };

/** Фильтр по статусу: те же ссылки, что и в очереди заказов. */
export function TableTabs({ label, tabs }: { label: string; tabs: TableTab[] }) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs transition-colors focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            tab.active
              ? "bg-on-surface/10 text-white"
              : "text-on-surface-variant hover:bg-on-surface/6 hover:text-white"
          }`}
        >
          {tab.label}
          {typeof tab.count === "number" ? (
            <span className="tabular-nums text-[10px] opacity-60">{tab.count}</span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}

/** Подвал таблицы: сколько найдено и переходы по страницам. */
export function TablePager({
  page,
  pages,
  from,
  to,
  total,
  hrefFor,
  prevLabel,
  nextLabel,
  label,
}: {
  page: number;
  pages: number;
  from: number;
  to: number;
  total: number;
  /** Ссылка на страницу с сохранением поиска и фильтра. */
  hrefFor: (page: number) => string;
  prevLabel: string;
  nextLabel: string;
  /** Готовая фраза «1–20 из 43»: словарь страницы. */
  label: string;
}) {
  if (total === 0) return null;

  const stepClass =
    "inline-flex h-8 items-center rounded-lg px-2.5 text-[11px] transition-colors focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
      <span className="text-[11px] tabular-nums text-on-surface-variant">
        {label.replace("{from}", String(from)).replace("{to}", String(to)).replace("{total}", String(total))}
      </span>
      {pages > 1 ? (
        <div className="flex items-center gap-1">
          {page > 1 ? (
            <Link
              href={hrefFor(page - 1)}
              className={`${stepClass} bg-on-surface/6 text-white hover:bg-on-surface/12`}
            >
              {prevLabel}
            </Link>
          ) : (
            <span className={`${stepClass} text-on-surface-variant/40`} aria-hidden="true">
              {prevLabel}
            </span>
          )}
          <span className="px-1 text-[11px] tabular-nums text-on-surface-variant">
            {page} / {pages}
          </span>
          {page < pages ? (
            <Link
              href={hrefFor(page + 1)}
              className={`${stepClass} bg-on-surface/6 text-white hover:bg-on-surface/12`}
            >
              {nextLabel}
            </Link>
          ) : (
            <span className={`${stepClass} text-on-surface-variant/40`} aria-hidden="true">
              {nextLabel}
            </span>
          )}
        </div>
      ) : null}
    </div>
  );
}
