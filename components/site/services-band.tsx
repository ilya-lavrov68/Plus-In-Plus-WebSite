import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getRequestTranslations } from "@/lib/server-i18n";

interface ServiceDirection {
  index: string;
  title: string;
  description: string;
  meta: string;
}

/**
 * Полоса «Услуги» на главной.
 *
 * Одно утверждение на секцию: слева — что студия делает и куда идти за
 * каталогом, справа — три практики. Каждая практика — карточка M3: тон
 * `surface-container-high`, радиус 16, слой состояния на наведении. Теней нет:
 * иерархия держится на тональной поверхности и воздухе.
 *
 * Тексты — только то, что студия действительно делает (айдентика, цифровые
 * макеты, вывески и наружная реклама); ни цифр, ни клиентов, ни обещаний.
 */
export async function ServicesBand() {
  const t = await getRequestTranslations("servicesBand");
  const items = t.raw("items") as ServiceDirection[];

  return (
    <section id="services" className="section-y">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-20">
          <div data-reveal="" className="lg:flex lg:h-full lg:flex-col">
            <h2 className="type-headline text-balance">
              {t("heading")}
            </h2>

            <p className="measure type-body mt-5 text-muted-foreground md:text-lg">
              {t("lead")}
            </p>

            <Link
              href="/services"
              className="group mt-7 inline-flex items-center gap-2 self-start text-sm font-medium text-foreground lg:mt-auto lg:pt-10 underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {t("allServices")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-3 md:gap-4">
            {items.map((item, index) => (
              <article
                key={item.index}
                data-reveal=""
                data-reveal-delay={80 + index * 70}
                className="group flex flex-col rounded-lg bg-[var(--md-sys-color-surface-container-high)] p-6 transition-colors duration-[var(--md-sys-motion-duration-medium)] ease-[var(--md-sys-motion-easing-standard)] hover:bg-[var(--md-sys-color-surface-container-highest)] active:bg-[var(--md-sys-color-surface-container-highest)] md:p-7"
              >
                <span className="type-label text-[var(--md-sys-color-on-surface-variant)] tabular-nums">
                  {item.index}
                </span>
                <h3 className="type-title mt-5 text-balance">{item.title}</h3>
                <p className="type-body mt-2.5 text-sm text-muted-foreground md:text-[0.9375rem]">
                  {item.description}
                </p>
                <p className="type-label mt-auto pt-6 text-[var(--md-sys-color-on-surface-variant)]">{item.meta}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
