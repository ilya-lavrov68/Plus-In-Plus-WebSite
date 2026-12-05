import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/ui/icons";

import { PostCover, postCoverVariant } from "@/components/site/post-cover";
import { SectionHead } from "@/components/site/section-head";
import { POST_COVER_PLACEHOLDER } from "@/lib/content-placeholders";
import type { CatalogBlogPost } from "@/lib/studio-catalog";
import { cn } from "@/lib/utils";

export interface JournalBandProps {
  heading: string;
  lead?: string;
  posts: CatalogBlogPost[];
  categoryLabels?: Partial<Record<CatalogBlogPost["category"], string>>;
  /** Шаблон времени чтения с `{count}`. */
  readTimeTemplate: string;
  /** «Читать» — подпись ссылки в строке. */
  readLabel: string;
  /** «Все материалы» — тихая ссылка в шапке полосы. */
  allLabel: string;
  allHref?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Имя раздела для шапки полосы. */
  section?: string;
  className?: string;
}

/**
 * Полоса «Журнал» на главной — строгая таблица материалов, как в документации.
 *
 * Первый материал — крупный, на семь колонок: большая обложка и заголовок
 * роли `headline`. Остальные два — узкой колонкой справа, с заголовком
 * `title`: главный материал виден сразу, а не растворяется в равном ряду из
 * трёх одинаковых карточек. Карточки держат тон `surface-container-high` и
 * светлеют на наведении; обложки не обрезаются.
 *
 * Dither — подпись бренда, но звучит он только на первом экране и в финале.
 * Журнал спокойный: фон страницы, без свечения, чтобы полоса читалась как
 * документ, а не как ещё один рекламный экран.
 */
export function JournalBand({
  heading,
  lead,
  posts,
  categoryLabels = {},
  readTimeTemplate,
  readLabel,
  allLabel,
  allHref = "/blog",
  emptyTitle,
  emptyDescription,
  section = "Журнал",
  className,
}: JournalBandProps) {
  return (
    <section
      id="journal"
      className={["section-y relative", className ?? ""]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="container">
        <SectionHead
          label={section}
          heading={heading}
          lead={lead}
          action={
            <Link
              href={allHref}
              className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {allLabel}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-1"
              />
            </Link>
          }
        />

        {posts.length ? (
          <div className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-12 lg:items-stretch">
            {posts.map((post, index) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                data-reveal=""
                data-reveal-delay={120 + index * 70}
                className={cn(
                  "group flex h-full flex-col overflow-hidden rounded-lg bg-[var(--md-sys-color-surface-container-high)] transition-colors duration-[var(--md-sys-motion-duration-medium)] ease-[var(--md-sys-motion-easing-standard)] hover:bg-[var(--md-sys-color-surface-container-highest)] active:bg-[var(--md-sys-color-surface-container-highest)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                  // Первый материал — крупный, остальные идут узкой колонкой.
                  index === 0
                    ? "sm:col-span-2 lg:col-span-6"
                    : "sm:col-span-1 lg:col-span-3",
                )}
              >
                {/*
                  Обложка — либо настоящий кадр, либо графика студии. Заглушку
                  с размытой массой больше не показываем: она выглядела как
                  сток и нарушала правило «никаких пятен».
                */}
                {post.image && post.image !== POST_COVER_PLACEHOLDER ? (
                  <img
                    src={post.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full"
                  />
                ) : (
                  <PostCover
                    indexLabel={`0${index + 1}`}
                    variant={postCoverVariant(post.category)}
                  />
                )}

                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <p className="type-label text-[var(--md-sys-color-on-surface-variant)]">
                    {categoryLabels[post.category] ?? post.category}
                  </p>

                  <h3
                    className={cn(
                      "mt-3 text-balance underline-offset-4 group-hover:underline",
                      index === 0 ? "type-headline-small" : "type-title",
                    )}
                  >
                    {post.title}
                  </h3>

                  {post.excerpt ? (
                    <p className="type-body mt-2 text-sm text-muted-foreground md:text-[0.9375rem]">
                      {post.excerpt}
                    </p>
                  ) : null}

                  <div className="type-label mt-auto flex items-center justify-between gap-3 pt-6 text-[var(--md-sys-color-on-surface-variant)]">
                    <time className="tabular-nums">{post.dateLabel}</time>
                    <span className="normal-case tracking-normal">
                      {readTimeTemplate.replace(
                        "{count}",
                        String(post.readTime),
                      )}
                    </span>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-foreground">
                    {readLabel}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-12 max-w-xl text-base leading-[1.75] text-muted-foreground">
            {emptyTitle ?? "—"}
            {emptyDescription ? (
              <span className="mt-2 block text-sm">{emptyDescription}</span>
            ) : null}
          </p>
        )}
      </div>
    </section>
  );
}
