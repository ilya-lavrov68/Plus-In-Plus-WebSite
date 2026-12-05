"use server";

import { revalidatePath } from "next/cache";

import { logAdminAction } from "@/lib/admin-queries";
import { requireStaff } from "@/lib/admin-session";
import { INQUIRY_STATUSES, setInquiryStatus, type InquiryStatus } from "@/lib/inquiries";

function asStatus(value: unknown): InquiryStatus {
  return (INQUIRY_STATUSES as readonly string[]).includes(String(value))
    ? (String(value) as InquiryStatus)
    : "new";
}

/**
 * Смена состояния обращения: разобрали, ответили, закрыли.
 * Доступно любому staff-аккаунту и попадает в журнал действий.
 */
export async function setInquiryStatusAction(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;
  const status = asStatus(formData.get("status"));

  await setInquiryStatus(id, status);
  await logAdminAction({
    action: "inquiry.status",
    entityType: "inquiry",
    entityId: id,
    title: `Inquiry → ${status}`,
    actorId: staff.id,
  });

  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}
