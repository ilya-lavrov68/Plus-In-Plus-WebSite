import { safeHttpUrl } from "@/lib/safe-url";
import type { StudioDownloadKind } from "@/lib/studio-builds";

/**
 * Сборки продукта: данные, разбор строк из админки и группировка для витрины.
 *
 * Модуль без обращения к базе, поэтому его одинаково используют серверное
 * действие админки, форма с живым превью и сама страница продукта. Общий
 * разбор здесь важен: если админка и витрина поймут строку по-разному,
 * владелец увидит в превью одно, а посетитель — другое.
 */

export interface StudioProductDownload {
  /** Архив кода, одиночный файл (мод, плагин) или установщик под платформу. */
  kind: StudioDownloadKind;
  /** Пусто у архива кода и одиночного файла: платформа у них не одна. */
  platform: string;
  format: string;
  url: string;
  /** Размер в том виде, как его написал владелец: «12,4 МБ». Необязателен. */
  size?: string;
}

/** Порядок вкладок и колонок витрины: от «собрать самому» к «просто скачать». */
export const DOWNLOAD_KINDS: StudioDownloadKind[] = ["source", "file", "installer"];

/** Порядок платформ: сверху та, которую спрашивают чаще. */
export const PLATFORM_PRIORITY = ["windows", "apple", "linux"] as const;

/**
 * Разбор строки админки.
 *
 * Формат строк зависит от вида, потому что у установщика есть платформа,
 * а у архива — нет:
 *
 * - `source` и `file`: `формат | ссылка | размер`;
 * - `installer`: `платформа | формат | ссылка | размер`.
 *
 * Размер необязателен: без него кнопка просто не показывает вес файла.
 *
 * Ссылка обязана быть http(s): строка со схемой `javascript:` или `data:`
 * отбрасывается целиком. Так админка не может превратить витрину в точку
 * выполнения чужого кода, даже если в поле вставят что-то не то.
 */
export function parseDownloadLines(
  value: string,
  kind: StudioDownloadKind,
): StudioProductDownload[] {
  const parsed: StudioProductDownload[] = [];

  for (const line of value.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const parts = trimmed.split("|").map((part) => part.trim());
    if (kind === "installer") {
      const [platform, format, url, size] = parts;
      const safe = safeHttpUrl(url);
      if (!platform || !format || !safe) continue;
      parsed.push({ kind, platform, format, url: safe, size: size || undefined });
      continue;
    }

    const [format, url, size] = parts;
    const safe = safeHttpUrl(url);
    if (!format || !safe) continue;
    parsed.push({ kind, platform: "", format, url: safe, size: size || undefined });
  }

  return parsed;
}

/** Обратный разбор: строки для полей админки. */
export function formatDownloadLines(
  downloads: StudioProductDownload[],
  kind: StudioDownloadKind,
): string {
  return downloads
    .filter((row) => row.kind === kind)
    .map((row) => {
      const tail = row.size ? ` | ${row.size}` : "";
      return kind === "installer"
        ? `${row.platform} | ${row.format} | ${row.url}${tail}`
        : `${row.format} | ${row.url}${tail}`;
    })
    .join("\n");
}

/** Три поля формы → один список сборок. */
export function parseDownloadFields(fields: {
  source?: string;
  files?: string;
  installers?: string;
}): StudioProductDownload[] {
  return [
    ...parseDownloadLines(fields.source ?? "", "source"),
    ...parseDownloadLines(fields.files ?? "", "file"),
    ...parseDownloadLines(fields.installers ?? "", "installer"),
  ];
}

export interface DownloadGroup {
  kind: StudioDownloadKind;
  items: StudioProductDownload[];
  platforms: Array<{ platform: string; items: StudioProductDownload[] }>;
}

/** Группировка для витрины: вид, внутри вида — платформа. */
export function groupDownloads(downloads: StudioProductDownload[]): DownloadGroup[] {
  return DOWNLOAD_KINDS.map((kind) => {
    const items = downloads.filter((row) => row.kind === kind);
    const platforms = new Map<string, StudioProductDownload[]>();
    for (const row of items) {
      const key = row.platform || "";
      platforms.set(key, [...(platforms.get(key) ?? []), row]);
    }
    return {
      kind,
      items,
      platforms: [...platforms.entries()].map(([platform, rows]) => ({ platform, items: rows })),
    };
  }).filter((group) => group.items.length > 0);
}

/**
 * Платформа в том виде, в каком её знает витрина.
 *
 * Владелец пишет платформу руками, поэтому «Windows 11», «win» и «Windows»
 * должны попасть в одну вкладку с одной иконкой.
 */
export function platformKey(platform: string): "windows" | "apple" | "linux" | null {
  const value = platform.toLowerCase();
  if (/win|windows/.test(value)) return "windows";
  if (/mac|osx|darwin|apple/.test(value)) return "apple";
  if (/linux|ubuntu|debian|fedora|arch/.test(value)) return "linux";
  return null;
}

/**
 * Главная сборка продукта — для крупной кнопки «Скачать».
 *
 * Установщик важнее одиночного файла и архива, а внутри установщиков первым
 * идёт Windows: это самая частая система у посетителей, и именно её файл
 * должен стоять в кнопке, пока человек не выбрал другую платформу.
 */
export function primaryDownload(
  downloads: StudioProductDownload[],
  kind?: StudioDownloadKind,
): StudioProductDownload | null {
  if (kind) {
    return downloads.find((row) => row.kind === kind) ?? null;
  }

  const order = (row: StudioProductDownload) => {
    const key = platformKey(row.platform);
    const platform = key ? PLATFORM_PRIORITY.indexOf(key) : PLATFORM_PRIORITY.length;
    return platform;
  };

  const installers = downloads
    .filter((row) => row.kind === "installer")
    .sort((a, b) => order(a) - order(b));

  return (
    installers[0] ??
    downloads.find((row) => row.kind === "file") ??
    downloads[0] ??
    null
  );
}
