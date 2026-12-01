import Link from "next/link";

import { adminLabels } from "@/components/admin/labels";
import { AdminChip, AdminPageHeader, adminFilledButtonClass } from "@/components/admin/ui";
import { TablePager, TableSearch, TableTabs } from "@/components/admin/shell/table-tools";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getPosts } from "@/lib/admin-queries";
import { requireStaff } from "@/lib/admin-session";
import { getRequestLocale } from "@/lib/request-locale";

/**
 * Статьи: та же серверная таблица, что у товаров.
 *
 * Поиск и фильтр «опубликовано / черновик» живут в адресе, поэтому ссылка на
 * выборку пересылается как есть, а «назад» возвращает к прошлому запросу.
 */
export default async function AdminPostsPage({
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
    return { q, status, page, slice: await getPosts({ search: q, status, page }) };
  });

  const [staff, locale, table] = await Promise.all([
    requireStaff(),
    getRequestLocale(),
    tablePromise,
  ]);
  const { q, status, slice: posts } = table;
  const t = adminLabels(locale);
  const date = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", { dateStyle: "medium" });

  const href = (next: { q?: string; status?: string; page?: number }) => {
    const search = new URLSearchParams();
    const nextQ = next.q ?? q;
    const nextStatus = next.status ?? status;
    if (nextQ) search.set("q", nextQ);
    if (nextStatus !== "all") search.set("status", nextStatus);
    if ((next.page ?? 1) > 1) search.set("page", String(next.page ?? 1));
    const suffix = search.toString();
    return suffix ? `/admin/posts?${suffix}` : "/admin/posts";
  };

  return (
    <div className="admin-page">
      <AdminPageHeader
        title={t.posts.title}
        description={t.posts.subtitle}
        actions={
          staff?.isAdmin ? (
            <Link href="/admin/posts/new" className={adminFilledButtonClass}>
              {t.post.create}
            </Link>
          ) : null
        }
      />

      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <TableSearch
          action="/admin/posts"
          value={q}
          placeholder={t.table.searchPlaceholder}
          label={t.table.search}
          clearLabel={t.table.searchClear}
          hidden={{ status: status !== "all" ? status : undefined }}
        />
        <TableTabs
          label={t.table.filter}
          tabs={[
            { href: href({ status: "all", page: 1 }), label: t.table.all, count: posts.facets.all, active: status === "all" },
            {
              href: href({ status: "published", page: 1 }),
              label: t.table.published,
              count: posts.facets.published,
              active: status === "published",
            },
            {
              href: href({ status: "draft", page: 1 }),
              label: t.posts.drafts ?? t.table.hidden,
              count: posts.facets.draft,
              active: status === "draft",
            },
          ]}
        />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t.table.title}</TableHead>
            <TableHead>{t.table.date}</TableHead>
            <TableHead>{t.table.source}</TableHead>
            <TableHead>{t.table.published}</TableHead>
            <TableHead className="text-right">{t.table.open}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-on-surface-variant">
                {q ? t.table.notFound : t.table.empty}
              </TableCell>
            </TableRow>
          ) : (
            posts.rows.map((post) => (
              <TableRow key={post.id}>
                <TableCell className="max-w-[420px] truncate font-medium">{post.title}</TableCell>
                <TableCell className="whitespace-nowrap text-on-surface-variant">
                  {post.date ? date.format(new Date(post.date)) : "—"}
                </TableCell>
                <TableCell className="text-on-surface-variant">{post.source}</TableCell>
                <TableCell>
                  <AdminChip tone={post.published ? "primary" : "neutral"}>
                    {post.published ? t.table.yes : t.table.no}
                  </AdminChip>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-4">
                    {staff?.isAdmin ? (
                      <Link
                        href={`/admin/posts/${encodeURIComponent(post.id)}`}
                        className="text-xs underline-offset-4 hover:underline"
                      >
                        {t.table.editLink}
                      </Link>
                    ) : null}
                    <Link
                      href={`/blog/${post.slug}`}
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
        page={posts.page}
        pages={posts.pages}
        from={posts.from}
        to={posts.to}
        total={posts.matched}
        hrefFor={(next) => href({ page: next })}
        prevLabel={t.table.prevPage}
        nextLabel={t.table.nextPage}
        label={t.table.shown}
      />
    </div>
  );
}
