import { SiteFooter, type FooterColumn } from "@/components/site/site-footer";
import { getRequestTranslations } from "@/lib/server-i18n";
import { getPublicSiteSettings } from "@/lib/public-site-settings";

/**
 * Подвал сайта: данные.
 *
 * Разметку держит `SiteFooter` — плоский подвал в грамматике Liner. Здесь
 * только собираются ссылки из переводов и настроек студии, поэтому список
 * услуг в подвал больше не тянется: каталог живёт в разделе «Услуги», а
 * подвал остаётся четырьмя колонками.
 */
export async function Footer() {
  const [t, settings] = await Promise.all([
    getRequestTranslations("footer"),
    getPublicSiteSettings(),
  ]);

  const columns: FooterColumn[] = [
    {
      title: t("columns.product"),
      links: [
        { name: t("product"), href: "/line-launcher" },
        { name: t("changelog"), href: "/line-launcher/changelog" },
        { name: t("downloadApp"), href: "/line-launcher#download" },
      ],
    },
    {
      title: t("columns.studio"),
      links: [
        { name: t("aboutLinks.work"), href: "/work" },
        { name: t("services"), href: "/services" },
        { name: t("aboutLinks.studio"), href: "/studio" },
        { name: t("aboutLinks.ourPartners"), href: "/studio#partners" },
      ],
    },
    {
      title: t("columns.resources"),
      links: [
        { name: t("aboutLinks.blog"), href: "/blog" },
        { name: t("aboutLinks.howWeWork"), href: "/studio#process" },
        { name: t("companyLinks.account"), href: "/account" },
        { name: t("companyLinks.contactUs"), href: "/contact" },
      ],
    },
    {
      title: t("columns.legal"),
      links: [
        { name: t("legalLinks.privacyPolicy"), href: "/privacy" },
        { name: t("legalLinks.termsOfUse"), href: "/terms" },
        { name: t("legalLinks.offer"), href: "/terms#offer" },
        { name: t("legalLinks.userAgreement"), href: "/terms#agreement" },
      ],
    },
  ];

  const social = [
    { name: "VK", href: settings.vkUrl ?? "https://vk.com/plusinplus", brand: "vk" as const },
    { name: "Telegram", href: settings.telegramUrl ?? "https://t.me/plusinplus", brand: "telegram" as const },
    { name: "YouTube", href: settings.youtubeUrl ?? "https://www.youtube.com/@plusinplus", brand: "youtube" as const },
  ].filter((item) => Boolean(item.href));

  return (
    <SiteFooter
      description={settings.studioDescription || t("description")}
      columns={columns}
      social={social}
      email={settings.contactEmail}
      phone={settings.contactPhone}
      copyright={t("copyrightLine", { year: new Date().getFullYear() })}
      backToTopLabel={t("backToTop")}
      navLabel={t("footerNavigation")}
      socialLabel={t("socnet")}
    />
  );
}
