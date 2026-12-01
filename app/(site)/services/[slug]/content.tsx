import { redirect } from "next/navigation";

import { addToCart } from "@/app/actions/cart";
import { requestQuote } from "@/app/actions/orders";
import Link from "next/link";

import { ServiceConfigurator } from "@/components/site/service-configurator";
import { ServiceDetailView } from "@/components/site/service-detail-view";
import { AddToCartButton } from "@/components/site/add-to-cart-button";
import { Button } from "@/components/ui/button";
import { getPublishedService, getServicePricing } from "@/lib/data";
import { getRequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import { localizeCatalogService } from "@/lib/service-localization";
import {
  resolveServiceBySlug,
  STUDIO_SERVICES,
} from "@/lib/studio-catalog";

export default async function ServiceContent({ slug }: { slug: string }) {
  const [dbService, pricing, locale, tServices, tHero] = await Promise.all([
    getPublishedService(slug),
    getServicePricing(slug),
    getRequestLocale(),
    getRequestTranslations("services"),
    getRequestTranslations("hero"),
  ]);

  const rawService = resolveServiceBySlug(slug, dbService);
  if (!rawService) {
    redirect("/services");
  }

  const service = localizeCatalogService(rawService, locale);
  const localizedPricing = pricing
    ? { ...pricing, title: service.title }
    : null;

  const configuratorNode = localizedPricing ? (
    <ServiceConfigurator
      pricing={localizedPricing}
      onSubmit={async (optionIds) => {
        "use server";
        return requestQuote({ serviceId: localizedPricing.serviceId, optionIds });
      }}
      onAddToCart={
        localizedPricing.isOrderable && localizedPricing.priceType !== "quote"
          ? async (optionIds) => {
              "use server";
              return addToCart({ serviceId: localizedPricing.serviceId, optionIds });
            }
          : undefined
      }
    />
  ) : null;

  const related = STUDIO_SERVICES.filter(
    (item) => item.slug !== service.slug && item.category === service.category,
  )
    .slice(0, 3)
    .map((item) => {
      const localized = localizeCatalogService(item, locale);
      return {
        slug: localized.slug,
        title: localized.title,
        summary: localized.shortDesc,
      };
    });

  const labels =
    locale === "ru"
      ? {
          includesTitle: "В услугу входит",
          shapesTitle: "Любая форма, любая идея",
          resultTitle: "Результат",
          relatedTitle: "Другие услуги",
          relatedAction: "Все услуги",
        }
      : {
          includesTitle: "Our service includes",
          shapesTitle: "Any shape, any idea",
          resultTitle: "The result",
          relatedTitle: "Other services",
          relatedAction: "All services",
        };

  const categoryLabel =
    service.category === "large" ? tServices("largeDesigns") : tServices("smallDesigns");

  return (
    <ServiceDetailView
      service={service}
      categoryLabel={categoryLabel}
      related={related}
      labels={labels}
      configuratorSlot={configuratorNode}
      actions={
        <>
          <Button size="lg" asChild>
            <Link href={`/contact?service=${service.slug}`}>{tHero("order")}</Link>
          </Button>
          {dbService && localizedPricing?.isOrderable && localizedPricing.priceType !== "quote" ? (
            <AddToCartButton
              itemType="service"
              itemId={dbService.id}
              itemName={service.title}
              variant="neutral"
              size="lg"
            />
          ) : null}
        </>
      }
    />
  );
}
