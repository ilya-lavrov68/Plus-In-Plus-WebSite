import { headers } from "next/headers";

import { isLocale } from "@/i18n";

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
    return stripLocale(value && value.startsWith("/") ? value : "/");
  } catch {
    return "/";
  }
}

/**
 * Адрес без языкового сегмента.
 *
 * `/ru/line-launcher` и `/line-launcher` — одна и та же страница, поэтому
 * решения «что показывать» принимаются по пути внутри приложения, а не по
 * адресной строке с языком.
 */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  if (!isLocale(first)) return pathname;
  const tail = rest.join("/");
  return tail ? `/${tail}` : "/";
}
