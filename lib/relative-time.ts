import type { Locale } from "@/i18n";

/**
 * Возраст материала: «только что», «12 минут назад», «3 часа назад», «2 дня назад».
 *
 * Виджет в шапке показывает не только дату, но и живой отсчёт — он обновляется
 * таймером на клиенте. Функция чистая: время передаётся аргументом, поэтому её
 * можно проверить без браузера и без ожидания.
 *
 * `Intl.RelativeTimeFormat` берёт склонения из локали: «1 час назад», «5 часов
 * назад», «2 дня назад» — без таблиц падежей в словаре.
 */
const UNITS: Array<{ unit: Intl.RelativeTimeFormatUnit; seconds: number }> = [
  { unit: "year", seconds: 365 * 24 * 60 * 60 },
  { unit: "month", seconds: 30 * 24 * 60 * 60 },
  { unit: "day", seconds: 24 * 60 * 60 },
  { unit: "hour", seconds: 60 * 60 },
  { unit: "minute", seconds: 60 },
];

export function relativeAgeLabel(
  publishedAt: string | number | Date | null | undefined,
  now: number,
  locale: Locale,
): string | null {
  if (publishedAt === null || publishedAt === undefined || publishedAt === "") return null;
  const published = publishedAt instanceof Date ? publishedAt.getTime() : Date.parse(String(publishedAt));
  if (!Number.isFinite(published)) return null;

  const elapsedSeconds = Math.max(0, Math.round((now - published) / 1000));
  // Первую минуту не дробим: «37 секунд назад» — шум, а не информация.
  if (elapsedSeconds < 60) {
    return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(0, "minute");
  }

  const match = UNITS.find((entry) => elapsedSeconds >= entry.seconds) ?? UNITS[UNITS.length - 1];
  const value = -Math.round(elapsedSeconds / match.seconds);
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(value, match.unit);
}

/**
 * Доля «свежести» материала: 1 сразу после публикации, 0 через `windowDays`.
 *
 * Виджет рисует по ней тонкую шкалу — сплошную полоску акцента, без градиента.
 */
export function freshnessRatio(
  publishedAt: string | number | Date | null | undefined,
  now: number,
  windowDays = 90,
): number {
  if (publishedAt === null || publishedAt === undefined || publishedAt === "") return 0;
  const published = publishedAt instanceof Date ? publishedAt.getTime() : Date.parse(String(publishedAt));
  if (!Number.isFinite(published)) return 0;
  const windowMs = windowDays * 24 * 60 * 60 * 1000;
  const remaining = 1 - (now - published) / windowMs;
  return Math.min(1, Math.max(0, remaining));
}

/** Как часто виджет пересчитывает возраст. Полминуты — незаметно и дёшево. */
export const NEWS_TIMER_INTERVAL_MS = 30_000;
