import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { GlowLayer } from "@/components/site/glow-layer";
import { GradientField } from "@/components/site/gradient-field";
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
 * плашки, ни растра под текстом: контраст держит сам холст, а фон — мягкое
 * градиентное поле по краям экрана и нигде под заголовком.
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
      className={cn(
        "motion-section relative isolate -mt-20 flex flex-col pt-20",
        className,
      )}
    >
      {/*
        Поле уходит под кромки экрана и не заходит под текст: пятна стоят по
        краям, центр остаётся холстом. Слой CSS-ный, поэтому первый экран
        рисуется без JS. Поле занимает экран целиком (`fixed`), поэтому его
        кромка никогда не совпадает с кромкой полосы и не читается швом.
      */}
      <GradientField preset="hero" intensity={0.65} fixed />
      {/*
        Второй слой — живое свечение hazeglow: цветная сетка медленно
        переливается и слегка тянется за курсором. Растра нет, библиотека
        грузится только в браузере. Больше двух слоёв на странице нет.
      */}
      <GlowLayer preset="hero" intensity={0.62} />
      {/*
        Свет должен быть ярким по краям и тихим под текстом: иначе подзаголовок
        теряет контраст на тёплом пятне. Это мягкая затемняющая вуаль по
        колонке текста, а не стекло и не карточка — границ у неё не видно.
      */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(100%_85%_at_20%_40%,rgba(0,0,0,0.68),transparent_68%)]"
      />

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
                <dt className="font-mono text-[11px] tracking-[0.14em] text-white/45 uppercase">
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
        <div className="container relative z-10 pb-16 md:pb-24">
          <figure className="m-0 rounded-[var(--radius-xl)] bg-[var(--pip-elevated)] p-3">
            <div className="relative isolate aspect-[16/9] overflow-hidden rounded-[var(--radius-md)] bg-[var(--pip-canvas)]">
              <ProductFrame label={product.name} />
            </div>
            {/* Подпись — под кадром, а не поверх интерфейса. */}
            <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 pt-3 pb-1 text-xs text-white/55">
              <span className="text-sm font-medium text-white/85">{product.name}</span>
              {product.meta ? <span className="font-mono uppercase tracking-[0.12em]">{product.meta}</span> : null}
            </figcaption>
          </figure>
        </div>
      ) : null}
    </section>
  );
};

export { Hero138 };
