import Link from "next/link";

import { adminLabels } from "@/components/admin/labels";
import { AdminChip, AdminPageHeader, adminFilledButtonClass } from "@/components/admin/ui";
import { TablePager, TableSearch, TableTabs } from "@/components/admin/shell/table-tools";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getProducts } from "@/lib/admin-queries";
import { requireStaff } from "@/lib/admin-session";
import { getRequestLocale } from "@/lib/request-locale";

/**
 * Товары: серверная таблица.
 *
 * Поиск, фильтр и страница приходят из адреса (`?q=&status=&page=`), поэтому
 * результат можно переслать ссылкой, а «назад» возвращает к прошлому запросу.
 * Данные режет `getProducts` — страница только рисует.
 */
export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  /*
   * Запрос таблицы зависит от адреса, поэтому он едет цепочкой от `searchParams`
   * внутрь общего `Promise.all`: раздел по-прежнему отдаётся одним ответом.
   */
  const tablePromise = searchParams.then(async (params) => {
    const q = typeof params.q === "string" ? params.q : "";
    const status = typeof params.status === "string" ? params.status : "all";
    const page = Number.parseInt(String(params.page ?? "1"), 10) || 1;
    return { q, status, page, slice: await getProducts({ search: q, status, page }) };
  });

  const [staff, locale, table] = await Promise.all([
    requireStaff(),
    getRequestLocale(),
    tablePromise,
  ]);
  const { q, status, slice: products } = table;
  const t = adminLabels(locale);
  const money = new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  });

  const href = (next: { q?: string; status?: string; page?: number }) => {
    const search = new URLSearchParams();
    const nextQ = next.q ?? q;
    const nextStatus = next.status ?? status;
    if (nextQ) search.set("q", nextQ);
    if (nextStatus !== "all") search.set("status", nextStatus);
    if ((next.page ?? 1) > 1) search.set("page", String(next.page ?? 1));
    const suffix = search.toString();
    return suffix ? `/admin/products?${suffix}` : "/admin/products";
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        title={t.products.title}
        description={t.products.subtitle}
        actions={
          staff?.isAdmin ? (
            <Link href="/admin/products/new" className={adminFilledButtonClass}>
              {t.product.create}
            </Link>
          ) : null
        }
      />

      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <TableSearch
          action="/admin/products"
          value={q}
          placeholder={t.table.searchPlaceholder}
          label={t.table.search}
          clearLabel={t.table.searchClear}
          hidden={{ status: status !== "all" ? status : undefined }}
        />
        <TableTabs
          label={t.table.filter}
          tabs={[
            { href: href({ status: "all", page: 1 }), label: t.table.all, count: products.facets.all, active: status === "all" },
            {
              href: href({ status: "visible", page: 1 }),
              label: t.table.visible,
              count: products.facets.visible,
              active: status === "visible",
            },
            {
              href: href({ status: "hidden", page: 1 }),
              label: t.table.hidden,
              count: products.facets.hidden,
              active: status === "hidden",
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
            <TableHead className="text-right">{t.table.stock}</TableHead>
            <TableHead>{t.table.active}</TableHead>
            <TableHead className="text-right">{t.table.open}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-on-surface-variant">
                {q ? t.table.notFound : t.table.empty}
              </TableCell>
            </TableRow>
          ) : (
            products.rows.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell className="text-on-surface-variant">{product.category ?? "—"}</TableCell>
                <TableCell className="text-right tabular-nums">{money.format(product.price)}</TableCell>
                <TableCell className="text-right tabular-nums">{product.stock}</TableCell>
                <TableCell>
                  <AdminChip tone={product.active ? "primary" : "neutral"}>
                    {product.active ? t.table.visible : t.table.hidden}
                  </AdminChip>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-4">
                    {staff?.isAdmin ? (
                      <Link
                        href={`/admin/products/${encodeURIComponent(product.id)}`}
                        className="text-xs underline-offset-4 hover:underline"
                      >
                        {t.table.editLink}
                      </Link>
                    ) : null}
                    <Link
                      href={`/services/${product.slug}`}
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
        page={products.page}
        pages={products.pages}
        from={products.from}
        to={products.to}
        total={products.matched}
        hrefFor={(next) => href({ page: next })}
        prevLabel={t.table.prevPage}
        nextLabel={t.table.nextPage}
        label={t.table.shown}
      />
    </div>
  );
}
