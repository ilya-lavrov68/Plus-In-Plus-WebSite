"use client";

import * as React from "react";
import Link from "next/link";
import { useLinkStatus } from "next/link";
import { Search } from "lucide-react";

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
function ListRowContent({ entry, active }: { entry: ListEntry; active: boolean }) {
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
                      {entry.tag ? <span className={TAG_TONE[entry.tag.tone]}>{entry.tag.label}</span> : null}
                      {entry.badge ? (
                        <span className="shrink-0 text-[11px] tabular-nums text-on-surface-variant">
                          {entry.badge}
                        </span>
                      ) : null}
                    </span>
                    {entry.inset ? (
                      <span className="mt-1 flex items-center gap-1.5 text-[11px] text-on-surface-variant">
                        <span className="shrink-0 font-mono text-[10px] tracking-[0.08em] uppercase text-white/45">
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
export function ListColumn({
  heading,
  searchPlaceholder,
  tabs,
  activeTab,
  entries,
  activeId,
  emptyLabel,
}: {
  heading: string;
  searchPlaceholder: string;
  tabs: ListTab[];
  activeTab: string;
  entries: ListEntry[];
  activeId?: string;
  emptyLabel: string;
}) {
  const [query, setQuery] = React.useState("");
  const needle = query.trim().toLowerCase();
  const visible = needle
    ? entries.filter((entry) =>
        `${entry.title} ${entry.snippet} ${entry.meta}`.toLowerCase().includes(needle),
      )
    : entries;

  return (
    <aside className="admin-column mx-2.5 my-2.5 flex max-h-[52svh] overflow-hidden max-lg:w-auto lg:mr-0 lg:max-h-[calc(100svh-3.5rem)]">
      <div className="flex items-center justify-between px-4 pt-4">
        <h2 className="text-sm font-medium text-white">{heading}</h2>
        <span className="text-[11px] tabular-nums text-on-surface-variant">{entries.length}</span>
      </div>

      <div className="px-3">
        <label className="relative flex items-center">
          <span className="sr-only">{searchPlaceholder}</span>
          <Search className="pointer-events-none absolute left-3 size-3.5 text-on-surface-variant" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            className="admin-field h-9 pl-8"
          />
        </label>
      </div>

      <div role="tablist" aria-label={heading} className="admin-segment mx-3 w-fit">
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
          <p className="px-1 py-6 text-[13px] text-on-surface-variant">{emptyLabel}</p>
        ) : (
          <ul className="divide-y divide-white/[0.08]">
            {visible.map((entry) => {
              const active = entry.id === activeId;
              return (
                <li key={entry.id}>
                  <Link
                    href={entry.href}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "relative flex min-h-11 flex-col justify-center gap-0.5 py-2 pr-3 pl-4 transition-colors duration-[var(--pip-motion-hover)]",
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
    </aside>
  );
}
