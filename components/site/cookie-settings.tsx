"use client";

import { useTranslations } from "next-intl";

import { reopenConsentPreferences } from "@/lib/analytics-consent";

/**
 * Возврат к настройкам cookie.
 *
 * Баннер показывается один раз и после выбора исчезает. Без такой кнопки
 * отозвать согласие было невозможно иначе как очисткой хранилища браузера —
 * а согласие, которое нельзя отозвать так же просто, как дать, согласием не
 * считается (GDPR ст. 7.3).
 */
export function CookieSettings({ className }: { className?: string }) {
  const t = useTranslations("cookies");
  return (
    <button
      type="button"
      onClick={reopenConsentPreferences}
      className={
        className ??
        "inline-flex min-h-9 items-center text-xs text-white/50 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
      }
    >
      {t("settingsLink")}
    </button>
  );
}
