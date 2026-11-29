import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SectionHead } from "@/components/site/section-head";
import { getRequestTranslations } from "@/lib/server-i18n";
import { cn } from "@/lib/utils";

interface ServiceDirection {
  index: string;
  title: string;
  description: string;
  meta: string;
}

/**
 * Полоса «Услуги» на главной.
 *
 * Шапка полосы — общая для всей главной (`SectionHead`): номер, имя раздела,
 * линия, утверждение и лид. Ниже — три практики карточками M3, но не равным
 * рядом: колонки разной ширины (5/4/3) и разной высоты, поэтому взгляд идёт
 * лестницей, а не по строке таблицы. Первая карточка — главная.
 *
 * Тексты — только то, что студия действительно делает (айдентика, цифровые
 * макеты, вывески и наружная реклама); ни цифр, ни клиентов, ни обещаний.
 */
export async function ServicesBand({ section }: { section: string }) {
  const t = await getRequestTranslations("servicesBand");
  const items = t.raw("items") as ServiceDirection[];

  return (
    <section id="services" className="section-y">
      <div className="container">
        <SectionHead
          index="02"
          label={section}
          heading={t("heading")}
          lead={t("lead")}
          action={
            <Link
              href="/services"
              className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {t("allServices")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
              />
            </Link>
          }
        />

        <div className="mt-12 grid gap-4 md:mt-16 lg:grid-cols-12 lg:items-start">
          {items.map((item, index) => (
            <article
              key={item.index}
              data-reveal=""
              data-reveal-delay={80 + index * 70}
              className={cn(
                "group flex flex-col rounded-lg bg-[var(--md-sys-color-surface-container-high)] p-6 transition-colors duration-[var(--md-sys-motion-duration-medium)] ease-[var(--md-sys-motion-easing-standard)] hover:bg-[var(--md-sys-color-surface-container-highest)] active:bg-[var(--md-sys-color-surface-container-highest)] md:p-7",
                // Разная ширина и высота: карточки не читаются как один ряд.
                index === 0 && "lg:col-span-5",
                index === 1 && "lg:col-span-4 lg:mt-12",
                index === 2 && "lg:col-span-3 lg:mt-24",
              )}
            >
              <span
                aria-hidden="true"
                className="font-mono text-2xl leading-none tabular-nums text-[var(--md-sys-color-on-surface-variant)] transition-colors duration-300 group-hover:text-signal"
              >
                {item.index}
              </span>
              <h3 className="type-title mt-8 text-balance">{item.title}</h3>
              <p className="type-body mt-2.5 text-sm text-muted-foreground md:text-[0.9375rem]">
                {item.description}
              </p>
              <p className="type-label mt-auto pt-8 text-[var(--md-sys-color-on-surface-variant)]">
                {item.meta}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
