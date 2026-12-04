import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

import {
  ProductDemo,
  type ProductDemoLabels,
} from "@/components/site/product-demo";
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
  /** Продукт первого экрана: имя, версия и подписи живого макета. */
  product?: { name: string; version?: string; meta?: string };
  /** Подписи интерфейса внутри макета — из словаря, без хардкода. */
  demo?: ProductDemoLabels;
  /** Три факта о студии: услуги, продукт, процесс. Только правда с сайта. */
  facts?: HeroFact[];
  /** Надзаголовок: чем занимается студия. Одна строка без капса. */
  eyebrow?: string;
  className?: string;
}

/**
 * Первый экран студии — с упором на продукт.
 *
 * Порядок чтения повторяет премиальные SaaS-лендинги: короткое утверждение,
 * одна фраза и действие, и сразу за ними — живое окно продукта во всю ширину.
 * Раньше кадр стоял последним, после справки, и читался иллюстрацией к тексту;
 * теперь он главный герой, а факты студии идут под ним спокойной справкой.
 *
 * Декоративной подложки нет: ни холста WebGL, ни размытых пятен — только
 * плоский холст и настоящий интерфейс Line Launcher.
 */
export const Hero138 = ({
  headingPrimary = "Plus In Plus",
  lead,
  primaryCta = {
    label: "Обсудить проект",
    href: "/contact",
  },
  secondaryCta,
  product,
  demo,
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
      {/*
        Композиция как у Liner: утверждение по центру, действие под ним, и
        сразу за ним — окно продукта. Центр держит внимание на слове и кадре,
        поэтому текст не спорит с интерфейсом за левый край.
      */}
      <div className="container relative z-10 pt-12 pb-10 md:pt-16 md:pb-12">
        <div className="mx-auto flex max-w-[54rem] flex-col items-center text-center">
          {eyebrow ? (
            <p className="text-sm font-semibold text-signal">{eyebrow}</p>
          ) : null}

          <h1 className={cn("type-display text-balance", eyebrow && "mt-4")}>
            {headingPrimary}
          </h1>

          {lead ? (
            <p className="type-body mt-6 max-w-[52ch] text-balance text-[var(--md-sys-color-on-surface-variant)] md:mt-7 md:text-lg">
              {lead}
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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
      </div>

      {/*
        Продукт — главный герой экрана. Кадр выходит за сетку контейнера и
        занимает почти всю ширину окна, как снимок приложения у Liner: на
        таком масштабе интерфейс читается, а не угадывается.
      */}
      {product && demo ? (
        <div className="relative z-10 px-4 pb-12 sm:px-6 md:pb-16">
          <figure className="pip-frame mx-auto m-0 w-full max-w-[86rem]">
            <div className="nested-radius relative isolate aspect-[3/4] overflow-hidden bg-[#0B0A0B] sm:aspect-[16/9] lg:aspect-auto lg:h-[clamp(480px,56vh,640px)]">
              <ProductDemo labels={demo} watermark />
            </div>
            {/* Подпись — под кадром, а не поверх интерфейса. */}
            <figcaption className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 px-1 pt-3 pb-1">
              <span className="text-sm font-medium text-white/85">
                {product.name}
              </span>
              {product.meta ? (
                <>
                  <span aria-hidden="true" className="h-3 w-px bg-white/15" />
                  <span className="text-xs text-white/55">{product.meta}</span>
                </>
              ) : null}
            </figcaption>
          </figure>
        </div>
      ) : null}

      {facts.length ? (
        <div className="container relative z-10 pb-14 md:pb-20">
          <div aria-hidden="true" className="h-px w-full bg-white/[0.08]" />
          <dl className="grid gap-x-10 gap-y-8 pt-8 text-center sm:grid-cols-3 sm:text-left">
            {facts.map((fact) => (
              <div key={fact.label} className="mx-auto max-w-[34ch] sm:mx-0">
                <dt className="text-[13px] font-semibold text-white/55">
                  {fact.label}
                </dt>
                <dd className="mt-2 max-w-[30ch] text-[15px] leading-[1.5] text-white/85">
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
