import { productDemoLabels } from "@/components/site/product-demo-labels";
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
  const productT = await getRequestTranslations("lineLauncher");
  const demoT = await getRequestTranslations("productDemo");
  const facts = t.raw("heroFacts") as HeroFact[];
  return (
    <Hero138
      headingPrimary={t("heroPrimary")}
      lead={t("heroLine")}
      primaryCta={{ label: hero("startProject"), href: "/contact" }}
      secondaryCta={{ label: hero("viewWork"), href: "/work" }}
      /* Кадр под первым экраном — продукт студии; подпись берётся из словаря. */
      product={{ name: hero("exploreProduct"), meta: productT("status") }}
      demo={productDemoLabels(demoT)}
      facts={facts}
      eyebrow={t("heroMuted")}
    />
  );
}
