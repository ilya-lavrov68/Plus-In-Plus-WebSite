import { ProcessBand, type ProcessBandStep } from "@/components/site/process-band";
import { processRigArt } from "@/components/figures/process-rig/art";
import { getRequestTranslations } from "@/lib/server-i18n";

/**
 * Блок «Как мы работаем» для главной.
 *
 * Источник текстов — словарь `studio`, чтобы описание процесса не расходилось
 * со страницей студии. Полоса устроена как разворот: этапы слева, станок
 * справа; станок показывает выбранный этап, а не украшает полосу.
 */
export async function ProcessSection() {
  const t = await getRequestTranslations("studio");
  const steps = t.raw("process") as ProcessBandStep[];

  return (
    <section className="section-y">
      <div className="container">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-end md:gap-16">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              {t("processTitle")}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-[1.75] text-muted-foreground">
              {t("processLead")}
            </p>
          </div>
        </div>

        <ProcessBand
          steps={steps}
          art={processRigArt(t("processFigure"))}
          allLabel={t("processAll")}
          href="/studio"
          hint={t("processHint")}
        />
      </div>
    </section>
  );
}
