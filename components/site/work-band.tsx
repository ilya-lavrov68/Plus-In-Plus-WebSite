import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { MediaPlaceholder } from "@/components/site/media-placeholder";
import { SectionHead } from "@/components/site/section-head";
import { hasPublicAsset } from "@/lib/asset-exists";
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
  /** Имя раздела для шапки полосы. */
  section?: string;
  className?: string;
}

/**
 * Полоса «Работы» на главной — асимметричная сетка карточек M3.
 *
 * Работы идут лестницей по двенадцатиколоночной сетке: первая занимает семь
 * колонок, вторая — пять и свисает ниже, третья — пять со сдвигом к центру.
 * Размер и положение карточки говорят о её весе; одинаковых прямоугольников в
 * ряд нет. Кадр показывается целиком, в собственных пропорциях (правило
 * владельца: ничего не обрезать). Карточка — `surface-container-high`, радиус
 * 16, на наведении светлеет до `surface-container-highest`: слой состояния
 * вместо тени.
 */
export async function WorkBand({
  limit,
  allHref,
  heading,
  lead,
  section = "Работы",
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
        <SectionHead
          label={section}
          heading={heading ?? t("title")}
          lead={lead ?? t("lead")}
          action={
            allHref ? (
              <Link
                href={allHref}
                className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {t("all")}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-1"
                />
              </Link>
            ) : null
          }
        />

        <div className="mt-12 grid gap-4 md:mt-16 lg:grid-cols-12 lg:items-start">
          {items.map((item, index) => (
            <Link
              key={item.slug}
              href={`/work/${item.slug}`}
              data-reveal=""
              data-reveal-delay={40 + index * 70}
              className={cn(
                "group flex flex-col overflow-hidden rounded-lg bg-[var(--md-sys-color-surface-container-high)] transition-colors duration-[var(--md-sys-motion-duration-medium)] ease-[var(--md-sys-motion-easing-standard)] hover:bg-[var(--md-sys-color-surface-container-highest)] active:bg-[var(--md-sys-color-surface-container-highest)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                index === 0 && "lg:col-span-7",
                index === 1 && "lg:col-span-5 lg:mt-20",
                index === 2 && "lg:col-span-5 lg:col-start-2",
              )}
            >
              {/*
                Кадр — как есть: собственные пропорции, без обрезки. Пока
                владелец не прислал свой, стоит нейтральная заглушка без
                выдуманного интерфейса.
              */}
              {hasPublicAsset(item.cover) ? (
                <img
                  src={item.cover}
                  alt={item.coverAlt ?? ""}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full"
                />
              ) : (
                <MediaPlaceholder className="aspect-[4/3]" />
              )}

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
                    className="size-4 text-muted-foreground transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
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
