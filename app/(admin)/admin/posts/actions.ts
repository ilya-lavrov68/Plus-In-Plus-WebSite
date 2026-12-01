"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { logAdminAction } from "@/lib/admin-queries";
import { requireAdmin } from "@/lib/admin-session";
import { applyCoverChange, coverFileFrom } from "@/lib/cover-images";
import { appendGalleryImages, GalleryRuleError, removeGalleryImage } from "@/lib/post-gallery";
import { insertPost, PostRuleError, updatePost } from "@/lib/post-rules";
import { UploadValidationError } from "@/lib/uploads";

function field(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function checkbox(formData: FormData, name: string): boolean {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

/**
 * Куда вернуться после сохранения: форма в шторке приносит адрес списка с
 * поиском и фильтром. Принимаем только пути кабинета материалов — значение
 * приходит из формы, и открытый редирект здесь был бы даром.
 */
function backTo(formData: FormData, fallback: string): string {
  const raw = field(formData, "returnTo");
  return raw.startsWith("/admin/posts") && !raw.startsWith("/admin/posts/") ? raw : fallback;
}

/** Добавляет параметры к адресу, не ломая уже существующие. */
function withParams(base: string, params: Record<string, string>): string {
  const [path, query] = base.split("?");
  const search = new URLSearchParams(query ?? "");
  for (const [key, value] of Object.entries(params)) search.set(key, value);
  return `${path}?${search.toString()}`;
}


/**
 * Сохранение материала из админки. Доступно ADMIN/FOUNDER, правила
 * публикации — в lib/post-rules.ts, каждое изменение попадает в журнал.
 */
export async function savePost(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const id = field(formData, "id");
  if (!id) return;

  const back = backTo(formData, "/admin/posts");
  const title = field(formData, "title");
  if (title.length < 2 || title.length > 160) {
    redirect(withParams(back, { post: id, error: "Заголовок: от 2 до 160 символов." }));
  }

  try {
    await updatePost({
      id,
      title,
      slug: field(formData, "slug"),
      excerpt: field(formData, "excerpt"),
      content: String(formData.get("content") ?? ""),
      readTime: Number(field(formData, "readTime") || "5"),
      sourceUrl: field(formData, "sourceUrl") || null,
      isPublished: checkbox(formData, "isPublished"),
      isFeatured: checkbox(formData, "isFeatured"),
    });
  } catch (error) {
    if (error instanceof PostRuleError) {
      revalidatePath("/admin/posts");
      redirect(withParams(back, { post: id, error: error.message }));
    }
    throw error;
  }

  try {
    await applyCoverChange("posts", id, {
      file: coverFileFrom(formData),
      remove: formData.get("removeCover") === "on",
      current: field(formData, "currentCover") || null,
    });
  } catch (error) {
    if (error instanceof UploadValidationError) {
      redirect(withParams(back, { post: id, error: error.message }));
    }
    throw error;
  }

  await logAdminAction({
    action: "post.updated",
    entityType: "post",
    entityId: id,
    title: `Материал: ${title}`,
    actorId: admin.id,
  });

  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  revalidatePath("/");
  redirect(withParams(back, { post: id, saved: "1" }));
}

/** Создание материала: правила публикации те же, что при правке. */
export async function createPost(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const back = backTo(formData, "/admin/posts");
  const title = field(formData, "title");
  if (title.length < 2 || title.length > 160) {
    redirect(withParams(back, { post: "new", error: "Заголовок: от 2 до 160 символов." }));
  }

  try {
    const id = await insertPost({
      title,
      slug: field(formData, "slug"),
      excerpt: field(formData, "excerpt"),
      content: String(formData.get("content") ?? ""),
      readTime: Number(field(formData, "readTime") || "5"),
      sourceUrl: field(formData, "sourceUrl") || null,
      isPublished: checkbox(formData, "isPublished"),
      isFeatured: checkbox(formData, "isFeatured"),
    });

    try {
      await applyCoverChange("posts", id, { file: coverFileFrom(formData), remove: false, current: null });
    } catch (error) {
      if (error instanceof UploadValidationError) {
        // Запись уже создана: ошибку показываем в её карточке, а не на пустой
        // форме, иначе админ заполнит всё заново и получит дубль.
        redirect(withParams(back, { post: id, error: error.message }));
      }
      throw error;
    }

    await logAdminAction({
      action: "post.created",
      entityType: "post",
      entityId: id,
      title: `Материал: ${title}`,
      actorId: admin.id,
    });

    revalidatePath("/admin/posts");
    revalidatePath("/blog");
    redirect(withParams(back, { post: id, saved: "1" }));
  } catch (error) {
    if (error instanceof PostRuleError) {
      redirect(withParams(back, { post: "new", error: error.message }));
    }
    throw error;
  }
}

/**
 * Галерея материала. Отдельная форма: в одной форме с текстом файлы
 * перемешивались бы с обычными полями и терялись при ошибке валидации текста.
 */
export async function savePostGallery(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const id = field(formData, "id");
  if (!id) return;
  const back = backTo(formData, "/admin/posts");

  const files = formData.getAll("gallery").filter((item): item is File => item instanceof File && item.size > 0);
  const removals = formData
    .getAll("removeGallery")
    .filter((item): item is string => typeof item === "string" && item.length > 0);

  try {
    if (removals.length > 0) {
      for (const mediaId of removals) await removeGalleryImage(id, mediaId);
    }
    if (files.length > 0) await appendGalleryImages(id, files);
  } catch (error) {
    if (error instanceof GalleryRuleError || error instanceof UploadValidationError) {
      redirect(withParams(back, { post: id, error: error.message }));
    }
    throw error;
  }

  await logAdminAction({
    action: "post.gallery_updated",
    entityType: "post",
    entityId: id,
    title: `Галерея: +${files.length} / −${removals.length}`,
    actorId: admin.id,
  });

  revalidatePath(`/admin/posts/${id}`);
  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  redirect(withParams(back, { post: id, saved: "1" }));
}
