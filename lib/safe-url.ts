/**
 * Проверка адресов, которые приходят из базы или из админки.
 *
 * Адрес из CMS — это данные, а не код: `href` из записи продукта или из
 * синхронизации репозитория попадает в разметку как есть. Схема `javascript:`
 * в таком адресе выполняется в origin сайта, поэтому пропускаем только http и
 * https, без учётных данных и управляющих символов.
 *
 * Модуль чистый и годится и на сервере, и в браузере (превью в админке).
 */
const MAX_URL_LENGTH = 2048;

export function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw || raw.length > MAX_URL_LENGTH) return null;
  // Пробелы и управляющие символы браузеры вырезают сами — такую ссылку
  // лучше не показывать вовсе, чем угадывать, что имелось в виду.
  if (/[\u0000-\u0020\u007f]/.test(raw)) return null;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  return url.toString();
}

export function isSafeHttpUrl(value: unknown): boolean {
  return safeHttpUrl(value) !== null;
}
