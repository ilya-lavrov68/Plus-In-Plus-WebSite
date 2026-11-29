import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { SectionGlow } from "@/components/site/section-glow";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import type { CatalogBlogPost } from "@/lib/studio-catalog";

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
  className?: string;
}

/**
 * Полоса «Журнал» на главной — строгая таблица материалов, как в документации.
 *
 * Сетка карточек M3: обложка во всю ширину карточки, категория ярлыком,
 * заголовок и анонс — ролями `title` и `body`, дата и время чтения — нижней
 * строкой. Карточка держит тон `surface-container-high` и светлеет на
 * наведении; обложка не обрезается.
 *
 * Фон полосы собирает Hazeglow: геометрию выбирает рандомайзер
 * (`lib/journal-field.ts`), краски остаются пресетом студии, поэтому оранжевый
 * работает акцентом, а не заливкой.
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
  className,
}: JournalBandProps) {
  return (
    <section
      id="journal"
      className={[
        "section-y relative isolate overflow-hidden",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <SectionGlow
        variant="dither"
        preset="journal"
        cell={HAZEGLOW_CELL.section}
        canvasFromPreset
        intensity={0.22}
      />

      <div className="container relative z-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-16">
          <div data-reveal="" className="max-w-xl">
            <h2 className="type-headline text-balance">
              {heading}
            </h2>
          </div>

          <div data-reveal="" data-reveal-delay={80} className="flex flex-col gap-5 md:max-w-sm">
            {lead ? (
              <p className="text-base leading-[1.75] text-muted-foreground">{lead}</p>
            ) : null}
            <Link
              href={allHref}
              className="group inline-flex items-center gap-2 self-start text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {allLabel}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        {posts.length ? (
          <div className="mt-12 grid gap-4 md:mt-16 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                data-reveal=""
                data-reveal-delay={120 + index * 70}
                className="group flex flex-col overflow-hidden rounded-lg bg-[var(--md-sys-color-surface-container-high)] transition-colors duration-[var(--md-sys-motion-duration-medium)] ease-[var(--md-sys-motion-easing-standard)] hover:bg-[var(--md-sys-color-surface-container-highest)] active:bg-[var(--md-sys-color-surface-container-highest)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {/* Обложка — целиком, в собственных пропорциях. */}
                {post.image ? (
                  <img
                    src={post.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full"
                  />
                ) : null}

                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <p className="type-label text-[var(--md-sys-color-on-surface-variant)]">
                    {categoryLabels[post.category] ?? post.category}
                  </p>

                  <h3 className="type-title mt-3 text-balance underline-offset-4 group-hover:underline">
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
                      {readTimeTemplate.replace("{count}", String(post.readTime))}
                    </span>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-foreground">
                    {readLabel}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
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
