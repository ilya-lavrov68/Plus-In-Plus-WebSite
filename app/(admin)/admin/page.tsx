import Link from "next/link";
import { ArrowUpRight, RefreshCw, ShoppingCart } from "@/components/ui/icons";

import { AdminSheet } from "@/components/admin/shell/admin-sheet";
import { entryInitials } from "@/components/admin/shell/initials";
import { ListColumn, type ListEntry } from "@/components/admin/shell/list-column";

import { ChartAreaInteractive } from "@/components/admin/dashboard/chart-area-interactive";
import { DataTable, type DataTableRow } from "@/components/admin/dashboard/data-table";
import { SectionCards, type SectionCardMetric } from "@/components/admin/dashboard/section-cards";
import {
  CandlesSection,
  CategoriesSection,
  ChecksSection,
  FinanceSummaryStrip,
  PortfolioSection,
} from "@/components/admin/finance/sections";
import { adminLabels } from "@/components/admin/labels";
import { AdminPageHeader } from "@/components/admin/ui";
import { StageList } from "@/components/admin/stage-list";
import { SectionCard } from "@/components/admin/stat-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  getDailySeries,
  getDeviceSplit,
  getOrderStats,
  getTopPages,
  getTrafficSources,
  getTrafficSummary,
} from "@/lib/admin-analytics";
import { getActivity, getContentCounts, getOrderStatusCounts, getOrders, getRevenueSeries } from "@/lib/admin-queries";
import { requireStaff } from "@/lib/admin-session";
import { getRequestLocale } from "@/lib/request-locale";

/** Тренд метрики: направление дублируется словом и иконкой, а не только цветом. */
type Trend = { direction: "up" | "down" | "flat"; delta: string };

const DAY_MS = 24 * 60 * 60 * 1000;

/** Ключ дня для периодов: последние 7 дней против предыдущих 7. */
const dayKey = (offset: number) => new Date(Date.now() - offset * DAY_MS).toISOString().slice(0, 10);
const inRange = (date: string, fromOffset: number, toOffset: number) => date >= dayKey(fromOffset) && date <= dayKey(toOffset);

export default async function AdminOverviewPage() {
  /*
   * Сессия уже прочитана layout'ом и обёрнута в `cache()` — этот вызов ничего
   * не стоит. Дальше один загрузочный шаг: локаль и все запросы страницы уходят
   * одновременно, а не по очереди, как раньше.
   */
  const staff = await requireStaff();
  const isAdmin = Boolean(staff?.isAdmin);

  const [locale, orderStats, traffic, daily, topPages, sources, devices, recentOrders, counts, revenue, activity, statusCounts] =
    await Promise.all([
      getRequestLocale(),
      getOrderStats(),
      isAdmin ? getTrafficSummary(30) : null,
      isAdmin ? getDailySeries(30) : null,
      isAdmin ? getTopPages(30, 6) : null,
      isAdmin ? getTrafficSources(30) : null,
      isAdmin ? getDeviceSplit(30) : null,
      // Дашборд показывает свежую выручку/заказы: 25 строк достаточно, а
      // 200 строк раздували RSC-ответ и HTML страницы обзора.
      getOrders({ limit: 25 }),
      isAdmin ? getContentCounts() : null,
      getRevenueSeries(30),
      isAdmin ? getActivity(6) : null,
      getOrderStatusCounts(),
    ]);

  const t = adminLabels(locale);

  const money = new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  });
  const number = new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-GB");
  // Короткая запись для плитки KPI: «2,6 млн ₽» читается с одного взгляда,
  // полная сумма живёт в таблицах и финансовых секциях.
  const moneyShort = new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    style: "currency",
    currency: "RUB",
    notation: "compact",
    maximumFractionDigits: 1,
  });
  const dayLabel = (iso: string) => {
    const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
    return Number.isNaN(date.getTime())
      ? iso.slice(5)
      : date.toLocaleDateString(locale === "ru" ? "ru-RU" : "en-GB", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
  };
  const duration = (seconds: number) => {
    const total = Math.max(0, Math.round(seconds));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  };
  const statusLabel = (status: string) => t.statuses[status] ?? status;
  // Метка статуса для карточки списка: цвет только у «нового» и «оплаченного».
  const statusTag = (status: string): ListEntry["tag"] => {
    if (status === "paid" || status === "completed") return { label: statusLabel(status), tone: "mint" };
    if (status === "pending" || status === "quote_requested") return { label: statusLabel(status), tone: "lime" };
    if (status === "in_progress") return { label: statusLabel(status), tone: "violet" };
    return { label: statusLabel(status), tone: "soft" };
  };

  const trend = (current: number, previous: number): Trend => {
    if (previous > 0) {
      const change = ((current - previous) / previous) * 100;
      if (Math.abs(change) < 0.5) return { direction: "flat", delta: "0%" };
      return {
        direction: change > 0 ? "up" : "down",
        delta: `${change > 0 ? "+" : "−"}${Math.abs(Math.round(change))}%`,
      };
    }
    return current === 0 ? { direction: "flat", delta: "0%" } : { direction: "up", delta: t.dashboard.trend.fresh };
  };

  const sumRevenue = (from: number, to: number) =>
    revenue.filter((point) => inRange(point.date, from, to)).reduce((sum, point) => sum + point.revenue, 0);
  const sumOrders = (from: number, to: number) =>
    revenue.filter((point) => inRange(point.date, from, to)).reduce((sum, point) => sum + point.orders, 0);

  const revenue30 = sumRevenue(0, 30);
  const orders30 = sumOrders(0, 30);
  const revenueWeek = sumRevenue(0, 7);
  const revenuePrevWeek = sumRevenue(7, 14);
  const ordersWeek = sumOrders(0, 7);
  const ordersPrevWeek = sumOrders(7, 14);
  const averageCheck = orders30 > 0 ? Math.round(revenue30 / orders30) : 0;
  const averageWeek = ordersWeek > 0 ? revenueWeek / ordersWeek : 0;
  const averagePrevWeek = ordersPrevWeek > 0 ? revenuePrevWeek / ordersPrevWeek : 0;

  const trendHint = `${t.dashboard.trend.week} ${t.dashboard.trend.vsPrev}`;

  const cards: SectionCardMetric[] = [
    {
      label: t.overview.revenue,
      value: moneyShort.format(revenue30 || orderStats.revenue),
      ...trend(revenueWeek, revenuePrevWeek),
      hint: trendHint,
      footer: `${t.dashboard.trend.period} · ${t.overview.revenueHint}`,
      spark: revenue.map((point) => point.revenue),
    },
    {
      label: t.overview.paidOrders,
      value: number.format(orders30 || orderStats.paidCount),
      ...trend(ordersWeek, ordersPrevWeek),
      hint: trendHint,
      footer: `${t.dashboard.trend.period} · ${t.overview.paidHint}`,
      spark: revenue.map((point) => point.orders),
    },
    {
      label: t.overview.average,
      value: moneyShort.format(averageCheck || orderStats.averageOrder),
      ...trend(averageWeek, averagePrevWeek),
      hint: trendHint,
      footer: t.dashboard.trend.period,
    },
    {
      label: t.overview.queue,
      value: number.format(orderStats.queue),
      direction: "flat",
      delta: t.dashboard.trend.period,
      hint: t.overview.queueHint,
      footer: t.overview.statusHint,
    },
  ];

  if (isAdmin && traffic) {
    const viewsWeek = daily?.filter((point) => inRange(point.date, 0, 7)).reduce((sum, point) => sum + point.views, 0) ?? 0;
    const viewsPrevWeek = daily?.filter((point) => inRange(point.date, 7, 14)).reduce((sum, point) => sum + point.views, 0) ?? 0;
    const visitorsWeek = daily?.filter((point) => inRange(point.date, 0, 7)).reduce((sum, point) => sum + point.visitors, 0) ?? 0;
    const visitorsPrevWeek = daily?.filter((point) => inRange(point.date, 7, 14)).reduce((sum, point) => sum + point.visitors, 0) ?? 0;

    cards.push(
      {
        label: t.overview.views,
        value: number.format(traffic.views),
        ...trend(viewsWeek, viewsPrevWeek),
        hint: trendHint,
        footer: t.dashboard.trend.period,
      },
      {
        label: t.overview.visitors,
        value: number.format(traffic.visitors),
        ...trend(visitorsWeek, visitorsPrevWeek),
        hint: trendHint,
        footer: t.dashboard.trend.period,
      },
      {
        label: t.overview.avgTime,
        value: duration(traffic.avgSeconds),
        direction: "flat",
        delta: `${number.format(traffic.sessions)}`,
        hint: t.dashboard.trend.period,
        footer: t.overview.trafficHint,
      },
      {
        label: t.overview.contentTitle,
        value: counts ? `${number.format(counts.services)} / ${number.format(counts.posts)}` : "—",
        direction: "flat",
        delta: `${number.format(counts?.products ?? 0)}`,
        hint: `${t.nav.services} / ${t.nav.posts}`,
        footer: `${t.nav.products}: ${number.format(counts?.products ?? 0)}`,
      },
    );
  }

  const tableRows: DataTableRow[] = recentOrders.map((order) => ({
    id: order.id,
    order: order.orderNumber,
    customer: order.customer || "—",
    email: order.email || "",
    status: order.status,
    statusLabel: statusLabel(order.status),
    total: money.format(order.total),
    date: order.createdAt.slice(0, 10),
  }));

  // Колонка-список: последние заявки как письма — заголовок, время, суть.
  const listEntries: ListEntry[] = recentOrders.slice(0, 14).map((order) => ({
    id: order.id,
    title: `${order.customer || t.overview.emptyCustomer}`,
    meta: dayLabel(order.createdAt),
    snippet: `#${order.orderNumber.replace(/^PIP-\d{4}-/, "")}`,
    badge: money.format(order.total),
    initials: entryInitials(order.customer, order.email),
    href: `/admin/orders?order=${order.id}`,
    tag: statusTag(order.status),
  }));

  /*
   * Финансовые блоки грузятся вместе со страницей, а не стримятся по одному.
   * Раньше каждый блок ждал своих данных за собственной Suspense-обёрткой, и
   * дашборд собирался на глазах: сначала KPI, потом сводка, потом графики.
   * Один `Promise.all` отдаёт всё за раз — страница приходит целой, а ожидание
   * закрывает скелетон (`loading.tsx`).
   */
  const [financeSummary, financeCandles, financePortfolio, financeChecks, financeCategories] =
    await Promise.all([
      FinanceSummaryStrip({ labels: t.finance, locale }),
      CandlesSection({ labels: t.finance, locale }),
      PortfolioSection({ labels: t.finance, locale, className: "xl:col-span-2" }),
      ChecksSection({ labels: t.finance, locale }),
      CategoriesSection({ labels: t.finance, locale }),
    ]);

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:h-[var(--admin-viewport)] lg:flex-row lg:overflow-hidden">
      <ListColumn
        heading={t.overview.inboxTitle}
        searchPlaceholder={t.dashboard.table.search}
        tabs={[
          { id: "all", label: t.dashboard.table.tabsAll, href: "/admin" },
          { id: "queued", label: t.dashboard.table.tabsQueued, href: "/admin/orders?status=pending" },
          { id: "done", label: t.dashboard.table.tabsDone, href: "/admin/orders?status=completed" },
        ]}
        activeTab="all"
        entries={listEntries}
        activeId={listEntries[0]?.id}
        emptyLabel={t.overview.empty}
        collapseLabel={t.shell.collapseList}
        expandLabel={t.shell.expandList}
        /*
         * На телефоне пустая колонка «Входящие» занимала первый экран и
         * отодвигала обзор: без записей ей там нечего показывать.
         */
        className={listEntries.length === 0 ? "max-lg:hidden" : undefined}
      />

      <div className="admin-sheet-split relative flex min-w-0 flex-1 flex-col xl:flex-row">
        <div className="@container/main admin-sheet-space min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          <AdminPageHeader
            title={t.overview.title}
            description={t.overview.subtitle}
            actions={
              <div className="flex items-center gap-1.5">
                <Link
                  href="/admin/orders"
                  aria-label={t.nav.orders}
                  className="grid size-9 place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant transition-colors hover:bg-on-surface/12 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <ShoppingCart className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/admin"
                  aria-label={t.overview.refresh}
                  className="grid size-9 place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant transition-colors hover:bg-on-surface/12 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                </Link>
              </div>
            }
          />

          <div className="mt-5 flex flex-col gap-4">
          <SectionCards cards={cards.slice(0, 4)} />
          {isAdmin && daily ? (
            <ChartAreaInteractive
              data={daily.map((point) => ({
                date: point.date,
                label: dayLabel(point.date),
                views: point.views,
                visitors: point.visitors,
              }))}
              labels={{
                title: t.dashboard.chart.title,
                description: t.dashboard.chart.description,
                range: t.dashboard.chart.range,
                primary: t.dashboard.chart.views,
                secondary: t.dashboard.chart.visitors,
                total: t.dashboard.chart.period,
                empty: t.dashboard.chart.empty,
                ranges: [
                  { days: 30, label: t.dashboard.chart.range30 },
                  { days: 14, label: t.dashboard.chart.range14 },
                  { days: 7, label: t.dashboard.chart.range7 },
                ],
              }}
            />
          ) : null}
          {cards.length > 4 ? <SectionCards cards={cards.slice(4)} /> : null}

      {financeSummary}

      {financeCandles}

      <div className="grid gap-4 xl:grid-cols-3">
        {financePortfolio}
        {financeChecks}
      </div>

      <DataTable
        rows={tableRows}
        moneyColumnHint={t.dashboard.table.moneyHint}
        labels={{
          title: t.dashboard.table.title,
          description: t.dashboard.table.description,
          tabs: {
            all: t.dashboard.table.tabsAll,
            queued: t.dashboard.table.tabsQueued,
            done: t.dashboard.table.tabsDone,
          },
          search: t.dashboard.table.search,
          columns: t.dashboard.table.columns,
          selected: t.dashboard.table.selected,
          empty: t.dashboard.table.empty,
          drag: t.dashboard.table.drag,
          prev: t.dashboard.table.prev,
          next: t.dashboard.table.next,
          page: t.dashboard.table.page,
          of: t.dashboard.table.of,
          rows: t.dashboard.table.rows,
          reset: t.dashboard.table.reset,
          open: t.dashboard.table.open,
          statusFilter: t.dashboard.table.statusFilter,
          columnLabels: t.dashboard.table.columnLabels,
        }}
      />

      {financeCategories}

      {isAdmin ? (
        <div className="grid gap-4 xl:grid-cols-3">
          <SectionCard
            className="xl:col-span-2"
            title={t.overview.topPagesTitle}
            action={
              <Link
                href="/admin/orders"
                className="whitespace-nowrap text-xs text-on-surface-variant underline-offset-4 hover:text-on-surface hover:underline"
              >
                {t.overview.allOrders}
              </Link>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.table.title}</TableHead>
                  <TableHead className="text-right">{t.overview.views}</TableHead>
                  <TableHead className="text-right">{t.overview.visitors}</TableHead>
                  <TableHead className="text-right">{t.overview.avgTime}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!topPages || topPages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-on-surface-variant">
                      {t.overview.empty}
                    </TableCell>
                  </TableRow>
                ) : (
                  topPages.map((page) => (
                    <TableRow key={page.path}>
                      <TableCell className="max-w-[320px] truncate">{page.path}</TableCell>
                      <TableCell className="text-right tabular-nums">{number.format(page.views)}</TableCell>
                      <TableCell className="text-right tabular-nums">{number.format(page.visitors)}</TableCell>
                      <TableCell className="text-right tabular-nums">{duration(page.avgSeconds)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </SectionCard>

          <SectionCard title={t.overview.activityTitle}>
            {!activity || activity.length === 0 ? (
              <p className="text-sm text-on-surface-variant">{t.overview.empty}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {activity.map((entry) => (
                  <li key={entry.id} className="pb-3 last:pb-0">
                    <p className="text-sm">{entry.title}</p>
                    <p className="mt-1 text-xs text-on-surface-variant">
                      {entry.action} · {entry.entityType} · {entry.createdAt.slice(0, 10)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      ) : null}
          </div>
        </div>

        {/* Шторка справа: этапы, источники и устройства одним взглядом. */}
        {/*
          Сводка по статусам — справочная панель, а не редактор: на широком
          экране она закрыта и не отнимает 20.5rem у обзора, открывается
          кнопкой в углу. Открытая панель оставляет место и на телефоне.
        */}
        <AdminSheet
          defaultOpen={false}
          title={t.overview.statusTitle}
          hint={t.overview.statusHint}
          footer={
            <Link href="/admin/orders" className="admin-btn admin-btn-ghost">
              {t.overview.allOrders}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          <div className="flex flex-col gap-5">
            {/*
              Пока заказов нет, три списка подряд показывали одно и то же «Пока
              нет данных». В этом случае шторка объясняет, что здесь появится.
            */}
            {statusCounts.every((item) => item.count === 0) &&
            (sources?.length ?? 0) === 0 &&
            (devices?.length ?? 0) === 0 ? (
              <p className="max-w-[34ch] text-sm leading-relaxed text-on-surface-variant">
                {t.overview.statusEmptyHint}
              </p>
            ) : (
              <>
            <StageList
              items={statusCounts
                .filter((item) => item.count > 0)
                .map((item) => ({ label: statusLabel(item.status), value: item.count }))}
              emptyLabel={t.overview.empty}
              formatValue={(value) => number.format(value)}
            />

            {isAdmin && sources ? (
              <div className="flex flex-col gap-2.5">
                <p className="admin-label">
                  {t.overview.sourcesTitle}
                </p>
                <StageList
                  items={sources.slice(0, 5).map((item) => ({ label: item.name || "direct", value: item.views }))}
                  emptyLabel={t.overview.empty}
                  formatValue={(value) => number.format(value)}
                />
              </div>
            ) : null}

            {isAdmin && devices ? (
              <div className="flex flex-col gap-2.5">
                <p className="admin-label">
                  {t.overview.devicesTitle}
                </p>
                <StageList
                  items={devices.map((item) => ({ label: item.device || "unknown", value: item.views }))}
                  emptyLabel={t.overview.empty}
                  formatValue={(value) => number.format(value)}
                />
              </div>
            ) : null}
              </>
            )}

          </div>
        </AdminSheet>
      </div>
    </div>
  );
}
