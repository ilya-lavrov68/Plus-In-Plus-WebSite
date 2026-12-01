"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { logAdminAction } from "@/lib/admin-queries";
import { requireAdmin } from "@/lib/admin-session";
import { applyCoverChange, coverFileFrom } from "@/lib/cover-images";
import { insertProduct, ProductRuleError, updateProduct } from "@/lib/product-rules";
import { UploadValidationError } from "@/lib/uploads";

function field(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

/**
 * Куда вернуться после сохранения.
 *
 * Форма живёт в шторке поверх списка и приносит свой адрес (`returnTo`), чтобы
 * поиск и фильтр не терялись. Принимаем только пути кабинета товаров: значение
 * приходит из формы, и открытый редирект здесь был бы подарком.
 */
function backTo(formData: FormData, fallback: string): string {
  const raw = field(formData, "returnTo");
  return raw.startsWith("/admin/products") && !raw.startsWith("/admin/products/") ? raw : fallback;
}

/** Добавляет параметры к адресу, не ломая уже существующие (`?page=2`). */
function withParams(base: string, params: Record<string, string>): string {
  const [path, query] = base.split("?");
  const search = new URLSearchParams(query ?? "");
  for (const [key, value] of Object.entries(params)) search.set(key, value);
  return `${path}?${search.toString()}`;
}


/**
 * Сохранение товара из админки. Доступно ADMIN/FOUNDER, значения проверяются
 * правилами магазина, изменение попадает в журнал активности.
 */
export async function saveProduct(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const id = field(formData, "id");
  if (!id) return;

  const back = backTo(formData, "/admin/products");
  const name = field(formData, "name");
  if (name.length < 2 || name.length > 120) {
    redirect(withParams(back, { product: id, error: "Название: от 2 до 120 символов." }));
  }

  try {
    await updateProduct({
      id,
      name,
      slug: field(formData, "slug"),
      description: field(formData, "description") || null,
      price: Number(field(formData, "price").replace(",", ".")),
      stock: Number(field(formData, "stock") || "0"),
      category: field(formData, "category") || null,
      isActive: formData.get("isActive") === "on",
    });
  } catch (error) {
    if (error instanceof ProductRuleError) {
      revalidatePath("/admin/products");
      redirect(withParams(back, { product: id, error: error.message }));
    }
    throw error;
  }

  try {
    await applyCoverChange("products", id, {
      file: coverFileFrom(formData),
      remove: formData.get("removeCover") === "on",
      current: field(formData, "currentCover") || null,
    });
  } catch (error) {
    if (error instanceof UploadValidationError) {
      redirect(withParams(back, { product: id, error: error.message }));
    }
    throw error;
  }

  await logAdminAction({
    action: "product.updated",
    entityType: "product",
    entityId: id,
    title: `Товар: ${name}`,
    actorId: admin.id,
  });

  revalidatePath("/admin/products");
  revalidatePath("/services");
  redirect(withParams(back, { product: id, saved: "1" }));
}

/** Создание товара: цена в рублях, остаток — целое число. */
export async function createProduct(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const back = backTo(formData, "/admin/products");
  const name = field(formData, "name");

  try {
    const id = await insertProduct({
      name,
      slug: field(formData, "slug"),
      description: field(formData, "description") || null,
      price: Number(field(formData, "price").replace(",", ".")),
      stock: Number(field(formData, "stock") || "0"),
      category: field(formData, "category") || null,
      isActive: formData.get("isActive") === "on",
    });

    try {
      await applyCoverChange("products", id, { file: coverFileFrom(formData), remove: false, current: null });
    } catch (error) {
      if (error instanceof UploadValidationError) {
        // Запись уже создана: ошибку показываем в её карточке, а не на пустой
        // форме, иначе админ заполнит всё заново и получит дубль.
        redirect(withParams(back, { product: id, error: error.message }));
      }
      throw error;
    }

    await logAdminAction({
      action: "product.created",
      entityType: "product",
      entityId: id,
      title: `Товар: ${name}`,
      actorId: admin.id,
    });

    revalidatePath("/admin/products");
    revalidatePath("/services");
    redirect(withParams(back, { product: id, saved: "1" }));
  } catch (error) {
    if (error instanceof ProductRuleError) {
      redirect(withParams(back, { product: "new", error: error.message }));
    }
    throw error;
  }
}
