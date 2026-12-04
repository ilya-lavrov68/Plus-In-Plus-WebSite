import { randomUUID } from "node:crypto";

import { row, rows, run } from "@/lib/db";
import { ensureStudioProductsSchema } from "@/lib/studio-products-schema";
import type { StudioDownloadKind } from "@/lib/studio-builds";

/**
 * Продукты студии (Line Launcher и всё, что появится после него).
 *
 * Отличие от таблицы `products`: та — складской учёт товаров, эта — витрина
 * программных продуктов. Продукт описывается один раз здесь и публикуется
 * страницей-шаблоном `/products/[slug]`; история версий подтягивается из его
 * репозитория и хранится рядом, в `changelog_json`.
 */

export interface StudioProductFact {
  value: string;
}

import { safeHttpUrl } from "@/lib/safe-url";
import type { StudioProductDownload } from "@/lib/studio-downloads";

export type {
  DownloadGroup,
  StudioProductDownload,
} from "@/lib/studio-downloads";
export {
  DOWNLOAD_KINDS,
  groupDownloads,
  parseDownloadFields,
  platformKey,
} from "@/lib/studio-downloads";

export interface StudioProduct {
  id: string;
  slug: string;
  name: string;
  taglineRu: string;
  taglineEn: string;
  summaryRu: string;
  summaryEn: string;
  version: string;
  statusLabel: string;
  repoUrl: string;
  changelogPath: string;
  /** Старое одиночное поле: остаётся для совместимости, в вёрстке не используется. */
  downloadUrl: string;
  downloads: StudioProductDownload[];
  /**
   * Фон страницы: ссылка из генератора hazeglow (`…#c=…`), готовый JSON
   * или адрес картинки. У каждого продукта он свой.
   */
  backgroundUrl: string;
  /** Превью первого экрана: кадр, загруженный в админке. */
  previewUrl: string;
  /** Кадры блока «Интерфейс»: ссылки в порядке, заданном владельцем. */
  gallery: string[];
  /** Свой адрес страницы; пусто — шаблон `/products/[slug]`. */
  pagePath: string;
  facts: StudioProductFact[];
  published: boolean;
  sortOrder: number;
  changelogSyncedAt: string | null;
  /** Разобранная история версий; null — ещё не синхронизировали. */
  changelog: unknown | null;
}

export interface StudioProductInput {
  slug: string;
  name: string;
  taglineRu: string;
  taglineEn: string;
  summaryRu: string;
  summaryEn: string;
  version: string;
  statusLabel: string;
  repoUrl: string;
  changelogPath: string;
  downloadUrl: string;
  downloads: StudioProductDownload[];
  pagePath: string;
  backgroundUrl: string;
  previewUrl: string;
  gallery: string[];
  facts: string[];
  published: boolean;
  sortOrder: number;
}

const SELECT_COLUMNS = `id, slug, name, tagline_ru, tagline_en, summary_ru, summary_en,
  version, status_label, repo_url, changelog_path, download_url, downloads, page_path,
  background_url, preview_url, gallery_json, facts,
  is_published, sort_order, changelog_json, changelog_synced_at`;

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function parseFacts(value: unknown): StudioProductFact[] {
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) =>
        typeof item === "string" ? item : (item as { value?: unknown })?.value,
      )
      .filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      )
      .map((value_) => ({ value: value_.trim() }));
  } catch {
    return [];
  }
}

function parseDownloads(value: unknown): StudioProductDownload[] {
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => item as Partial<StudioProductDownload>)
      .filter(
        (item): item is StudioProductDownload =>
          typeof item?.format === "string" &&
          typeof item?.url === "string" &&
          item.url.trim().length > 0,
      )
      .map((item) => ({
        // Старые строки без вида считаем установщиками: так они выглядели раньше.
        kind: normalizeKind(item.kind),
        platform: typeof item.platform === "string" ? item.platform.trim() : "",
        format: item.format.trim(),
        url: item.url.trim(),
        size:
          typeof item.size === "string" && item.size.trim()
            ? item.size.trim()
            : undefined,
      }));
  } catch {
    return [];
  }
}

function normalizeKind(value: unknown): StudioDownloadKind {
  return value === "source" || value === "file" ? value : "installer";
}

function mapProduct(record: Record<string, unknown>): StudioProduct {
  return {
    id: text(record.id),
    slug: text(record.slug),
    name: text(record.name),
    taglineRu: text(record.tagline_ru),
    taglineEn: text(record.tagline_en),
    summaryRu: text(record.summary_ru),
    summaryEn: text(record.summary_en),
    version: text(record.version),
    statusLabel: text(record.status_label),
    // Адрес из базы проверяется на схему: `javascript:` в href недопустим.
    repoUrl: safeHttpUrl(record.repo_url) ?? "",
    changelogPath: text(record.changelog_path) || "CHANGELOG.md",
    downloadUrl: text(record.download_url),
    downloads: parseDownloads(record.downloads),
    pagePath: text(record.page_path),
    backgroundUrl: text(record.background_url),
    previewUrl: text(record.preview_url),
    gallery: parseGallery(record.gallery_json),
    facts: parseFacts(record.facts),
    published: Number(record.is_published) === 1,
    sortOrder: Number(record.sort_order) || 0,
    changelogSyncedAt: record.changelog_synced_at
      ? text(record.changelog_synced_at)
      : null,
    changelog: record.changelog_json ? safeJson(record.changelog_json) : null,
  };
}

/** Кадры галереи: массив ссылок, пустые и нестроковые значения отбрасываются. */
function parseGallery(value: unknown): string[] {
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) =>
        typeof item === "string" ? item : (item as { url?: unknown })?.url,
      )
      .filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      )
      .map((item) => item.trim());
  } catch {
    return [];
  }
}

function safeJson(value: unknown): unknown | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

/** Все продукты — для админки. */
export async function listStudioProducts(): Promise<StudioProduct[]> {
  await ensureStudioProductsSchema();
  const records = await rows<Record<string, unknown>>(
    `select ${SELECT_COLUMNS} from studio_products order by sort_order asc, name asc`,
  );
  return records.map(mapProduct);
}

/** Только опубликованные — для сайта и меню в шапке. */
export async function listPublishedStudioProducts(): Promise<StudioProduct[]> {
  await ensureStudioProductsSchema();
  const records = await rows<Record<string, unknown>>(
    `select ${SELECT_COLUMNS} from studio_products where is_published = 1 order by sort_order asc, name asc`,
  );
  return records.map(mapProduct);
}

export async function getStudioProductBySlug(
  slug: string,
): Promise<StudioProduct | null> {
  await ensureStudioProductsSchema();
  const record = await row<Record<string, unknown>>(
    `select ${SELECT_COLUMNS} from studio_products where slug = ? limit 1`,
    [slug],
  );
  return record ? mapProduct(record) : null;
}

export async function getStudioProductById(
  id: string,
): Promise<StudioProduct | null> {
  await ensureStudioProductsSchema();
  const record = await row<Record<string, unknown>>(
    `select ${SELECT_COLUMNS} from studio_products where id = ? limit 1`,
    [id],
  );
  return record ? mapProduct(record) : null;
}

export function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-|-$/g, "");
}

export function studioProductValues(input: StudioProductInput) {
  return [
    normalizeSlug(input.slug),
    input.name.trim(),
    input.taglineRu.trim(),
    input.taglineEn.trim(),
    input.summaryRu.trim(),
    input.summaryEn.trim(),
    input.version.trim(),
    input.statusLabel.trim(),
    input.repoUrl.trim(),
    input.changelogPath.trim() || "CHANGELOG.md",
    input.downloadUrl.trim(),
    JSON.stringify(
      input.downloads.filter((row) => row.url && row.platform && row.format),
    ),
    input.pagePath.trim(),
    input.backgroundUrl.trim(),
    input.previewUrl.trim(),
    JSON.stringify(input.gallery.map((url) => url.trim()).filter(Boolean)),
    JSON.stringify(input.facts.filter(Boolean).map((value) => ({ value }))),
    input.published ? 1 : 0,
    Number.isFinite(input.sortOrder) ? Math.trunc(input.sortOrder) : 0,
  ];
}

export async function createStudioProduct(
  input: StudioProductInput,
): Promise<string> {
  await ensureStudioProductsSchema();
  const id = randomUUID();
  await run(
    `insert into studio_products
      (id, slug, name, tagline_ru, tagline_en, summary_ru, summary_en, version,
       status_label, repo_url, changelog_path, download_url, downloads, page_path,
       background_url, preview_url, gallery_json, facts, is_published, sort_order)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, ...studioProductValues(input)],
  );
  return id;
}

export async function updateStudioProduct(
  id: string,
  input: StudioProductInput,
): Promise<void> {
  await ensureStudioProductsSchema();
  await run(
    `update studio_products set
      slug = ?, name = ?, tagline_ru = ?, tagline_en = ?, summary_ru = ?, summary_en = ?,
      version = ?, status_label = ?, repo_url = ?, changelog_path = ?, download_url = ?,
      downloads = ?, page_path = ?, background_url = ?, preview_url = ?, gallery_json = ?, facts = ?, is_published = ?, sort_order = ?,
      updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     where id = ?`,
    [...studioProductValues(input), id],
  );
}

export async function setStudioProductPublished(
  id: string,
  published: boolean,
): Promise<void> {
  await ensureStudioProductsSchema();
  await run(
    `update studio_products
       set is_published = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     where id = ?`,
    [published ? 1 : 0, id],
  );
}

export async function saveStudioProductChangelog(
  id: string,
  changelog: unknown,
): Promise<void> {
  await ensureStudioProductsSchema();
  await run(
    `update studio_products
       set changelog_json = ?, changelog_synced_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     where id = ?`,
    [JSON.stringify(changelog), id],
  );
}

/**
 * Сборки по видам, а внутри установщиков — по платформам.
 *
 * Порядок видов фиксирован: архив кода → файлы → установщики. Пустые виды
 * просто не попадают в результат, поэтому страница не показывает пустых блоков.
 */
/** Адрес страницы продукта: свой, если задан, иначе шаблон. */
export function studioProductPath(product: StudioProduct): string {
  const custom = product.pagePath.trim();
  if (!custom) return `/products/${product.slug}`;
  return custom.startsWith("/") ? custom : `/${custom}`;
}

/**
 * Обновляет сборки после синхронизации.
 *
 * Перезаписываем только когда из релиза действительно пришли файлы: иначе
 * ручная таблица, заполненная для сборок вне GitHub, осталась бы целой.
 */
export async function saveStudioProductDownloads(
  id: string,
  downloads: StudioProductDownload[],
): Promise<void> {
  if (downloads.length === 0) return;
  await ensureStudioProductsSchema();
  await run(
    `update studio_products
       set downloads = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
     where id = ?`,
    [JSON.stringify(downloads), id],
  );
}

export async function deleteStudioProduct(id: string): Promise<void> {
  await ensureStudioProductsSchema();
  await run("delete from studio_products where id = ?", [id]);
}
