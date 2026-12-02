import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

import { SectionHead } from "@/components/site/section-head";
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
 * Шапка полосы — общая для всей главной (`SectionHead`): имя раздела, линия,
 * утверждение и лид. Ниже — не карточки, а список строк: номер моно, название,
 * одна фраза и подпись практики справа. Строки разделены волосяными линиями и
 * стоят на холсте — та же грамматика, что у списка услуг и у подвала.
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
                className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-1"
              />
            </Link>
          }
        />

        <ul className="mt-12 flex flex-col md:mt-16">
          {items.map((item) => (
            <li key={item.index} className="group relative">
              <div aria-hidden="true" className="h-px w-full bg-white/[0.08]" />
              <Link
                href="/services"
                className="grid gap-x-8 gap-y-3 py-7 transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.03] focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring md:grid-cols-12 md:items-baseline md:py-9"
              >
                <span className="font-mono text-xs text-white/50 md:col-span-1">
                  {item.index}
                </span>
                <h3 className="text-xl font-medium tracking-tight text-foreground md:col-span-4 md:text-2xl">
                  {item.title}
                </h3>
                <p className="max-w-[52ch] text-sm leading-[1.7] text-white/65 md:col-span-5 md:text-[15px]">
                  {item.description}
                </p>
                <span className="font-mono text-[11px] tracking-[0.14em] text-white/50 uppercase md:col-span-2 md:text-right">
                  {item.meta}
                </span>
              </Link>
            </li>
          ))}
          <li aria-hidden="true" className="h-px w-full bg-white/[0.08]" />
        </ul>
      </div>
    </section>
  );
}
