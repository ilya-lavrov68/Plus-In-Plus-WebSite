"use server";

import { parseDownloadFields } from "@/lib/studio-downloads";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { logAdminAction } from "@/lib/admin-queries";
import { applyCoverChange, coverFileFrom } from "@/lib/cover-images";
import { saveImageUpload } from "@/lib/uploads";
import { requireAdmin } from "@/lib/admin-session";
import {
  createStudioProduct,
  deleteStudioProduct,
  getStudioProductById,
  normalizeSlug,
  saveStudioProductChangelog,
  saveStudioProductDownloads,
  setStudioProductPublished,
  updateStudioProduct,
  type StudioProductInput,
} from "@/lib/studio-products";
import {
  fetchStudioChangelog,
  StudioSyncError,
} from "@/lib/studio-product-sync";

function field(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function checkbox(formData: FormData, name: string): boolean {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

/**
 * Строки сборок из текстового поля.
 *
 * Два формата, потому что у видов разная природа:
 * `формат | ссылка` для архива кода и файлов, `платформа | формат | ссылка`
 * для установщиков. Лишние пробелы и пустые строки просто отбрасываются.
 */
/**
 * Кадры блока «Интерфейс».
 *
 * Порядок важен: владелец видит кадры в том же порядке, что и посетитель.
 * Сначала сохраняются старые (кроме отмеченных на удаление), затем строки
 * ссылок, затем загруженные файлы — новый кадр всегда оказывается последним.
 */
async function galleryFrom(
  formData: FormData,
  current: string[],
): Promise<string[]> {
  const removed = new Set(formData.getAll("galleryRemove").map(String));
  const manual = field(formData, "galleryUrls")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const urls = [...current.filter((url) => !removed.has(url)), ...manual];

  const files = formData
    .getAll("gallery")
    .filter((value): value is File => value instanceof File && value.size > 0);
  for (const file of files) {
    urls.push(await saveImageUpload(file, "services"));
  }

  return [...new Set(urls)];
}

function inputFrom(formData: FormData, gallery: string[]): StudioProductInput {
  return {
    slug: normalizeSlug(field(formData, "slug") || field(formData, "name")),
    name: field(formData, "name"),
    taglineRu: field(formData, "taglineRu"),
    taglineEn: field(formData, "taglineEn"),
    summaryRu: field(formData, "summaryRu"),
    summaryEn: field(formData, "summaryEn"),
    version: field(formData, "version"),
    statusLabel: field(formData, "statusLabel"),
    repoUrl: field(formData, "repoUrl"),
    changelogPath: field(formData, "changelogPath") || "CHANGELOG.md",
    downloadUrl: "",
    // Три вида загрузки живут в трёх полях, чтобы их нельзя было перепутать.
    // Архивы кода и файлы: «формат | ссылка». Установщики: «платформа | формат | ссылка».
    downloads: [
      // Разбор строк общий с превью в админке: иначе редактор и витрина
      // понимали бы «формат | ссылка | размер» по-разному.
      ...parseDownloadFields({
        source: field(formData, "downloadsSource"),
        files: field(formData, "downloadsFiles"),
        installers: field(formData, "downloadsInstallers"),
      }),
    ],
    pagePath: field(formData, "pagePath"),
    // Фон страницы: ссылка из генератора hazeglow или адрес картинки.
    // Он у каждого продукта свой и не связан с кадром первого экрана.
    backgroundUrl: field(formData, "backgroundUrl"),
    // Кадр первого экрана: ссылка живёт в поле, файл кладёт `applyCoverChange`
    // после сохранения строки — так у продукта есть и загрузка, и ручная ссылка.
    previewUrl: field(formData, "previewUrl"),
    gallery,
    facts: field(formData, "facts")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    published: checkbox(formData, "published"),
    sortOrder: Number(field(formData, "sortOrder") || "0"),
  };
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

/**
 * Создание продукта из админки.
 *
 * Публикация — это один флажок: пока он снят, страница продукта и строка в меню
 * шапки не появляются. Никакой отдельной сборки или деплоя не нужно.
 */
export async function createStudioProductAction(
  formData: FormData,
): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const input = inputFrom(formData, await galleryFrom(formData, []));
  if (input.name.length < 2)
    fail("/admin/studio-products/new", "Название: минимум 2 символа.");
  if (!input.slug)
    fail("/admin/studio-products/new", "Slug: латиница, цифры и дефис.");

  const id = await createStudioProduct(input);
  // Файл из формы важнее строки ссылки: он уже прошёл проверку и пережат в WebP.
  await applyCoverChange("studioProducts", id, {
    file: coverFileFrom(formData),
    remove: checkbox(formData, "removeCover"),
    current: null,
  });

  await logAdminAction({
    action: "studioProduct.created",
    entityType: "studioProduct",
    entityId: id,
    title: input.name,
    actorId: admin.id,
  });

  revalidatePath("/admin/studio-products");
  redirect(`/admin/studio-products/${id}?ok=1`);
}

/** Сохранение продукта: текст, ссылки, факты, публикация, порядок в меню. */
export async function saveStudioProductAction(
  formData: FormData,
): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const id = field(formData, "id");
  if (!id) return;

  const path = `/admin/studio-products/${id}`;
  const existing = await getStudioProductById(id);
  const input = inputFrom(
    formData,
    await galleryFrom(formData, existing?.gallery ?? []),
  );
  if (input.name.length < 2) fail(path, "Название: минимум 2 символа.");
  if (!input.slug) fail(path, "Slug: латиница, цифры и дефис.");

  await updateStudioProduct(id, input);
  await applyCoverChange("studioProducts", id, {
    file: coverFileFrom(formData),
    remove: checkbox(formData, "removeCover"),
    current: existing?.backgroundUrl || null,
  });
  await logAdminAction({
    action: "studioProduct.updated",
    entityType: "studioProduct",
    entityId: id,
    title: input.name,
    actorId: admin.id,
  });

  revalidatePath("/admin/studio-products");
  revalidatePath("/products/" + input.slug);
  revalidatePath(input.pagePath || "/");
  redirect(`${path}?ok=1`);
}

/** Быстрая публикация из списка: снять или поставить продукт на витрину. */
export async function toggleStudioProductPublishedAction(
  formData: FormData,
): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const id = field(formData, "id");
  const product = await getStudioProductById(id);
  if (!product) return;

  const published = !product.published;
  await setStudioProductPublished(id, published);
  await logAdminAction({
    action: published ? "studioProduct.published" : "studioProduct.unpublished",
    entityType: "studioProduct",
    entityId: id,
    title: product.name,
    actorId: admin.id,
  });

  revalidatePath("/admin/studio-products");
  revalidatePath("/products/" + product.slug);
}

export async function deleteStudioProductAction(
  formData: FormData,
): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const id = field(formData, "id");
  const product = await getStudioProductById(id);
  if (!product) return;

  await deleteStudioProduct(id);
  await logAdminAction({
    action: "studioProduct.deleted",
    entityType: "studioProduct",
    entityId: id,
    title: product.name,
    actorId: admin.id,
  });

  revalidatePath("/admin/studio-products");
  redirect("/admin/studio-products");
}

/**
 * Синхронизация истории версий.
 *
 * Читает репозиторий продукта на GitHub: CHANGELOG.md, теги и релизы. Это
 * ровно те же данные и тем же парсером, что и `npm run changelog:sync` у Line
 * Launcher, — просто по кнопке и для любого продукта из списка.
 */
export async function syncStudioProductChangelogAction(
  formData: FormData,
): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const id = field(formData, "id");
  const product = await getStudioProductById(id);
  if (!product) return;

  const path = `/admin/studio-products/${id}`;

  if (!product.repoUrl) {
    fail(path, "Сначала укажите ссылку на репозиторий продукта.");
  }

  try {
    const { data, entriesCount, downloads } = await fetchStudioChangelog({
      repoUrl: product.repoUrl,
      changelogPath: product.changelogPath,
    });
    await saveStudioProductChangelog(id, data);
    await saveStudioProductDownloads(id, downloads);
    await logAdminAction({
      action: "studioProduct.changelogSynced",
      entityType: "studioProduct",
      entityId: id,
      title: `${product.name}: ${entriesCount} версий`,
      actorId: admin.id,
    });
  } catch (error) {
    const message =
      error instanceof StudioSyncError
        ? error.message
        : "Не удалось прочитать репозиторий: проверьте ссылку и попробуйте ещё раз.";
    fail(path, message);
  }

  revalidatePath(path);
  revalidatePath("/products/" + product.slug);
  redirect(`${path}?ok=sync`);
}
