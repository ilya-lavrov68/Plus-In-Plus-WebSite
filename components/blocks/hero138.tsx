import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { DecryptText } from "@/components/site/motion/decrypt-text";
import { SectionGlow } from "@/components/site/section-glow";
import { Ticker } from "@/components/site/ticker";
import { Button } from "@/components/ui/button";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { cn } from "@/lib/utils";

export interface HeroFact {
  label: string;
  value: string;
}

export interface Hero138Props {
  headingMuted?: string;
  headingPrimary?: string;
  /** Одна фраза о студии под знаком. */
  lead?: string;
  /** Одно главное действие. */
  primaryCta?: {
    label: string;
    href: string;
  };
  /** Второе действие — тихая ссылка в верхней рейке. */
  secondaryCta?: {
    label: string;
    href: string;
  };
  /** Три факта о студии: услуги, продукт, процесс. Только правда с сайта. */
  facts?: HeroFact[];
  /** Настоящие направления студии для нижней ленты. */
  ticker?: string[];
  className?: string;
}

/**
 * Первый экран во всю высоту окна.
 *
 * Композиция асимметричная, как разворот каталога: знак занимает восемь
 * колонок из двенадцати, лид и действие стоят в правой узкой колонке на его
 * базовой линии, ниже — нумерованный указатель из трёх фактов с волосяными
 * линейками вместо одинаковых карточек, в самом низу — бегущая строка
 * направлений. Экран читается сверху вниз как плакат: знак, пояснение,
 * указатель, лента.
 *
 * Что происходит на входе: символы знака расшифровываются (`DecryptText`),
 * волосяная линия прочерчивается слева направо, текст и карточки поднимаются
 * лестницей. Всё это выключается системной настройкой «меньше движения».
 *
 * Фон — присланный владельцем градиент, ровно как в редакторе: без маски, без
 * собственной геометрии и без подмены базы холста. Пока ссылки нет, работает
 * фон сайта.
 *
 * Факты — не карточки, а строки указателя: номер, подпись, значение и линейка
 * сверху. Одинаковые прямоугольники в ряд читались как ещё один список
 * преимуществ, поэтому здесь работает типографика, а не поверхность.
 */
const Hero138 = ({
  headingMuted = "Дизайн-студия",
  headingPrimary = "Plus In Plus",
  lead,
  primaryCta = {
    label: "Обсудить проект",
    href: "/contact",
  },
  secondaryCta = {
    label: "Смотреть работы",
    href: "/work",
  },
  facts = [],
  ticker = [],
  className,
}: Hero138Props) => {
  return (
    <section
      className={cn(
        "motion-section relative isolate flex min-h-[calc(100svh-5rem-4.5rem)] flex-col overflow-hidden lg:min-h-[calc(100svh-5rem)]",
        className,
      )}
    >
      {/* Поле владельца — как в редакторе: применяется целиком. */}
      <SectionGlow
        className="-z-20"
        variant="dither"
        preset="hero"
        cell={HAZEGLOW_CELL.hero}
        mask={false}
        canvasFromPreset
        intensity={0.55}
      />

      {/*
        Скрим по правилам M3 для текста поверх медиа: поле остаётся цветным, но
        контраст текста не зависит от того, какой кадр прислал владелец.
      */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(17,15,16,0.78)_0%,rgba(17,15,16,0.62)_42%,rgba(17,15,16,0.9)_100%)]"
      />

      <div className="container relative z-10 flex flex-1 flex-col pt-8 pb-0 md:pt-12">
        <div className="flex items-start justify-between gap-6">
          <div className="type-label flex items-center gap-3 text-[var(--md-sys-color-on-surface-variant)]">
            <span aria-hidden="true" className="relative block size-2">
              <span className="hero-pulse absolute inset-0 bg-signal" />
            </span>
            <span>{headingMuted}</span>
          </div>

          {secondaryCta ? (
            <Link
              href={secondaryCta.href}
              className="type-label group inline-flex items-center gap-2 text-[var(--md-sys-color-on-surface-variant)] underline-offset-[6px] transition-colors duration-[var(--md-sys-motion-duration-short)] ease-[var(--md-sys-motion-easing-standard)] hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {secondaryCta.label}
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          ) : null}
        </div>

        {/* Рейка-разделитель: прочерчивается при загрузке. */}
        <span
          aria-hidden="true"
          className="hero-rule mt-5 block h-px w-full bg-white/15"
        />

        {/*
          Знак — восемь колонок, лид и действие — четыре. Вместо центрированной
          колонки получается разворот: крупное слева, тихое справа на его
          базовой линии.
        */}
        <div className="grid flex-1 items-center gap-y-8 py-8 md:py-10 lg:grid-cols-12 lg:gap-x-12">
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

          <div className="flex flex-col items-start gap-6 lg:col-span-4 lg:pl-8">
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

        {facts.length ? (
          <dl className="grid gap-y-6 sm:grid-cols-3 sm:gap-x-8">
            {facts.map((fact, index) => (
              <div
                key={fact.label}
                data-reveal=""
                data-reveal-delay={300 + index * 80}
                className="group"
              >
                <span
                  aria-hidden="true"
                  className="mb-4 block h-px w-full bg-white/15"
                />
                <span
                  aria-hidden="true"
                  className="block font-mono text-xl leading-none tabular-nums text-signal"
                >
                  0{index + 1}
                </span>
                <dt className="type-label mt-3 text-[var(--md-sys-color-on-surface-variant)]">
                  {fact.label}
                </dt>
                <dd className="mt-2 max-w-[26ch] text-[0.9375rem] leading-[1.45] text-[var(--md-sys-color-on-surface)]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        {ticker.length ? (
          <div className="mt-8 pb-5 md:pb-6">
            <span aria-hidden="true" className="block h-px w-full bg-white/15" />
            <Ticker items={ticker} className="mt-4" />
          </div>
        ) : null}
      </div>
    </section>
  );
};

export { Hero138 };
