import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { MediaPlaceholder } from "@/components/site/media-placeholder";
import { ProductFrame } from "@/components/site/product-frame";
import { SiteFrame } from "@/components/site/site-frame";
import { Button } from "@/components/ui/button";
import { hasPublicAsset } from "@/lib/asset-exists";
import { getRequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import { getWorkCase, localizeWorkCase } from "@/lib/work-cases";

/**
 * Страница кейса: контекст → задача → что сделали → результат, затем галерея.
 * Содержимое живёт в `lib/work-cases.ts`, чтобы индекс и страница кейса не
 * расходились, а факты проверялись в одном месте.
 */
export async function WorkCaseView({ slug }: { slug: string }) {
  const item = getWorkCase(slug);
  if (!item) notFound();

  const [locale, t] = await Promise.all([
    getRequestLocale(),
    getRequestTranslations("work"),
  ]);
  const view = localizeWorkCase(item, locale === "ru" ? "ru" : "en");

  return (
    <div className="bg-background">
      <article className="container section-y">
        <Link
          href="/work"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors duration-[var(--pip-motion-hover)] hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t("back")}
        </Link>

        <header className="mt-8 max-w-4xl">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            <span>{view.discipline}</span>
            <span className="tracking-normal normal-case">{view.year}</span>
          </p>
          <h1 className="mt-5 text-4xl font-medium tracking-tight sm:text-5xl lg:text-6xl">
            {view.title}
          </h1>
          <p className="measure mt-6 text-base leading-[1.75] text-muted-foreground md:text-lg">
            {view.lead}
          </p>
        </header>

        {/*
          Кадр кейса: пока файла нет, кадр собирается из разметки — окно
          продукта или окно сайта. Пустая плоскость с одиноким знаком на месте
          главного кадра читается как сломанная картинка.
        */}
        <div className="mt-10 overflow-hidden rounded-lg bg-[var(--pip-elevated)] p-2 sm:p-2.5">
          {view.frame === "app" ? (
            <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-[var(--pip-canvas)]">
              <ProductFrame label={view.title} />
            </div>
          ) : view.frame === "site" ? (
            <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-[var(--pip-canvas)]">
              <SiteFrame />
            </div>
          ) : hasPublicAsset(view.cover) ? (
            <img
              src={view.cover}
              alt={view.coverAlt ?? ""}
              className="h-auto w-full rounded-md"
            />
          ) : (
            <MediaPlaceholder className="aspect-[16/9] rounded-md" />
          )}
        </div>

        {/* Факты кейса — справка строкой, а не четыре карточки-близнеца. */}
        <div aria-hidden="true" className="mt-12 h-px w-full bg-white/[0.08]" />
        <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {view.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="font-mono text-[11px] tracking-[0.14em] text-white/45 uppercase">
                {fact.label}
              </dt>
              <dd className="mt-2 text-[15px] leading-[1.45] text-white/85">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
              {t("caseEyebrow")}
            </p>
          </div>
          <div className="space-y-12 lg:col-span-8">
            {view.sections.map((section) => (
              <section key={section.title} data-reveal="">
                <h2 className="text-2xl font-medium tracking-tight md:text-3xl">
                  {section.title}
                </h2>
                <p className="measure mt-4 text-base leading-[1.75] text-muted-foreground">
                  {section.body}
                </p>
                {section.bullets?.length ? (
                  <ul className="mt-6 space-y-3">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="text-base leading-relaxed">
                        <span className="text-[var(--md-sys-color-on-surface)]">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </div>

        {view.gallery.length > 0 ? (
          <div className="mt-20">
            <h2 className="text-2xl font-medium tracking-tight md:text-3xl">
              {t("galleryTitle")}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              {view.gallery.map((image) => (
                <figure key={image.src} className="flex flex-col gap-3">
                  <div className="overflow-hidden bg-white/[0.05] p-1.5">
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full bg-background object-contain"
                    />
                  </div>
                  {image.caption ? (
                    <figcaption className="text-sm text-muted-foreground">
                      {image.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          </div>
        ) : null}

        {view.related.length > 0 ? (
          <div className="mt-16 flex flex-wrap gap-3">
            {view.related.map((link) => (
              <Button key={link.href} asChild variant="neutral">
                <Link href={link.href}>{link.label[locale === "ru" ? "ru" : "en"]}</Link>
              </Button>
            ))}
          </div>
        ) : null}
      </article>

    </div>
  );
}
