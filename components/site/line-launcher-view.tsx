import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "@/components/ui/icons";

import {
  LineLauncherDownload,
  type DownloadCopy,
} from "@/components/site/line-launcher-download";
import { InlineMarkdown } from "@/components/site/inline-markdown";
import { ProductDownloads } from "@/components/site/product-downloads";
import { Button } from "@/components/ui/button";
import { formatChangelogDate } from "@/lib/changelog-format";
import { getChangelog } from "@/lib/changelog";
import { getRequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import {
  ProductDemo,
  type ProductDemoLabels,
} from "@/components/site/product-demo";
import { productDemoLabels } from "@/components/site/product-demo-labels";
import { hasPublicAsset } from "@/lib/asset-exists";
import { getStudioProductBySlug } from "@/lib/studio-products";
import { cn } from "@/lib/utils";

const REPOSITORY_URL = "https://github.com/ilya-lavrov68/Line-Launcher";
const SCREENSHOT_DIR = "/assets/line-launcher";

/**
 * Кадр продукта. Владелец загружает настоящие экраны сам; пока файла нет,
 * на его месте стоит нейтральная заглушка вместо битой картинки.
 */
function Shot({
  src,
  alt,
  sizes,
  demo,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  /** Подписи окна продукта для кадра из разметки, если снимка ещё нет. */
  demo: ProductDemoLabels;
  className?: string;
}) {
  if (!hasPublicAsset(src)) {
    /*
     * Снимка нет — показываем настоящий интерфейс продукта: тот же макет,
     * что в первом экране, статичным кадром. Раньше здесь стояла серая
     * заглушка, и страница превращалась в ряд одинаковых пустых рамок.
     */
    return (
      <div className={cn("relative aspect-[2/1] w-full", className)}>
        <ProductDemo labels={demo} still />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={1600}
      height={900}
      sizes={sizes}
      className={className}
    />
  );
}

interface Fact {
  label: string;
  value: string;
}

interface Feature {
  title: string;
  text: string;
}

interface Screenshot {
  src: string;
  caption: string;
  alt: string;
}

/**
 * Страница flagship-продукта.
 *
 * Все утверждения взяты из публичного репозитория Line Launcher: описание,
 * возможности, платформы и стек. Публичных релизов у проекта нет, поэтому панель
 * скачивания показывает структуру (версия × платформа × формат), но все форматы
 * помечены как неопубликованные, а кнопка скачивания неактивна.
 */
export async function LineLauncherView() {
  const [locale, t, demoT] = await Promise.all([
    getRequestLocale(),
    getRequestTranslations("lineLauncher"),
    getRequestTranslations("productDemo"),
  ]);
  const demo = productDemoLabels(demoT);

  const facts = t.raw("facts") as Fact[];
  const download = t.raw("download") as DownloadCopy;
  const features = t.raw("features") as Feature[];
  const gallery = t.raw("gallery") as Screenshot[];
  // Показываем только те кадры, файлы которых действительно лежат в `public/`.
  const galleryShots = gallery.filter((shot) =>
    hasPublicAsset(`${SCREENSHOT_DIR}/${shot.src}.webp`),
  );
  const whatsNew = t.raw("whatsNew") as { title: string; link: string };
  const links = t.raw("links") as {
    repo: string;
    issues: string;
    releases: string;
  };
  // Блок краткий и честный: записи берутся из той же истории версий, что и
  // страница changelog. Нет данных — нет и блока.
  const recent = getChangelog()?.entries.slice(0, 3) ?? [];

  // Загрузки приходят из админки: архив кода есть всегда, установщики появятся
  // после релиза. Если записи продукта нет (база только на чтение), остаётся
  // прежняя панель «версия × платформа × формат».
  const product = await getStudioProductBySlug("line-launcher").catch(
    () => null,
  );

  return (
    <div className="relative isolate bg-[var(--pip-canvas)]">
      {/* Один фон на всю страницу: без швов между секциями и без повторов. */}
      <section className="relative border-0 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="container relative z-10">
          <div className="grid items-start gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <div>
              <h1 className="type-headline">{t("title")}</h1>
              <p className="measure mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
                {t("lead")}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" variant="primary">
                  <Link href="/contact">{t("contactCta")}</Link>
                </Button>
                <Button asChild size="lg" variant="neutral">
                  <a
                    href={REPOSITORY_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <ExternalLink aria-hidden="true" />
                    {t("repoCta")}
                  </a>
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="rounded-sm bg-secondary px-3 py-1 font-medium text-secondary-foreground">
                  {t("status")}
                </span>
                <Link
                  href="/line-launcher/changelog"
                  className="inline-flex items-center gap-1.5 text-sm text-foreground underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white/70 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {t("changelogCta")}
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
                <p className="measure text-xs leading-relaxed text-muted-foreground">
                  {t("releaseNote")}
                </p>
              </div>
            </div>

            <div>
              {/* Первый экран показывает настоящий интерфейс, а не фоновую
                  графику: скриншот честнее и спокойнее любого паттерна. */}
              <div className="pip-frame relative overflow-hidden">
                <div className="nested-radius relative aspect-[4/3] w-full overflow-hidden bg-[var(--pip-canvas)]">
                  <ProductDemo labels={demo} still />
                </div>
              </div>
              <p className="mt-4 max-w-[26rem] text-sm leading-relaxed text-white/50">
                {t("buildBody")}
              </p>
            </div>
          </div>

          {/* Факты продукта — строки на волосяных линиях, как справка на
              главной: подпись мелким тоном, значение крупнее. Карточек нет. */}
          <dl className="mt-14 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="pt-5">
                <span
                  aria-hidden="true"
                  className="mb-4 block h-px w-full bg-white/[0.08]"
                />
                <dt className="text-[13px] font-semibold text-white/45">
                  {fact.label}
                </dt>
                <dd className="mt-2 text-[15px] leading-[1.45] text-white/85">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* `id="download"` — цель ссылки «Скачать» в подвале. */}
      <section id="download" className="relative scroll-mt-24 pb-16 md:pb-20">
        <div className="container relative z-10">
          {product && product.downloads.length > 0 ? (
            <ProductDownloads
              downloads={product.downloads}
              title={download.title}
              version={product.version}
              locale={locale}
              repoUrl={product.repoUrl}
              flat
            />
          ) : (
            <LineLauncherDownload copy={download} />
          )}
        </div>
      </section>

      {recent.length > 0 ? (
        <section className="relative pb-16 md:pb-20">
          <div className="container relative z-10">
            <div>
              <span
                aria-hidden="true"
                className="mb-6 block h-px w-full bg-white/[0.08]"
              />
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
                  {whatsNew.title}
                </h2>
                <Link
                  href="/line-launcher/changelog"
                  className="text-sm text-signal underline-offset-4 hover:underline"
                >
                  {whatsNew.link}
                </Link>
              </div>
              <ul className="mt-6 grid">
                {recent.map((entry) => (
                  <li
                    key={entry.version}
                    className="grid gap-1 pt-5 sm:grid-cols-[7rem_1fr] sm:gap-6"
                  >
                    <div className="flex items-baseline gap-2 sm:flex-col sm:gap-0.5">
                      <span className="font-mono text-sm text-foreground">
                        {entry.version}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatChangelogDate(entry.date, locale)}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      <InlineMarkdown
                        text={entry.intro[0] ?? entry.sections[0]?.title ?? ""}
                        repositoryUrl={REPOSITORY_URL}
                      />
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-0 py-16 md:py-24">
        <div className="container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <h2 className="type-title self-start text-2xl sm:text-3xl">
            {t("whatTitle")}
          </h2>
          <div className="measure space-y-4 text-base leading-relaxed text-white/60">
            <p>{t("whatLead")}</p>
            <p>{t("whatBody")}</p>
          </div>
        </div>
        {/*
          Кадр здесь снят: первый экран уже показывает живое окно продукта,
          а галерея ниже — экран целиком. Третий такой же кадр делал раздел
          повтором, поэтому «Что это» остаётся текстом на холсте.
        */}
      </section>

      <section className="relative py-16 md:py-24">
        <div className="container relative z-10">
          <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
            {t("featuresTitle")}
          </h2>
          <div className="mt-10 grid gap-x-12 gap-y-2 sm:grid-cols-2">
            {features.map((feature, index) => (
              <article key={feature.title} className="pt-5 pb-7">
                <span
                  aria-hidden="true"
                  className="mb-4 block h-px w-full bg-white/[0.08]"
                />
                <span className="font-mono text-xs text-white/35">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-lg font-medium tracking-tight">
                  {feature.title}
                </h3>
                <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-white/60">
                  {feature.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
              {t("galleryTitle")}
            </h2>
            <p className="max-w-[30ch] text-xs leading-relaxed text-white/45">
              {t("galleryNote")}
            </p>
          </div>
          <div className="mt-10 space-y-14">
            {/*
              Только реальные снимки. Пока их нет, вместо восьми одинаковых
              рамок показываем один настоящий экран продукта — ряд заглушек
              читался как поломка, а не как галерея.
            */}
            {galleryShots.length ? (
              galleryShots.map((shot) => (
                <figure
                  key={shot.src}
                  className="grid gap-4 lg:grid-cols-[0.3fr_0.7fr] lg:items-end lg:gap-10"
                >
                  <figcaption className="max-w-[32ch] text-sm leading-relaxed text-white/55 lg:mb-4">
                    {shot.caption}
                  </figcaption>
                  <div className="pip-frame overflow-hidden">
                    <Shot
                      src={`${SCREENSHOT_DIR}/${shot.src}.webp`}
                      alt={shot.alt}
                      demo={demo}
                      sizes="(min-width: 1024px) 900px, 100vw"
                      className="nested-radius h-auto w-full"
                    />
                  </div>
                </figure>
              ))
            ) : (
              <figure className="grid gap-4 lg:grid-cols-[0.3fr_0.7fr] lg:items-end lg:gap-10">
                <figcaption className="max-w-[32ch] text-sm leading-relaxed text-white/55 lg:mb-4">
                  {t("galleryNote")}
                </figcaption>
                <div className="pip-frame overflow-hidden p-2">
                  <div className="nested-radius relative aspect-[4/3] w-full overflow-hidden bg-[var(--pip-canvas)]">
                    <ProductDemo labels={demo} still />
                  </div>
                </div>
              </figure>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        {/* Две темы продукта — колонки с волосяной линией сверху, без карточек. */}
        <div className="container grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-3 pt-5">
            <span
              aria-hidden="true"
              className="mb-2 block h-px w-full bg-white/[0.08]"
            />
            <h2 className="text-lg font-medium">{t("privacyTitle")}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("privacyBody")}
            </p>
          </div>
          <div className="flex flex-col gap-3 pt-5">
            <span
              aria-hidden="true"
              className="mb-2 block h-px w-full bg-white/[0.08]"
            />
            <h2 className="text-lg font-medium">{t("buildTitle")}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("buildBody")}
            </p>
          </div>
        </div>
      </section>

      <section className="relative pb-16 md:pb-20">
        <div className="container relative z-10">
          {/* Полоса ссылок вместо JetBrains-трио: документации и сообщества у
              проекта нет, поэтому остаются только существующие адреса. */}
          <nav aria-label={t("linksLabel")} className="pt-5">
            <ul className="flex flex-wrap items-baseline gap-x-8 gap-y-2 text-sm">
              <li>
                <a
                  href={REPOSITORY_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  {links.repo}
                </a>
              </li>
              <li>
                <a
                  href={`${REPOSITORY_URL}/issues`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  {links.issues}
                </a>
              </li>
              <li>
                <a
                  href={`${REPOSITORY_URL}/releases`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  {links.releases}
                </a>
              </li>
              <li>
                <Link
                  href="/line-launcher/changelog"
                  className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  {whatsNew.link}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </section>

      <section className="relative pb-20 md:pb-28">
        {/* Финальный призыв — типографика на фоне, без коробки. */}
        <div className="container relative z-10 pt-12">
          <span
            aria-hidden="true"
            className="mb-8 block h-px w-full bg-white/[0.08]"
          />
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <h2 className="max-w-2xl text-2xl font-medium tracking-tight text-balance sm:text-3xl">
                {t("ctaTitle")}
              </h2>
              <p className="measure mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {t("ctaBody")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <Button asChild size="lg" variant="primary">
                <Link href="/contact">
                  {t("ctaButton")}
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="neutral">
                <a
                  href={REPOSITORY_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {t("repoCta")}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
