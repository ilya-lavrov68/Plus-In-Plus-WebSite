import Link from "next/link";
import { ArrowUpRight, ChevronDown, Mail, Phone, Receipt, User } from "lucide-react";

import { AdminChip, AdminPageHeader } from "@/components/admin/ui";
import { AdminSheet } from "@/components/admin/shell/admin-sheet";
import { ListColumn, type ListEntry, type ListTab } from "@/components/admin/shell/list-column";
import { adminLabels } from "@/components/admin/labels";
import { getOrders, getOrderStatusCounts } from "@/lib/admin-queries";
import { requireStaff } from "@/lib/admin-session";
import { ORDER_TRANSITIONS } from "@/lib/order-guards";
import { ORDER_STATUSES } from "@/lib/order-status";
import { getRequestLocale } from "@/lib/request-locale";

import { updateOrderStatus } from "./actions";

/**
 * Заказы в языке «тёмной почты»: слева список заявок, в центре — выбранная,
 * справа шторка со сменой статуса. Таблица больше не нужна: строки списка
 * сами показывают сумму и статус, а карточка заказа отдаёт детали.
 */
export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; order?: string }>;
}) {
  const staff = await requireStaff();
  const locale = await getRequestLocale();
  const t = adminLabels(locale);
  const { status, order: orderParam } = await searchParams;
  const filter = typeof status === "string" && (ORDER_STATUSES as readonly string[]).includes(status) ? status : undefined;

  const [orders, counts] = await Promise.all([getOrders({ limit: 50, status: filter }), getOrderStatusCounts()]);
  const totalByStatus = new Map(counts.map((item) => [item.status, item.count]));

  const money = new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  });
  const dateTime = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    dateStyle: "short",
    timeStyle: "short",
  });
  const canEdit = Boolean(staff?.isAdmin);
  const statusLabel = (value: string) => t.statuses[value] ?? value;

  const selected = orders.find((item) => item.id === orderParam) ?? orders[0];

  const tabs: ListTab[] = [
    { id: "all", label: t.dashboard.table.tabsAll, href: "/admin/orders" },
    { id: "queued", label: t.dashboard.table.tabsQueued, href: "/admin/orders?status=pending" },
    { id: "done", label: t.dashboard.table.tabsDone, href: "/admin/orders?status=completed" },
  ];
  const activeTab = filter === "pending" ? "queued" : filter === "completed" ? "done" : "all";

  const entries: ListEntry[] = orders.map((item) => ({
    id: item.id,
    title: item.customer || t.overview.emptyCustomer,
    meta: dateTime.format(new Date(item.createdAt)),
    snippet: `#${item.orderNumber.replace(/^PIP-\d{4}-/, "")}`,
    badge: money.format(item.total),
    href: `/admin/orders?order=${item.id}${filter ? `&status=${filter}` : ""}`,
    tag: { label: statusLabel(item.status), tone: item.status === "paid" || item.status === "completed" ? "mint" : item.status === "cancelled" || item.status === "refunded" ? "soft" : "violet" },
  }));

  const totalOfStatuses = [...totalByStatus.entries()].reduce((sum, [, count]) => sum + count, 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:h-[calc(100svh-1.25rem)] lg:flex-row lg:overflow-hidden">
      <ListColumn
        heading={t.nav.orders}
        searchPlaceholder={t.dashboard.table.search}
        tabs={tabs}
        activeTab={activeTab}
        entries={entries}
        activeId={selected?.id}
        emptyLabel={t.table.empty}
      />

      <div className="admin-sheet-split relative flex min-w-0 flex-1 flex-col">
        <div className="admin-sheet-space min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          <AdminPageHeader
            title={selected ? `#${selected.orderNumber}` : t.orders.title}
            description={selected ? selected.customer || t.overview.emptyCustomer : t.orders.subtitle}
            actions={
              <Link
                href="/admin/orders"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-on-surface/8 px-3.5 text-xs text-white transition-colors hover:bg-on-surface/14 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t.overview.allOrders}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />

          {!selected ? (
            <p className="mt-6 text-sm text-on-surface-variant">{t.table.empty}</p>
          ) : (
            <div className="mt-5 flex flex-col gap-3">
              {/* Крупные числа заказа: сумма и статус как в карточке письма. */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="admin-card p-4 sm:col-span-2">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-on-surface-variant uppercase">
                    {t.table.total}
                  </p>
                  <p className="mt-2 text-[2rem] leading-none font-medium tracking-[-0.03em] text-white tabular-nums">
                    {money.format(selected.total)}
                  </p>
                  <p className="mt-2 text-xs text-on-surface-variant">{dateTime.format(new Date(selected.createdAt))}</p>
                </div>
                <div className="admin-card flex flex-col justify-between gap-3 p-4">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-on-surface-variant uppercase">
                    {t.orders.statusOf}
                  </p>
                  <p className="text-[1.5rem] leading-none font-medium text-white">{statusLabel(selected.status)}</p>
                  <span className="admin-tag admin-tag-soft w-fit">
                    {filter ? statusLabel(filter) : `${t.orders.all}: ${totalOfStatuses}`}
                  </span>
                </div>
              </div>

              <div className="admin-card flex flex-col gap-3 p-4">
                <p className="font-mono text-[10px] tracking-[0.16em] text-on-surface-variant uppercase">
                  {t.table.customer}
                </p>
                <ul className="flex flex-col gap-2.5 text-sm">
                  <li className="flex items-center gap-2.5">
                    <span className="admin-tile size-7 rounded-lg text-on-surface-variant">
                      <User className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 truncate text-white">{selected.customer || t.overview.emptyCustomer}</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="admin-tile size-7 rounded-lg text-on-surface-variant">
                      <Mail className="size-3.5" aria-hidden="true" />
                    </span>
                    {selected.email ? (
                      <a href={`mailto:${selected.email}`} className="min-w-0 truncate text-on-surface-variant hover:text-white">
                        {selected.email}
                      </a>
                    ) : (
                      <span className="text-on-surface-variant">—</span>
                    )}
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="admin-tile size-7 rounded-lg text-on-surface-variant">
                      <Receipt className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-on-surface-variant">{selected.currency}</span>
                  </li>
                </ul>
              </div>

              {/* Переходы статуса берутся из правил жизненного цикла, а не
                  из вёрстки: подсказка совпадает с тем, что разрешит сервер. */}
              <div className="admin-card flex flex-col gap-2 p-4">
                <p className="font-mono text-[10px] tracking-[0.16em] text-on-surface-variant uppercase">
                  {t.orders.nextStep}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(ORDER_TRANSITIONS[selected.status] ?? []).length === 0 ? (
                    <AdminChip>{t.orders.finalStatus}</AdminChip>
                  ) : (
                    (ORDER_TRANSITIONS[selected.status] ?? []).map((value) => (
                      <AdminChip key={value}>{statusLabel(value)}</AdminChip>
                    ))
                  )}
                </div>
              </div>

              <div className="admin-card flex flex-col gap-2 p-4">
                <p className="font-mono text-[10px] tracking-[0.16em] text-on-surface-variant uppercase">
                  {t.orders.filter}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ORDER_STATUSES.filter((value) => totalByStatus.get(value)).map((value) => (
                    <Link key={value} href={`/admin/orders?status=${value}`}>
                      <AdminChip>{`${statusLabel(value)} · ${totalByStatus.get(value)}`}</AdminChip>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {selected ? (
          <AdminSheet
            title={t.orders.statusOf}
            hint={`#${selected.orderNumber}`}
            actions={
              <Link href="/admin/orders" className="text-xs text-on-surface-variant hover:text-white">
                {t.overview.allOrders}
              </Link>
            }
          >
            <div className="flex flex-col gap-4">
              <div className="admin-card p-3">
                <p className="text-[11px] text-on-surface-variant">{t.table.customer}</p>
                <p className="mt-1 truncate text-sm text-white">{selected.customer || t.overview.emptyCustomer}</p>
                <p className="mt-0.5 truncate text-[11px] text-on-surface-variant">{selected.email || "—"}</p>
              </div>

              {canEdit ? (
                <form action={updateOrderStatus} className="flex flex-col gap-3">
                  <input type="hidden" name="orderId" value={selected.id} />
                  <label className="flex flex-col gap-1.5 text-xs text-on-surface-variant" htmlFor="order-status">
                    {t.orders.statusOf}
                    <span className="relative flex items-center">
                      <select
                        id="order-status"
                        name="status"
                        defaultValue={selected.status}
                        className="admin-field h-10 appearance-none pr-8"
                      >
                        {ORDER_STATUSES.map((value) => (
                          <option key={value} value={value}>
                            {statusLabel(value)}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 size-3.5 text-on-surface-variant"
                        aria-hidden="true"
                      />
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-xs font-medium text-black transition-colors hover:bg-white/88 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    {t.table.save}
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <Phone className="size-3.5 text-on-surface-variant" aria-hidden="true" />
                  <p className="text-xs text-on-surface-variant">{t.overview.empty}</p>
                </div>
              )}

              {/* Быстрые переходы: те же правила, что у сервера, поэтому
                  кнопка не может увести заказ в недопустимый статус. */}
              <div className="flex flex-col gap-2">
                <p className="text-[11px] text-on-surface-variant">{t.orders.nextStep}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(ORDER_TRANSITIONS[selected.status] ?? []).length === 0 ? (
                    <span className="text-[11px] text-on-surface-variant">{t.orders.finalStatus}</span>
                  ) : null}
                  {(ORDER_TRANSITIONS[selected.status] ?? []).map((value) => (
                    <form key={value} action={updateOrderStatus}>
                      <input type="hidden" name="orderId" value={selected.id} />
                      <input type="hidden" name="status" value={value} />
                      <button
                        type="submit"
                        className="inline-flex h-8 cursor-pointer items-center rounded-full bg-on-surface/8 px-3 text-[11px] text-white transition-colors hover:bg-on-surface/14 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        {statusLabel(value)}
                      </button>
                    </form>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 pt-1">
                <span className="mb-2 block h-px w-full bg-on-surface/8" aria-hidden="true" />
                <p className="text-[11px] text-on-surface-variant">{t.table.date}</p>
                <p className="text-sm text-white">{dateTime.format(new Date(selected.createdAt))}</p>
              </div>
            </div>
          </AdminSheet>
        ) : null}
      </div>
    </div>
  );
}
