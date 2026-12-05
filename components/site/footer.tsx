import { SiteFooter, type FooterColumn } from "@/components/site/site-footer";
import { buildSocialEntries } from "@/lib/social-links";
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

  // Никаких фолбэков: ссылки живут в настройках сайта, бренд и иконка
  // определяются по домену, пустое поле — просто нет иконки в подвале.
  const social = buildSocialEntries([
    settings.vkUrl,
    settings.telegramUrl,
    settings.youtubeUrl,
    settings.discordUrl,
    settings.githubUrl,
    settings.instagramUrl,
  ]);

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
