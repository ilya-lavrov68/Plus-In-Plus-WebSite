"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { logAdminAction, saveOrderNote } from "@/lib/admin-queries";
import { saveOrderMessage } from "@/lib/order-messages";
import { requireAdmin } from "@/lib/admin-session";
import { ORDER_STATUSES } from "@/lib/order-status";
import { OrderRuleError, changeOrderStatus } from "@/lib/order-guards";
import { returnTo, withParams } from "@/lib/admin-return";


/**
 * Смена статуса заказа. Доступна только ADMIN/FOUNDER, статус сверяется с
 * жизненным циклом из lib/order-status.ts, каждое изменение попадает в журнал
 * активности.
 */
export async function updateOrderStatus(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const orderId = String(formData.get("orderId") ?? "");
  const back = returnTo(formData, "/admin/orders");
  // Кнопка «что дальше» шлёт `nextStatus`, селект в шторке — `status`.
  // Одно поле на оба случая ломалось: при отправке кнопкой в форме оказывались
  // два `status`, и первым читался старый статус из селекта.
  const status = String(formData.get("nextStatus") ?? formData.get("status") ?? "");
  if (!orderId || !(ORDER_STATUSES as readonly string[]).includes(status)) return;

  // Заметка сохраняется вместе со статусом: одна форма — одно действие.
  if (formData.has("note")) {
    const note = String(formData.get("note") ?? "");
    const saved = await saveOrderNote({ orderId, note, actorId: admin.id });
    if (!saved) return;
  }

  try {
    await changeOrderStatus({ orderId, status, actor: { id: admin.id, role: admin.role } });
  } catch (error) {
    if (error instanceof OrderRuleError) {
      // Отказ правил нельзя проглатывать: раньше кнопка «Сохранить» просто
      // ничего не делала, и было непонятно, сохранилось ли что-нибудь.
      redirect(withParams(back, { order: orderId, error: error.message }));
    }
    throw error;
  }
  await logAdminAction({
    action: "order.status_changed",
    entityType: "order",
    entityId: orderId,
    // В журнале хранится код статуса, а не фраза: подпись шага таймлайна
    // берётся из словаря, поэтому английская локаль не увидит русский текст.
    title: status,
    actorId: admin.id,
  });

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  redirect(withParams(back, { order: orderId, saved: "1" }));
}

/**
 * Ответ клиенту: письмо сохраняется в истории заявки.
 *
 * Отправляет его почтовый клиент менеджера — своего SMTP у студии нет, и
 * админка не делает вид, что письмо ушло.
 */
export async function saveOrderReply(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;
  const orderId = String(formData.get("orderId") ?? "");
  const body = String(formData.get("body") ?? "");
  if (!orderId || !body.trim()) return;

  await saveOrderMessage({
    orderId,
    recipient: String(formData.get("recipient") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    body,
    actorId: admin.id,
  });
  await logAdminAction({
    action: "order.reply_saved",
    entityType: "order",
    entityId: orderId,
    title: "Ответ клиенту сохранён",
    actorId: admin.id,
  });
  revalidatePath("/admin/orders");
}

/**
 * Массовый переход статуса из очереди.
 *
 * Экшен один и тот же для пачки: правила жизненного цикла проверяются на
 * каждом заказе отдельно, поэтому недопустимый переход пропускается, а не
 * ломает всю пачку. Каждое удачное изменение попадает в журнал — история
 * заказа остаётся полной, как и при одиночном переходе.
 */
export async function bulkOrderStatus(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!admin) return;

  const ids = formData
    .getAll("orderIds")
    .map((value) => String(value))
    .filter(Boolean);
  const status = String(formData.get("nextStatus") ?? "");
  if (ids.length === 0 || !(ORDER_STATUSES as readonly string[]).includes(status)) return;

  for (const orderId of ids) {
    try {
      await changeOrderStatus({ orderId, status, actor: { id: admin.id, role: admin.role } });
    } catch (error) {
      if (error instanceof OrderRuleError) {
        console.warn(`[admin] bulk transition skipped for ${orderId}: ${error.message}`);
        continue;
      }
      throw error;
    }
    await logAdminAction({
      action: "order.status_changed",
      entityType: "order",
      entityId: orderId,
      title: status,
      actorId: admin.id,
    });
  }

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}
