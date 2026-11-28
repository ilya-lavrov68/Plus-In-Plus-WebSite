import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { SectionGlow } from "@/components/site/section-glow";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { JOURNAL_FIELD } from "@/lib/field-random";
import type { CatalogBlogPost } from "@/lib/studio-catalog";

/**
 * Маска слоя: свет гаснет к верхней и нижней границе секции, поэтому у полосы
 * нет прямоугольного обреза и шва с соседними блоками.
 */
const GLOW_MASK = "linear-gradient(to bottom, transparent 0%, #000 14%, #000 72%, transparent 100%)";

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
 * Вместо сетки карточек с обложками: дата и время чтения моноширинным шрифтом
 * в левой колонке, категория, заголовок и анонс — в центральной, ссылка — в
 * правой. Разделители — волосяные линии, без плашек и скруглений.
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
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ maskImage: GLOW_MASK, WebkitMaskImage: GLOW_MASK }}
      >
        <SectionGlow
          variant="dither"
          preset="journal"
          field={JOURNAL_FIELD}
          cell={HAZEGLOW_CELL.section}
          canvasFromPreset
          intensity={0.26}
        />
      </div>

      <div className="container relative z-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-16">
          <div data-reveal="" className="max-w-xl">
            <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl md:text-5xl">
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
          <ol data-reveal="" data-reveal-delay={120} className="mt-12 divide-y divide-white/[0.08] md:mt-16">
            {posts.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group grid gap-3 py-7 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:grid-cols-[9rem_minmax(0,1fr)_auto] md:items-baseline md:gap-10 md:py-8"
                >
                  <p className="flex flex-wrap items-baseline gap-x-3 font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase md:flex-col md:gap-1">
                    <time className="tabular-nums">{post.dateLabel}</time>
                    <span className="tracking-normal normal-case">
                      {readTimeTemplate.replace("{count}", String(post.readTime))}
                    </span>
                  </p>

                  <div className="min-w-0">
                    <p className="font-mono text-[0.625rem] tracking-[0.14em] text-muted-foreground uppercase">
                      {categoryLabels[post.category] ?? post.category}
                    </p>
                    <h3 className="mt-2 text-xl font-medium tracking-tight text-balance underline-offset-[6px] group-hover:underline md:text-2xl">
                      {post.title}
                    </h3>
                    {post.excerpt ? (
                      <p className="mt-2 max-w-2xl text-sm leading-[1.7] text-muted-foreground md:text-base">
                        {post.excerpt}
                      </p>
                    ) : null}
                  </div>

                  <span className="inline-flex items-center gap-2 text-sm font-medium text-foreground md:justify-self-end">
                    {readLabel}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-12 max-w-xl text-base leading-[1.75] text-muted-foreground">
            {emptyTitle ?? "—"}
            {emptyDescription ? <span className="mt-2 block text-sm">{emptyDescription}</span> : null}
          </p>
        )}
      </div>
    </section>
  );
}
