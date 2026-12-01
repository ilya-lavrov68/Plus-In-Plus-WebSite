"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { logAdminAction } from "@/lib/admin-queries";
import { requireAdmin } from "@/lib/admin-session";
import { deleteMedia, MediaRuleError } from "@/lib/media-library";

/**
 * Удаление файла из медиатеки. Только ADMIN/FOUNDER и только для файлов без
 * ссылок: занятый файл сначала нужно отвязать в карточке.
 */
export async function deleteMediaAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  // Возврат в ту же выборку: поиск и страница не должны теряться после удаления.
  const rawBack = String(formData.get("returnTo") ?? "").trim();
  const back = rawBack.startsWith("/admin/media") && !rawBack.startsWith("/admin/media/") ? rawBack : "/admin/media";
  const withDeleted = `${back}${back.includes("?") ? "&" : "?"}deleted=1`;

  try {
    await deleteMedia(id);
  } catch (error) {
    if (error instanceof MediaRuleError) {
      // Ошибка возвращается в ту же выборку, где стояла карточка.
      redirect(`${back}${back.includes("?") ? "&" : "?"}error=${encodeURIComponent(error.message)}`);
    }
    throw error;
  }

  await logAdminAction({
    action: "media.deleted",
    entityType: "media",
    entityId: id,
    title: `Медиа: ${id}`,
    actorId: admin.id,
  });

  revalidatePath("/admin/media");
  redirect(withDeleted);
}
