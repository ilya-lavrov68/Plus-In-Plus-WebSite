import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

import { getRequestTranslations } from "@/lib/server-i18n";

interface ServiceDirection {
  index: string;
  title: string;
  description: string;
  meta: string;
}

/**
 * Полоса «Услуги» на главной — ответ на вопрос «что вы делаете».
 *
 * Слева стоит закреплённая шапка: утверждение, одна фраза и ссылка в каталог.
 * Пока читатель идёт по списку, заголовок остаётся в кадре — так строкам не
 * нужны ни карточки, ни подписи-капс, чтобы не потеряться.
 *
 * Справа — строки услуг: номер, название, пояснение и практика. Строка —
 * единственная цель нажатия на всю ширину, под курсором она получает мягкий
 * тон и стрелку, а не подчёркивание. Разделяют строки волосяные линии: это
 * редакционный список, а не прайс-лист из карточек.
 *
 * Тексты — только то, что студия действительно делает (айдентика, цифровые
 * макеты, вывески и наружная реклама); ни цифр, ни клиентов, ни обещаний.
 */
export async function ServicesBand({ section }: { section: string }) {
  const t = await getRequestTranslations("servicesBand");
  const items = t.raw("items") as ServiceDirection[];

  return (
    <section id="services" className="section-y" data-section-label={section}>
      <span className="sr-only">{section}</span>
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="max-w-[14ch] text-balance text-[clamp(2.1rem,1.4rem+2.6vw,3.4rem)] leading-[1.02] font-medium tracking-[-0.035em]">
              {t("heading")}
            </h2>
            <p className="mt-5 max-w-[38ch] text-[15px] leading-[1.7] text-white/60 md:text-base">
              {t("lead")}
            </p>
            <Link
              href="/services"
              className="group mt-7 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-foreground underline-offset-[6px] transition-colors duration-[var(--pip-motion-hover)] hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {t("allServices")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-1"
              />
            </Link>
          </div>

          <ul>
            {items.map((item) => (
              <li key={item.index} className="relative">
                <div
                  aria-hidden="true"
                  className="h-px w-full bg-white/[0.08]"
                />
                <Link
                  href="/services"
                  /*
                   * Подсветка строки выходит за текст на отступ: без него номер
                   * прилипал к кромке плашки, а стрелка — к правому краю. Углы
                   * прямые: строка списка — это полоса, а не карточка.
                   */
                  className="group -mx-4 grid grid-cols-[2.25rem_minmax(0,1fr)] items-start gap-x-4 gap-y-2 px-4 py-7 transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.035] focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:grid-cols-[2.25rem_minmax(0,1fr)_auto] sm:gap-x-6 md:-mx-6 md:px-6 md:py-9"
                >
                  <span className="pt-1.5 text-[13px] font-semibold tabular-nums text-white/35 transition-colors group-hover:text-signal">
                    {item.index}
                  </span>

                  <span className="min-w-0">
                    <h3 className="text-[22px] leading-tight font-medium tracking-[-0.02em] text-foreground md:text-[26px]">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-[46ch] text-[15px] leading-[1.65] text-white/60">
                      {item.description}
                    </p>
                  </span>

                  <span className="col-start-2 flex items-center gap-3 sm:col-start-3 sm:pt-1.5">
                    <span className="text-[13px] font-medium text-white/45">
                      {item.meta}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 text-white/30 transition-[transform,color] duration-[var(--pip-motion-hover)] group-hover:translate-x-0.5 group-hover:text-signal"
                    />
                  </span>
                </Link>
              </li>
            ))}
            <li aria-hidden="true" className="h-px w-full bg-white/[0.08]" />
          </ul>
        </div>
      </div>
    </section>
  );
}
