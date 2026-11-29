"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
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

export interface RailGroup {
  label?: string;
  items: RailItem[];
}

const ICONS: Record<string, LucideIcon> = {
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

/**
 * Рельс навигации — левая панель окна, как в референсе.
 *
 * Сверху — лицо студии и быстрые действия, ниже — группы разделов с плитками
 * иконок и счётчиками. Активный раздел залит фиолетовым: это единственный
 * цветной элемент навигации, поэтому он читается сразу. На узких экранах
 * рельс уезжает в шторку под кнопкой «Меню».
 */
export function AdminRail({
  groups,
  user,
  viewSite,
  navLabel,
  quickCreateHint,
  toggleLabel,
}: {
  groups: RailGroup[];
  user: { email: string; roleLabel: string };
  viewSite: string;
  navLabel: string;
  quickCreateHint: string;
  toggleLabel: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const initials = (user.email.split("@")[0] ?? "PIP").slice(0, 2).toUpperCase();


  const body = (
    <>
      <div className="flex items-center gap-2 px-4 pt-4">
        <span className="admin-tile admin-tile-active" aria-hidden="true">
          <img src="/assets/logos/lnpip.svg" alt="" width={54} height={42} className="h-3.5 w-auto select-none" />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm font-medium text-white">{navLabel}</span>
          <span className="block truncate text-[11px] text-on-surface-variant">Plus In Plus</span>
        </span>
        <button
          type="button"
          aria-label={toggleLabel}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-on-surface-variant transition-colors duration-200 hover:bg-on-surface/10 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
          onClick={() => setOpen(false)}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex items-center gap-1.5 px-4">
        <span className="admin-tile" aria-hidden="true">
          <Bell className="size-4" />
        </span>
        <QuickCreate hint={quickCreateHint} />
      </div>

      <nav aria-label={navLabel} className="mt-4 min-h-0 flex-1 overflow-y-auto px-2.5 pb-3">
        {groups.map((group, index) => {
          const headingId = group.label ? `rail-group-${index}` : undefined;
          return (
            <div key={group.label ?? index} className={cn(index > 0 && "mt-3")}>
              {group.label ? (
                <p
                  id={headingId}
                  className="px-2.5 pb-1.5 text-[10px] font-medium tracking-[0.16em] text-on-surface-variant/70 uppercase"
                >
                  {group.label}
                </p>
              ) : null}
              <ul aria-labelledby={headingId} className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const Icon = ICONS[item.href] ?? LayoutDashboard;
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13px] transition-colors duration-200",
                          "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                          active
                            ? "bg-on-surface/10 font-medium text-white"
                            : "text-on-surface-variant hover:bg-on-surface/6 hover:text-white",
                        )}
                      >
                        <span className={cn("admin-tile size-7 rounded-lg", active && "admin-tile-active")}>
                          <Icon className="size-3.5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {typeof item.count === "number" && item.count > 0 ? (
                          <span className="shrink-0 rounded-full px-1.5 text-[11px] tabular-nums text-on-surface-variant">
                            {item.count}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="mt-auto px-2.5 pb-3">
        <Link
          href="/"
          className="flex min-h-9 items-center gap-2 rounded-xl px-2.5 text-[13px] text-on-surface-variant transition-colors duration-200 hover:bg-on-surface/6 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ExternalLink className="size-3.5" aria-hidden="true" />
          {viewSite}
        </Link>
        <div className="mt-2 flex items-center gap-2.5 rounded-2xl bg-on-surface/5 px-2.5 py-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-on-surface/10 text-[11px] font-medium text-white">
            {initials}
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[12px] text-white">{user.email.split("@")[0]}</span>
            <span className="block truncate text-[11px] text-on-surface-variant">{user.roleLabel}</span>
          </span>
          <Link
            href="/logout"
            aria-label={user.roleLabel}
            className="grid size-7 shrink-0 place-items-center rounded-full text-on-surface-variant transition-colors hover:bg-on-surface/10 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Мобильная полоса: рельс живёт в шторке. */}
      <div className="flex items-center gap-2 px-3 py-2 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-on-surface/8 px-3 py-2 text-xs text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Menu className="size-4" aria-hidden="true" />
          {navLabel}
        </button>
        <Link href="/" className="ml-auto rounded-full bg-on-surface/8 px-3 py-2 text-xs text-on-surface-variant">
          {viewSite}
        </Link>
      </div>

      <aside className="admin-rail hidden max-h-[calc(100svh-1.25rem)] lg:flex" aria-label={navLabel}>
        {body}
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label={toggleLabel}
            className="absolute inset-0 bg-black/70"
            onClick={() => setOpen(false)}
          />
          <aside className="admin-rail relative z-10 m-2 max-h-[calc(100svh-1rem)] w-[17rem]">{body}</aside>
        </div>
      ) : null}
    </>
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
    <div ref={rootRef} className="relative min-w-0 flex-1">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-xl bg-[var(--admin-violet)] px-3 text-left text-[13px] font-medium text-white transition-colors duration-200 hover:opacity-90 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Plus className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">{hint}</span>
        <ChevronDown className={cn("size-3.5 shrink-0 transition-transform duration-200", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open ? (
        <div role="menu" className="admin-sheet absolute top-[calc(100%+0.375rem)] left-0 z-50 w-full min-w-44 p-1.5">
          {QUICK_CREATE.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-on-surface-variant transition-colors hover:bg-on-surface/8 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
