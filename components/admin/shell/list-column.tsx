"use client";

import * as React from "react";
import Link from "next/link";
import { useLinkStatus } from "next/link";
import {
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from "@/components/ui/icons";

import { AdminSubmit } from "@/components/admin/pending";
import { cn } from "@/lib/utils";

export interface ListEntry {
  id: string;
  title: string;
  /** Время или дата справа от заголовка. */
  meta: string;
  snippet: string;
  tag?: { label: string; tone: "lime" | "mint" | "violet" | "soft" };
  /** Число справа снизу: непринятые сообщения на референсе. */
  badge?: string;
  /** Вложенная плашка внутри карточки: черновик, комментарий менеджера. */
  inset?: { label: string; text: string };
  href: string;
  /** Пара букв вместо фотографии: лицо отправителя в карточке. */
  initials?: string;
  /** Ключ для фильтра-табов, если табы работают на клиенте. */
  tab?: string;
}

export interface ListTab {
  id: string;
  label: string;
  href: string;
}

const COLLAPSE_KEY = "pip:admin:list-collapsed";

/*
 * Свёрнутость колонки — внешнее состояние (`localStorage`), поэтому его
 * читает `useSyncExternalStore`: сервер рендерит развёрнутую колонку, клиент
 * после гидрации подхватывает сохранённое значение без рассинхрона разметки.
 */
const collapseListeners = new Set<() => void>();

function subscribeCollapse(listener: () => void) {
  collapseListeners.add(listener);
  return () => {
    collapseListeners.delete(listener);
  };
}

function readCollapsed() {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    // Приватный режим: колонка остаётся развёрнутой.
    return false;
  }
}

function writeCollapsed(next: boolean) {
  try {
    window.localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
  } catch {
    // Без хранилища состояние живёт до перезагрузки — это допустимо.
  }
  for (const listener of collapseListeners) listener();
}

const TAG_TONE: Record<NonNullable<ListEntry["tag"]>["tone"], string> = {
  lime: "admin-tag",
  mint: "admin-tag admin-tag-mint",
  violet: "admin-tag admin-tag-violet",
  soft: "admin-tag admin-tag-soft",
};

/**
 * Содержимое строки списка.
 *
 * Живёт внутри `<Link>`, поэтому знает о переходе: пока следующий раздел
 * грузится, строка сразу подсвечивается как выбранная. Без этого клик по
 * записи выглядел потерянным — панель справа обновлялась только после ответа
 * сервера, а список не реагировал вовсе.
 */
function ListRowContent({
  entry,
  active,
}: {
  entry: ListEntry;
  active: boolean;
}) {
  const { pending } = useLinkStatus();

  return (
    <>
      {pending && !active ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/[0.045] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-[var(--pip-accent-signal)]/60"
        />
      ) : null}
      <span className="flex items-baseline gap-2">
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-[13px] font-medium",
            active ? "text-white" : "text-white/90",
          )}
        >
          {entry.title}
        </span>
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-on-surface-variant">
          {entry.meta}
        </span>
      </span>
      <span className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-[11.5px] text-on-surface-variant">
          {entry.snippet}
        </span>
        {entry.tag ? (
          <span className={TAG_TONE[entry.tag.tone]}>{entry.tag.label}</span>
        ) : null}
        {entry.badge ? (
          <span className="shrink-0 text-[11px] tabular-nums text-on-surface-variant">
            {entry.badge}
          </span>
        ) : null}
      </span>
      {entry.inset ? (
        <span className="mt-1 flex items-center gap-1.5 text-[11px] text-on-surface-variant">
          <span className="shrink-0 font-mono text-[10px] tracking-[0.08em] text-white/50">
            {entry.inset.label}
          </span>
          <span className="min-w-0 truncate">{entry.inset.text}</span>
        </span>
      ) : null}
    </>
  );
}

/**
 * Колонка-список — вторая плоскость окна, как список писем на референсе.
 *
 * План §6.2: записи — строки 44px на волосяных линиях, а не карточки с
 * заливкой. Выбранная строка получает полоску акцента 2px слева и тон 8%;
 * всё остальное различается текстом, поэтому список читается как таблица и
 * не «прыгает» при выборе.
 */
/**
 * Массовые действия в очереди.
 *
 * Решение владельца: панель должна отвечать на действие, а не быть витриной.
 * Поэтому строки можно отметить и применить переход статуса пачкой — форма
 * живёт в подвале колонки, кнопки несут состояние ожидания через `AdminSubmit`.
 */
export interface ListBulk {
  action: (formData: FormData) => void | Promise<void>;
  /** Переходы, доступные сразу всем отмеченным записям. */
  options: { value: string; label: string }[];
  summary: string;
  clear: string;
  busy: string;
  selectLabel: string;
  /** Недоступный переход сервер пропустит — подпись честно об этом говорит. */
  hint?: string;
}

export function ListColumn({
  heading,
  searchPlaceholder,
  tabs,
  activeTab,
  entries,
  activeId,
  emptyLabel,
  bulk,
  className,
  collapseLabel,
  expandLabel,
}: {
  heading: string;
  searchPlaceholder: string;
  tabs: ListTab[];
  activeTab: string;
  entries: ListEntry[];
  activeId?: string;
  emptyLabel: string;
  bulk?: ListBulk;
  /** Дополнительные классы колонки: например, скрытие на телефоне. */
  className?: string;
  /** Подпись кнопки «свернуть список». */
  collapseLabel?: string;
  /** Подпись кнопки на свёрнутом рельсе. */
  expandLabel?: string;
}) {
  const [query, setQuery] = React.useState("");
  /*
   * Колонку можно свернуть на широком экране: работа с одной записью не
   * требует постоянного списка, а место нужно редактору. Состояние помним
   * между переходами — свернул один раз, значит так удобно.
   */
  const panelId = React.useId();
  const collapsed = React.useSyncExternalStore(
    subscribeCollapse,
    readCollapsed,
    () => false,
  );
  const toggleCollapsed = () => writeCollapsed(!collapsed);
  // Отмеченные строки. Список короткий, поэтому массив id дешевле Map.
  const [selected, setSelected] = React.useState<string[]>([]);
  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  const needle = query.trim().toLowerCase();
  const visible = needle
    ? entries.filter((entry) =>
        `${entry.title} ${entry.snippet} ${entry.meta}`
          .toLowerCase()
          .includes(needle),
      )
    : entries;

  return (
    <aside
      id={panelId}
      data-collapsed={collapsed}
      className={cn(
        "admin-column mx-2.5 my-2.5 flex max-h-[52svh] overflow-hidden max-lg:w-auto lg:mr-0 lg:max-h-[calc(100svh-3.5rem)]",
        className,
      )}
    >
      {collapsed ? (
        <div className="flex h-full w-full flex-col items-center gap-3 py-4">
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-expanded={!collapsed}
            aria-controls={panelId}
            aria-label={expandLabel ?? heading}
            title={expandLabel ?? heading}
            className="grid size-8 place-items-center rounded-[var(--radius-sm)] text-on-surface-variant transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          </button>
          <span className="text-[11px] tabular-nums text-on-surface-variant">
            {entries.length}
          </span>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 px-4 pt-4">
            <h2 className="min-w-0 truncate text-sm font-medium text-white">
              {heading}
            </h2>
            <span className="flex shrink-0 items-center gap-2">
              <span className="text-[11px] tabular-nums text-on-surface-variant">
                {entries.length}
              </span>
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-expanded={!collapsed}
                aria-controls={panelId}
                aria-label={collapseLabel ?? heading}
                title={collapseLabel ?? heading}
                className="grid size-7 place-items-center rounded-[var(--radius-sm)] text-on-surface-variant transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <PanelLeftClose className="size-4" aria-hidden="true" />
              </button>
            </span>
          </div>

          <div className="px-3">
            <label className="relative flex items-center">
              <span className="sr-only">{searchPlaceholder}</span>
              <Search
                className="pointer-events-none absolute left-3 size-3.5 text-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className="admin-field h-9 pl-8"
              />
            </label>
          </div>

          <div
            role="tablist"
            aria-label={heading}
            className="admin-segment mx-3 w-fit"
          >
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                href={tab.href}
                role="tab"
                aria-selected={activeTab === tab.id}
                data-active={activeTab === tab.id}
                className="admin-segment-item"
              >
                {tab.label}
              </Link>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
            {visible.length === 0 ? (
              <p className="px-1 py-6 text-[13px] text-on-surface-variant">
                {emptyLabel}
              </p>
            ) : (
              <ul className="divide-y divide-white/[0.08]">
                {visible.map((entry) => {
                  const active = entry.id === activeId;
                  const checked = selected.includes(entry.id);
                  return (
                    <li
                      key={entry.id}
                      className={bulk ? "flex items-start gap-2" : undefined}
                    >
                      {bulk ? (
                        <label className="mt-3 ml-1.5 grid size-6 shrink-0 cursor-pointer place-items-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggle(entry.id)}
                            aria-label={`${bulk.selectLabel}: ${entry.title}`}
                            className="size-3.5 cursor-pointer accent-[var(--pip-accent-signal)]"
                          />
                        </label>
                      ) : null}
                      <Link
                        href={entry.href}
                        aria-current={active ? "true" : undefined}
                        className={cn(
                          "relative flex min-h-11 flex-1 flex-col justify-center gap-0.5 py-2 pr-3 pl-4 transition-colors duration-[var(--pip-motion-hover)]",
                          "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary",
                          active
                            ? "admin-card-hot before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-[var(--pip-accent-signal)]"
                            : "hover:bg-white/[0.04]",
                        )}
                      >
                        <ListRowContent entry={entry} active={active} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/*
        Подвал массовых действий появляется только при выборе: колонка не
        занимает место постоянной панелью, а действие появляется тогда, когда
        оно нужно.
      */}
          {bulk && selected.length > 0 ? (
            <div className="flex flex-col">
              {/* Кромку держит волосяная линия: рамок в системе нет. */}
              <span
                aria-hidden="true"
                className="h-px w-full bg-white/[0.08]"
              />
              <form
                action={bulk.action}
                aria-label={bulk.summary}
                className="flex flex-col gap-2 px-3 py-3"
              >
                {selected.map((id) => (
                  <input key={id} type="hidden" name="orderIds" value={id} />
                ))}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-on-surface-variant">
                    {bulk.summary}:{" "}
                    <span className="tabular-nums text-white">
                      {selected.length}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelected([])}
                    className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-1.5 py-1 text-[11px] text-on-surface-variant transition-colors hover:bg-white/[0.06] hover:text-on-surface focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <X className="size-3" aria-hidden="true" />
                    {bulk.clear}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {bulk.options.map((option) => (
                    <AdminSubmit
                      key={option.value}
                      name="nextStatus"
                      value={option.value}
                      idle={option.label}
                      busy={bulk.busy}
                      className="admin-btn admin-btn-ghost h-8 px-3 text-[11px]"
                    />
                  ))}
                </div>
                {bulk.hint ? (
                  <p className="text-[10px] leading-snug text-on-surface-variant">
                    {bulk.hint}
                  </p>
                ) : null}
              </form>
            </div>
          ) : null}
        </>
      )}
    </aside>
  );
}
