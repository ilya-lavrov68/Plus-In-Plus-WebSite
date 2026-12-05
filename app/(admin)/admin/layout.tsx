import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";

import { AdminRail, type RailSection } from "@/components/admin/shell/admin-rail";
import { AdminCommandMenu } from "@/components/admin/shell/command-menu";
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

  // Два уровня навигации: иконный рельс — главные разделы, колонка рядом —
  // их страницы. Так рельс остаётся узким, а подписи не теряются.
  const sections: RailSection[] = [
    {
      key: "overview",
      label: t.nav.overview,
      href: "/admin",
      items: [],
    },
    {
      key: "orders",
      label: t.nav.orders,
      href: "/admin/orders",
      // Внутренних разделов у заказов нет: фильтры живут сегментами над списком,
      // поэтому колонка с подписями здесь не нужна и не отнимает ширину.
      items: [],
    },
    {
      key: "inquiries",
      label: t.nav.inquiries,
      href: "/admin/inquiries",
      // Обращения — плоская очередь: фильтров нет, колонка подписей не нужна.
      items: [],
    },
    {
      key: "tasks",
      label: t.nav.tasks,
      href: "/admin/tasks",
      items: [
        { href: "/admin/tasks", label: t.tasks.calendar },
        { href: "/admin/tasks?board=1", label: t.tasks.board },
        { href: "/admin/tasks?view=done", label: t.tasks.done },
      ],
    },
    {
      key: "catalog",
      label: t.shell.groups.catalog,
      href: "/admin/services",
      items: [
        { href: "/admin/services", label: t.nav.services },
        ...(staff.isAdmin ? [{ href: "/admin/studio-products", label: t.nav.studioProducts }] : []),
        { href: "/admin/products", label: t.nav.products },
      ],
    },
    {
      key: "content",
      label: t.shell.groups.content,
      href: "/admin/posts",
      items: [
        { href: "/admin/posts", label: t.nav.posts },
        ...(staff.isAdmin ? [{ href: "/admin/story", label: t.nav.story }] : []),
        ...(staff.isAdmin ? [{ href: "/admin/media", label: t.nav.media }] : []),
      ],
    },
    {
      key: "system",
      label: t.shell.groups.system,
      href: staff.isFounder ? "/admin/settings" : staff.isAdmin ? "/admin/accounts" : "/admin/activity",
      items: [
        ...(staff.isAdmin ? [{ href: "/admin/accounts", label: t.nav.accounts }] : []),
        ...(staff.isAdmin ? [{ href: "/admin/activity", label: t.nav.activity }] : []),
        ...(staff.isFounder ? [{ href: "/admin/settings", label: t.nav.settings }] : []),
      ],
    },
  ].filter((section) => section.items.length > 0 || section.key === "overview" || section.key === "orders" || section.key === "inquiries");

  /**
   * Записи командной палитры.
   *
   * Источник тот же, что у сайдбара: разделы и их страницы. Отдельного списка
   * адресов нет — иначе палитра и навигация разошлись бы при первой правке.
   * Сверху — переходы по разделам, ниже — их страницы, в конце — создание.
   */
  const commandEntries = [
    ...sections
      .filter((section) => section.items.length > 0 && section.href !== section.items[0]?.href)
      .map((section) => ({
        href: section.href,
        label: section.label,
        group: t.shell.searchJump,
      })),
    ...sections.flatMap((section) =>
      section.items.map((item) => ({
        href: item.href,
        label: item.label,
        group: t.shell.searchJump,
        hint: section.label,
      })),
    ),
    ...(staff.isAdmin
      ? [
          { href: "/admin/tasks", label: t.tasks.newTask, group: t.shell.searchCreate },
          { href: "/admin/services?service=new", label: t.shell.newService, group: t.shell.searchCreate },
          { href: "/admin/products?product=new", label: t.shell.newProduct, group: t.shell.searchCreate },
          { href: "/admin/posts?post=new", label: t.shell.newPost, group: t.shell.searchCreate },
        ]
      : []),
  ]
    /*
     * Один адрес — одна строка. Раздел с единственной страницей попадал в
     * палитру дважды (как переход в раздел и как его страница), и React
     * ругался на повторяющийся ключ, а Enter открывал одну и ту же запись
     * под двумя подписями.
     */
    .filter(
      (entry, index, all) => all.findIndex((other) => other.href === entry.href) === index,
    );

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
          <Providers smoothScroll={false}>
            <ChunkRecovery />
            <a
              href="#admin-main"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-black"
            >
              {t.shell.skip}
            </a>
            <AdminCommandMenu
              entries={commandEntries}
              label={t.shell.searchLabel}
              placeholder={t.shell.searchPlaceholder}
              emptyLabel={t.shell.searchEmpty}
              createGroup={t.shell.searchCreate}
            />
            <div className="admin-shell flex-col lg:flex-row">
              <AdminRail
                sections={sections}
                user={{ email: staff.email, roleLabel: t.roles[staff.role] ?? staff.role }}
                viewSite={t.shell.viewSite}
                navLabel={t.shell.title}
                quickCreateHint={t.shell.quickCreate}
                toggleLabel={t.shell.toggle}
                collapseLabel={t.shell.collapse}
                searchLabel={t.shell.search}
              />
              <main
                id="admin-main"
                className="admin-workspace min-h-[var(--admin-viewport)] flex-1"
                data-lenis-prevent=""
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
