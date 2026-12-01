"use server";

import { revalidatePath } from "next/cache";

import { logAdminAction } from "@/lib/admin-queries";
import { requireStaff } from "@/lib/admin-session";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  createTeamTask,
  deleteTeamTask,
  updateTeamTask,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/team-tasks";

function asStatus(value: unknown): TaskStatus {
  return (TASK_STATUSES as readonly string[]).includes(String(value)) ? (String(value) as TaskStatus) : "todo";
}

function asPriority(value: unknown): TaskPriority {
  return (TASK_PRIORITIES as readonly string[]).includes(String(value))
    ? (String(value) as TaskPriority)
    : "normal";
}

/**
 * Создание задачи из шторки календаря. Доступно любому staff-аккаунту: задачи
 * ставит команда, а не только основатель. Изменение попадает в журнал.
 */
export async function createTaskAction(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;

  const title = String(formData.get("title") ?? "");
  const created = await createTeamTask({
    title,
    note: String(formData.get("note") ?? ""),
    status: asStatus(formData.get("status")),
    priority: asPriority(formData.get("priority")),
    assigneeId: String(formData.get("assigneeId") ?? "") || null,
    dueDate: String(formData.get("dueDate") ?? "") || null,
    actorId: staff.id,
  });
  if (!created) return;

  await logAdminAction({
    action: "task.created",
    entityType: "task",
    entityId: created,
    title: `Задача: ${title.slice(0, 80)}`,
    actorId: staff.id,
  });
  revalidatePath("/admin/tasks");
}

/** Правка задачи: те же поля плюс статус. */
export async function updateTaskAction(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await updateTeamTask(id, {
    title: String(formData.get("title") ?? ""),
    note: String(formData.get("note") ?? ""),
    status: asStatus(formData.get("status")),
    priority: asPriority(formData.get("priority")),
    assigneeId: String(formData.get("assigneeId") ?? "") || null,
    dueDate: String(formData.get("dueDate") ?? "") || null,
  });
  await logAdminAction({
    action: "task.updated",
    entityType: "task",
    entityId: id,
    title: "Задача обновлена",
    actorId: staff.id,
  });
  revalidatePath("/admin/tasks");
}

/**
 * Быстрый перевод задачи в другой статус — из календаря и с доски.
 *
 * Пишется в журнал: в доске статус меняется одним кликом, и без записи в
 * истории осталось бы незаметным, кто перевёл задачу в «готово».
 */
export async function toggleTaskAction(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;
  const id = String(formData.get("id") ?? "");
  const status = asStatus(formData.get("status"));
  if (!id) return;
  await updateTeamTask(id, { status });
  await logAdminAction({
    action: "task.status_changed",
    entityType: "task",
    entityId: id,
    title: status,
    actorId: staff.id,
  });
  revalidatePath("/admin/tasks");
}

export async function deleteTaskAction(formData: FormData): Promise<void> {
  const staff = await requireStaff();
  if (!staff) return;
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await deleteTeamTask(id);
  await logAdminAction({
    action: "task.deleted",
    entityType: "task",
    entityId: id,
    title: "Задача удалена",
    actorId: staff.id,
  });
  revalidatePath("/admin/tasks");
}
