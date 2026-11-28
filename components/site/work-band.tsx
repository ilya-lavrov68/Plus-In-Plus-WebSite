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
 * Полоса «Работы» на главной — редакционный разворот, а не сетка карточек.
 *
 * Каждый проект идёт отдельной строкой во всю ширину: кадр и текстовый блок
 * меняются сторонами, поэтому страница читается сверху вниз и листается
 * дольше. Кадр показывается целиком, в собственных пропорциях — ничего не
 * обрезается (правило владельца: как у JetBrains), у него нет ни рамки, ни
 * подложки, ни скруглений.
 *
 * Наведение двигает только стрелку и подчёркивает название: кадр остаётся
 * неподвижным, масштабирования нет.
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
            <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl md:text-5xl">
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

        <ol className="mt-12 divide-y divide-white/[0.08] md:mt-16">
          {items.map((item, index) => {
            const flipped = index % 2 === 1;

            return (
              <li key={item.slug} data-reveal="" data-reveal-delay={40 + index * 60}>
                <Link
                  href={`/work/${item.slug}`}
                  className="group grid gap-6 py-10 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:grid-cols-12 md:items-center md:gap-10 md:py-14"
                >
                  {/* Кадр — как есть: собственные пропорции, без обрезки и рамки. */}
                  <div className={cn("md:col-span-7", flipped && "md:order-2")}>
                    <img
                      src={item.cover}
                      alt={item.coverAlt}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full"
                    />
                  </div>

                  <div
                    className={cn(
                      "flex flex-col md:col-span-5 md:pb-1",
                      flipped && "md:order-1 md:col-start-1",
                    )}
                  >
                    <p className="flex flex-wrap items-center gap-x-3 font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase">
                      <span>{item.discipline}</span>
                      <span className="tracking-normal normal-case">{item.year}</span>
                    </p>

                    <h3 className="mt-4 text-2xl font-medium tracking-tight text-balance underline-offset-[6px] group-hover:underline md:text-3xl">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-[1.7] text-muted-foreground md:text-base">
                      {item.summary}
                    </p>

                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-foreground">
                      {t("open")}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 text-muted-foreground transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
