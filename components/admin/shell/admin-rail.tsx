"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Activity,
  Bell,
  Boxes,
  CalendarDays,
  CheckCheck,
  Circle,
  ExternalLink,
  FileText,
  History,
  Images,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Package,
  Plus,
  Rocket,
  Settings,
  ShoppingCart,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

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

const ICONS: Record<string, LucideIcon> = {
  overview: LayoutDashboard,
  orders: ShoppingCart,
  tasks: CalendarDays,
  catalog: Boxes,
  content: FileText,
  system: Settings,
  "/admin": LayoutDashboard,
  "/admin/orders": ShoppingCart,
  "/admin/tasks": ListChecks,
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
  { href: "/admin/services/new", label: "Услуга" },
  { href: "/admin/products/new", label: "Продукт" },
  { href: "/admin/posts/new", label: "Запись" },
];

/**
 * Иконка пункта второй колонки. Пункт различается полной ссылкой (вид списка
 * живёт в запросе), затем — разделом, и только потом общей точкой.
 */
function iconFor(href: string): LucideIcon {
  return ICONS[href] ?? ICONS[href.split("?")[0]] ?? Circle;
}

function pathMatches(href: string, pathname: string) {
  const base = href.split("?")[0];
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === base || pathname.startsWith(`${base}/`);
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
  // Активный подраздел: сначала ссылки с запросом (они точнее), затем обычные.
  const activeItemHref =
    active.items.find((item) => item.href.includes("?") && hrefMatches(item.href, pathname, search))?.href ??
    active.items.find((item) => hrefMatches(item.href, pathname, search))?.href;
  return { pathname, search, active, activeItemHref };
}

/**
 * Боковая панель — внутренние разделы выбранной группы, как списки писем на
 * референсе.
 *
 * Главные разделы живут в нижнем доке, поэтому здесь только подписи: заголовок
 * группы, её страницы со счётчиками. Панель стеклянная — она лежит поверх
 * рабочего поля, а не рядом с ним.
 */
export function AdminRail({
  sections,
  user,
  viewSite,
  navLabel,
  quickCreateHint,
  toggleLabel,
  dockLabel,
}: {
  sections: RailSection[];
  user: { email: string; roleLabel: string };
  viewSite: string;
  navLabel: string;
  quickCreateHint: string;
  toggleLabel: string;
  /** Подпись группы главных разделов внутри панели. */
  dockLabel: string;
}) {
  const { active, activeItemHref } = useActiveSection(sections);
  const [open, setOpen] = React.useState(false);
  const initials = (user.email.split("@")[0] ?? "PIP")
    .slice(0, 2)
    .toUpperCase();
  const items = active?.items ?? [];

  const body = (
    <>
      <div className="flex items-center gap-2 px-4 pt-4">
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
          className="grid size-8 place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant transition-colors hover:text-white lg:hidden"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex items-center gap-1.5 px-4">
        <span className="admin-tile" aria-hidden="true" title={user.roleLabel}>
          <Bell className="size-4" />
        </span>
        <QuickCreate hint={quickCreateHint} />
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 px-4">
        <h2 className="min-w-0 truncate text-[13px] font-medium text-white">
          {active?.label}
        </h2>
      </div>

      <nav
        aria-label={active?.label ?? navLabel}
        className="pip-scroll mt-1.5 min-h-0 flex-1 overflow-y-auto px-2 pb-2"
        data-lenis-prevent=""
      >
        {items.length === 0 ? (
          <p className="px-2.5 py-2 text-[12px] text-on-surface-variant/70">
            {active?.label}
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {items.map((item) => {
              const isActive = item.href === activeItemHref;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] transition-colors duration-[var(--pip-motion-hover)]",
                      "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      isActive
                        ? "bg-on-surface/10 font-medium text-white"
                        : "text-on-surface-variant hover:bg-on-surface/5 hover:text-white",
                    )}
                  >
                    {/*
                      Иконка вместо точки: точка не говорила, куда ведёт пункт,
                      а значок раздела читается до подписи — как в рельсе.
                    */}
                    {(() => {
                      const Icon = iconFor(item.href);
                      return (
                        <Icon
                          className={cn(
                            "size-3.5 shrink-0 transition-colors duration-[var(--pip-motion-hover)]",
                            isActive ? "text-[var(--admin-violet)]" : "text-on-surface-variant/70",
                          )}
                          aria-hidden="true"
                        />
                      );
                    })()}
                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>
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
        )}
      </nav>

      {/*
        Главные разделы. Раньше док висел отдельной пилюлей поверх окна — это
        читалось как второй объект навигации. Теперь он живёт в той же панели,
        что и внутренние разделы: одна стеклянная поверхность, один объект.
      */}
      <SectionDock
        sections={sections}
        activeKey={active?.key}
        label={dockLabel}
        onNavigate={() => setOpen(false)}
      />

      <div className="mt-2 flex items-center gap-2 px-3 pb-3">
        <Link
          href="/"
          className="flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-[12px] text-on-surface-variant transition-colors hover:bg-on-surface/5 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{viewSite}</span>
        </Link>
        <span
          className="grid size-7 shrink-0 place-items-center rounded-full bg-on-surface/10 text-[10px] font-medium text-white"
          title={`${user.email} · ${user.roleLabel}`}
        >
          {initials}
        </span>
        <Link
          href="/logout"
          aria-label={user.roleLabel}
          className="grid size-7 shrink-0 place-items-center rounded-xl text-on-surface-variant transition-colors hover:bg-on-surface/8 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </>
  );

  return (
    <>
      {/* Мобильная полоса: навигация живёт в шторке. */}
      <div className="flex items-center gap-2 px-3 py-2 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-on-surface/8 px-3 py-2 text-xs text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Menu className="size-4" aria-hidden="true" />
          {active?.label ?? navLabel}
        </button>
        <Link
          href="/"
          className="ml-auto rounded-full bg-on-surface/8 px-3 py-2 text-xs text-on-surface-variant"
        >
          {viewSite}
        </Link>
      </div>

      <aside
        className="admin-sidebar pip-glass hidden lg:flex"
        aria-label={navLabel}
      >
        {body}
      </aside>

      <AdminDock sections={sections} label={dockLabel} />

      {open ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label={toggleLabel}
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside className="admin-sidebar pip-glass-strong relative z-10 m-2 flex w-[17rem] flex-col overflow-hidden">
            {body}
          </aside>
        </div>
      ) : null}
    </>
  );
}

/**
 * Главные разделы.
 *
 * Внутри панели это тихая вставка на подложке: иконки без подписей, активная —
 * фиолетовая плитка. На телефоне та же группа живёт отдельной пилюлей внизу
 * экрана — панель там спрятана в шторку, и до разделов нужен быстрый доступ.
 */
function SectionDock({
  sections,
  activeKey,
  label,
  onNavigate,
}: {
  sections: RailSection[];
  activeKey?: string;
  label: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label={label} className="mt-1 px-3">
      <div className="flex items-center justify-center gap-0.5 rounded-full bg-on-surface/6 p-1">
        {sections.map((section) => {
          const Icon = ICONS[section.key] ?? LayoutDashboard;
          const isActive = section.key === activeKey;
          return (
            <Link
              key={section.key}
              href={section.href}
              title={section.label}
              aria-label={section.label}
              aria-current={isActive ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "grid size-8 cursor-pointer place-items-center rounded-full transition-colors duration-[var(--pip-motion-hover)]",
                "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                isActive
                  ? "admin-tile-active text-white"
                  : "text-on-surface-variant hover:bg-on-surface/10 hover:text-white",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Мобильная пилюля тех же разделов: панель на телефоне закрыта. */
export function AdminDock({
  sections,
  label,
}: {
  sections: RailSection[];
  label: string;
}) {
  const { active } = useActiveSection(sections);

  return (
    <nav
      aria-label={label}
      className="admin-dock pip-glass-strong fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full p-1.5 lg:hidden"
    >
      {sections.map((section) => {
        const Icon = ICONS[section.key] ?? LayoutDashboard;
        const isActive = section.key === active?.key;
        return (
          <Link
            key={section.key}
            href={section.href}
            title={section.label}
            aria-label={section.label}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "grid size-10 cursor-pointer place-items-center rounded-full transition-colors duration-[var(--pip-motion-hover)]",
              "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              isActive
                ? "admin-tile-active text-white"
                : "text-on-surface-variant hover:bg-on-surface/10 hover:text-white",
            )}
          >
            <Icon className="size-[17px]" aria-hidden="true" />
          </Link>
        );
      })}
    </nav>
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
    <div ref={rootRef} className="relative min-w-0 flex-1">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-xl bg-[var(--admin-violet)] px-3 text-left text-[12px] font-medium text-white transition-opacity duration-[var(--pip-motion-hover)] hover:opacity-90 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Plus className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{hint}</span>
      </button>
      {open ? (
        <div
          role="menu"
          className="admin-menu pip-glass-strong absolute top-[calc(100%+0.375rem)] left-0 z-50 w-full p-1.5"
        >
          {QUICK_CREATE.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-on-surface-variant transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
