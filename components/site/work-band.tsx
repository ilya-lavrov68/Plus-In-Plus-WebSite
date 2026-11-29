import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { getRequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import { localizeWorkCases, WORK_CASES } from "@/lib/work-cases";
import { cn } from "@/lib/utils";

interface WorkBandProps {
  /** Сколько работ показывать в полосе. */
  limit?: number;
  /** Адрес раздела «Работы» — тихая ссылка в шапке полосы. */
  allHref?: string;
  heading?: string;
  lead?: string;
  className?: string;
}

/**
 * Полоса «Работы» на главной — асимметричная сетка карточек M3.
 *
 * Первая работа занимает две колонки из трёх, остальные по одной: размер
 * карточки говорит о её весе, а не одинаковый прямоугольник три раза. Кадр
 * показывается целиком, в собственных пропорциях (правило владельца: ничего не
 * обрезать). Карточка — `surface-container-high`, радиус 16, на наведении
 * светлеет до `surface-container-highest`: слой состояния вместо тени.
 */
export async function WorkBand({
  limit,
  allHref,
  heading,
  lead,
  className,
}: WorkBandProps) {
  const [locale, t] = await Promise.all([
    getRequestLocale(),
    getRequestTranslations("work"),
  ]);
  const workLocale = locale === "ru" ? "ru" : "en";
  const items = localizeWorkCases(WORK_CASES, workLocale).slice(0, limit ?? WORK_CASES.length);

  return (
    <section id="work" className={cn("section-y", className)}>
      <div className="container">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-16">
          <div data-reveal="" className="max-w-xl">
            <h2 className="type-headline text-balance">
              {heading ?? t("title")}
            </h2>
          </div>

          <div data-reveal="" data-reveal-delay={80} className="flex flex-col gap-5 md:max-w-sm">
            <p className="text-base leading-[1.75] text-muted-foreground">{lead ?? t("lead")}</p>
            {allHref ? (
              <Link
                href={allHref}
                className="group inline-flex items-center gap-2 self-start text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {t("all")}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                />
              </Link>
            ) : null}
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:mt-16 lg:grid-cols-3">
          {items.map((item, index) => (
            <Link
              key={item.slug}
              href={`/work/${item.slug}`}
              data-reveal=""
              data-reveal-delay={40 + index * 70}
              className={cn(
                "group flex flex-col overflow-hidden rounded-lg bg-[var(--md-sys-color-surface-container-high)] transition-colors duration-[var(--md-sys-motion-duration-medium)] ease-[var(--md-sys-motion-easing-standard)] hover:bg-[var(--md-sys-color-surface-container-highest)] active:bg-[var(--md-sys-color-surface-container-highest)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                index === 0 && "lg:col-span-2",
              )}
            >
              {/* Кадр — как есть: собственные пропорции, без обрезки. */}
              <img
                src={item.cover}
                alt={item.coverAlt}
                loading="lazy"
                decoding="async"
                className="h-auto w-full"
              />

              <div className="flex flex-1 flex-col p-5 md:p-6">
                <p className="type-label flex flex-wrap items-center gap-x-3 text-[var(--md-sys-color-on-surface-variant)]">
                  <span>{item.discipline}</span>
                  <span className="normal-case tracking-normal">{item.year}</span>
                </p>

                <h3 className="type-title mt-3 text-balance underline-offset-4 group-hover:underline">
                  {item.title}
                </h3>

                <p className="type-body mt-2 text-sm text-muted-foreground md:text-[0.9375rem]">
                  {item.summary}
                </p>

                <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium text-foreground">
                  {t("open")}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 text-muted-foreground transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
