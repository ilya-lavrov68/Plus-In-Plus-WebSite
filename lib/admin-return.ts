/**
 * Возврат в ту же выборку после сохранения.
 *
 * Формы кабинета живут в шторках поверх списков, поэтому адрес возврата
 * приезжает вместе с формой (`returnTo`) — иначе после сохранения терялись бы
 * поиск, фильтр и страница. Значение приходит от клиента, поэтому путь
 * проверяется по разделу: принимаем ровно `/admin/x` или `/admin/x?…`,
 * а не «что-нибудь, что начинается так же». Открытый редирект здесь был бы
 * даром.
 */
export function returnTo(formData: FormData, section: string, fallback?: string): string {
  const raw = String(formData.get("returnTo") ?? "").trim();
  const allowed = raw === section || raw.startsWith(`${section}?`);
  return allowed ? raw : (fallback ?? section);
}

/** Добавляет параметры к адресу, не ломая уже существующие. */
export function withParams(base: string, params: Record<string, string>): string {
  const [path, query] = base.split("?");
  const search = new URLSearchParams(query ?? "");
  for (const [key, value] of Object.entries(params)) search.set(key, value);
  return `${path}?${search.toString()}`;
}
