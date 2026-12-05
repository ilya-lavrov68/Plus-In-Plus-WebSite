"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  Boxes,
  CalendarDays,
  CheckCheck,
  Columns3,
  ChevronDown,
  Circle,
  ExternalLink,
  FileText,
  History,
  Images,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Rocket,
  Settings,
  ShoppingCart,
  Users,
  X,
  type IconComponent,
} from "@/components/ui/icons";

import { logout } from "@/app/actions/auth";
import { AdminCommandTrigger } from "@/components/admin/shell/command-menu";
import { cn } from "@/lib/utils";

export interface RailItem {
  href: string;
  label: string;
  /** Счётчик справа от названия: заявки в очереди, черновики и т. п. */
  count?: number;
}

export interface RailSection {
  /** Стабильный ключ раздела: по нему считается активность. */
  key: string;
  label: string;
  /** Главная страница раздела. */
  href: string;
  items: RailItem[];
}

const ICONS: Record<string, IconComponent> = {
  overview: LayoutDashboard,
  orders: ShoppingCart,
  inquiries: Mail,
  tasks: CalendarDays,
  catalog: Boxes,
  content: FileText,
  system: Settings,
  "/admin": LayoutDashboard,
  "/admin/orders": ShoppingCart,
  "/admin/inquiries": Mail,
  "/admin/tasks": ListChecks,
  "/admin/tasks?board=1": Columns3,
  "/admin/tasks?view=done": CheckCheck,
  "/admin/services": Boxes,
  "/admin/products": Package,
  "/admin/studio-products": Rocket,
  "/admin/posts": FileText,
  "/admin/story": History,
  "/admin/media": Images,
  "/admin/accounts": Users,
  "/admin/activity": Activity,
  "/admin/settings": Settings,
};

const QUICK_CREATE = [
  { href: "/admin/tasks", label: "Задача" },
  { href: "/admin/services?service=new", label: "Услуга" },
  { href: "/admin/products?product=new", label: "Продукт" },
  { href: "/admin/posts?post=new", label: "Запись" },
];

/** Иконка пункта: сначала полная ссылка, затем раздел, и только потом точка. */
function iconFor(href: string): IconComponent {
  return ICONS[href] ?? ICONS[href.split("?")[0]] ?? Circle;
}

function pathMatches(href: string, pathname: string) {
  const base = href.split("?")[0];
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === base || pathname.startsWith(`${base}/`);
}

const RAIL_KEY = "pip-admin-rail";
const railListeners = new Set<() => void>();

function subscribeRailCollapsed(onChange: () => void) {
  railListeners.add(onChange);
  return () => {
    railListeners.delete(onChange);
  };
}

function railCollapsedSnapshot() {
  try {
    return window.localStorage.getItem(RAIL_KEY) === "collapsed";
  } catch {
    // Приватный режим без хранилища: панель остаётся раскрытой.
    return false;
  }
}

function setRailCollapsed(next: boolean) {
  try {
    window.localStorage.setItem(RAIL_KEY, next ? "collapsed" : "open");
  } catch {
    // Запоминать некуда — состояние всё равно применится в этой вкладке.
  }
  for (const listener of railListeners) listener();
}

/**
 * Ссылка с параметрами активна только при точном совпадении вида списка:
 * «Календарь» и «Выполненные» живут на одной странице, их различает запрос.
 */
function hrefMatches(href: string, pathname: string, search: string) {
  if (!href.includes("?")) return pathMatches(href, pathname);
  return (
    `${pathname}?${search}` === href ||
    `${pathname}?${search}`.startsWith(`${href}&`)
  );
}

/** Активный раздел ищем по его страницам, а не только по главной ссылке. */
function useActiveSection(sections: RailSection[]) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const active =
    sections.find(
      (section) =>
        hrefMatches(section.href, pathname, search) ||
        section.items.some((item) => hrefMatches(item.href, pathname, search)),
    ) ?? sections[0];
  const activeItemHref =
    active.items.find((item) => item.href.includes("?") && hrefMatches(item.href, pathname, search))?.href ??
    active.items.find((item) => hrefMatches(item.href, pathname, search))?.href;
  return { pathname, search, active, activeItemHref };
}

/**
 * Боковая навигация кабинета.
 *
 * Решение владельца: не иконный рельс с отдельной колонкой, а обычный сайдбар.
 * Разделы сгруппированы кнопками-дропдаунами («Каталог», «Контент», «Система»):
 * клик раскрывает страницы группы прямо в панели, активная группа раскрыта
 * всегда. Так в панели видно структуру целиком и не нужно держать два уровня
 * навигации одновременно.
 */
export function AdminRail({
  sections,
  user,
  viewSite,
  navLabel,
  quickCreateHint,
  toggleLabel,
  collapseLabel,
  searchLabel,
  dockLabel,
}: {
  sections: RailSection[];
  user: { email: string; roleLabel: string };
  viewSite: string;
  navLabel: string;
  quickCreateHint: string;
  toggleLabel: string;
  /** Подпись кнопки «свернуть панель». */
  collapseLabel: string;
  /** Подпись кнопки поиска: она открывает командную палитру. */
  searchLabel: string;
  /** Подпись группы в подвале панели: у простого сайдбара она не нужна. */
  dockLabel?: string;
}) {
  const { active, activeItemHref } = useActiveSection(sections);
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  /*
   * Выход — серверный экшен, а не ссылка: страницы /logout нет, и переход по
   * такой ссылке упирался в 404 (а предзагрузка ещё и сыпала ошибками в
   * консоль). Кнопка не должна жать дважды, пока сессия закрывается.
   */
  const [loggingOut, setLoggingOut] = React.useState(false);
  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    const result = await logout();
    if (!result.ok) {
      setLoggingOut(false);
      return;
    }
    router.replace("/login");
    router.refresh();
  };
  // Раскрытая группа: по умолчанию та, в которой находится посетитель. При
  // переходе группа открывается сама — состояние выводится из пути, а не
  // синхронизируется эффектом.
  const [manualKey, setManualKey] = React.useState<string | null>(null);
  const expandedKey = manualKey === null ? (active?.key ?? "") : manualKey;
  const initials = (user.email.split("@")[0] ?? "PIP").slice(0, 2).toUpperCase();

  // Свёрнутый сайдбар: на широком экране панель можно убрать в узкий рельс.
  // Состояние живёт в localStorage и читается как внешний источник — поэтому
  // разметка на сервере и после гидрации совпадает, а лишних рендеров нет.
  const collapsed = React.useSyncExternalStore(subscribeRailCollapsed, railCollapsedSnapshot, () => false);
  const toggleCollapsed = () => setRailCollapsed(!collapsed);

  const body = (
    <>
      <div className="flex items-center gap-2 px-3 pt-3">
        <img
          src="/assets/logos/lnpip.svg"
          alt=""
          aria-hidden="true"
          width={54}
          height={42}
          className="h-3.5 w-auto shrink-0 select-none"
        />
        <span className="min-w-0 flex-1 truncate text-[12px] text-on-surface-variant">
          {navLabel}
        </span>
        <button
          type="button"
          aria-label={toggleLabel}
          onClick={() => setOpen(false)}
          className="grid size-8 place-items-center rounded-[var(--radius-sm)] text-on-surface-variant transition-colors hover:bg-white/[0.06] hover:text-on-surface lg:hidden"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
        {/*
          Свернуть панель на широком экране: рабочая область получает всю
          ширину, а вернуть панель можно той же кнопкой из узкого рельса.
        */}
        <button
          type="button"
          aria-label={collapseLabel}
          aria-expanded={!collapsed}
          aria-controls="admin-rail-body"
          onClick={toggleCollapsed}
          className="hidden size-8 shrink-0 place-items-center rounded-[var(--radius-sm)] text-on-surface-variant transition-colors hover:bg-white/[0.06] hover:text-on-surface lg:grid"
        >
          <PanelLeftClose className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 px-3">
        <AdminCommandTrigger label={searchLabel} />
      </div>

      <div className="mt-1.5 px-3">
        <QuickCreate hint={quickCreateHint} />
      </div>

      <nav
        aria-label={navLabel}
        className="pip-scroll mt-3 min-h-0 flex-1 overflow-y-auto px-2 pb-2"
        data-lenis-prevent=""
      >
        <ul className="flex flex-col gap-0.5">
          {sections.map((section) => {
            const Icon = ICONS[section.key] ?? LayoutDashboard;
            const isActiveSection = section.key === active?.key;
            const isExpanded = expandedKey === section.key && section.items.length > 0;
            const total = section.items.reduce((sum, item) => sum + (item.count ?? 0), 0);

            if (section.items.length === 0) {
              return (
                <li key={section.key}>
                  <Link
                    href={section.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActiveSection ? "page" : undefined}
                    className={cn(
                      "flex min-h-9 items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-[13px] transition-colors duration-[var(--pip-motion-hover)]",
                      "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      isActiveSection
                        ? "bg-white/[0.08] font-medium text-on-surface"
                        : "text-on-surface-variant hover:bg-white/[0.05] hover:text-on-surface",
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "size-4 shrink-0",
                        isActiveSection ? "text-[var(--pip-accent-signal)]" : "text-on-surface-variant/70",
                      )}
                    />
                    <span className="min-w-0 flex-1 truncate">{section.label}</span>
                  </Link>
                </li>
              );
            }

            return (
              <li key={section.key}>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`admin-group-${section.key}`}
                  onClick={() => setManualKey(isExpanded ? "" : section.key)}
                  className={cn(
                    "flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 text-left text-[13px] transition-colors duration-[var(--pip-motion-hover)]",
                    "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    isActiveSection
                      ? "font-medium text-on-surface"
                      : "text-on-surface-variant hover:bg-white/[0.05] hover:text-on-surface",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-4 shrink-0",
                      isActiveSection ? "text-[var(--pip-accent-signal)]" : "text-on-surface-variant/70",
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate">{section.label}</span>
                  {total > 0 ? (
                    <span className="shrink-0 text-[11px] tabular-nums text-on-surface-variant">
                      {total}
                    </span>
                  ) : null}
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "size-3.5 shrink-0 text-on-surface-variant/70 transition-transform duration-[var(--pip-motion-hover)]",
                      isExpanded && "rotate-180",
                    )}
                  />
                </button>

                {isExpanded ? (
                  <ul
                    id={`admin-group-${section.key}`}
                    className="mt-0.5 mb-1 ml-[1.35rem] flex flex-col gap-0.5 pl-1.5"
                  >
                    {section.items.map((item) => {
                      const ItemIcon = iconFor(item.href);
                      const isActive = item.href === activeItemHref;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setOpen(false)}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                              "flex min-h-8 items-center gap-2 rounded-[var(--radius-sm)] px-2 text-[12.5px] transition-colors duration-[var(--pip-motion-hover)]",
                              "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                              isActive
                                ? "bg-white/[0.08] font-medium text-on-surface"
                                : "text-on-surface-variant hover:bg-white/[0.05] hover:text-on-surface",
                            )}
                          >
                            <ItemIcon
                              aria-hidden="true"
                              className={cn(
                                "size-3.5 shrink-0",
                                isActive ? "text-[var(--pip-accent-signal)]" : "text-on-surface-variant/60",
                              )}
                            />
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {typeof item.count === "number" && item.count > 0 ? (
                              <span className="shrink-0 text-[11px] tabular-nums text-on-surface-variant">
                                {item.count}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
        <span className="sr-only">{dockLabel}</span>
      </nav>

      <div className="mt-auto flex items-center gap-2 px-2 py-2">
        <Link
          href="/"
          className="flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-md)] px-2 text-[12px] text-on-surface-variant transition-colors hover:bg-white/[0.05] hover:text-on-surface focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{viewSite}</span>
        </Link>
        <span
          className="grid size-7 shrink-0 place-items-center rounded-[var(--md-sys-shape-corner-avatar)] bg-white/[0.08] text-[10px] font-medium text-on-surface"
          title={`${user.email} · ${user.roleLabel}`}
        >
          {initials}
        </span>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-busy={loggingOut}
          aria-label={user.roleLabel}
          title={user.roleLabel}
          className="grid size-7 shrink-0 place-items-center rounded-[var(--radius-sm)] text-on-surface-variant transition-colors hover:bg-white/[0.08] hover:text-on-surface focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </>
  );

  return (
    <>
      {/*
        На телефоне панель живёт в шторке: та же навигация, без второго дока.
        Это <header>, а не <div>: ссылка «Открыть сайт» и кнопка меню не должны
        висеть вне ориентиров страницы (axe: region).
      */}
      <header className="flex items-center gap-2 px-3 py-2 lg:hidden">
        <button
          type="button"
          id="admin-menu-trigger"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-[var(--radius-md)] bg-white/[0.08] px-3 py-2 text-xs text-on-surface focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Menu className="size-4" aria-hidden="true" />
          {active?.label ?? navLabel}
        </button>
        <Link
          href="/"
          className="ml-auto rounded-[var(--radius-md)] bg-white/[0.08] px-3 py-2 text-xs text-on-surface-variant"
        >
          {viewSite}
        </Link>
      </header>

      <aside
        className="admin-sidebar hidden lg:flex"
        aria-label={navLabel}
        data-collapsed={collapsed ? "true" : "false"}
        id="admin-rail-body"
      >
        {collapsed ? (
          <button
            type="button"
            aria-label={collapseLabel}
            aria-expanded={false}
            onClick={toggleCollapsed}
            className="mx-auto mt-3 grid size-8 place-items-center rounded-[var(--radius-sm)] text-on-surface-variant transition-colors hover:bg-white/[0.06] hover:text-on-surface"
          >
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          </button>
        ) : (
          body
        )}
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label={toggleLabel}
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside className="admin-sidebar admin-drawer relative z-10 m-2 flex w-[17rem] flex-col overflow-hidden bg-[var(--admin-sidebar)]">
            {body}
          </aside>
        </div>
      ) : null}
    </>
  );
}

/** Быстрое создание: меню от кнопки в сайдбаре. */
function QuickCreate({ hint }: { hint: string }) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-md)] bg-primary px-3 text-left text-[12px] font-medium text-primary-foreground transition-colors duration-[var(--pip-motion-hover)] hover:bg-brand-signal-strong focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Plus className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{hint}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <div
          role="menu"
          className="admin-menu absolute top-[calc(100%+0.375rem)] left-0 z-50 w-full bg-[var(--admin-card)] p-1.5"
        >
          {QUICK_CREATE.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-2 text-[13px] text-on-surface-variant transition-colors hover:bg-white/[0.06] hover:text-on-surface focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
