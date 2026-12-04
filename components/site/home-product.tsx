import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "@/components/ui/icons";

import { Button } from "@/components/ui/button";
import { PRODUCTS, productTagline } from "@/lib/products";
import { ProductDemo } from "@/components/site/product-demo";
import { productDemoLabels } from "@/components/site/product-demo-labels";
import { SectionHead } from "@/components/site/section-head";
import { hasPublicAsset } from "@/lib/asset-exists";
import { getRequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import {
  listPublishedStudioProducts,
  studioProductPath,
  type StudioProduct,
} from "@/lib/studio-products";

/**
 * Продукт студии на главной.
 *
 * Полоса устроена как остальные секции: один продукт строкой, без плашки и
 * подсветки поверхности. Слева — имя, одна фраза о назначении, состояние и
 * действия; справа — кадр интерфейса в собственных пропорциях, без обрезки.
 *
 * Источник — админка: опубликовали продукт, он вышел на главную. Пока в базе
 * пусто, показывается Line Launcher из статического реестра — главная не
 * остаётся без продукта.
 */

interface ProductTeaser {
  name: string;
  tagline: string;
  badge?: string;
  status?: string;
  href: string;
  repoUrl?: string;
  screenshot?: { src: string; alt: string };
}

/**
 * Кадры продукта владелец делает и загружает сам: пока файла нет, полоса
 * показывает нейтральную заглушку, а не выдуманный интерфейс.
 */
const LAUNCHER_SCREENSHOT = {
  src: "/assets/line-launcher/line-servers.webp",
  alt: "Интерфейс Line Launcher: список серверов",
};

function teaserFromRecord(
  product: StudioProduct,
  locale: string,
): ProductTeaser {
  return {
    name: product.name,
    tagline:
      (locale === "en"
        ? product.taglineEn || product.taglineRu
        : product.taglineRu || product.taglineEn) || product.name,
    badge: product.version || undefined,
    status: product.statusLabel || undefined,
    href: studioProductPath(product),
    repoUrl: product.repoUrl || undefined,
    // Скриншот показываем только там, где он действительно есть.
    screenshot:
      product.slug === "line-launcher" ? LAUNCHER_SCREENSHOT : undefined,
  };
}

function teaserFromRegistry(locale: string): ProductTeaser {
  const entry = PRODUCTS[0];
  return {
    name: entry.name,
    tagline: productTagline(entry, locale),
    badge: entry.badge,
    href: entry.href,
    repoUrl: "https://github.com/ilya-lavrov68/Line-Launcher",
    screenshot: LAUNCHER_SCREENSHOT,
  };
}

export async function HomeProduct({ section }: { section: string }) {
  const [locale, t, demoT] = await Promise.all([
    getRequestLocale(),
    getRequestTranslations("productPage"),
    getRequestTranslations("productDemo"),
  ]);

  let teaser: ProductTeaser;
  try {
    const [first] = await listPublishedStudioProducts();
    teaser = first
      ? teaserFromRecord(first, locale)
      : teaserFromRegistry(locale);
  } catch {
    // Витрина не должна ронять главную: упала база — показываем реестр.
    teaser = teaserFromRegistry(locale);
  }

  return (
    <section id="product" className="section-y">
      <div className="container">
        <SectionHead
          label={section}
          meta={
            [teaser.status, teaser.badge].filter(Boolean).join(" · ") ||
            undefined
          }
          heading={
            <Link
              href={teaser.href}
              className="underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {teaser.name}
            </Link>
          }
          lead={teaser.tagline}
          action={
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <Button asChild size="lg" variant="primary">
                <Link href={teaser.href} className="group">
                  {t("openProduct")}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="ml-1 size-4 transition-transform duration-[var(--pip-motion-hover)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </Button>

              {teaser.repoUrl ? (
                <a
                  href={teaser.repoUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {t("repoCta")}
                  <ExternalLink
                    aria-hidden="true"
                    className="size-4 text-muted-foreground transition-colors group-hover:text-foreground"
                  />
                </a>
              ) : null}
            </div>
          }
        />

        {/*
          Кадр продукта — уже контейнера и сдвинут вправо: первый экран уже
          показал окно во всю ширину, здесь важен другой масштаб, поэтому
          кадр читается как второе окно, а не как повтор первого. Пропорции
          собственные, без обрезки.
        */}
        <div className="mt-12 md:mt-16 lg:grid lg:grid-cols-[minmax(0,17rem)_minmax(0,52rem)] lg:items-start lg:justify-between lg:gap-16">
          {/*
            Справка о продукте: платформы, стек и состояние. Раньше слева от
            кадра была пустая плоскость, а главное о продукте знала только
            страница. Теперь читатель получает три факта сразу, без перехода.
          */}
          <dl
            data-reveal=""
            className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1 lg:gap-6 lg:pt-2"
          >
            {[
              { label: t("factPlatforms"), value: "Windows · macOS · Linux" },
              { label: t("factStack"), value: "Tauri 2.12 · Rust · React 19" },
              {
                label: t("factState"),
                value: [teaser.status, teaser.badge]
                  .filter(Boolean)
                  .join(" · "),
              },
            ].map((fact) => (
              <div key={fact.label}>
                <dt className="text-[13px] font-semibold text-white/45">
                  {fact.label}
                </dt>
                <dd className="mt-1.5 text-[15px] leading-[1.5] text-white/85">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>

          <div data-reveal="" data-reveal-delay={120} className="mt-10 lg:mt-0">
            <Link
              href={teaser.href}
              aria-label={teaser.name}
              className="block overflow-hidden rounded-lg bg-[var(--md-sys-color-surface-container-high)] p-2 [--pip-radius-outer:var(--radius-lg)] [--pip-nest-gap:0.5rem] transition-colors duration-[var(--md-sys-motion-duration-medium)] ease-[var(--md-sys-motion-easing-standard)] hover:bg-[var(--md-sys-color-surface-container-highest)] active:bg-[var(--md-sys-color-surface-container-highest)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {teaser.screenshot && hasPublicAsset(teaser.screenshot.src) ? (
                <Image
                  src={teaser.screenshot.src}
                  alt={teaser.screenshot.alt}
                  width={1600}
                  height={900}
                  sizes="(min-width: 1024px) 1400px, 100vw"
                  className="nested-radius h-auto w-full"
                />
              ) : (
                <div className="nested-radius relative aspect-[4/5] overflow-hidden bg-[var(--pip-canvas)] sm:aspect-[4/3]">
                  {/* Тот же интерфейс, что в первом экране, но статичным кадром:
                    продукт узнаётся, а второй цикл не тянет внимание. */}
                  <ProductDemo labels={productDemoLabels(demoT)} still />
                </div>
              )}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
