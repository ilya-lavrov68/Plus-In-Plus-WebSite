import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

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
  className?: string;
}

/**
 * Первый экран во всю высоту окна.
 *
 * Композиция держится на одном приёме: словесный знак набран во всю ширину
 * контейнера, а всё остальное прижато к его краям — рейка сверху, лид и
 * действие справа, факты карточками внизу. Поэтому экран читается как плакат,
 * а не как центрированная заглушка.
 *
 * Что происходит на входе: символы знака расшифровываются (`DecryptText`),
 * волосяная линия прочерчивается слева направо, текст и карточки поднимаются
 * лестницей. Всё это выключается системной настройкой «меньше движения».
 *
 * Фон — присланный владельцем градиент, ровно как в редакторе: без маски, без
 * собственной геометрии и без подмены базы холста. Пока ссылки нет, работает
 * фон сайта.
 *
 * Факты — карточки M3: роль `surface-container-high` (тон #1C1A1B), радиус
 * 16, слой состояния на наведении. Теней нет: объём даёт тон поверхности.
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

      <div className="container relative z-10 flex flex-1 flex-col pt-8 pb-6 md:pt-12 md:pb-8">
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

        <div className="flex flex-1 flex-col justify-center py-6 md:py-7">
          <h1 className="type-display">
            <DecryptText
              text={headingPrimary}
              trigger="mount"
              seed={5}
              className="block"
            />
          </h1>

          <div className="mt-6 grid gap-6 md:mt-8 md:grid-cols-12 md:items-end md:gap-10">
            {lead ? (
              <p
                data-reveal=""
                data-reveal-delay={160}
                className="type-body max-w-md text-[var(--md-sys-color-on-surface-variant)] md:col-span-5 md:text-lg"
              >
                {lead}
              </p>
            ) : null}

            {primaryCta ? (
              <div
                data-reveal=""
                data-reveal-delay={240}
                className="flex md:col-span-3 md:col-start-10 md:justify-end"
              >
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
          <dl className="grid gap-3 sm:grid-cols-3 md:gap-4">
            {facts.map((fact, index) => (
              <div
                key={fact.label}
                data-reveal=""
                data-reveal-delay={300 + index * 80}
                className="group rounded-lg bg-[var(--md-sys-color-surface-container-high)] p-5 transition-colors duration-[var(--md-sys-motion-duration-medium)] ease-[var(--md-sys-motion-easing-standard)] hover:bg-[var(--md-sys-color-surface-container-highest)] active:bg-[var(--md-sys-color-surface-container-highest)] md:p-6"
              >
                <dt className="type-label flex items-center gap-2.5 text-[var(--md-sys-color-on-surface-variant)]">
                  <span
                    aria-hidden="true"
                    className="block size-1 bg-signal/60 transition-colors duration-300 group-hover:bg-signal"
                  />
                  {fact.label}
                </dt>
                <dd className="mt-2.5 text-[0.9375rem] leading-[1.45] text-[var(--md-sys-color-on-surface)]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
};

export { Hero138 };
