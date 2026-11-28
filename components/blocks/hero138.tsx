import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DecryptText } from "@/components/site/motion/decrypt-text";
import { SectionGlow } from "@/components/site/section-glow";
import { Button } from "@/components/ui/button";
import { HERO_FIELD } from "@/lib/hazeglow-presets";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { cn } from "@/lib/utils";

export interface HeroFact {
  label: string;
  value: string;
}

export interface Hero138Props {
  headingMuted?: string;
  headingPrimary?: string;
  /** Одна фраза о студии под заголовком — как строка о продукте. */
  lead?: string;
  /** Одно главное действие. Второе действие — тихая текстовая ссылка. */
  primaryCta?: {
    label: string;
    href: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
  /** Три факта о студии: услуги, продукт, процесс. Только правда с сайта. */
  facts?: HeroFact[];
  className?: string;
}

/**
 * Первый экран — редакционный: имя студии, одна фраза и одна кнопка.
 *
 * Владелец выбрал направление B: центрированная типографика на цветном поле,
 * одно действие и тихая ссылка вместо второй кнопки, под ними — полоса фактов.
 * Цветное поле владельца лежит широкой полосой ровно под текстом и кнопками:
 * тёмная `#110F10` типографика стоит на светлом градиенте, а не на чёрном, и
 * при этом вся страница остаётся тёмной. Полосу растворяет линейная маска —
 * контейнера, рамки и карточки у неё нет. Ниже, уже на фоне секции, идёт
 * полоса из трёх фактов.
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
        "motion-section relative isolate flex min-h-[82svh] flex-col justify-center overflow-hidden bg-background pt-20 pb-12 md:min-h-[92svh] md:pt-32 md:pb-10",
        className,
      )}
    >
      <div className="container relative z-10 flex flex-1 flex-col justify-center">
        <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center text-center">
          {/*
            Поле владельца — только под текстом: краски, палитра и клетка из
            присланного градиента, форма и тихий ход — из HERO_FIELD. Края
            растворяются в фоне секции, чтобы страница оставалась тёмной.
          */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -bottom-20 left-1/2 -z-10 w-screen -translate-x-1/2 [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.28)_14%,#000_36%,#000_66%,rgba(0,0,0,0.3)_88%,transparent_100%)]"
          >
            <SectionGlow
              variant="dither"
              preset="hero"
              field={HERO_FIELD}
              cell={HAZEGLOW_CELL.hero}
              mask={false}
              canvasFromPreset
              intensity={1}
            />
          </div>
          <h1 className="text-[clamp(2.5rem,6.6vw,4.25rem)] leading-[1] font-medium tracking-[-0.025em] text-balance">
            <DecryptText
              text={headingMuted}
              trigger="mount"
              seed={3}
              className="block text-[#110f10]/70"
            />
            <DecryptText
              text={headingPrimary}
              trigger="mount"
              seed={5}
              className="mt-1 block text-[#110f10]"
            />
          </h1>

          {lead ? (
            <p
              data-reveal=""
              data-reveal-delay={90}
              className="mt-4 max-w-lg text-[1.0625rem] leading-[1.5] font-medium text-[#110f10] md:mt-6 md:text-lg"
            >
              {lead}
            </p>
          ) : null}

          <div
            data-reveal=""
            data-reveal-delay={120}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 md:mt-9"
          >
            {primaryCta && (
              <Button size="lg" asChild>
                <Link href={primaryCta.href}>{primaryCta.label}</Link>
              </Button>
            )}
            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="group inline-flex items-center gap-2 text-base font-medium text-[#110f10] underline-offset-[6px] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#110f10]"
              >
                {secondaryCta.label}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1"
                />
              </Link>
            )}
          </div>
        </div>
      </div>

      {facts.length ? (
        <div className="container relative z-10 mt-8 md:mt-16">
          <dl className="grid grid-cols-1 gap-x-10 sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1 pb-1 md:gap-1.5 md:pb-3">
                <span aria-hidden="true" className="mb-2 block h-px w-full bg-foreground/15 md:mb-3" />
                <dt className="font-mono text-[0.6875rem] font-medium tracking-[0.1em] text-foreground/55 uppercase">
                  {fact.label}
                </dt>
                <dd className="text-[0.875rem] leading-[1.4] font-medium text-foreground/85 md:text-[0.9375rem]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </section>
  );
};

export { Hero138 };
