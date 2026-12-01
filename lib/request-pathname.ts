import { headers } from "next/headers";

/**
 * Адрес текущего запроса внутри приложения.
 *
 * Proxy (`proxy.ts`) кладёт путь в заголовок `x-pip-pathname`: layout сайта —
 * серверный компонент и не знает, на какой странице он рендерится, а от этого
 * зависит, показывать ли финальную полосу «Расскажите о задаче». Без прокси
 * (например, в тестах разметки) возвращается корень — безопасное значение.
 */
export async function requestPathname(): Promise<string> {
  try {
    const value = (await headers()).get("x-pip-pathname");
    return value && value.startsWith("/") ? value : "/";
  } catch {
    return "/";
  }
}
