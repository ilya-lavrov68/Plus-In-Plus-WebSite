"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Cookie, Settings, X } from "@/components/ui/icons";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  CONSENT_REOPEN_EVENT,
  readConsent,
  writeConsent,
  type ConsentPreferences,
} from "@/lib/analytics-consent";

const DEFAULT_PREFERENCES: ConsentPreferences = {
  // Необходимые cookie всегда включены: без них сайт не работает.
  necessary: true,
  analytics: false,
  marketing: false,
  functional: false,
};

/**
 * Всплывающее уведомление о cookie-файлах.
 *
 * Показывается один раз, пока посетитель не сделал выбор; выбор сохраняется
 * в localStorage и больше не беспокоит. Баннер легко закрыть крестиком и он
 * не перекрывает весь экран. Здесь же, после выбора, позже подключается
 * аналитика — и только тех категорий, которые разрешил посетитель.
 */
export function CookieBanner() {
  const t = useTranslations("cookies");
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState<ConsentPreferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    // Согласие уже есть — баннер не показываем никогда, пока посетитель сам
    // не попросит открыть настройки снова.
    if (readConsent()) {
      const reopen = () => {
        const stored = readConsent();
        if (stored) {
          setPreferences({
            necessary: true,
            analytics: stored.analytics,
            marketing: stored.marketing,
            functional: stored.functional,
          });
        }
        setShowDetails(true);
        setIsVisible(true);
      };
      window.addEventListener(CONSENT_REOPEN_EVENT, reopen);
      return () => window.removeEventListener(CONSENT_REOPEN_EVENT, reopen);
    }
    // Небольшая задержка: страница сначала плавно открывается, баннер
    // появляется следом и не дёргает вёрстку.
    const timer = setTimeout(() => setIsVisible(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const acceptAll = () => {
    // Сайт использует только аналитику посещений. Категорий «маркетинг» и
    // «функциональные» в продукте нет, поэтому и согласия на них не просим:
    // просить разрешение на обработку, которой не существует, — обман.
    writeConsent({ necessary: true, analytics: true, marketing: false, functional: false });
    setIsVisible(false);
  };

  const rejectAll = () => {
    writeConsent(DEFAULT_PREFERENCES);
    setIsVisible(false);
  };

  const savePreferences = () => {
    writeConsent(preferences);
    setIsVisible(false);
  };

  const togglePreference = (key: keyof ConsentPreferences) => {
    // Необходимые cookie нельзя отключить.
    if (key === "necessary") return;
    setPreferences((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  if (!isVisible) return null;

  const toggles: Array<{ key: keyof ConsentPreferences; label: string; description: string }> = [
    { key: "analytics", label: t("analytics"), description: t("analyticsDesc") },
  ];

  /* Разметка ссылки одна на обе формулировки: короткую и полную. */
  const cookieText = (key: "body" | "bodyShort") =>
    t.rich(key, {
      link: (chunks) => (
        /* Link, а не <a>: переход в политику не должен перезагружать
           страницу и терять открытую панель. */
        <Link
          href="/privacy"
          className="underline underline-offset-4 transition-colors hover:text-foreground"
        >
          {chunks}
        </Link>
      ),
    });

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t("title")}
      className="fixed inset-x-0 bottom-[var(--mobile-bottom-nav-clearance)] z-50 p-4 animate-in fade-in slide-in-from-bottom-6 duration-300 lg:bottom-0"
    >
      {/*
        На телефоне баннер был в треть экрана: p-6, кегль 14 и три кнопки в
        столбик. Теперь он компактнее (p-4, кегль 12) и никогда не выше 78 %
        экрана — остальное прокручивается внутри.
      */}
      <div className="glass-panel mx-auto max-h-[78svh] max-w-4xl overflow-y-auto rounded-xl bg-[var(--pip-elevated)] ">
        {/* Основная часть */}
        <div className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h3 className="mb-2 flex items-center gap-2 text-base font-semibold sm:text-lg">
                <Cookie aria-hidden="true" className="size-5 shrink-0 sm:size-6" />
                {t("title")}
              </h3>
              {/*
                На телефоне — короткая формулировка: полный абзац занимал семь
                строк кегля 12 и растягивал баннер на треть экрана. Правовая
                часть не потеряна: она в политике, ссылка рядом.
              */}
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:hidden">
                {cookieText("bodyShort")}
              </p>
              <p className="mt-2 hidden text-sm leading-relaxed text-muted-foreground sm:block">
                {cookieText("body")}
              </p>
            </div>
            {/* Крестик: баннер легко закрыть, не делая выбор. */}
            <button
              type="button"
              onClick={() => setIsVisible(false)}
              aria-label={t("close")}
              className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          {/* На телефоне кнопки ниже на ступень, с планшета — прежние. */}
          <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-3">
            <Button size="sm" className="sm:h-10 sm:px-5 sm:text-sm" onClick={acceptAll}>
              {t("acceptAll")}
            </Button>
            <Button
              size="sm"
              className="sm:h-10 sm:px-5 sm:text-sm"
              onClick={rejectAll}
              variant="outline"
            >
              {t("rejectAll")}
            </Button>
            <Button
              onClick={() => setShowDetails((value) => !value)}
              variant="ghost"
              size="sm"
              className="gap-2 sm:h-10 sm:px-3.5 sm:text-sm"
              aria-expanded={showDetails}
            >
              <Settings aria-hidden="true" className="size-4" />
              {t("customize")}
            </Button>
          </div>
        </div>

        {/* Детальные настройки (раскрываются по «Настроить») */}
        {showDetails ? (
          <div className="bg-muted/40 p-4 sm:p-6">
            <h4 className="font-semibold">{t("preferencesTitle")}</h4>

            <div className="mt-4 space-y-4">
              {/* Необходимые — всегда включены, без переключателя */}
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-medium">{t("necessary")}</div>
                  <div className="text-xs text-muted-foreground">{t("necessaryDesc")}</div>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-muted-foreground">
                  <Check aria-hidden="true" className="size-4 text-emerald-500" />
                  <span className="text-sm">{t("alwaysOn")}</span>
                </div>
              </div>

              {toggles.map(({ key, label, description }) => {
                const enabled = preferences[key];
                return (
                  <div key={key} className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-medium">{label}</div>
                      <div className="text-xs text-muted-foreground">{description}</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={label}
                      onClick={() => togglePreference(key)}
                      className={`h-6 w-11 shrink-0 rounded-full transition-colors duration-[var(--pip-motion-hover)] ${
                        enabled ? "bg-foreground" : "bg-muted-foreground/40"
                      }`}
                    >
                      <span
                        className={`block size-5 rounded-full bg-background transition-transform duration-[var(--pip-motion-hover)] ${
                          enabled ? "translate-x-[1.375rem]" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <Button onClick={savePreferences}>{t("save")}</Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
