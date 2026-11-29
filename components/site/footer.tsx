import { Footer7 } from "@/components/blocks/footer7";
import { getPublishedServices } from "@/lib/data";
import { mergeCatalogServices } from "@/lib/studio-catalog";
import { getRequestTranslations } from "@/lib/server-i18n";
import { getPublicSiteSettings } from "@/lib/public-site-settings";

export async function Footer() {
  const [dbServices, t, ta, th, settings] = await Promise.all([
    getPublishedServices(),
    getRequestTranslations("footer"),
    getRequestTranslations("auth"),
    getRequestTranslations("header"),
    getPublicSiteSettings(),
  ]);
  const services = mergeCatalogServices(dbServices);
  const keys = [
    "product", "changelog", "largeDesigns", "services", "about", "resources", "legal", "company", "aboutLinks.work", "aboutLinks.studio", "aboutLinks.howWeWork",
    "aboutLinks.ourPartners", "aboutLinks.studioNews", "aboutLinks.blog", "companyLinks.account", "companyLinks.contactUs",
    "legalLinks.privacyPolicy", "legalLinks.termsOfUse", "orderDesign", "description", "privacyPolicy",
    "servicesLinks.signDesign", "servicesLinks.bagDesign", "servicesLinks.websiteDesign", "servicesLinks.badgeDesign",
    "servicesLinks.posterDesign", "servicesLinks.bannerMockupDesign", "servicesLinks.largeBillboard", "servicesLinks.rooftopAdvertising",
  ];
  const labels = Object.fromEntries(keys.map((key) => [key, t(key)]));
  labels["auth.register"] = ta("register");
  if (settings.studioDescription) {
    labels.description = settings.studioDescription;
  }

  return (
    <Footer7
      services={services}
      labels={labels}
      socialLinks={{
        vk: settings.vkUrl,
        telegram: settings.telegramUrl,
        youtube: settings.youtubeUrl,
      }}
      contactEmail={settings.contactEmail}
      contactPhone={settings.contactPhone}
      account={{
        login: ta("login"),
        register: ta("register"),
        profile: th("profile"),
        cart: th("cart"),
      }}
    />
  );
}
