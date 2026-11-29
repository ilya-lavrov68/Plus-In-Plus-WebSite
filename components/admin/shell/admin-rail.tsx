"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Boxes,
  ChevronDown,
  ExternalLink,
  FileText,
  History,
  Images,
  LayoutDashboard,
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
  catalog: Boxes,
  content: FileText,
  system: Settings,
  "/admin": LayoutDashboard,
  "/admin/orders": ShoppingCart,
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
  { href: "/admin/services/new", label: "Услуга" },
  { href: "/admin/products/new", label: "Продукт" },
  { href: "/admin/posts/new", label: "Запись" },
];

function pathMatches(href: string, pathname: string) {
  const base = href.split("?")[0];
  return href === "/admin" ? pathname === "/admin" : pathname === base || pathname.startsWith(`${base}/`);
}

/** Активный раздел ищем по его страницам, а не только по главной ссылке. */
function useActiveSection(sections: RailSection[]) {
  const pathname = usePathname();
  const active =
    sections.find(
      (section) =>
        pathMatches(section.href, pathname) || section.items.some((item) => pathMatches(item.href, pathname)),
    ) ?? sections[0];
  return { pathname, active };
}

/**
 * Иконный рельс — меню главных разделов, как иконки папок на референсе.
 *
 * Подписей здесь нет: название раздела всплывает подсказкой и озвучивается
 * скринридером. Внутренние разделы выбранной группы показывает соседняя
 * колонка `AdminSidebar`, поэтому рельс остаётся узким.
 */
export function AdminRail({
  sections,
  user,
  viewSite,
  navLabel,
  quickCreateHint,
  toggleLabel,
}: {
  sections: RailSection[];
  user: { email: string; roleLabel: string };
  viewSite: string;
  navLabel: string;
  quickCreateHint: string;
  toggleLabel: string;
}) {
  const { pathname, active } = useActiveSection(sections);
  const [open, setOpen] = React.useState(false);
  const initials = (user.email.split("@")[0] ?? "PIP").slice(0, 2).toUpperCase();

  const rail = (
    <>
      <Link
        href="/admin"
        aria-label={navLabel}
        title={navLabel}
        className="mt-3 grid h-9 place-items-center rounded-xl px-2 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <img
          src="/assets/logos/lnpip.svg"
          alt=""
          aria-hidden="true"
          width={54}
          height={42}
          className="h-3.5 w-auto select-none"
        />
      </Link>

      <div className="mt-3 flex flex-col items-center gap-1.5">
        <QuickCreate hint={quickCreateHint} />
      </div>

      <nav aria-label={navLabel} className="mt-4 flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto">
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
                "grid size-9 cursor-pointer place-items-center rounded-xl transition-colors duration-200",
                "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                isActive
                  ? "admin-tile-active text-white"
                  : "text-on-surface-variant hover:bg-on-surface/8 hover:text-white",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-1 pb-3">
        <Link
          href="/"
          title={viewSite}
          aria-label={viewSite}
          className="grid size-9 place-items-center rounded-xl text-on-surface-variant transition-colors hover:bg-on-surface/8 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
        <span
          className="grid size-8 place-items-center rounded-full bg-on-surface/10 text-[10px] font-medium text-white"
          title={`${user.email} · ${user.roleLabel}`}
        >
          {initials}
        </span>
        <Link
          href="/logout"
          title={user.roleLabel}
          aria-label={user.roleLabel}
          className="grid size-8 place-items-center rounded-xl text-on-surface-variant transition-colors hover:bg-on-surface/8 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
        <Link href="/" className="ml-auto rounded-full bg-on-surface/8 px-3 py-2 text-xs text-on-surface-variant">
          {viewSite}
        </Link>
      </div>

      <aside className="admin-rail hidden lg:flex" aria-label={navLabel}>
        {rail}
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label={toggleLabel}
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside className="admin-drawer relative z-10 m-2 flex max-h-[calc(100svh-1rem)] w-[17rem] flex-col overflow-hidden backdrop-blur-2xl backdrop-saturate-150">
            <div className="flex items-center justify-between px-4 pt-4">
              <img
                src="/assets/logos/lnpip.svg"
                alt=""
                aria-hidden="true"
                width={54}
                height={42}
                className="h-3.5 w-auto select-none"
              />
              <button
                type="button"
                aria-label={toggleLabel}
                onClick={() => setOpen(false)}
                className="grid size-8 place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3 min-h-0 flex-1 overflow-y-auto px-2.5 pb-4">
              {sections.map((section) => (
                <div key={section.key} className="mt-3 first:mt-0">
                  <p className="px-2.5 pb-1 text-[10px] font-medium tracking-[0.14em] text-on-surface-variant/70 uppercase">
                    {section.label}
                  </p>
                  <ul className="flex flex-col gap-0.5">
                    {(section.items.length ? section.items : [{ href: section.href, label: section.label }]).map(
                      (item) => {
                        const Icon = ICONS[section.key] ?? LayoutDashboard;
                        const isActive = pathMatches(item.href, pathname);
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setOpen(false)}
                              aria-current={isActive ? "page" : undefined}
                              className={cn(
                                "flex min-h-10 items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] transition-colors",
                                isActive
                                  ? "bg-on-surface/10 font-medium text-white"
                                  : "text-on-surface-variant hover:bg-on-surface/6 hover:text-white",
                              )}
                            >
                              <span className={cn("admin-tile size-7 rounded-lg", isActive && "admin-tile-active")}>
                                <Icon className="size-3.5" aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1 truncate">{item.label}</span>
                              {typeof item.count === "number" && item.count > 0 ? (
                                <span className="shrink-0 text-[11px] tabular-nums text-on-surface-variant">
                                  {item.count}
                                </span>
                              ) : null}
                            </Link>
                          </li>
                        );
                      },
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}

/**
 * Колонка внутренних разделов выбранной группы.
 *
 * Заголовок — название группы, ниже её страницы с подписями и счётчиками.
 * Так главные разделы живут иконками, а подробности — текстом.
 */
export function AdminSidebar({ sections }: { sections: RailSection[] }) {
  const { pathname, active } = useActiveSection(sections);
  // Колонка нужна только там, где у раздела есть внутренние страницы. Одиночный
  // раздел (обзор, заказы) отдаёт ширину списку и рабочей области.
  if (!active || active.items.length < 2) return null;
  const items = active.items;

  return (
    <aside className="admin-sidebar hidden lg:flex" aria-label={active.label}>
      <div className="flex items-center gap-2 px-4 pt-4">
        <h2 className="min-w-0 flex-1 truncate text-[13px] font-medium text-white">{active.label}</h2>
        <ChevronDown className="size-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />
      </div>

      <ul className="mt-2 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 pb-3">
        {items.map((item) => {
          const isActive = pathMatches(item.href, pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] transition-colors duration-200",
                  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  isActive
                    ? "bg-on-surface/8 font-medium text-white"
                    : "text-on-surface-variant hover:bg-on-surface/5 hover:text-white",
                )}
              >
                <span
                  className={cn("size-1.5 shrink-0 rounded-full", isActive ? "bg-[var(--admin-violet)]" : "bg-on-surface/20")}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {typeof item.count === "number" && item.count > 0 ? (
                  <span className="shrink-0 text-[11px] tabular-nums text-on-surface-variant">{item.count}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

/** Быстрое создание: меню над рельсом, как «перо» на референсе. */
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
        aria-label={hint}
        title={hint}
        onClick={() => setOpen((value) => !value)}
        className="grid size-9 cursor-pointer place-items-center rounded-xl bg-[var(--admin-violet)] text-white transition-opacity duration-200 hover:opacity-90 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="menu"
          className="admin-menu absolute top-0 left-[calc(100%+0.5rem)] z-50 w-44 p-1.5 backdrop-blur-2xl backdrop-saturate-150"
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
