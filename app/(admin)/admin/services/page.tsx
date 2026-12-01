import Link from "next/link";

import { adminLabels } from "@/components/admin/labels";
import { ServiceForm, type ServiceFormRow } from "@/components/admin/services/service-form";
import { AdminSheet } from "@/components/admin/shell/admin-sheet";
import { AdminTableEmpty } from "@/components/admin/shell/empty-state";
import { TablePager, TableSearch, TableTabs } from "@/components/admin/shell/table-tools";
import { AdminChip, AdminPageHeader, AdminStatus, adminFilledButtonClass } from "@/components/admin/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getServices } from "@/lib/admin-queries";
import { requireStaff } from "@/lib/admin-session";
import { row } from "@/lib/db";
import { getRequestLocale } from "@/lib/request-locale";

import { createService, saveService } from "./actions";

/**
 * Услуги: серверная таблица плюс шторка правки.
 *
 * Поиск, фильтр и страница приходят из адреса (`?q=&status=&page=`), правка
 * открывается поверх списка (`?service=<id>`, `?service=new`). Отдельных
 * страниц у формы больше нет: после сохранения человек остаётся в выборке.
 */
export default async function AdminServicesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    page?: string;
    service?: string;
    saved?: string;
    error?: string;
  }>;
}) {
  const tablePromise = searchParams.then(async (params) => {
    const q = typeof params.q === "string" ? params.q : "";
    const status = typeof params.status === "string" ? params.status : "all";
    const page = Number.parseInt(String(params.page ?? "1"), 10) || 1;
    const sheet = typeof params.service === "string" && params.service ? params.service : null;
    const isNew = sheet === "new";

    const [slice, editing] = await Promise.all([
      getServices({ search: q, status, page }),
      sheet && !isNew
        ? row<{
            id: string;
            title: string;
            slug: string;
            category: string;
            price_type: string;
            base_price: number;
            sort_order: number;
            short_desc: string;
            full_desc: string;
            is_published: number;
            is_active: number;
            cover_image: string | null;
          }>(
            `select id, title, slug, category, price_type, base_price, sort_order,
                    short_desc, full_desc, is_published, is_active, cover_image
             from services where id = ?`,
            [sheet],
          )
        : Promise.resolve(null),
    ]);

    return {
      q,
      status,
      slice,
      sheet,
      isNew,
      editing: editing
        ? ({
            id: editing.id,
            title: editing.title,
            slug: editing.slug,
            category: editing.category,
            priceType: editing.price_type,
            basePrice: Number(editing.base_price),
            sortOrder: Number(editing.sort_order),
            shortDesc: editing.short_desc,
            fullDesc: editing.full_desc,
            published: Boolean(editing.is_published),
            active: Boolean(editing.is_active),
            coverImage: editing.cover_image,
          } satisfies ServiceFormRow)
        : null,
      saved: params.saved === "1",
      error: typeof params.error === "string" && params.error ? params.error : null,
    };
  });

  const [staff, locale, table] = await Promise.all([
    requireStaff(),
    getRequestLocale(),
    tablePromise,
  ]);
  const { q, status, slice: services, sheet, isNew, editing, saved, error } = table;
  const t = adminLabels(locale);
  const money = new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  });

  const canEdit = Boolean(staff?.isAdmin);
  const sheetOpen = Boolean(sheet) && canEdit;

  const href = (next: { q?: string; status?: string; page?: number }) => {
    const search = new URLSearchParams();
    const nextQ = next.q ?? q;
    const nextStatus = next.status ?? status;
    if (nextQ) search.set("q", nextQ);
    if (nextStatus !== "all") search.set("status", nextStatus);
    if ((next.page ?? 1) > 1) search.set("page", String(next.page ?? 1));
    const suffix = search.toString();
    return suffix ? `/admin/services?${suffix}` : "/admin/services";
  };

  const listHref = href({});
  const sheetHref = (value: string) =>
    `${listHref}${listHref.includes("?") ? "&" : "?"}service=${encodeURIComponent(value)}`;

  return (
    <div className="admin-sheet-split relative flex min-h-0 flex-1 flex-col xl:flex-row">
      <div
        className={`admin-sheet-space min-h-0 flex-1 overflow-y-auto px-4 py-4 transition-[padding] duration-[var(--pip-motion-hover)] sm:px-5 sm:py-5 ${
          // До xl шторка лежит поверх списка и требует отступа; на широком
          // экране она сосед-колонка, и отступ только сжимал бы таблицу.
          sheetOpen ? "lg:pr-[21.5rem] xl:pr-0" : ""
        }`}
      >
        <AdminPageHeader
          title={t.services.title}
          description={t.services.subtitle}
          actions={
            canEdit ? (
              <Link href={sheetHref("new")} className={adminFilledButtonClass}>
                {t.service.create}
              </Link>
            ) : null
          }
        />

        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <TableSearch
            action="/admin/services"
            value={q}
            placeholder={t.table.searchPlaceholder}
            label={t.table.search}
            clearLabel={t.table.searchClear}
            hidden={{ status: status !== "all" ? status : undefined }}
          />
          <TableTabs
            label={t.table.filter}
            tabs={[
              {
                href: href({ status: "all", page: 1 }),
                label: t.table.all,
                count: services.facets.all,
                active: status === "all",
              },
              {
                href: href({ status: "published", page: 1 }),
                label: t.table.published,
                count: services.facets.published,
                active: status === "published",
              },
              {
                href: href({ status: "draft", page: 1 }),
                label: t.table.draft,
                count: services.facets.draft,
                active: status === "draft",
              },
            ]}
          />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.table.title}</TableHead>
              <TableHead>{t.table.category}</TableHead>
              <TableHead className="text-right">{t.table.price}</TableHead>
              <TableHead>{t.table.published}</TableHead>
              <TableHead>{t.table.active}</TableHead>
              <TableHead className="text-right">{t.table.open}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.rows.length === 0 ? (
              <AdminTableEmpty
                colSpan={6}
                title={q ? t.table.notFound : t.table.empty}
                hint={q ? undefined : t.table.emptyHint}
              />
            ) : (
              services.rows.map((service) => (
                <TableRow key={service.id}>
                  <TableCell className="font-medium">{service.title}</TableCell>
                  <TableCell className="text-on-surface-variant">
                    {service.category === "large" ? t.service.categoryLarge : t.service.categorySmall}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {service.priceType === "quote" ? t.table.quote : money.format(service.basePrice)}
                  </TableCell>
                  <TableCell>
                    <AdminChip tone={service.published ? "primary" : "neutral"}>
                      {service.published ? t.table.yes : t.table.no}
                    </AdminChip>
                  </TableCell>
                  <TableCell>
                    <AdminChip tone={service.active ? "primary" : "neutral"}>
                      {service.active ? t.table.visible : t.table.hidden}
                    </AdminChip>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-4">
                      {canEdit ? (
                        <Link
                          href={sheetHref(service.id)}
                          className="text-xs underline-offset-4 hover:underline"
                        >
                          {t.table.editLink}
                        </Link>
                      ) : null}
                      <Link
                        href={`/services/${service.slug}`}
                        className="text-xs text-on-surface-variant underline-offset-4 hover:underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t.table.open}
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <TablePager
          page={services.page}
          pages={services.pages}
          from={services.from}
          to={services.to}
          total={services.matched}
          hrefFor={(next) => href({ page: next })}
          prevLabel={t.table.prevPage}
          nextLabel={t.table.nextPage}
          label={t.table.shown}
        />
      </div>

      {sheetOpen ? (
        <AdminSheet
          title={isNew || !editing ? t.service.create : editing.title}
          hint={isNew ? t.service.createHint : editing ? `/services/${editing.slug}` : t.service.notFound}
          cancelLabel={t.tasks.cancel}
          cancelHref={listHref}
          defaultOpen
        >
          {saved ? <AdminStatus tone="success">{t.service.saved}</AdminStatus> : null}
          {error ? <AdminStatus tone="error">{error}</AdminStatus> : null}

          {isNew ? (
            <ServiceForm service={null} action={createService} returnTo={listHref} t={t} />
          ) : editing ? (
            <ServiceForm service={editing} action={saveService} returnTo={listHref} t={t} />
          ) : (
            <p className="text-[13px] text-on-surface-variant">{t.service.notFound}</p>
          )}
        </AdminSheet>
      ) : null}
    </div>
  );
}
