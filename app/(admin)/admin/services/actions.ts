"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { logAdminAction } from "@/lib/admin-queries";
import { requireAdmin } from "@/lib/admin-session";
import { applyCoverChange, coverFileFrom } from "@/lib/cover-images";
import { insertService, ServiceRuleError, updateService } from "@/lib/service-rules";
import { UploadValidationError } from "@/lib/uploads";

function field(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function checkbox(formData: FormData, name: string): boolean {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

/**
 * Куда вернуться после сохранения: форма в шторке приносит адрес списка с
 * поиском и фильтром. Принимаем только пути кабинета услуг — значение из формы,
 * и открытый редирект здесь был бы даром.
 */
function backTo(formData: FormData, fallback: string): string {
  const raw = field(formData, "returnTo");
  return raw.startsWith("/admin/services") && !raw.startsWith("/admin/services/") ? raw : fallback;
}

/** Добавляет параметры к адресу, не ломая уже существующие. */
function withParams(base: string, params: Record<string, string>): string {
  const [path, query] = base.split("?");
  const search = new URLSearchParams(query ?? "");
  for (const [key, value] of Object.entries(params)) search.set(key, value);
  return `${path}?${search.toString()}`;
}


/**
 * Сохранение услуги из админки. Доступно только ADMIN/FOUNDER, цена
 * проверяется правилами каталога, каждое изменение попадает в журнал.
 */
export async function saveService(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const id = field(formData, "id");
  if (!id) return;
  const back = backTo(formData, "/admin/services");

  const title = field(formData, "title");
  const basePrice = Number(field(formData, "basePrice").replace(",", "."));
  const sortOrder = Number(field(formData, "sortOrder") || "0");
  const priceType = field(formData, "priceType") === "quote" ? "quote" : "from";
  const category = field(formData, "category") === "large" ? "large" : "small";

  if (title.length < 2 || title.length > 120) {
    redirect(withParams(back, { service: id, error: "Название: от 2 до 120 символов." }));
  }
  if (!Number.isFinite(basePrice) || basePrice < 0 || basePrice > 100_000_000) {
    redirect(withParams(back, { service: id, error: "Цена: от 0 до 100 000 000 ₽." }));
  }

  try {
    await updateService({
      id,
      title,
      category,
      shortDesc: field(formData, "shortDesc"),
      fullDesc: field(formData, "fullDesc"),
      basePrice,
      priceType,
      isPublished: checkbox(formData, "isPublished"),
      isActive: checkbox(formData, "isActive"),
      sortOrder: Number.isFinite(sortOrder) ? Math.trunc(sortOrder) : 0,
    });
  } catch (error) {
    if (error instanceof ServiceRuleError) {
      revalidatePath("/admin/services");
      redirect(withParams(back, { service: id, error: error.message }));
    }
    throw error;
  }

  try {
    await applyCoverChange("services", id, {
      file: coverFileFrom(formData),
      remove: formData.get("removeCover") === "on",
      current: field(formData, "currentCover") || null,
    });
  } catch (error) {
    if (error instanceof UploadValidationError) {
      redirect(withParams(back, { service: id, error: error.message }));
    }
    throw error;
  }

  await logAdminAction({
    action: "service.updated",
    entityType: "service",
    entityId: id,
    title: `Услуга: ${title}`,
    actorId: admin.id,
  });

  revalidatePath("/admin/services");
  revalidatePath("/services");
  revalidatePath("/services");
  revalidatePath("/");
  redirect(withParams(back, { service: id, saved: "1" }));
}

/**
 * Создание услуги из шторки списка: после сохранения открывается тот же
 * материал в шторке, чтобы сразу видеть результат правил каталога.
 */
export async function createService(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const back = backTo(formData, "/admin/services");
  const title = field(formData, "title");
  const basePrice = Number(field(formData, "basePrice").replace(",", "."));
  const sortOrder = Number(field(formData, "sortOrder") || "0");

  try {
    const id = await insertService({
      title,
      category: field(formData, "category") === "large" ? "large" : "small",
      shortDesc: field(formData, "shortDesc"),
      fullDesc: field(formData, "fullDesc"),
      basePrice: Number.isFinite(basePrice) ? basePrice : 0,
      priceType: field(formData, "priceType") === "quote" ? "quote" : "from",
      isPublished: checkbox(formData, "isPublished"),
      isActive: checkbox(formData, "isActive"),
      sortOrder: Number.isFinite(sortOrder) ? Math.trunc(sortOrder) : 0,
    });

    try {
      await applyCoverChange("services", id, {
        file: coverFileFrom(formData),
        remove: false,
        current: null,
      });
    } catch (error) {
      if (error instanceof UploadValidationError) {
        // Запись уже создана: ошибку показываем в её карточке, а не на пустой
        // форме, иначе админ заполнит всё заново и получит дубль.
        redirect(withParams(back, { service: id, error: error.message }));
      }
      throw error;
    }

    await logAdminAction({
      action: "service.created",
      entityType: "service",
      entityId: id,
      title: `Услуга: ${title}`,
      actorId: admin.id,
    });

    revalidatePath("/admin/services");
    revalidatePath("/services");
    revalidatePath("/services");
    revalidatePath("/");
    redirect(withParams(back, { service: id, saved: "1" }));
  } catch (error) {
    if (error instanceof ServiceRuleError) {
      redirect(withParams(back, { service: "new", error: error.message }));
    }
    throw error;
  }
}
