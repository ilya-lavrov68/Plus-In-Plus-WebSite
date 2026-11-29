import { Hero138, type HeroFact } from "@/components/blocks/hero138";
import { getRequestTranslations } from "@/lib/server-i18n";

/**
 * Первый экран студии — имя, одна фраза, одно действие и три факта.
 *
 * Факты — только то, что студия действительно делает: услуги из каталога,
 * собственный продукт и собственный процесс. Ни цифр, ни клиентов.
 */
export async function Hero() {
  const t = await getRequestTranslations("home");
  const hero = await getRequestTranslations("hero");
  const facts = t.raw("heroFacts") as HeroFact[];
  return (
    <Hero138
      headingMuted={t("heroMuted")}
      headingPrimary={t("heroPrimary")}
      lead={t("heroLine")}
      primaryCta={{ label: hero("startProject"), href: "/contact" }}
      secondaryCta={{ label: hero("viewWork"), href: "/work" }}
      facts={facts}
      ticker={t.raw("heroTicker") as string[]}
    />
  );
}
