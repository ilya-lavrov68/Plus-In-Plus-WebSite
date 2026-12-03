import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

import { ProcessBand, type ProcessBandStep } from "@/components/site/process-band";
import { SectionHead } from "@/components/site/section-head";
import { getRequestTranslations } from "@/lib/server-i18n";

/**
 * Блок «Как мы работаем» для главной.
 *
 * Источник текстов — словарь `studio`, чтобы описание процесса не расходилось
 * со страницей студии. Шапка полосы повторяет ритм остальных секций главной:
 * утверждение слева, лид и тихая ссылка справа. Ниже — разворот: этапы
 * строками слева, поверочный станок справа; станок показывает выбранный этап,
 * а не украшает полосу.
 */
export async function ProcessSection({ section }: { section: string }) {
  const t = await getRequestTranslations("studio");
  const steps = t.raw("process") as ProcessBandStep[];

  return (
    <section id="process" className="section-y">
      <div className="container">
        <SectionHead
          label={section}
          heading={t("processTitle")}
          lead={t("processLead")}
          action={
            <Link
              href="/studio"
              className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {t("processAll")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-1"
              />
            </Link>
          }
        />

        <ProcessBand
          steps={steps}
          figure={{
            src: "/assets/figures/process-studio.webp",
            alt: t("processFigure"),
          }}
          hint={t("processHint")}
        />
      </div>
    </section>
  );
}
