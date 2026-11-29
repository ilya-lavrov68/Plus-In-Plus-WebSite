import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";

import { AdminRail, type RailGroup } from "@/components/admin/shell/admin-rail";
import { getOrderStatusCounts } from "@/lib/admin-queries";
import { adminLabels } from "@/components/admin/labels";
import { ChunkRecovery } from "@/components/site/chunk-recovery";
import { Providers } from "@/app/providers";
import { requireStaff } from "@/lib/admin-session";
import { getClientMessages } from "@/i18n-catalog";
import { getRequestLocale } from "@/lib/request-locale";

import "@/styles/globals.css";

// Панель читает cookies сессии на каждом запросе: статический рендер ей не подходит.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Plus In Plus — Админ",
  robots: { index: false, follow: false },
  // Вкладка админки узнаётся по знаку, а не по тексту.
  icons: {
    icon: "/assets/logos/lnpip.svg",
    shortcut: "/assets/logos/lnpip.svg",
    apple: "/assets/logos/lnpip.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // proxy.ts уже закрывает /admin, здесь — вторая проверка на уровне страницы.
  const staff = await requireStaff();
  if (!staff) redirect("/login?next=/admin");

  const locale = await getRequestLocale();
  const t = adminLabels(locale);

  // Разделы сгруппированы: десять ссылок подряд читаются как список, а не как панель.
  const groups: RailGroup[] = [
    {
      label: t.shell.groups.main,
      items: [
        { href: "/admin", label: t.nav.overview },
        { href: "/admin/orders", label: t.nav.orders },
      ],
    },
    {
      label: t.shell.groups.catalog,
      items: [
        { href: "/admin/services", label: t.nav.services },
        ...(staff.isAdmin ? [{ href: "/admin/studio-products", label: t.nav.studioProducts }] : []),
        { href: "/admin/products", label: t.nav.products },
      ],
    },
    {
      label: t.shell.groups.content,
      items: [
        { href: "/admin/posts", label: t.nav.posts },
        ...(staff.isAdmin ? [{ href: "/admin/story", label: t.nav.story }] : []),
        ...(staff.isAdmin ? [{ href: "/admin/media", label: t.nav.media }] : []),
      ],
    },
    {
      label: t.shell.groups.system,
      items: [
        ...(staff.isAdmin ? [{ href: "/admin/accounts", label: t.nav.accounts }] : []),
        ...(staff.isAdmin ? [{ href: "/admin/activity", label: t.nav.activity }] : []),
        ...(staff.isFounder ? [{ href: "/admin/settings", label: t.nav.settings }] : []),
      ],
    },
  ].filter((group) => group.items.length > 0);

  // Счётчик очереди в рельсе: те же статусы, что считает обзор.
  const queueStatuses = new Set(["pending", "quote_requested", "negotiating"]);
  const statusCounts = await getOrderStatusCounts();
  const queue = statusCounts
    .filter((item) => queueStatuses.has(item.status))
    .reduce((sum, item) => sum + item.count, 0);
  const withCounts = groups.map((group) => ({
    ...group,
    items: group.items.map((item) =>
      item.href === "/admin/orders" && queue > 0 ? { ...item, count: queue } : item,
    ),
  }));

  return (
    <html lang={locale} data-locale={locale} className="dark" data-scroll-behavior="smooth">
      <head>
        <link rel="preload" href="/assets/fonts/geist-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link
          rel="preload"
          href="/assets/fonts/google-sans-flex-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="admin-md min-h-screen bg-surface text-on-surface antialiased">
        <NextIntlClientProvider locale={locale} messages={getClientMessages(locale, "admin")}>
          <Providers>
            <ChunkRecovery />
            <a
              href="#admin-main"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-black"
            >
              {t.shell.skip}
            </a>
            <div className="admin-shell flex-col lg:flex-row">
              <AdminRail
                groups={withCounts}
                user={{ email: staff.email, roleLabel: t.roles[staff.role] ?? staff.role }}
                viewSite={t.shell.viewSite}
                navLabel={t.shell.title}
                quickCreateHint={t.shell.quickCreate}
                toggleLabel={t.shell.toggle}
              />
              <main
                id="admin-main"
                className="admin-workspace min-h-[calc(100svh-1.25rem)] flex-1"
              >
                {children}
              </main>
            </div>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
