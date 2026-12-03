import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

import { Button } from "@/components/ui/button";
import { getRequestTranslations } from "@/lib/server-i18n";

/**
 * Финальная полоса главной.
 *
 * Та же грамматика, что у остальных полос: утверждение слева, пояснение и
 * действия справа. Крупный заголовок — единственный громкий элемент: дальше
 * одна акцентная кнопка и тихая ссылка на продукт, как на первом экране.
 *
 * Поле рисует хвост страницы (`components/site/page-tail.tsx`): одно полотно
 * от этой полосы до низа документа, включая футер. Текст и кнопки живут на
 * собственной стеклянной подложке (`pip-glass` из дизайн-системы), поэтому
 * контраст не зависит от яркости растра.
 */
export async function ClosingBand({ section }: { section: string }) {
  const [t, hero] = await Promise.all([
    getRequestTranslations("home"),
    getRequestTranslations("hero"),
  ]);

  return (
    <section
      id="contact"
      aria-label={section}
      data-section-label={section}
      className="section-y relative isolate overflow-hidden"
    >
      <div className="pip-glass container relative z-10 rounded-lg px-6 py-8 md:px-10 md:py-12">
        {/*
          Финальное утверждение набрано роли `display-medium`: это самый
          крупный текст после знака на первом экране, поэтому полоса читается
          как концовка, а не как ещё одна секция с заголовком.
        */}
        <h2 className="type-display-medium max-w-5xl text-balance">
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
            {/*
              Подчёркивание есть всегда, меняется только его цвет. Иначе на
              наведении браузер пересобирает строку и по стеклу на кадр
              пробегает штрих под текстом — та самая «чёркающая» перерисовка.
            */}
            <Link
              href="/line-launcher"
              className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline decoration-transparent underline-offset-[6px] transition-[color,text-decoration-color] hover:text-signal hover:decoration-signal focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {hero("exploreProduct")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
