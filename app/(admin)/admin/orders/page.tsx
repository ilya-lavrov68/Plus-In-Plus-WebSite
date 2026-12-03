import { AdminSubmit, AdminForm } from "@/components/admin/pending";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Mail, Phone, Receipt, RefreshCw, User } from "@/components/ui/icons";

import { AdminChip, AdminPageHeader, AdminStatus } from "@/components/admin/ui";
import { OrderTimeline } from "@/components/admin/orders/status-timeline";
import { AdminSheet } from "@/components/admin/shell/admin-sheet";
import { CopyTile } from "@/components/admin/shell/copy-tile";
import { OrderReply } from "@/components/admin/shell/order-reply";
import { entryInitials } from "@/components/admin/shell/initials";
import { ListColumn, type ListEntry, type ListTab } from "@/components/admin/shell/list-column";
import { adminLabels } from "@/components/admin/labels";
import { getOrders, getOrderStatusCounts, listOrderTimeline } from "@/lib/admin-queries";
import { listOrderMessages } from "@/lib/order-messages";
import { requireStaff } from "@/lib/admin-session";
import { ORDER_TRANSITIONS } from "@/lib/order-guards";
import { ORDER_STATUSES } from "@/lib/order-status";
import { getRequestLocale } from "@/lib/request-locale";

import { bulkOrderStatus, saveOrderReply, updateOrderStatus } from "./actions";

/**
 * Заказы в языке «тёмной почты»: слева список заявок, в центре — выбранная,
 * справа шторка со сменой статуса. Таблица больше не нужна: строки списка
 * сами показывают сумму и статус, а карточка заказа отдаёт детали.
 */
export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; order?: string; saved?: string; error?: string }>;
}) {
  const staff = await requireStaff();

  /*
   * Один загрузочный шаг: сессия уже есть, дальше локаль, параметры списка,
   * заказы, счётчики и переписка выбранного заказа уходят одновременно.
   * Фильтр зависит от параметра запроса, поэтому он читается внутри цепочки.
   */
  const ordersPromise = searchParams.then(({ status }) =>
    getOrders({
      limit: 50,
      status: typeof status === "string" && (ORDER_STATUSES as readonly string[]).includes(status) ? status : undefined,
    }),
  );
  const messagesPromise = searchParams.then(({ order }) => (order ? listOrderMessages(order) : null));

  const [locale, query, orders, counts, presetMessages] = await Promise.all([
    getRequestLocale(),
    searchParams,
    ordersPromise,
    getOrderStatusCounts(),
    messagesPromise,
  ]);
  const t = adminLabels(locale);
  const { order: orderParam, status } = query;
  const saved = query.saved === "1";
  const error = typeof query.error === "string" && query.error ? query.error : null;
  const filter =
    typeof status === "string" && (ORDER_STATUSES as readonly string[]).includes(status) ? status : undefined;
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
  const dateOnly = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", { dateStyle: "short" });
  const canEdit = Boolean(staff?.isAdmin);
  const statusLabel = (value: string) => t.statuses[value] ?? value;

  const selected = orders.find((item) => item.id === orderParam) ?? orders[0];
  // Переписка уже пришла вместе с заказом, если он выбран в ссылке. Для
  // заказа «по умолчанию» (первый в списке) её id известен только теперь.
  const messages = presetMessages ?? (selected ? await listOrderMessages(selected.id) : []);
  // История шагов: журнал активности по этому заказу, самый старый шаг первым.
  const timeline = selected ? await listOrderTimeline(selected.id) : [];

  // Адрес списка без выбранного заказа: к нему возвращаются формы шторки.
  const listHref = filter ? `/admin/orders?status=${filter}` : "/admin/orders";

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
    // Вторая строка карточки — то, что написал клиент: номер ушёл в плашку.
    snippet: item.description || `#${item.orderNumber}`,
    badge: money.format(item.total),
    initials: entryInitials(item.customer, item.email),
    href: `/admin/orders?order=${item.id}${filter ? `&status=${filter}` : ""}`,
    inset: {
      label: item.note ? t.orders.note : t.orders.orderNumber,
      text: item.note || `#${item.orderNumber}`,
    },
    tag: { label: statusLabel(item.status), tone: item.status === "paid" || item.status === "completed" ? "mint" : item.status === "cancelled" || item.status === "refunded" ? "soft" : "violet" },
  }));

  const totalOfStatuses = [...totalByStatus.entries()].reduce((sum, [, count]) => sum + count, 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:h-[var(--admin-viewport)] lg:flex-row lg:overflow-hidden">
      <ListColumn
        heading={t.nav.orders}
        searchPlaceholder={t.dashboard.table.search}
        tabs={tabs}
        activeTab={activeTab}
        entries={entries}
        activeId={selected?.id}
        emptyLabel={t.table.empty}
        collapseLabel={t.shell.collapseList}
        expandLabel={t.shell.expandList}
        bulk={
          canEdit
            ? {
                action: bulkOrderStatus,
                // Только переходы, которые правила разрешают из большинства
                // открытых статусов. «В работу» и «Выполнен» требуют оплаты,
                // поэтому пачкой они почти всегда пропускались бы.
                options: [
                  { value: "negotiating", label: t.orders.bulkTake },
                  { value: "cancelled", label: t.orders.bulkCancel },
                ],
                summary: t.orders.bulkSelected,
                clear: t.orders.bulkClear,
                busy: t.common.saving,
                selectLabel: t.orders.bulkSelect,
                hint: t.orders.bulkHint,
              }
            : undefined
        }
      />

      <div className="admin-sheet-split relative flex min-w-0 flex-1 flex-col xl:flex-row">
        <div className="admin-sheet-space min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          <AdminPageHeader
            title={selected ? `#${selected.orderNumber}` : t.orders.title}
            description={selected ? selected.customer || t.overview.emptyCustomer : t.orders.subtitle}
            actions={
              <>
                <Link
                  href={filter ? `/admin/orders?status=${filter}` : "/admin/orders"}
                  aria-label={t.overview.refresh}
                  title={t.overview.refresh}
                  className="grid size-9 place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant transition-colors hover:bg-on-surface/12 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/admin/orders"
                  aria-label={t.overview.allOrders}
                  title={t.overview.allOrders}
                  className="grid size-9 place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant transition-colors hover:bg-on-surface/12 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </>
            }
          />

          {!selected ? (
            <p className="mt-6 text-sm text-on-surface-variant">{t.table.empty}</p>
          ) : (
            <div className="mt-5 flex flex-col gap-3">
              {/* Сумма и статус — одна карточка: главное держится слева и не
                  уходит под выезжающую панель. */}
              <div className="admin-card flex flex-wrap items-end justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="admin-label">{t.table.total}</p>
                  <p className="mt-2 text-[2rem] leading-none font-medium tracking-[-0.03em] text-white tabular-nums">
                    {money.format(selected.total)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="admin-tag admin-tag-soft">{statusLabel(selected.status)}</span>
                    <span className="text-[11px] text-on-surface-variant">{dateTime.format(new Date(selected.createdAt))}</span>
                  </div>
                </div>
                <span className="text-[11px] text-on-surface-variant">
                  {filter ? statusLabel(filter) : `${t.orders.all}: ${totalOfStatuses}`}
                </span>
              </div>

              <div className="admin-card flex flex-col gap-3 p-4">
                <p className="admin-label mb-1">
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

              {/* История шагов: что уже произошло с заказом и кто это сделал. */}
              <OrderTimeline
                events={timeline}
                createdAt={selected.createdAt}
                currentStatus={selected.status}
                labels={{
                  created: t.orders.timelineCreated,
                  statusChanged: t.orders.timelineStatus,
                  replySaved: t.orders.timelineReply,
                  noteSaved: t.orders.noteSaved,
                  noActor: "",
                  empty: t.orders.timelineEmpty,
                  statusTitle: t.orders.timeline,
                  statuses: t.statuses,
                }}
                dateTime={dateTime}
                emptyLabel={t.orders.timelineEmpty}
              />

              {/* Запрос клиента: описание, срок и служебная заметка. Раньше на
                  этом месте стоял дубль фильтра — он уже есть в колонке списка. */}
              <div className="admin-card flex flex-col gap-2.5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="admin-label">{t.orders.request}</p>
                  <span className="text-[11px] text-on-surface-variant">
                    {t.orders.deadline}:{" "}
                    {selected.deadline ? dateOnly.format(new Date(selected.deadline)) : t.orders.noDeadline}
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-on-surface">
                  {selected.description || t.orders.noDescription}
                </p>
                {selected.note ? (
                  <p className="text-[11px] leading-relaxed text-on-surface-variant">{selected.note}</p>
                ) : null}
                <div className="mt-1 flex flex-wrap gap-1.5">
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
            badge={`#${selected.orderNumber.replace(/^PIP-\d{4}-/, "")}`}
            hint={selected.customer || t.overview.emptyCustomer}
            cancelLabel={t.orders.cancel}
            primaryLabel={canEdit ? t.table.save : undefined}
            busyLabel={t.common.saving}
            formId="order-status-form"
            quickActions={
              <>
                {selected.email ? (
                  <a href={`mailto:${selected.email}`} className="admin-quick" title={selected.email}>
                    <span className="admin-tile size-7 rounded-lg bg-on-surface/8" aria-hidden="true">
                      <Mail className="size-3.5" />
                    </span>
                    <span className="min-w-0 truncate">{t.orders.write}</span>
                  </a>
                ) : null}
                <CopyTile value={selected.orderNumber} label={t.orders.number} copiedLabel={t.orders.copied} />
                <Link href="/admin/orders" className="admin-quick" title={t.overview.allOrders}>
                  <span className="admin-tile size-7 rounded-lg bg-on-surface/8" aria-hidden="true">
                    <ArrowUpRight className="size-3.5" />
                  </span>
                  <span className="min-w-0 truncate">{t.nav.orders}</span>
                </Link>
              </>
            }
            footer={
              <Link href="/admin/orders" className="admin-btn admin-btn-ghost">
                {t.overview.allOrders}
              </Link>
            }
          >
            <div className="flex flex-col gap-3.5">
              {/* Отклик на сохранение: без него кнопка шторки выглядела немой. */}
              {saved ? <AdminStatus tone="success">{t.orders.statusSaved}</AdminStatus> : null}
              {error ? <AdminStatus tone="error">{error}</AdminStatus> : null}

              {canEdit ? (
                <AdminForm id="order-status-form" action={updateOrderStatus} className="flex flex-col gap-3.5">
                  <input type="hidden" name="orderId" value={selected.id} />
                  {/* Адрес списка: после сохранения человек остаётся в фильтре. */}
                  <input type="hidden" name="returnTo" value={listHref} />
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="admin-label" htmlFor="order-status">
                      {t.table.status}
                      <span className="relative mt-1.5 flex items-center">
                        {/* В списке только текущий статус и разрешённые шаги:
                            выбрать заведомо недопустимый переход нельзя, а
                            подсказка объясняет, куда заказ может пойти. */}
                        <select
                          id="order-status"
                          name="status"
                          defaultValue={selected.status}
                          className="admin-field h-10 appearance-none pr-8"
                        >
                          {[selected.status, ...(ORDER_TRANSITIONS[selected.status] ?? [])].map((value) => (
                            <option key={value} value={value}>
                              {statusLabel(value)}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-2.5 size-3.5 text-on-surface-variant"
                          aria-hidden="true"
                        />
                      </span>
                    </label>
                    <div className="min-w-0">
                      <span className="admin-label">{t.table.date}</span>
                      <p className="admin-field mt-1.5 flex h-10 items-center truncate text-white">
                        {dateOnly.format(new Date(selected.createdAt))}
                      </p>
                    </div>
                  </div>

                  {/* Поля карточки: то же лицо формы, что на референсе —
                      подпись над колодцем, значение внутри. */}
                  <label className="admin-label" htmlFor="order-customer">
                    {t.table.customer}
                    <input
                      id="order-customer"
                      readOnly
                      value={selected.customer || t.overview.emptyCustomer}
                      className="admin-field mt-1.5 h-10 text-white"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="min-w-0">
                      <span className="admin-label">{t.table.order}</span>
                      <p className="admin-field mt-1.5 flex h-10 items-center truncate font-mono text-[11px] text-white">
                        {selected.orderNumber}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <span className="admin-label">{t.table.total}</span>
                      <p className="admin-field mt-1.5 flex h-10 items-center truncate text-white tabular-nums">
                        {money.format(selected.total)}
                      </p>
                    </div>
                  </div>

                  <label className="admin-label" htmlFor="order-note">
                    {t.orders.note}
                    <textarea
                      id="order-note"
                      name="note"
                      defaultValue={selected.note}
                      rows={3}
                      placeholder={t.orders.notePlaceholder}
                      className="admin-field mt-1.5"
                    />
                  </label>

                  {/* Быстрые переходы: те же правила, что у сервера, поэтому
                      кнопка не может увести заказ в недопустимый статус. */}
                  <div className="flex flex-col gap-2">
                    <p className="admin-label">{t.orders.nextStep}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(ORDER_TRANSITIONS[selected.status] ?? []).length === 0 ? (
                        <span className="text-[11px] text-on-surface-variant">{t.orders.finalStatus}</span>
                      ) : null}
                      {(ORDER_TRANSITIONS[selected.status] ?? []).map((value) => (
                        <AdminSubmit
                          key={value}
                          idle={statusLabel(value)}
                          /* Своё имя поля: у формы уже есть `status` в селекте,
                             и при отправке кнопкой дубль перекрывал бы её значение. */
                          name="nextStatus"
                          value={value}
                          className="admin-btn admin-btn-ghost h-8 px-3 text-[11px]"
                        />
                      ))}
                    </div>
                  </div>
                </AdminForm>
              ) : (
                <div className="flex items-center gap-2">
                  <Phone className="size-3.5 text-on-surface-variant" aria-hidden="true" />
                  <p className="text-xs text-on-surface-variant">{t.overview.empty}</p>
                </div>
              )}


              <OrderReply
                action={saveOrderReply}
                orderId={selected.id}
                recipient={selected.email}
                defaultSubject={`${t.orders.replySubjectPrefix} ${selected.orderNumber}`}
                history={messages}
                locale={locale === "ru" ? "ru-RU" : "en-GB"}
                labels={{
                  title: t.orders.replyTitle,
                  to: t.orders.replyTo,
                  subject: t.orders.replySubject,
                  body: t.orders.replyBody,
                  open: t.orders.replyOpen,
                  save: t.orders.replySave,
                  saving: t.orders.replySaving,
                  placeholder: t.orders.replyPlaceholder,
                  history: t.orders.replySaved,
                  empty: t.orders.replyNoAddress,
                }}
              />

            </div>
          </AdminSheet>
        ) : null}
      </div>
    </div>
  );
}
