"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check } from "@/components/ui/icons";
import { useLocale, useTranslations } from "next-intl";

import type { ServiceCardData } from "@/components/site/service-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ServicesCatalogViewProps {
  smallServices: ServiceCardData[];
  largeServices: ServiceCardData[];
}

/**
 * Каталог услуг.
 *
 * Две категории, в каждой — строки, а не сетка карточек: номер, название,
 * одна фраза, цена и отметка «в бриф». Строки разделены волосяными линиями и
 * стоят на холсте, поэтому восемь услуг читаются как оглавление, а не как
 * восемь равных плиток с обложками-заглушками.
 *
 * Выбор услуги — одна квадратная отметка: пустая рамка тона, при выборе —
 * фисташковая заливка с галочкой. Акцент в каталоге один и означает только
 * «выбрано». Собранный бриф уходит на форму контакта параметром `services`.
 */
export function ServicesCatalogView({
  smallServices,
  largeServices,
}: ServicesCatalogViewProps) {
  const t = useTranslations("services");
  const numberLocale = useLocale() === "ru" ? "ru-RU" : "en-GB";
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleService = (service: ServiceCardData) => {
    setSelectedIds((prev) =>
      prev.includes(service.id)
        ? prev.filter((id) => id !== service.id)
        : [...prev, service.id],
    );
  };

  const handleProceed = () => {
    if (selectedIds.length === 0) {
      router.push("/contact");
      return;
    }
    router.push(`/contact?services=${selectedIds.map(encodeURIComponent).join(",")}`);
  };

  const priceLabel = (service: ServiceCardData) => {
    if (service.priceType === "quote" && service.basePrice <= 0) {
      return t("priceOnRequest");
    }
    const formatted = service.basePrice.toLocaleString(numberLocale);
    return service.priceType === "from" ? `${t("from")} ${formatted} ₽` : `${formatted} ₽`;
  };

  const groups = [
    { key: "small", title: t("smallDesigns"), description: t("smallDesignsDesc"), items: smallServices },
    { key: "large", title: t("largeDesigns"), description: t("largeDesignsDesc"), items: largeServices },
  ];

  return (
    <div className="container section-y pb-[calc(var(--mobile-bottom-nav-clearance)+4rem)]">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <h1 className="type-display-medium">{t("title")}</h1>
          <p className="type-body mt-4 max-w-[52ch] text-[var(--md-sys-color-on-surface-variant)]">
            {t("subtitle")}
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/contact" className="gap-2">
            {t("proceedToOrder")}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </Button>
      </div>

      {groups.map((group, groupIndex) => (
        <section key={group.key} className={groupIndex === 0 ? "mt-16 md:mt-20" : "mt-16 md:mt-24"}>
          <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-8">
            <h2 className="type-title">{group.title}</h2>
            <p className="max-w-[46ch] text-sm leading-[1.6] text-[var(--md-sys-color-on-surface-variant)]">
              {group.description}
            </p>
          </div>

          {group.items.length > 0 ? (
            <ul className="mt-6 flex flex-col md:mt-8">
              {group.items.map((service, index) => {
                const selected = selectedIds.includes(service.id);
                return (
                  <li key={service.id}>
                    <div aria-hidden="true" className="h-px w-full bg-white/[0.08]" />
                    <div className="grid grid-cols-[auto_1fr_auto] items-start gap-x-5 gap-y-2 py-6 md:grid-cols-12 md:items-center md:gap-x-8 md:py-7">
                      <span className="hidden font-mono text-xs text-white/50 md:col-span-1 md:block">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="col-span-2 min-w-0 md:col-span-5">
                        <Link
                          href={`/services/${service.slug}`}
                          className="text-lg font-medium tracking-tight text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:text-xl"
                        >
                          {service.name}
                        </Link>
                        {service.description ? (
                          <p className="mt-1 max-w-[52ch] text-sm leading-[1.6] text-[var(--md-sys-color-on-surface-variant)]">
                            {service.description}
                          </p>
                        ) : null}
                      </div>

                      <span className="font-mono text-[13px] text-white/70 md:col-span-3">
                        {priceLabel(service)}
                      </span>

                      <div className="flex items-center justify-end gap-4 md:col-span-3">
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleService(service)}
                          className={cn(
                            // Акцент — только квадратная метка: заливка чипа
                            // сделала бы восемь кнопок вторым действием страницы.
                            "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-[var(--pip-motion-hover)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                            selected
                              ? "bg-white/[0.12] text-foreground hover:bg-white/[0.16]"
                              : "bg-white/[0.06] text-foreground hover:bg-white/[0.12]",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "grid size-4 place-items-center rounded-xs",
                              selected
                                ? "bg-[var(--pip-accent-signal)] text-[#10140D]"
                                : "bg-white/[0.10]",
                            )}
                          >
                            {selected ? <Check className="size-3" /> : null}
                          </span>
                          {selected ? t("selected") : t("select")}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
              <li aria-hidden="true" className="h-px w-full bg-white/[0.08]" />
            </ul>
          ) : (
            <p className="mt-6 rounded-lg bg-white/[0.04] p-5 text-sm text-[var(--md-sys-color-on-surface-variant)]">
              {t("emptyCategory")}
            </p>
          )}
        </section>
      ))}

      {/* Бриф собирается по ходу: счётчик и переход появляются с первой услугой. */}
      {selectedIds.length > 0 ? (
        <div className="sticky bottom-[var(--mobile-bottom-nav-clearance)] z-10 mt-12 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-[var(--pip-elevated)] p-4 md:mt-16 md:p-5">
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
            {t("selectedSummary", { count: selectedIds.length })}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {t("clearSelection")}
            </button>
            <Button onClick={handleProceed} variant="primary">
              {t("proceedToOrder")}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
