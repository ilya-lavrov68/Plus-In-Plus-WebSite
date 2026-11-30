import Link from "next/link";
import { Globe, Mail, Phone, Send, Video } from "lucide-react";

import { FooterAccountLinks, type FooterAccountLabels } from "@/components/site/footer-account-links";
import { HazeSurface } from "@/components/ui/haze-surface";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { WordmarkLogo } from "@/components/site/logo";
import { STUDIO_SERVICES, type CatalogServiceItem } from "@/lib/studio-catalog";

export interface FooterSection {
  title: string;
  links: Array<{
    name: string;
    href: string;
  }>;
}

export interface Footer7Props {
  services?: CatalogServiceItem[];
  labels?: Record<string, string>;
  socialLinks?: {
    vk?: string;
    telegram?: string;
    youtube?: string;
  };
  contactEmail?: string;
  contactPhone?: string;
  /** Подписи для блока аккаунта: гость видит вход и регистрацию, клиент — профиль. */
  account?: FooterAccountLabels;
}

const DEFAULT_LABELS: Record<string, string> = {
  "ai": "AI", "largeDesigns": "Large designs", "services": "Services", "about": "About", "resources": "Resources", "legal": "Legal", "company": "Company",
  "aboutLinks.howWeWork": "How we work", "aboutLinks.ourPartners": "Our partners", "aboutLinks.studioNews": "Studio news", "aboutLinks.blog": "Journal",
  "aboutLinks.work": "Work", "aboutLinks.studio": "Studio",
  "companyLinks.account": "Account", "companyLinks.contactUs": "Contact us", "legalLinks.privacyPolicy": "Privacy Policy", "legalLinks.termsOfUse": "Terms of use",
  "orderDesign": "Order a design", "changelog": "Release history", "description": "A next-generation design studio packaging ideas into clear, memorable design—from website mockups to signage and outdoor collateral.", "privacyPolicy": "Privacy Policy",
  "servicesLinks.signDesign": "Sign Design", "servicesLinks.bagDesign": "Bag Design", "servicesLinks.websiteDesign": "Website design", "servicesLinks.badgeDesign": "Badge design", "servicesLinks.posterDesign": "Poster design", "servicesLinks.bannerMockupDesign": "Banner mockup design", "servicesLinks.largeBillboard": "Large Billboard", "servicesLinks.rooftopAdvertising": "Rooftop advertising", "auth.register": "Register",
};

const Footer7 = ({
  services = STUDIO_SERVICES,
  labels = {},
  socialLinks = {},
  contactEmail,
  contactPhone,
  account = { login: "Log in", register: "Register", profile: "Profile", cart: "Cart" },
}: Footer7Props) => {
  const t = (key: string) => labels[key] ?? DEFAULT_LABELS[key] ?? key;
  const serviceNames: Record<string, string> = {
    "sign-design": t("servicesLinks.signDesign"),
    "bag-design": t("servicesLinks.bagDesign"),
    "website-design": t("servicesLinks.websiteDesign"),
    "badge-design": t("servicesLinks.badgeDesign"),
    "poster-design": t("servicesLinks.posterDesign"),
    "outdoor-glass-poster": t("servicesLinks.posterDesign"),
    "banner-design": t("servicesLinks.bannerMockupDesign"),
    "large-billboard": t("servicesLinks.largeBillboard"),
    "large-billboard-building": t("servicesLinks.largeBillboard"),
    "rooftop-advertising": t("servicesLinks.rooftopAdvertising"),
  };
  const serviceLinks = [
    ...services.slice(0, 4).map((service) => ({
      name: serviceNames[service.slug] ?? service.title,
      href: `/services/${service.slug}`,
    })),
    { name: t("largeDesigns"), href: "/services" },
  ];

  const socialItems = [
    { label: "VK", href: socialLinks.vk ?? "https://vk.com/plusinplus", icon: Globe },
    { label: "Telegram", href: socialLinks.telegram ?? "https://t.me/plusinplus", icon: Send },
    { label: "YouTube", href: socialLinks.youtube ?? "https://www.youtube.com/@plusinplus", icon: Video },
  ];

  const footerSections: FooterSection[] = [
    {
      title: t("services"),
      links: serviceLinks,
    },
    {
      title: t("about"),
      links: [
        { name: t("aboutLinks.work"), href: "/work" },
        { name: t("aboutLinks.studio"), href: "/studio" },
        { name: t("aboutLinks.ourPartners"), href: "/studio#partners" },
        { name: t("aboutLinks.blog"), href: "/blog" },
      ],
    },
    {
      title: t("resources"),
      links: [
        { name: t("product"), href: "/line-launcher" },
        { name: t("changelog"), href: "/line-launcher/changelog" },
      ],
    },
    {
      title: t("legal"),
      links: [
        { name: t("legalLinks.privacyPolicy"), href: "/privacy" },
        { name: t("legalLinks.termsOfUse"), href: "/terms" },
      ],
    },
  ];

  return (
    <footer className="relative isolate overflow-hidden bg-background pt-24 pb-36 md:pt-28 md:pb-44">
      {/*
        Поле подвала живёт ниже всего интерактивного: под юридической строкой
        оставлен воздух, и растр занимает только его — ссылки, колонки и
        контакты читаются на чистом фоне, поле не мешает наводить и нажимать.
        Краски — основные цвета сайта плюс холодный синий кабинета, клетка —
        стандартные 4 px, как у остальных градиентов.
      */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[9rem] overflow-hidden md:h-[11rem]"
      >
        <HazeSurface preset="brand" cell={HAZEGLOW_CELL.section} hover={0.4} />
      </div>

      <div className="container relative z-10">
        <div className="flex flex-col justify-between gap-14 lg:flex-row lg:items-start lg:gap-16">
          <div className="flex max-w-xs flex-col gap-5">
            <Link
              href="/"
              className="inline-flex w-fit items-center transition-opacity duration-200 hover:opacity-80 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <WordmarkLogo className="h-7" />
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("description")}
            </p>
            {contactEmail || contactPhone ? (
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                {contactEmail ? (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-2 transition-colors duration-200 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span>{contactEmail}</span>
                  </a>
                ) : null}
                {contactPhone ? (
                  <a
                    href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
                    className="inline-flex items-center gap-2 transition-colors duration-200 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Phone aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span>{contactPhone}</span>
                  </a>
                ) : null}
              </div>
            ) : null}
            <div className="flex items-center gap-2">
              {socialItems.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-secondary/50 text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-2 md:grid-cols-4 lg:gap-14">
            {footerSections.map((section) => (
              <div key={section.title}>
                <h3 className="mb-5 text-sm font-semibold text-foreground">
                  {section.title}
                </h3>
                <ul className="space-y-3.5 text-sm text-muted-foreground">
                  {section.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="transition-colors duration-200 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                  {section.title === t("resources") ? (
                    <FooterAccountLinks labels={account} />
                  ) : null}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 flex flex-col justify-between gap-4 pt-8 text-xs text-muted-foreground md:flex-row md:items-center">
          <p>© 2026 Plus In Plus</p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="transition-colors duration-200 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t("privacyPolicy")}
            </Link>
            <Link
              href="/contact"
              className="transition-colors duration-200 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t("companyLinks.contactUs")}
            </Link>
          </div>
        </div>
      </div>

    </footer>
  );
};

export { Footer7 };
