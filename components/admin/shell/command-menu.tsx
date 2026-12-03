"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Plus, Search } from "@/components/ui/icons";

import { cn } from "@/lib/utils";

/**
 * Командная палитра кабинета (⌘K / Ctrl+K).
 *
 * Решение владельца: каркас панели строим по образцу Next-каркаса с ролями,
 * а приёмы берём у Linear — навигация и создание записи должны работать с
 * клавиатуры, без мыши и без блуждания по меню.
 *
 * Палитра живёт поверх рабочей области и ничего не знает про базу: список
 * адресов ей отдаёт серверная оболочка (разделы, страницы, быстрое создание).
 * Отсюда три свойства: одно состояние открытия на всё окно, поиск по подписи
 * без учёта регистра, и полное управление стрелками и Enter.
 */

const listeners = new Set<() => void>();
let openState = false;

function notify() {
  for (const listener of listeners) listener();
}

/** Открытость палитры — внешний источник: кнопка в сайдбаре и ⌘K видят одно. */
export function useCommandMenuOpen() {
  return React.useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
      };
    },
    () => openState,
    () => false,
  );
}

export function setCommandMenuOpen(next: boolean) {
  if (openState === next) return;
  openState = next;
  notify();
}

export interface CommandEntry {
  href: string;
  label: string;
  /** Группа в списке: «Перейти», «Создать», «Разделы». */
  group: string;
  /** Вторая строка: подсказка, где живёт запись. */
  hint?: string;
}

function matches(entry: CommandEntry, query: string) {
  if (!query) return true;
  const needle = query.trim().toLowerCase();
  return (
    entry.label.toLowerCase().includes(needle) || (entry.hint ?? "").toLowerCase().includes(needle)
  );
}

/** Кнопка «поиск»: открывает ту же палитру, что и ⌘K. */
export function AdminCommandTrigger({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => setCommandMenuOpen(true)}
      aria-keyshortcuts="Control+K Meta+K"
      className={cn(
        "flex min-h-9 w-full items-center gap-2 rounded-[var(--radius-md)] bg-white/[0.05] px-2.5 text-left text-[12.5px] text-on-surface-variant",
        "transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.08] hover:text-on-surface",
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      )}
    >
      <Search className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <kbd className="shrink-0 rounded-[var(--radius-xs)] bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-medium tabular-nums">
        ⌘K
      </kbd>
    </button>
  );
}

export function AdminCommandMenu({
  entries,
  label,
  placeholder,
  emptyLabel,
  createGroup,
}: {
  entries: CommandEntry[];
  label: string;
  placeholder: string;
  emptyLabel: string;
  /** Подпись группы «Создать»: по ней рисуется значок у строки. */
  createGroup: string;
}) {
  const router = useRouter();
  const open = useCommandMenuOpen();
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  const results = React.useMemo(() => entries.filter((entry) => matches(entry, query)), [entries, query]);

  // ⌘K / Ctrl+K открывают палитру из любого места кабинета, Esc закрывает.
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandMenuOpen(!openState);
        return;
      }
      if (event.key === "Escape" && openState) {
        event.preventDefault();
        setCommandMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Фокус в поле — сразу после открытия: иначе первое нажатие уходит в никуда.
  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Активная строка не должна убегать за пределы списка при вводе.
  const safeIndex = results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);

  React.useEffect(() => {
    if (!open) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${safeIndex}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [open, safeIndex]);

  const close = () => {
    setCommandMenuOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const run = (entry: CommandEntry | undefined) => {
    if (!entry) return;
    close();
    router.push(entry.href);
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (results.length === 0 ? 0 : (prev - 1 + results.length) % results.length));
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      run(results[safeIndex]);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]">
      {/*
        Подложка — единственный затемняющий слой кабинета: она гасит рабочую
        область, пока палитра открыта, и закрывает её по клику.
      */}
      <button
        type="button"
        aria-label={label}
        onClick={close}
        className="absolute inset-0 cursor-default bg-black/60"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="relative w-full max-w-xl overflow-hidden rounded-[var(--radius-lg)] bg-[var(--pip-elevated)]"
      >
        <div className="flex items-center gap-2 px-3.5 py-3">
          <Search className="size-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder={placeholder}
            aria-label={label}
            aria-controls="admin-command-results"
            aria-activedescendant={results.length > 0 ? `admin-command-item-${safeIndex}` : undefined}
            className="min-w-0 flex-1 bg-transparent text-sm text-on-surface outline-none placeholder:text-on-surface-variant/70"
          />
          <kbd className="shrink-0 rounded-[var(--radius-xs)] bg-white/[0.08] px-1.5 py-0.5 text-[10px] text-on-surface-variant">
            Esc
          </kbd>
        </div>

        <ul
          id="admin-command-results"
          ref={listRef}
          role="listbox"
          aria-label={label}
          className="pip-scroll max-h-[52vh] overflow-y-auto px-1.5 pb-2"
        >
          {results.length === 0 ? (
            <li className="px-3 py-6 text-center text-xs text-on-surface-variant">{emptyLabel}</li>
          ) : (
            results.map((entry, index) => {
              const showGroup = index === 0 || results[index - 1].group !== entry.group;
              const isActive = index === safeIndex;
              return (
                <React.Fragment key={`${entry.group}:${entry.href}`}>
                  {showGroup ? (
                    <li
                      role="presentation"
                      className="px-2 pt-2 pb-1 text-[10px] font-medium tracking-[0.12em] text-on-surface-variant uppercase"
                    >
                      {entry.group}
                    </li>
                  ) : null}
                  <li
                    id={`admin-command-item-${index}`}
                    role="option"
                    aria-selected={isActive}
                    data-index={index}
                    onPointerEnter={() => setActiveIndex(index)}
                    onClick={() => run(entry)}
                    className={cn(
                      "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 text-[13px]",
                      isActive
                        ? "bg-white/[0.08] text-on-surface"
                        : "text-on-surface-variant hover:bg-white/[0.05] hover:text-on-surface",
                    )}
                  >
                    {entry.group === createGroup ? (
                      <Plus className="size-3.5 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span className="min-w-0 flex-1 truncate">{entry.label}</span>
                    {entry.hint ? (
                      <span className="hidden shrink-0 text-[11px] text-on-surface-variant/70 sm:block">
                        {entry.hint}
                      </span>
                    ) : null}
                    {isActive ? (
                      <CornerDownLeft className="size-3.5 shrink-0 text-on-surface-variant/70" aria-hidden="true" />
                    ) : null}
                  </li>
                </React.Fragment>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
