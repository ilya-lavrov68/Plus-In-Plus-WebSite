"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

export type ContactMode = "inquiry" | "order";

export interface ContactScreensProps {
  initialMode?: ContactMode;
  inquiry: ReactNode;
  order: ReactNode;
}

/**
 * Два независимых сценария на /contact: просто написать в студию или
 * собрать заказ с расчётом. Переключение — заливкой, без рамок и капсул.
 */
export function ContactScreens({ initialMode = "inquiry", inquiry, order }: ContactScreensProps) {
  const t = useTranslations("contact");
  const [mode, setMode] = useState<ContactMode>(initialMode);

  const tabs: { id: ContactMode; label: string }[] = [
    { id: "inquiry", label: t("tabInquiry") },
    { id: "order", label: t("tabOrder") },
  ];

  return (
    <div className="container section-y">
      <div className="mx-auto flex max-w-2xl">
        <div
          role="tablist"
          aria-label={t("title")}
          className="flex w-fit gap-1 rounded-md bg-black/55 p-1 backdrop-blur-sm"
        >
          {tabs.map((tab) => {
            const active = tab.id === mode;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors duration-[var(--pip-motion-hover)] ease-out ${
                  active
                    ? "bg-white/[0.16] text-white"
                    : "text-white/80 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel">{mode === "inquiry" ? inquiry : order}</div>
    </div>
  );
}
