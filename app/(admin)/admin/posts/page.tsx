import Link from "next/link";

import { adminLabels } from "@/components/admin/labels";
import {
  PostForm,
  PostGalleryForm,
  type PostGalleryItem,
  type PostFormRow,
} from "@/components/admin/posts/post-form";
import { AdminSheet } from "@/components/admin/shell/admin-sheet";
import { AdminTableEmpty } from "@/components/admin/shell/empty-state";
import { AdminStatus, AdminChip, AdminPageHeader, adminFilledButtonClass } from "@/components/admin/ui";
import { TablePager, TableSearch, TableTabs } from "@/components/admin/shell/table-tools";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getPosts } from "@/lib/admin-queries";
import { requireStaff } from "@/lib/admin-session";
import { row } from "@/lib/db";
import { listGallery } from "@/lib/post-gallery";
import { getRequestLocale } from "@/lib/request-locale";

import { createPost, savePost, savePostGallery } from "./actions";

/**
 * Материалы: та же серверная таблица, что у товаров, плюс шторка правки.
 *
 * Поиск и фильтр «опубликовано / черновик» живут в адресе, поэтому ссылка на
 * выборку пересылается как есть, а «назад» возвращает к прошлому запросу.
 * Правка открывается поверх списка (`?post=<id>`, `?post=new`): отдельной
 * страницы у формы больше нет, и после сохранения человек остаётся в выборке.
 */
export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    page?: string;
    post?: string;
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
    const sheet = typeof params.post === "string" && params.post ? params.post : null;
    const isNew = sheet === "new";

    const [slice, editing, gallery] = await Promise.all([
      getPosts({ search: q, status, page }),
      sheet && !isNew
        ? row<{
            id: string;
            title: string;
            slug: string;
            excerpt: string;
            content: string;
            read_time: number;
            source_url: string | null;
            is_published: number;
            is_featured: number;
            cover_image: string | null;
          }>(
            `select id, title, slug, excerpt, content, read_time, source_url, is_published, is_featured, cover_image
             from posts where id = ?`,
            [sheet],
          )
        : Promise.resolve(null),
      sheet && !isNew ? listGallery(sheet) : Promise.resolve([]),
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
            excerpt: editing.excerpt,
            content: editing.content,
            readTime: Number(editing.read_time),
            sourceUrl: editing.source_url,
            published: Boolean(editing.is_published),
            featured: Boolean(editing.is_featured),
            coverImage: editing.cover_image,
          } satisfies PostFormRow)
        : null,
      gallery: gallery.map((image) => ({ mediaId: image.mediaId, url: image.url })) satisfies PostGalleryItem[],
      saved: params.saved === "1",
      error: typeof params.error === "string" && params.error ? params.error : null,
    };
  });

  const [staff, locale, table] = await Promise.all([
    requireStaff(),
    getRequestLocale(),
    tablePromise,
  ]);
  const { q, status, slice: posts, sheet, isNew, editing, gallery, saved, error } = table;
  const t = adminLabels(locale);
  const date = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", { dateStyle: "medium" });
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
    return suffix ? `/admin/posts?${suffix}` : "/admin/posts";
  };

  // Адрес списка без параметров шторки: к нему возвращают «Отмена» и формы.
  const listHref = href({});
  const sheetHref = (value: string) => `${listHref}${listHref.includes("?") ? "&" : "?"}post=${encodeURIComponent(value)}`;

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
        title={t.posts.title}
        description={t.posts.subtitle}
        actions={
          canEdit ? (
            <Link href={sheetHref("new")} className={adminFilledButtonClass}>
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
            <AdminTableEmpty
              colSpan={5}
              title={q ? t.table.notFound : t.table.empty}
              hint={q ? undefined : t.table.emptyHint}
            />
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
                    {canEdit ? (
                      <Link
                        href={sheetHref(post.id)}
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

      {sheetOpen ? (
        <AdminSheet
          title={isNew || !editing ? t.post.create : editing.title}
          hint={isNew ? t.post.createHint : editing ? `/blog/${editing.slug}` : t.post.notFound}
          cancelLabel={t.tasks.cancel}
          cancelHref={listHref}
          defaultOpen
        >
          {saved ? <AdminStatus tone="success">{t.post.saved}</AdminStatus> : null}
          {error ? <AdminStatus tone="error">{error}</AdminStatus> : null}

          {isNew ? (
            <PostForm post={null} action={createPost} returnTo={listHref} t={t} />
          ) : editing ? (
            <div className="flex flex-col gap-4">
              <PostForm post={editing} action={savePost} returnTo={listHref} t={t} />
              <PostGalleryForm
                postId={editing.id}
                gallery={gallery}
                action={savePostGallery}
                returnTo={listHref}
                t={t}
              />
            </div>
          ) : (
            <p className="text-[13px] text-on-surface-variant">{t.post.notFound}</p>
          )}
        </AdminSheet>
      ) : null}
    </div>
  );
}
