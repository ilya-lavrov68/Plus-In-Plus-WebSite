"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { HazeSurface } from "@/components/ui/haze-surface";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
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
 * Колонка-список — вторая плоскость окна, как список писем на референсе.
 *
 * Сверху поиск и сегменты, ниже карточки. Карточка, открытая справа,
 * заливается тёплым градиентом: единственный цветной блок в списке, поэтому
 * выбор читается мгновенно. Вложенная плашка показывает служебную строку
 * (комментарий менеджера, черновик) и не спорит с заголовком.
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
          <ul className="flex flex-col gap-1.5">
            {visible.map((entry) => {
              const active = entry.id === activeId;
              return (
                <li key={entry.id}>
                  <Link
                    href={entry.href}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "relative isolate block cursor-pointer overflow-hidden rounded-lg px-3 py-2.5 transition-all duration-[var(--pip-motion-hover)]",
                      "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      active ? "admin-card-hot" : "pip-glass-lift hover:brightness-110",
                    )}
                  >
                    {/*
                      Выбранная заявка — та же градиентная карточка, что на
                      референсе: заливка из hazeglow (неподвижный режим), а на
                      ней снизу плашка с заметкой менеджера.
                    */}
                    {active ? (
                      <HazeSurface
                        preset="violet"
                        cell={HAZEGLOW_CELL.section}
                        className="-z-10 rounded-lg"
                      />
                    ) : null}
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-medium uppercase",
                          active ? "bg-white/25 text-white" : "bg-on-surface/12 text-white/80",
                        )}
                        aria-hidden="true"
                      >
                        {entry.initials ?? entry.title.slice(0, 2)}
                      </span>
                      <span className="flex min-w-0 flex-1 items-baseline gap-2">
                        <span className={cn("min-w-0 flex-1 truncate text-[13px] font-medium", active ? "text-white" : "text-white/92")}>
                          {entry.title}
                        </span>
                        <span className={cn("shrink-0 text-[10px] tabular-nums", active ? "text-white/80" : "text-on-surface-variant")}>
                          {entry.meta}
                        </span>
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <p className={cn("min-w-0 flex-1 truncate text-[11.5px]", active ? "text-white/85" : "text-on-surface-variant")}>
                        {entry.snippet}
                      </p>
                      {entry.tag ? <span className={TAG_TONE[entry.tag.tone]}>{entry.tag.label}</span> : null}
                      {entry.badge ? (
                        <span className={cn("shrink-0 text-[11px] tabular-nums", active ? "text-white/80" : "text-on-surface-variant")}>
                          {entry.badge}
                        </span>
                      ) : null}
                    </div>
                    {entry.inset ? (
                      <div className={cn("mt-2 flex items-center gap-1.5 px-2 py-1.5", active ? "admin-card-inset" : "admin-card-inset opacity-70")}>
                        <span className="shrink-0 rounded-full bg-white/20 px-1.5 text-[9px] font-semibold tracking-[0.06em] uppercase">
                          {entry.inset.label}
                        </span>
                        <span className="min-w-0 truncate text-[11px] text-white/85">{entry.inset.text}</span>
                      </div>
                    ) : null}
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
