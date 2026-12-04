import { decodeConfig, parseConfig, type GradientConfig } from "hazeglow";

/**
 * Фон продукта из ссылки генератора hazeglow.
 *
 * Владелец не рисует градиент кодом: он собирает его на hazeglow.dev и
 * копирует ссылку `…/generator#c=…`, где после `c=` лежит конфиг в
 * URL-безопасном виде. Здесь ссылка разбирается в тот же конфиг, который
 * понимает компонент `Hazeglow`, — с проверкой полей через `parseConfig`.
 *
 * Ничего не бросаем: битая ссылка означает «фона нет», а не падение страницы.
 */
export function gradientFromLink(value: string): GradientConfig | null {
  const raw = value.trim();
  if (!raw) return null;

  // Ссылки вида `https://hazeglow.dev/generator#c=…&w=1080&h=1920`.
  const hashIndex = raw.indexOf("#c=");
  if (hashIndex !== -1) {
    const encoded = raw.slice(hashIndex + 3).split("&")[0];
    if (!encoded) return null;
    try {
      return parseConfig(decodeConfig(encoded));
    } catch {
      return null;
    }
  }

  // Конфиг, вставленный целиком: `{ "version": 1, … }`.
  if (raw.startsWith("{")) {
    try {
      return parseConfig(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  return null;
}

/** Ссылка — это градиент hazeglow, а не картинка. */
export function isGradientLink(value: string): boolean {
  return gradientFromLink(value) !== null;
}

/**
 * Ссылка на картинку, которую можно показать как фон.
 * Абсолютные адреса и пути сайта — да, всё остальное — нет.
 */
export function isImageLink(value: string): boolean {
  const raw = value.trim();
  if (!raw) return false;
  if (/^https?:\/\//i.test(raw)) return true;
  return raw.startsWith("/") && !raw.startsWith("//");
}
