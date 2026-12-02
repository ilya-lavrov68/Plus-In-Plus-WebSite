import { AdminForm, AdminSubmit } from "@/components/admin/pending";
import { redirect } from "next/navigation";

import { adminLabels } from "@/components/admin/labels";
import { AdminEmpty } from "@/components/admin/shell/empty-state";
import { TableSearch } from "@/components/admin/shell/table-tools";
import { AdminPageHeader, AdminStatus } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin-session";
import { listMedia } from "@/lib/media-library";
import { getRequestLocale } from "@/lib/request-locale";

import { deleteMediaAction } from "./actions";

const PAGE_SIZE = 24;

/**
 * Медиатека: карточки файлов с поиском.
 *
 * Поиск и страница живут в адресе (`?q=&page=`), как и в остальных таблицах
 * кабинета. Удаление — кнопка с состоянием ожидания: без него клик по
 * «Удалить» на медленном диске выглядел как проглоченный, и его жали второй раз.
 */
export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; error?: string; deleted?: string }>;
}) {
  const staff = await requireStaff();
  if (!staff?.isAdmin) redirect("/admin");

  /*
   * Запрос медиатеки зависит от адреса, поэтому он едет цепочкой от
   * `searchParams` внутрь общего `Promise.all`: раздел отдаётся одним ответом.
   */
  const mediaPromise = searchParams.then(async (query) => {
    /*
     * Файлов в медиатеке немного (сотни, не десятки тысяч), поэтому фильтр идёт
     * в памяти и с той же логикой, что `sliceTable`: поиск без учёта регистра
     * кириллицы. Когда файлов станет больше, сюда придёт `where` в запрос.
     */
    return {
      q: typeof query.q === "string" ? query.q : "",
      requested: Number.parseInt(String(query.page ?? "1"), 10) || 1,
      error: typeof query.error === "string" && query.error ? query.error : null,
      deleted: query.deleted === "1",
      all: await listMedia(500),
    };
  });

  const [, locale, media] = await Promise.all([staff, getRequestLocale(), mediaPromise]);
  const t = adminLabels(locale);
  const { q, requested, error, deleted, all } = media;
  const needle = q.trim().toLocaleLowerCase();
  const matched = needle
    ? all.filter((item) =>
        `${item.alt} ${item.url} ${item.kind}`.toLocaleLowerCase().includes(needle),
      )
    : all;
  const pages = Math.max(Math.ceil(matched.length / PAGE_SIZE), 1);
  const page = Math.min(Math.max(requested, 1), pages);
  const items = matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const href = (next: { q?: string; page?: number }) => {
    const search = new URLSearchParams();
    const nextQ = next.q ?? q;
    if (nextQ) search.set("q", nextQ);
    if ((next.page ?? 1) > 1) search.set("page", String(next.page ?? 1));
    const suffix = search.toString();
    return suffix ? `/admin/media?${suffix}` : "/admin/media";
  };

  const dateFormat = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <div className="admin-page">
      <AdminPageHeader
        title={t.media.title}
        description={t.media.subtitle}
        actions={
          <span className="text-[11px] tabular-nums text-on-surface-variant">
            {t.media.files.replace("{count}", String(all.length))}
          </span>
        }
      />

      {error ? (
        <AdminStatus tone="error">{error}</AdminStatus>
      ) : null}
      {deleted ? (
        <AdminStatus tone="success">{t.media.deleted}</AdminStatus>
      ) : null}

      <div className="mb-3 flex items-center justify-between gap-2">
        <TableSearch
          action="/admin/media"
          value={q}
          placeholder={t.media.searchPlaceholder}
          label={t.table.search}
          clearLabel={t.table.searchClear}
        />
        {q ? (
          <span className="text-[11px] tabular-nums text-on-surface-variant">
            {t.table.shown.replace("{from}", String(matched.length ? 1 : 0)).replace("{to}", String(items.length)).replace("{total}", String(matched.length))}
          </span>
        ) : null}
      </div>

      {items.length === 0 ? (
        <AdminEmpty
          title={q ? t.media.notFound : t.media.empty}
          hint={q ? undefined : t.media.emptyHint}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 overflow-hidden rounded-xl bg-surface-container-low p-4"
            >
              {/* Картинка ведёт на сам файл: увеличить и скачать проще, чем гадать по превью. */}
              <a
                href={item.url}
                target="_blank"
                rel="noreferrer"
                title={t.media.open}
                className="block rounded-lg focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <img
                  src={item.url}
                  alt={item.alt}
                  loading="lazy"
                  className="h-40 w-full rounded-lg bg-surface-container-lowest object-cover"
                />
              </a>

              <dl className="flex flex-col gap-1 text-xs text-on-surface-variant">
                <div className="flex justify-between gap-3">
                  <dt>{t.media.kind}</dt>
                  <dd className="truncate text-on-surface">{item.kind}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>{t.media.size}</dt>
                  <dd className="tabular-nums text-on-surface">
                    {Math.max(1, Math.round(item.filesize / 1024))} KB
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>{t.media.dimensions}</dt>
                  <dd className="tabular-nums text-on-surface">
                    {item.width && item.height ? `${item.width} × ${item.height}` : "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>{t.media.created}</dt>
                  <dd className="text-on-surface">
                    {item.createdAt ? dateFormat.format(new Date(item.createdAt)) : "—"}
                  </dd>
                </div>
              </dl>

              {item.usageCount > 0 ? (
                <p className="mt-auto text-xs text-on-surface-variant" title={t.media.lockedHint}>
                  {t.media.inUse.replace("{count}", String(item.usageCount))}
                </p>
              ) : (
                <AdminForm action={deleteMediaAction} className="mt-auto">
                  <input type="hidden" name="id" value={item.id} />
                  {/* Адрес выборки: после удаления человек остаётся там же. */}
                  <input type="hidden" name="returnTo" value={href({})} />
                  <AdminSubmit
                    idle={t.media.remove}
                    busy={t.media.deleting}
                    className="inline-flex h-9 w-full items-center justify-center rounded-md text-xs font-medium text-on-surface-variant transition-colors hover:bg-error/12 hover:text-error focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  />
                </AdminForm>
              )}
            </li>
          ))}
        </ul>
      )}

      {pages > 1 ? (
        <div className="mt-3 flex items-center justify-end gap-2 text-[11px]">
          {page > 1 ? (
            <a href={href({ page: page - 1 })} className="rounded-lg bg-on-surface/6 px-2.5 py-1.5 text-white">
              {t.table.prevPage}
            </a>
          ) : null}
          <span className="tabular-nums text-on-surface-variant">
            {page} / {pages}
          </span>
          {page < pages ? (
            <a href={href({ page: page + 1 })} className="rounded-lg bg-on-surface/6 px-2.5 py-1.5 text-white">
              {t.table.nextPage}
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
