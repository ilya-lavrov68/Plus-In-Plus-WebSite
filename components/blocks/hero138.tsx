import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

import { HeroHaze } from "@/components/site/hero-haze";
import { HERO_HAZE } from "@/lib/haze-preset";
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
  className?: string;
}

/**
 * Первый экран студии.
 *
 * Композиция по Liner: одно утверждение крупной строкой на чистом холсте,
 * под ним лид и два действия, ниже — кадр продукта в рамке. Ни стеклянной
 * плашки, ни растра под текстом: контраст держит сам холст, а фон — пресет
 * hazeglow из генератора (владелец, итерация 33), без правок его значений.
 *
 * Факты стоят строкой под действиями: подпись моно и значение, без карточек
 * и номеров — это справка о студии, а не список преимуществ.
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
  className,
}: Hero138Props) => {
  return (
    <section
      /* Тон первого экрана — `background` пресета: шейдер красит холст тем же
         цветом, поэтому шва между полосой света и холстом нет, а без WebGL2
         остаётся ровный тон вместо дыры. */
      style={{ backgroundColor: HERO_HAZE.background }}
      className={cn(
        "motion-section relative isolate -mt-20 flex flex-col pt-20",
        className,
      )}
    >
      <div className="container relative z-10 flex flex-1 flex-col pt-10 pb-14 md:pt-16 md:pb-20">
        <h1 className="type-display max-w-[22ch] text-balance">
          {headingPrimary}
        </h1>

        <div className="mt-8 grid items-start gap-8 md:mt-10 lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-7">
            {lead ? (
              <p className="type-body max-w-[52ch] text-[var(--md-sys-color-on-surface-variant)] md:text-lg">
                {lead}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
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
          <dl className="mt-12 grid gap-x-8 gap-y-6 border-t-0 pt-8 sm:grid-cols-3 md:mt-16">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="font-mono text-[11px] tracking-[0.14em] text-white/50 uppercase">
                  {fact.label}
                </dt>
                <dd className="mt-2 max-w-[28ch] text-[15px] leading-[1.45] text-white/85">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      {/* Кадр продукта: рамка из тона, внутри — то, что уже есть у студии. */}
      {product ? (
        <div className="relative">
          {/* Свет первого экрана привязан к кадру продукта, а не к верху
              секции: полоса пресета начинается ниже строк с текстом при любой
              длине заголовка — и на телефоне тоже. */}
          <HeroHaze className="inset-x-0 -top-[16svh] bottom-0 md:-top-[34svh]" />
          <div className="container relative z-10 pb-16 md:pb-24">
            <figure className="pip-frame m-0">
              <div className="nested-radius relative isolate aspect-[16/9] overflow-hidden bg-[var(--pip-canvas)]">
                <ProductFrame label={product.name} />
              </div>
              {/* Подпись — под кадром, а не поверх интерфейса. */}
              <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 pt-3 pb-1 text-xs text-white/55">
                <span className="text-sm font-medium text-white/85">{product.name}</span>
                {product.meta ? (
                  <span className="font-mono uppercase tracking-[0.12em]">{product.meta}</span>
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
