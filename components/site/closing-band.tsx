import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SectionGlow } from "@/components/site/section-glow";
import { Button } from "@/components/ui/button";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { getRequestTranslations } from "@/lib/server-i18n";

/**
 * Финальная полоса главной.
 *
 * Та же грамматика, что у остальных полос: утверждение слева, пояснение и
 * действия справа. Крупный заголовок — единственный громкий элемент: дальше
 * одна акцентная кнопка и тихая ссылка на продукт, как на первом экране.
 *
 * Свет под полосой — из пресета студии, но приглушённый и с маской: последний
 * экран не должен перекрывать собой журнал и работы, которые стоят выше.
 * Геометрию поля выбирает рандомайзер (`lib/field-random.ts`), краски не
 * трогает.
 */
export async function ClosingBand() {
  const [t, hero] = await Promise.all([
    getRequestTranslations("home"),
    getRequestTranslations("hero"),
  ]);

  return (
    <section id="contact" className="section-y relative isolate overflow-hidden">
      <SectionGlow
        variant="dither"
        preset="cta"
        cell={HAZEGLOW_CELL.section}
        canvasFromPreset
        intensity={0.24}
      />

      <div className="container relative z-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-16">
          <div data-reveal="" className="md:col-span-7">
            <h2 className="type-headline max-w-2xl text-balance">
              {t("ctaTitle")}
            </h2>
          </div>

          <div
            data-reveal=""
            data-reveal-delay={80}
            className="flex flex-col gap-7 md:col-span-5"
          >
            <p className="max-w-md type-body text-muted-foreground md:text-lg">
              {t("ctaDescription")}
            </p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <Button size="lg" asChild>
                <Link href="/contact">{hero("startProject")}</Link>
              </Button>
              <Link
                href="/line-launcher"
                className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {hero("exploreProduct")}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
