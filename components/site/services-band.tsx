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
 * каталогом, справа — три практики строками с волосяными разделителями.
 * Карточек, иконок и обложек нет: типографика держит иерархию, а страница
 * листается дольше за счёт воздуха между строками.
 *
 * Тексты — только то, что студия действительно делает (айдентика, цифровые
 * макеты, вывески и наружная реклама); ни цифр, ни клиентов, ни обещаний.
 */
export async function ServicesBand() {
  const t = await getRequestTranslations("servicesBand");
  const items = t.raw("items") as ServiceDirection[];

  return (
    <section id="services" className="section-y-tight">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-20">
          <div data-reveal="" className="lg:flex lg:h-full lg:flex-col">
            <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl md:text-5xl">
              {t("heading")}
            </h2>

            <p className="measure mt-5 text-base leading-[1.75] text-muted-foreground md:text-lg">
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

          <div data-reveal="" data-reveal-delay={80} className="divide-y divide-white/[0.08]">
            {items.map((item) => (
              <div key={item.index} className="flex gap-5 py-7 first:pt-0 md:gap-8 md:py-9 md:first:pt-0">
                <span className="w-8 shrink-0 pt-1 font-mono text-xs text-muted-foreground tabular-nums">
                  {item.index}
                </span>
                <div className="min-w-0">
                  <h3 className="text-xl font-medium tracking-tight md:text-2xl">{item.title}</h3>
                  <p className="measure mt-2 text-sm leading-[1.7] text-muted-foreground md:text-base">
                    {item.description}
                  </p>
                  <p className="mt-3 font-mono text-[0.6875rem] tracking-[0.1em] text-foreground/45 uppercase">
                    {item.meta}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
