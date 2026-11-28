import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProcessBand, type ProcessBandStep } from "@/components/site/process-band";
import { processRigArt } from "@/components/figures/process-rig/art";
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
export async function ProcessSection() {
  const t = await getRequestTranslations("studio");
  const steps = t.raw("process") as ProcessBandStep[];

  return (
    <section id="process" className="section-y">
      <div className="container">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-16">
          <div data-reveal="" className="max-w-xl">
            <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl md:text-5xl">
              {t("processTitle")}
            </h2>
          </div>

          <div data-reveal="" data-reveal-delay={80} className="flex flex-col gap-5 md:max-w-sm">
            <p className="text-base leading-[1.75] text-muted-foreground">
              {t("processLead")}
            </p>
            <Link
              href="/studio"
              className="group inline-flex items-center gap-2 self-start text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {t("processAll")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        <ProcessBand
          steps={steps}
          art={processRigArt(t("processFigure"))}
          hint={t("processHint")}
        />
      </div>
    </section>
  );
}
