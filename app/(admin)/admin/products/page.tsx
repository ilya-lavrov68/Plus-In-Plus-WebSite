import Link from "next/link";

import { adminLabels } from "@/components/admin/labels";
import { ProductForm, type ProductFormRow } from "@/components/admin/products/product-form";
import { AdminSheet } from "@/components/admin/shell/admin-sheet";
import { AdminTableEmpty } from "@/components/admin/shell/empty-state";
import { TablePager, TableSearch, TableTabs } from "@/components/admin/shell/table-tools";
import { AdminStatus, AdminChip, AdminPageHeader, adminFilledButtonClass } from "@/components/admin/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getProducts } from "@/lib/admin-queries";
import { requireStaff } from "@/lib/admin-session";
import { row } from "@/lib/db";
import { getRequestLocale } from "@/lib/request-locale";

import { createProduct, saveProduct } from "./actions";

const FORM_ID = "product-form";

/**
 * Товары: серверная таблица плюс шторка правки.
 *
 * Поиск, фильтр и страница приходят из адреса (`?q=&status=&page=`), поэтому
 * результат можно переслать ссылкой, а «назад» возвращает к прошлому запросу.
 * Правка открывается поверх списка (`?product=<id>`, `?product=new`): отдельной
 * страницы у формы больше нет, и после сохранения человек остаётся в той же
 * выборке, с тем же поиском.
 */
export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    page?: string;
    product?: string;
    saved?: string;
    error?: string;
  }>;
}) {
  /*
   * Запрос таблицы зависит от адреса, поэтому он едет цепочкой от `searchParams`
   * внутрь общего `Promise.all`: раздел по-прежнему отдаётся одним ответом.
   */
  const tablePromise = searchParams.then(async (params) => {
    const q = typeof params.q === "string" ? params.q : "";
    const status = typeof params.status === "string" ? params.status : "all";
    const page = Number.parseInt(String(params.page ?? "1"), 10) || 1;
    const sheet = typeof params.product === "string" && params.product ? params.product : null;
    const isNew = sheet === "new";

    const [slice, editing] = await Promise.all([
      getProducts({ search: q, status, page }),
      sheet && !isNew
        ? row<{
            id: string;
            name: string;
            slug: string;
            description: string | null;
            price: number;
            stock: number;
            category: string | null;
            is_active: number;
            cover_image: string | null;
          }>(
            `select id, name, slug, description, price, stock, category, is_active, cover_image
             from products where id = ?`,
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
            name: editing.name,
            slug: editing.slug,
            description: editing.description,
            price: Number(editing.price),
            stock: Number(editing.stock),
            category: editing.category,
            isActive: Boolean(editing.is_active),
            coverImage: editing.cover_image,
          } satisfies ProductFormRow)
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
  const { q, status, slice: products, sheet, isNew, editing, saved, error } = table;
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
    return suffix ? `/admin/products?${suffix}` : "/admin/products";
  };

  // Адрес списка без параметров шторки: к нему возвращает «Отмена» и на него
  // ссылаются формы после сохранения.
  const listHref = href({});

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
          title={t.products.title}
          description={t.products.subtitle}
          actions={
            canEdit ? (
              <Link href={`${listHref}${listHref.includes("?") ? "&" : "?"}product=new`} className={adminFilledButtonClass}>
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
              <AdminTableEmpty
                colSpan={6}
                title={q ? t.table.notFound : t.table.empty}
                hint={q ? undefined : t.table.emptyHint}
              />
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
                      {canEdit ? (
                        <Link
                          href={`${listHref}${listHref.includes("?") ? "&" : "?"}product=${encodeURIComponent(product.id)}`}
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

      {sheetOpen ? (
        <AdminSheet
          title={isNew || !editing ? t.product.create : editing.name}
          hint={isNew ? t.product.createHint : editing ? `/${editing.slug}` : t.product.editHint}
          cancelLabel={t.tasks.cancel}
          cancelHref={listHref}
          defaultOpen
          footer={
            editing ? <p className="text-[10px] text-on-surface-variant">{t.product.editHint}</p> : null
          }
        >
          {saved ? <AdminStatus tone="success">{t.product.saved}</AdminStatus> : null}
          {error ? <AdminStatus tone="error">{error}</AdminStatus> : null}

          {isNew ? (
            <ProductForm product={null} action={createProduct} formId={FORM_ID} returnTo={listHref} t={t} />
          ) : editing ? (
            <ProductForm
              product={editing}
              action={saveProduct}
              formId={FORM_ID}
              returnTo={listHref}
              t={t}
            />
          ) : (
            <p className="text-[13px] text-on-surface-variant">{t.product.notFound}</p>
          )}
        </AdminSheet>
      ) : null}
    </div>
  );
}
