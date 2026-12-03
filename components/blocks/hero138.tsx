import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

import { ProductFrame } from "@/components/site/product-frame";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface HeroFact {
  label: string;
  value: string;
}

export interface Hero138Props {
  headingPrimary?: string;
  /** Одна фраза о студии под знаком. */
  lead?: string;
  /** Главное действие — бриф. */
  primaryCta?: {
    label: string;
    href: string;
  };
  /** Второе действие: доказательство, а не второй призыв. */
  secondaryCta?: {
    label: string;
    href: string;
  };
  /** Продукт под первым экраном: имя и версия для рамки кадра. */
  product?: { name: string; version?: string; meta?: string };
  /** Три факта о студии: услуги, продукт, процесс. Только правда с сайта. */
  facts?: HeroFact[];
  /** Надзаголовок: чем занимается студия. Одна строка без капса. */
  eyebrow?: string;
  className?: string;
}

/**
 * Первый экран студии.
 *
 * Композиция — из трёх ярусов на чистом холсте:
 *
 * 1. утверждение крупной строкой, под ним лид в одну колонку и действия
 *    слева, в одном ритме с текстом (раньше кнопки уезжали вправо и читались
 *    оторванной парой);
 * 2. справка о студии тремя колонками на волосяных линиях;
 * 3. кадр продукта во всю ширину контейнера.
 *
 * Декоративной подложки нет: ни холста WebGL, ни размытых пятен. Раньше за
 * текстом жил градиент из генератора, и на тёмном фоне он читался грязным
 * кругом, который к тому же обрезался краем секции. Владелец попросил убрать
 * такие пятна — свет в секции будет задаваться присланными градиентами.
 */
const Hero138 = ({
  headingPrimary = "Plus In Plus",
  lead,
  primaryCta = {
    label: "Обсудить проект",
    href: "/contact",
  },
  secondaryCta,
  product,
  facts = [],
  eyebrow,
  className,
}: Hero138Props) => {
  return (
    <section
      className={cn(
        "relative isolate -mt-20 flex flex-col bg-[var(--pip-canvas)] pt-20",
        className,
      )}
    >
      <div className="container relative z-10 flex flex-1 flex-col pt-14 pb-12 md:pt-24 md:pb-16">
        {eyebrow ? (
          <p className="text-sm font-semibold text-signal">{eyebrow}</p>
        ) : null}

        <h1
          className={cn(
            "type-display max-w-[20ch] text-balance",
            eyebrow && "mt-4",
          )}
        >
          {headingPrimary}
        </h1>

        <div className="mt-8 flex flex-col gap-8 md:mt-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          {lead ? (
            <p className="type-body max-w-[46ch] text-[var(--md-sys-color-on-surface-variant)] md:text-lg">
              {lead}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            {primaryCta ? (
              <Button size="lg" asChild>
                <Link href={primaryCta.href}>
                  {primaryCta.label}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
            ) : null}
            {secondaryCta ? (
              <Button size="lg" variant="outline" asChild>
                <Link href={secondaryCta.href}>{secondaryCta.label}</Link>
              </Button>
            ) : null}
          </div>
        </div>

        {facts.length ? (
          <>
            <div
              aria-hidden="true"
              className="mt-14 h-px w-full bg-white/[0.08] md:mt-20"
            />
            <dl className="grid gap-x-10 gap-y-8 pt-8 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-[13px] font-semibold text-white/55">
                    {fact.label}
                  </dt>
                  <dd className="mt-2 max-w-[30ch] text-[15px] leading-[1.5] text-white/85">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}
      </div>

      {/* Кадр продукта: рамка из тона, внутри — то, что уже есть у студии. */}
      {product ? (
        <div className="relative">
          <div className="container relative z-10 pb-16 md:pb-24">
            <figure className="pip-frame m-0">
              <div className="nested-radius relative isolate aspect-[16/9] overflow-hidden bg-[var(--pip-canvas)]">
                <ProductFrame label={product.name} />
              </div>
              {/* Подпись — под кадром, а не поверх интерфейса. */}
              <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 pt-3 pb-1 text-xs text-white/55">
                <span className="text-sm font-medium text-white/85">
                  {product.name}
                </span>
                {product.meta ? (
                  <span className="text-xs text-white/55">{product.meta}</span>
                ) : null}
              </figcaption>
            </figure>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export { Hero138 };
