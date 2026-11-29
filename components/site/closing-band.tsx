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
 * Dither под полосой — подпись бренда, поэтому маски нет: поле не глушится, а
 * текст и кнопки живут на собственной полупрозрачной подложке (`pip-glass` из дизайн-системы),
 * так что контраст не зависит от яркости растра.
 */
export async function ClosingBand({ section }: { section: string }) {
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
        mask={false}
        intensity={0.5}
      />

      <div className="pip-glass container relative z-10 rounded-lg px-6 py-8 md:px-10 md:py-12">
        {/* Последняя полоса — тот же счёт, что у остальных: 07 из шести полос. */}
        <div className="flex items-center gap-4">
          <span className="type-label tabular-nums text-signal">07</span>
          <span className="type-label text-[var(--md-sys-color-on-surface-variant)]">
            {section}
          </span>
          <span
            aria-hidden="true"
            className="rule-draw h-px flex-1 bg-[var(--md-sys-color-outline-variant)]"
          />
        </div>

        {/*
          Финальное утверждение набрано роли `display-medium`: это самый
          крупный текст после знака на первом экране, поэтому полоса читается
          как концовка, а не как ещё одна секция с заголовком.
        */}
        <h2 className="type-display-medium mt-10 max-w-5xl text-balance">
          {t("ctaTitle")}
        </h2>

        <div
          data-reveal=""
          data-reveal-delay={80}
          className="mt-10 grid gap-8 md:grid-cols-12 md:items-start md:gap-12"
        >

          <p className="type-body max-w-md text-muted-foreground md:col-span-6 md:text-lg">
            {t("ctaDescription")}
          </p>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-4 md:col-span-6 md:justify-end">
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
    </section>
  );
}
