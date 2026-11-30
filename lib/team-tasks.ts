import { randomUUID } from "node:crypto";

import { row, rows, run } from "@/lib/db";

/**
 * Задачи команды.
 *
 * Отдельная небольшая таблица: у задачи есть срок, исполнитель из staff-ролей
 * и статус, поэтому хранить их в JSON настроек нельзя. Схема создаётся при
 * первом обращении — так же, как продукты студии, чтобы свежий клон базы
 * работал без ручной миграции.
 */

export const TASK_STATUSES = ["todo", "doing", "done"] as const;
export const TASK_PRIORITIES = ["low", "normal", "high"] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface TeamTask {
  id: string;
  title: string;
  note: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  assigneeEmail: string | null;
  dueDate: string | null;
  orderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StaffMember {
  id: string;
  email: string;
  role: string;
}

const CREATE_TABLE = `create table if not exists team_tasks (
  id text primary key,
  title text not null,
  note text,
  status text not null default 'todo',
  priority text not null default 'normal',
  assignee_id text,
  due_date text,
  order_id text,
  created_by_id text,
  created_at text not null,
  updated_at text not null
)`;

const CREATE_INDEXES = [
  "create index if not exists team_tasks_due_idx on team_tasks (due_date)",
  "create index if not exists team_tasks_assignee_idx on team_tasks (assignee_id)",
];

let ensured: Promise<void> | null = null;

async function applySchema(): Promise<void> {
  await run(CREATE_TABLE);
  for (const statement of CREATE_INDEXES) await run(statement);
}

/** Гарантирует таблицу перед первым запросом: одна попытка на процесс. */
export function ensureTeamTasksSchema(): Promise<void> {
  if (!ensured) {
    ensured = applySchema().catch((error) => {
      ensured = null;
      throw error;
    });
  }
  return ensured;
}

export async function listTeamTasks(): Promise<TeamTask[]> {
  await ensureTeamTasksSchema();
  const result = await rows<Record<string, unknown>>(
    `select t.id, t.title, coalesce(t.note, '') note, t.status, t.priority,
            t.assignee_id, t.due_date, t.order_id, t.created_at, t.updated_at,
            a.email assignee_email
     from team_tasks t
     left join accounts a on a.id = t.assignee_id
     order by case t.status when 'done' then 1 else 0 end,
              coalesce(t.due_date, '9999-12-31'),
              case t.priority when 'high' then 0 when 'normal' then 1 else 2 end,
              t.created_at`,
  );
  return result.map((item) => ({
    id: String(item.id),
    title: String(item.title),
    note: String(item.note ?? ""),
    status: (TASK_STATUSES as readonly string[]).includes(String(item.status))
      ? (String(item.status) as TaskStatus)
      : "todo",
    priority: (TASK_PRIORITIES as readonly string[]).includes(String(item.priority))
      ? (String(item.priority) as TaskPriority)
      : "normal",
    assigneeId: item.assignee_id ? String(item.assignee_id) : null,
    assigneeEmail: item.assignee_email ? String(item.assignee_email) : null,
    dueDate: item.due_date ? String(item.due_date) : null,
    orderId: item.order_id ? String(item.order_id) : null,
    createdAt: String(item.created_at),
    updatedAt: String(item.updated_at),
  }));
}

export async function listStaffMembers(): Promise<StaffMember[]> {
  await ensureTeamTasksSchema();
  const result = await rows<Record<string, unknown>>(
    `select id, email, role from accounts
     where role in ('FOUNDER', 'ADMIN', 'MANAGER') and coalesce(is_blocked, 0) = 0
     order by case role when 'FOUNDER' then 0 when 'ADMIN' then 1 else 2 end, email`,
  );
  return result.map((item) => ({ id: String(item.id), email: String(item.email), role: String(item.role) }));
}

export async function createTeamTask(input: {
  title: string;
  note?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string | null;
  orderId?: string | null;
  actorId: string;
}): Promise<string | null> {
  await ensureTeamTasksSchema();
  const title = input.title.trim();
  if (!title) return null;
  const id = randomUUID();
  const now = new Date().toISOString();
  await run(
    `insert into team_tasks (id, title, note, status, priority, assignee_id, due_date, order_id, created_by_id, created_at, updated_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      title,
      input.note?.trim() || null,
      input.status ?? "todo",
      input.priority ?? "normal",
      input.assigneeId || null,
      input.dueDate || null,
      input.orderId || null,
      input.actorId,
      now,
      now,
    ],
  );
  return id;
}

export async function updateTeamTask(
  id: string,
  patch: {
    title?: string;
    note?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assigneeId?: string | null;
    dueDate?: string | null;
  },
): Promise<boolean> {
  await ensureTeamTasksSchema();
  const sets: string[] = [];
  const args: unknown[] = [];
  if (patch.title !== undefined) {
    const title = patch.title.trim();
    if (!title) return false;
    sets.push("title = ?");
    args.push(title);
  }
  if (patch.note !== undefined) {
    sets.push("note = ?");
    args.push(patch.note.trim() || null);
  }
  if (patch.status !== undefined) {
    sets.push("status = ?");
    args.push(patch.status);
  }
  if (patch.priority !== undefined) {
    sets.push("priority = ?");
    args.push(patch.priority);
  }
  if (patch.assigneeId !== undefined) {
    sets.push("assignee_id = ?");
    args.push(patch.assigneeId || null);
  }
  if (patch.dueDate !== undefined) {
    sets.push("due_date = ?");
    args.push(patch.dueDate || null);
  }
  if (!sets.length) return false;
  sets.push("updated_at = ?");
  args.push(new Date().toISOString(), id);
  const changed = await run(`update team_tasks set ${sets.join(", ")} where id = ?`, args);
  return changed > 0;
}

export async function deleteTeamTask(id: string): Promise<boolean> {
  await ensureTeamTasksSchema();
  return (await run("delete from team_tasks where id = ?", [id])) > 0;
}

/** Одна задача для формы: не тянем весь список в шторку. */
export async function findTeamTask(id: string): Promise<TeamTask | null> {
  await ensureTeamTasksSchema();
  const item = await row<Record<string, unknown>>(
    `select t.id, t.title, coalesce(t.note, '') note, t.status, t.priority,
            t.assignee_id, t.due_date, t.order_id, t.created_at, t.updated_at,
            a.email assignee_email
     from team_tasks t left join accounts a on a.id = t.assignee_id
     where t.id = ? limit 1`,
    [id],
  );
  if (!item) return null;
  return {
    id: String(item.id),
    title: String(item.title),
    note: String(item.note ?? ""),
    status: String(item.status) as TaskStatus,
    priority: String(item.priority) as TaskPriority,
    assigneeId: item.assignee_id ? String(item.assignee_id) : null,
    assigneeEmail: item.assignee_email ? String(item.assignee_email) : null,
    dueDate: item.due_date ? String(item.due_date) : null,
    orderId: item.order_id ? String(item.order_id) : null,
    createdAt: String(item.created_at),
    updatedAt: String(item.updated_at),
  };
}
