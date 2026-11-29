"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

export interface AdminHeaderSection {
  href: string;
  label: string;
}

/**
 * Шапка рабочей области — стеклянная рейка с пилюлями разделов.
 *
 * Рейка не приклеена к краю: она стоит на отступе, как панель на планшете, и
 * отделена от контента воздухом, а не линией. Пилюли дублируют навигацию
 * панели — это осознанно: частые переходы удобнее делать сверху, когда
 * панель свёрнута; активная пилюля залита светом, остальные — прозрачные.
 */
export function AdminHeader({
  sections,
  viewSite,
  toggleLabel,
}: {
  sections: AdminHeaderSection[];
  viewSite: string;
  toggleLabel: string;
}) {
  const pathname = usePathname();
  const isCurrent = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const current = sections.filter((section) => isCurrent(section.href)).sort((a, b) => b.href.length - a.href.length)[0] ?? sections[0];

  return (
    <header className="sticky top-0 z-30 shrink-0 px-3 pt-3 sm:px-5 lg:px-6">
      <div className="admin-glass-strong admin-hairline flex flex-col gap-2 rounded-2xl px-3 py-2.5 sm:px-4">
        <div className="flex items-center gap-2.5">
          <SidebarTrigger className="-ml-0.5" label={toggleLabel} />
          <span className="min-w-0 truncate text-sm font-medium text-on-surface" aria-current="page">
            {current?.label}
          </span>
          <Link
            href="/"
            className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-on-surface/6 px-3 py-1.5 text-xs text-on-surface-variant transition-colors duration-200 hover:bg-on-surface/10 hover:text-on-surface focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {viewSite}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label={current?.label} className="-mx-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ul className="flex w-max items-center gap-1">
            {sections.map((section) => {
              const active = isCurrent(section.href);
              return (
                <li key={section.href}>
                  <Link
                    href={section.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-8 items-center rounded-full px-3 text-xs whitespace-nowrap transition-colors duration-200",
                      "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      active
                        ? "bg-on-surface/14 font-medium text-on-surface"
                        : "text-on-surface-variant hover:bg-on-surface/8 hover:text-on-surface",
                    )}
                  >
                    {section.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
