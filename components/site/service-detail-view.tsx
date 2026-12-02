import Link from "next/link";
import { ArrowRight, Check } from "@/components/ui/icons";
import type { ReactNode } from "react";

import type { CatalogServiceItem } from "@/lib/studio-catalog";

export interface ServiceDetailLabels {
  includesTitle: string;
  shapesTitle: string;
  shapesLead?: string;
  resultTitle: string;
  relatedTitle: string;
  relatedAction: string;
}

export interface ServiceRelatedItem {
  slug: string;
  title: string;
  summary: string;
}

/**
 * Страница услуги.
 *
 * Композиция по Liner: утверждение и лид на холсте, действия под ними, справа
 * — смета-конфигуратор, слева — что входит в услугу списком. Ни обложки-
 * заглушки, ни карточек-близнецов: у услуги нет фотографии, поэтому первый
 * экран держит типографика, а не пустая плоскость.
 *
 * Ниже — соседние услуги строками: человек, который выбирает услугу, не должен
 * уходить в журнал или к пустому блоку.
 */
export function ServiceDetailView({
  service,
  categoryLabel,
  actions,
  configuratorSlot,
  related,
  labels,
}: {
  service: CatalogServiceItem;
  categoryLabel: string;
  actions: ReactNode;
  configuratorSlot?: ReactNode;
  related: ServiceRelatedItem[];
  labels: ServiceDetailLabels;
}) {
  return (
    <div className="section-y">
      <div className="container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.14em] text-white/50 uppercase">
              {categoryLabel}
            </p>
            <h1 className="type-display-medium mt-4 text-balance">{service.title}</h1>
            <p className="type-body mt-6 max-w-[56ch] text-[var(--md-sys-color-on-surface-variant)]">
              {service.fullDesc}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">{actions}</div>

            <div aria-hidden="true" className="mt-14 h-px w-full bg-white/[0.08]" />

            <section className="mt-10">
              <h2 className="type-title">{labels.includesTitle}</h2>
              <ul className="mt-5 flex flex-col">
                {service.includes.map((item, index) => (
                  <li key={index} className="flex items-start gap-4 py-4">
                    <Check
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-[var(--pip-accent-signal)]"
                    />
                    <span className="max-w-[62ch] text-[15px] leading-[1.7] text-white/75">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {service.shapes && service.shapes.length > 0 ? (
              <section className="mt-12">
                <h2 className="type-title">{labels.shapesTitle}</h2>
                {service.shapesIntroduction ? (
                  <p className="mt-3 max-w-[56ch] text-sm leading-[1.7] text-[var(--md-sys-color-on-surface-variant)]">
                    {service.shapesIntroduction}
                  </p>
                ) : null}
                <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {service.shapes.map((shape, index) => (
                    <li key={index} className="text-[15px] leading-[1.6] text-white/75">
                      {shape}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {service.resultText ? (
              <section className="mt-12">
                <h2 className="type-title">{labels.resultTitle}</h2>
                <p className="mt-3 max-w-[56ch] text-[15px] leading-[1.7] text-white/75">
                  {service.resultText}
                </p>
              </section>
            ) : null}
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">{configuratorSlot}</div>
          </div>
        </div>

        {related.length > 0 ? (
          <section className="mt-24 md:mt-32">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="type-title">{labels.relatedTitle}</h2>
              <Link
                href="/services"
                className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {labels.relatedAction}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-1"
                />
              </Link>
            </div>

            <ul className="mt-6 flex flex-col">
              {related.map((item) => (
                <li key={item.slug} className="group relative">
                  <div aria-hidden="true" className="h-px w-full bg-white/[0.08]" />
                  <Link
                    href={`/services/${item.slug}`}
                    className="grid gap-x-8 gap-y-2 py-6 transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.03] focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring md:grid-cols-12 md:items-baseline"
                  >
                    <h3 className="text-lg font-medium tracking-tight text-foreground md:col-span-4 md:text-xl">
                      {item.title}
                    </h3>
                    <p className="max-w-[56ch] text-sm leading-[1.6] text-white/60 md:col-span-8">
                      {item.summary}
                    </p>
                  </Link>
                </li>
              ))}
              <li aria-hidden="true" className="h-px w-full bg-white/[0.08]" />
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
