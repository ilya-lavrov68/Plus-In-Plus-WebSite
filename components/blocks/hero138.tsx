import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DecryptText } from "@/components/site/motion/decrypt-text";
import { SectionGlow } from "@/components/site/section-glow";
import { Button } from "@/components/ui/button";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { cn } from "@/lib/utils";

export interface HeroFact {
  label: string;
  value: string;
}

export interface Hero138Props {
  headingPrimary?: string;
  /** Одна фраза о студии под знаком. */
  lead?: string;
  /** Одно главное действие. */
  primaryCta?: {
    label: string;
    href: string;
  };
  /** Три факта о студии: услуги, продукт, процесс. Только правда с сайта. */
  facts?: HeroFact[];
  className?: string;
}

/**
 * Первый экран во всю высоту окна.
 *
 * Композиция асимметричная, как разворот каталога: знак занимает восемь
 * колонок из двенадцати, лид и действие стоят в правой узкой колонке на его
 * базовой линии, ниже — три факта о студии. Экран читается сверху вниз как
 * плакат: поле, знак, пояснение, указатель. Бегущей строки и служебных меток
 * над полем больше нет — владелец убрал их как шум.
 *
 * Что происходит на входе: символы знака расшифровываются (`DecryptText`),
 * волосяная линия прочерчивается слева направо, текст и карточки поднимаются
 * лестницей. Всё это выключается системной настройкой «меньше движения».
 *
 * Фон — присланный владельцем градиент, ровно как в редакторе: без маски, без
 * собственной геометрии и без подмены базы холста. Пока ссылки нет, работает
 * фон сайта.
 *
 * Факты — три строки на стеклянной подложке: подпись и значение, без номеров
 * и без карточек. Одинаковые прямоугольники в ряд читались как ещё один список
 * преимуществ, а цифровые индексы — как грязь поверх чистого поля.
 */
const Hero138 = ({
  headingPrimary = "Plus In Plus",
  lead,
  primaryCta = {
    label: "Обсудить проект",
    href: "/contact",
  },
  facts = [],
  className,
}: Hero138Props) => {
  return (
    <>
      <section
        className={cn(
          // Поле заходит под стеклянную шапку: под ней сразу растр, без чёрной
          // полосы и без нарисованной линии. Отступ main компенсируется здесь.
          "motion-section relative isolate -mt-20 flex min-h-[calc(100svh-13rem)] flex-col pt-20 lg:min-h-[calc(100svh-10rem)]",
          className,
        )}
      >
        {/*
          Поле выходит за нижнюю кромку первого экрана: под плашкой фактов
          остаётся воздух, а не обрез растра. Растворение делает маска — дизер
          уходит в фон, как в подвале.
        */}
        <SectionGlow
          className="-z-20 -bottom-24 [mask-image:linear-gradient(to_bottom,#000_0%,#000_72%,rgba(0,0,0,0.62)_86%,transparent_100%)]"
          variant="dither"
          preset="hero"
          cell={HAZEGLOW_CELL.hero}
          mask={false}
          canvasFromPreset
          intensity={0.55}
        />

        <div className="container relative z-10 flex flex-1 flex-col pt-8 pb-16 md:pt-12 md:pb-20">
          {/*
            Знак — восемь колонок, лид и действие — четыре. Вместо
            центрированной колонки получается разворот: крупное слева, тихое
            справа на его базовой линии.
          */}
          <div className="flex flex-1 flex-col justify-center py-6 md:py-8">
            <div className="pip-glass grid gap-y-8 rounded-lg p-6 md:p-8 lg:grid-cols-12 lg:gap-x-12 lg:p-10">
              <div className="lg:col-span-8">
                <h1 className="type-display">
                  <DecryptText
                    text={headingPrimary}
                    trigger="mount"
                    seed={5}
                    className="block"
                  />
                </h1>
              </div>

              <div className="flex flex-col items-start gap-6 lg:col-span-4">
                {lead ? (
                  <p
                    data-reveal=""
                    data-reveal-delay={160}
                    className="type-body max-w-md text-[var(--md-sys-color-on-surface-variant)] md:text-lg"
                  >
                    {lead}
                  </p>
                ) : null}

                {primaryCta ? (
                  <div data-reveal="" data-reveal-delay={240}>
                    <Button size="lg" asChild>
                      <Link href={primaryCta.href}>
                        {primaryCta.label}
                        <ArrowRight
                          aria-hidden="true"
                          className="transition-transform duration-200 ease-out group-hover/cta:translate-x-1"
                        />
                      </Link>
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/*
        Плашка фактов живёт уже вне первого экрана: она наполовину уходит за
        его кромку на растр, а под ней остаётся расстояние до конца поля.
      */}
      {facts.length ? (
        <div className="container relative z-10 -mt-12 md:-mt-16">
          <div className="pip-glass rounded-lg px-5 py-4 md:px-6 md:py-5">
            <dl className="grid gap-y-5 sm:grid-cols-3 sm:gap-x-8">
              {facts.map((fact, index) => (
                <div
                  key={fact.label}
                  data-reveal=""
                  data-reveal-delay={300 + index * 80}
                  className="group"
                >
                  <dt className="type-label text-[var(--md-sys-color-on-surface-variant)]">
                    {fact.label}
                  </dt>
                  <dd className="mt-2 max-w-[26ch] text-[0.9375rem] leading-[1.45] text-[var(--md-sys-color-on-surface)]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      ) : null}
    </>
  );
};

export { Hero138 };
