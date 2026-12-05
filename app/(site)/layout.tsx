import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";

import { Navbar } from "@/components/site/navbar";
import { SiteGlow } from "@/components/site/site-glow";
import { ClosingBand } from "@/components/site/closing-band";
import { requestPathname } from "@/lib/request-pathname";
import { Footer } from "@/components/site/footer";
import { ChunkRecovery } from "@/components/site/chunk-recovery";
import { CookieBanner } from "@/components/site/cookie-banner";
import { Providers } from "@/app/providers";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { getRequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import { getClientMessages } from "@/i18n-catalog";

import "@/styles/globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale, settings] = await Promise.all([
    getRequestTranslations("metadata"),
    getRequestLocale(),
    getPublicSiteSettings(),
  ]);
  const title = settings.metaTitle ?? t("siteTitle");
  const description = settings.metaDescription ?? t("siteDescription");
  const siteName = settings.studioName ?? SITE_NAME;

  return {
    metadataBase: SITE_URL,
    title,
    description,
    keywords: settings.metaKeywords,
    icons: {
      icon: "/assets/logos/lnpip.svg",
      shortcut: "/assets/logos/lnpip.svg",
      apple: "/assets/logos/lnpip.svg",
    },
    openGraph: {
      type: "website",
      title,
      description,
      siteName,
      locale: locale === "ru" ? "ru_RU" : "en_US",
      url: absoluteUrl("/"),
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, tHome, pathname] = await Promise.all([
    getRequestLocale(),
    getRequestTranslations("home"),
    requestPathname(),
  ]);

  /*
   * Страницы продукта заканчиваются футером: финальная полоса «Расскажите о
   * задаче» — приглашение для клиентов студии, а на странице софта она
   * перебивает кнопку загрузки. Решение владельца: на продукте её нет.
   */
  const isProductPage =
    pathname === "/line-launcher" ||
    pathname.startsWith("/line-launcher/") ||
    pathname.startsWith("/products/");

  return (
    <html
      lang={locale}
      data-locale={locale}
      className="dark"
      data-scroll-behavior="smooth"
    >
      <head>
        <link
          rel="preload"
          href="/assets/fonts/geist-variable.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/assets/fonts/google-sans-flex-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {locale === "ru" ? (
          <link
            rel="preload"
            href="/assets/fonts/inter-cyrillic-wght-normal.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ) : null}
      </head>
      {/* `id="top"` — цель ссылки «Наверх» в подвале: якорь на body уводит
          страницу в начало без прыжка к первому заголовку. */}
      <body
        id="top"
        className="flex min-h-screen flex-col bg-background pb-[var(--mobile-bottom-nav-clearance)] text-foreground antialiased lg:pb-0"
      >
        <NextIntlClientProvider
          locale={locale}
          messages={getClientMessages(locale)}
        >
          <Providers>
            <ChunkRecovery />
            <Navbar />
            <main className="relative isolate flex-1 pt-20">
              {/*
                Свет первого экрана — один на весь сайт: ссылку владелец
                задаёт в настройках, а страницы стоят на холсте и не
                перекрывают его своей заливкой. У продуктов свой фон.
              */}
              {/*
                Свет начинается под шапкой, а не из-под неё: иначе полоса
                шапки обрезает градиент по горизонтали, и на экране видна
                ровная кромка там, где должна быть только темнота.
              */}
              {isProductPage ? null : (
                <SiteGlow className="pointer-events-none absolute inset-x-0 top-16 -z-10 h-[42rem]" />
              )}
              {children}
            </main>
            <div className="relative isolate">
              {/*
                Подвал плоский и стоит на всех страницах, в том числе там, где
                полосы «Расскажите о задаче» нет. Своего фона под ним больше
                нет: подвал держит холст, а свет живёт в полосах выше.
              */}
              {isProductPage ? null : (
                <ClosingBand section={tHome("sectionContact")} />
              )}
              <Footer />
            </div>
            {/* Уведомление о cookie: один раз, пока посетитель не сделает выбор. */}
            <CookieBanner />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
