import { AdminForm, AdminSubmit } from "@/components/admin/pending";
import Link from "next/link";
import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "@/components/ui/icons";

import { AdminSheet } from "@/components/admin/shell/admin-sheet";
import { TaskBoard } from "@/components/admin/tasks/task-board";
import { AdminPageHeader } from "@/components/admin/ui";
import { adminLabels } from "@/components/admin/labels";
import { getRequestLocale } from "@/lib/request-locale";
import { requireStaff } from "@/lib/admin-session";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  findTeamTask,
  listStaffMembers,
  listTeamTasks,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/team-tasks";

import {
  createTaskAction,
  deleteTaskAction,
  toggleTaskAction,
  updateTaskAction,
} from "./actions";

/**
 * Задачи команды — календарь на месяц.
 *
 * Каждый день — ячейка с задачами; клик по дню открывает шторку с новой
 * задачей, клик по задаче — ту же шторку с правкой. Задачи без срока стоят
 * ниже календаря: они не должны теряться между датами.
 */

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const ISO_MONTH = /^\d{4}-\d{2}$/;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function monthKey(date: Date): string {
  return date.toISOString().slice(0, 7);
}

function shiftMonth(key: string, delta: number): string {
  const [year, month] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return monthKey(date);
}

/** Сетка месяца с понедельника: ровно шесть недель, чтобы высота не скакала. */
function buildGrid(
  key: string,
): { iso: string; day: number; inMonth: boolean }[] {
  const [year, month] = key.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const start = new Date(first);
  start.setUTCDate(first.getUTCDate() - offset);
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    return {
      iso: date.toISOString().slice(0, 10),
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === month - 1,
    };
  });
}

const PRIORITY_DOT: Record<TaskPriority, string> = {
  high: "bg-[var(--admin-orange)]",
  normal: "bg-on-surface/40",
  low: "bg-on-surface/20",
};

export default async function AdminTasksPage({
  searchParams,
}: {
  searchParams: Promise<{
    month?: string;
    date?: string;
    task?: string;
    view?: string;
    board?: string;
  }>;
}) {
  /*
   * Одна загрузка на страницу: сотрудники, календарь, параметры вида и
   * выбранная задача приходят вместе. Задача читается цепочкой от параметров
   * запроса, поэтому не добавляет отдельного сетевого круга.
   */
  const taskPromise = searchParams.then((value) =>
    value.task ? findTeamTask(value.task) : Promise.resolve(null),
  );
  const [, locale, params, allTasks, staff, selected] = await Promise.all([
    requireStaff(),
    getRequestLocale(),
    searchParams,
    listTeamTasks(),
    listStaffMembers(),
    taskPromise,
  ]);
  const t = adminLabels(locale);

  const month =
    typeof params.month === "string" && ISO_MONTH.test(params.month)
      ? params.month
      : todayIso().slice(0, 7);
  const draftDate =
    typeof params.date === "string" && ISO_DAY.test(params.date)
      ? params.date
      : null;
  const onlyDone = params.view === "done";
  const board = params.board === "1";
  // Вид и фильтр переносятся во все ссылки страницы: переход в шторку и обратно
  // не должен выбрасывать человека из доски в календарь.
  const suffix = `${onlyDone ? "&view=done" : ""}${board ? "&board=1" : ""}`;

  const tasks = onlyDone
    ? allTasks.filter((task) => task.status === "done")
    : allTasks;
  const byDay = new Map<string, typeof tasks>();
  for (const task of tasks) {
    if (!task.dueDate) continue;
    const list = byDay.get(task.dueDate) ?? [];
    list.push(task);
    byDay.set(task.dueDate, list);
  }
  const undated = tasks.filter((task) => !task.dueDate);

  const grid = buildGrid(month);
  const [year, monthNumber] = month.split("-").map(Number);
  const monthLabel = new Intl.DateTimeFormat(
    locale === "ru" ? "ru-RU" : "en-GB",
    {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    },
  ).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
  const dayLabel = new Intl.DateTimeFormat(
    locale === "ru" ? "ru-RU" : "en-GB",
    {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    },
  );

  const statusLabel = (value: TaskStatus) => t.tasks.statuses[value];
  const priorityLabel = (value: TaskPriority) => t.tasks.priorities[value];
  const editing = selected ?? null;
  const open = Boolean(editing || draftDate);

  return (
    <div className="admin-sheet-split relative flex min-h-0 flex-1 flex-col xl:flex-row">
      <div
        className={`admin-sheet-space min-h-0 flex-1 overflow-y-auto px-4 py-4 transition-[padding] duration-[var(--pip-motion-hover)] sm:px-5 sm:py-5 ${
          open ? "lg:pr-[21.5rem]" : ""
        }`}
      >
        <AdminPageHeader
          title={t.tasks.title}
          description={t.tasks.subtitle}
          actions={
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex items-center gap-0.5 rounded-xl bg-on-surface/6 p-0.5">
                <Link
                  href={`/admin/tasks?month=${month}${onlyDone ? "&view=done" : ""}`}
                  aria-current={board ? undefined : "page"}
                  className={`inline-flex h-8 items-center rounded-lg px-3 text-xs transition-colors focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    board ? "text-on-surface-variant hover:text-white" : "bg-on-surface/10 text-white"
                  }`}
                >
                  {t.tasks.calendar}
                </Link>
                <Link
                  href={`/admin/tasks?month=${month}${onlyDone ? "&view=done" : ""}&board=1`}
                  aria-current={board ? "page" : undefined}
                  className={`inline-flex h-8 items-center rounded-lg px-3 text-xs transition-colors focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    board ? "bg-on-surface/10 text-white" : "text-on-surface-variant hover:text-white"
                  }`}
                >
                  {t.tasks.board}
                </Link>
              </div>
              {board ? null : (
              <>
              <Link
                href={`/admin/tasks?month=${shiftMonth(month, -1)}${suffix}`}
                aria-label={t.tasks.prevMonth}
                className="grid size-9 place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant transition-colors hover:bg-on-surface/12 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/admin/tasks?month=${monthKey(new Date())}${suffix}`}
                className="inline-flex h-9 items-center rounded-sm bg-on-surface/6 px-3.5 text-xs text-white transition-colors hover:bg-on-surface/12 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t.tasks.today}
              </Link>
              <Link
                href={`/admin/tasks?month=${shiftMonth(month, 1)}${suffix}`}
                aria-label={t.tasks.nextMonth}
                className="grid size-9 place-items-center rounded-xl bg-on-surface/6 text-on-surface-variant transition-colors hover:bg-on-surface/12 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/admin/tasks?month=${month}&date=${todayIso()}`}
                className="admin-btn admin-btn-primary h-9"
              >
                <CalendarPlus className="size-3.5" aria-hidden="true" />
                {t.tasks.newTask}
              </Link>
              </>
              )}
            </div>
          }
        />

        {board ? (
          <TaskBoard
            tasks={tasks}
            t={t.tasks}
            locale={locale === "ru" ? "ru" : "en"}
            hrefFor={(taskId) => `/admin/tasks?month=${month}&task=${taskId}${suffix}`}
            emptyLabel={t.tasks.boardEmpty}
          />
        ) : (
        <section className="mt-5 flex flex-col gap-3" aria-label={monthLabel}>
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 className="text-[15px] font-medium text-white first-letter:uppercase">
              {monthLabel}
            </h2>
            <span className="text-[11px] text-on-surface-variant">
              {t.tasks.count}: {tasks.length}
            </span>
          </div>

          <div className="admin-card p-2">
            <div className="grid grid-cols-7 gap-1 pb-1">
              {t.tasks.weekdays.map((day, index) => (
                <span
                  key={day}
                  className={`py-1 text-center text-[10px] tracking-[0.06em] uppercase ${
                    /*
                     * Выходные — не «отключённые» дни: подпись обязана
                     * читаться (45–60 % тона давали контраст 3.1:1).
                     */
                    index > 4
                      ? "text-on-surface-variant/80"
                      : "text-on-surface-variant"
                  }`}
                >
                  {day}
                </span>
              ))}
            </div>
            <div className="grid auto-rows-min grid-cols-7 gap-1">
              {grid.map((cell) => {
                const dayTasks = byDay.get(cell.iso) ?? [];
                const isToday = cell.iso === todayIso();
                return (
                  <div
                    key={cell.iso}
                    className={`group flex min-h-[4.5rem] flex-col gap-1 rounded-lg p-1 transition-colors sm:min-h-[5.75rem] sm:p-1.5 ${
                      cell.inMonth
                        ? "bg-on-surface/4 hover:bg-on-surface/7"
                        : "bg-on-surface/1.5 hover:bg-on-surface/4"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/admin/tasks?month=${month}&date=${cell.iso}${suffix}`}
                        aria-label={`${t.tasks.newTask}: ${dayLabel.format(new Date(`${cell.iso}T00:00:00Z`))}`}
                        className={`grid size-5 place-items-center rounded-xs text-[11px] tabular-nums transition-colors ${
                          isToday
                            ? "bg-[var(--admin-violet)] font-medium text-white"
                            : cell.inMonth
                              ? "text-white/85 hover:bg-on-surface/12 hover:text-white"
                              : "text-on-surface-variant/80 hover:text-white"
                        }`}
                      >
                        {cell.day}
                      </Link>
                      <Link
                        href={`/admin/tasks?month=${month}&date=${cell.iso}${suffix}`}
                        aria-label={`${t.tasks.newTask}: ${dayLabel.format(new Date(`${cell.iso}T00:00:00Z`))}`}
                        className="grid size-5 place-items-center rounded-xs text-on-surface-variant/0 transition-colors hover:bg-on-surface/12 hover:text-white group-hover:text-on-surface-variant/70"
                      >
                        <Plus className="size-3" aria-hidden="true" />
                      </Link>
                    </div>

                    <div className="flex flex-col gap-0.5">
                      {dayTasks.slice(0, 3).map((task) => (
                        <Link
                          key={task.id}
                          href={`/admin/tasks?month=${month}&task=${task.id}${suffix}`}
                          className={`flex items-center gap-1 rounded-md px-1 py-[3px] transition-colors hover:brightness-125 ${
                            task.status === "done"
                              ? "bg-[var(--admin-mint)]/10"
                              : "bg-on-surface/12"
                          }`}
                          title={`${task.title} · ${statusLabel(task.status)}`}
                        >
                          <span
                            className={`size-1 shrink-0 rounded-full ${
                              task.status === "done"
                                ? "bg-[var(--admin-mint)]"
                                : task.status === "doing"
                                  ? "bg-[var(--admin-violet)]"
                                  : "bg-on-surface-variant"
                            }`}
                            aria-hidden="true"
                          />
                          <span
                            className={`min-w-0 flex-1 truncate text-[10px] leading-4 ${
                              task.status === "done"
                                ? "text-white/55 line-through"
                                : "text-white/90"
                            }`}
                          >
                            {task.title}
                          </span>
                          {task.priority === "high" ? (
                            <span
                              className="size-1 shrink-0 rounded-full bg-[var(--admin-orange)]"
                              aria-hidden="true"
                            />
                          ) : null}
                        </Link>
                      ))}
                      {dayTasks.length > 3 ? (
                        <span className="px-1 text-[9px] text-on-surface-variant">
                          +{dayTasks.length - 3}
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {undated.length ? (
            <div className="admin-card flex flex-col gap-2 p-3.5">
              <p className="admin-label">{t.tasks.undated}</p>
              <ul className="flex flex-col gap-1">
                {undated.map((task) => (
                  <li key={task.id}>
                    <Link
                      href={`/admin/tasks?month=${month}&task=${task.id}`}
                      className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-on-surface/6"
                    >
                      <span
                        className={`size-1.5 rounded-full ${PRIORITY_DOT[task.priority]}`}
                        aria-hidden="true"
                      />
                      <span
                        className={`min-w-0 flex-1 truncate text-[13px] ${
                          task.status === "done"
                            ? "text-on-surface-variant line-through"
                            : "text-white"
                        }`}
                      >
                        {task.title}
                      </span>
                      <span
                        className={`admin-tag ${task.status === "done" ? "admin-tag-mint" : "admin-tag-soft"}`}
                      >
                        {statusLabel(task.status)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
        )}
      </div>

      <AdminSheet
        title={editing ? t.tasks.sheetEdit : t.tasks.sheetCreate}
        hint={
          editing
            ? (editing.assigneeEmail ?? t.tasks.unassigned)
            : t.tasks.hintCreate
        }
        badge={
          editing
            ? undefined
            : draftDate
              ? dayLabel.format(new Date(`${draftDate}T00:00:00Z`))
              : undefined
        }
        cancelLabel={t.tasks.cancel}
        primaryLabel={editing ? t.tasks.save : t.tasks.create}
        formId="task-form"
        defaultOpen={open}
        footer={
          editing ? (
            <AdminForm action={deleteTaskAction}>
              <input type="hidden" name="id" value={editing.id} />
              <AdminSubmit
                idle={t.tasks.remove}
                busy={t.tasks.saving}
                className="admin-btn admin-btn-ghost text-[12px]"
              />
            </AdminForm>
          ) : null
        }
      >
        {editing || draftDate ? (
          <AdminForm
            id="task-form"
            action={editing ? updateTaskAction : createTaskAction}
            className="flex flex-col gap-3.5"
          >
            {editing ? (
              <input type="hidden" name="id" value={editing.id} />
            ) : null}

            <label className="admin-label" htmlFor="task-title">
              {t.tasks.form.title}
              <input
                id="task-title"
                name="title"
                required
                defaultValue={editing?.title ?? ""}
                className="admin-field mt-1.5 h-10 text-white"
              />
            </label>

            <label className="admin-label" htmlFor="task-note">
              {t.tasks.form.note}
              <textarea
                id="task-note"
                name="note"
                rows={3}
                defaultValue={editing?.note ?? ""}
                className="admin-field mt-1.5"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="min-w-0">
                <span className="admin-label">{t.tasks.form.date}</span>
                <input
                  type="date"
                  name="dueDate"
                  defaultValue={editing?.dueDate ?? draftDate ?? ""}
                  className="admin-field mt-1.5 h-10 text-white"
                />
              </div>
              <label className="min-w-0 admin-label" htmlFor="task-priority">
                {t.tasks.form.priority}
                <select
                  id="task-priority"
                  name="priority"
                  defaultValue={editing?.priority ?? "normal"}
                  className="admin-field mt-1.5 h-10 text-white"
                >
                  {TASK_PRIORITIES.map((value) => (
                    <option key={value} value={value}>
                      {priorityLabel(value)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="admin-label" htmlFor="task-assignee">
              {t.tasks.form.assignee}
              <select
                id="task-assignee"
                name="assigneeId"
                defaultValue={editing?.assigneeId ?? ""}
                className="admin-field mt-1.5 h-10 text-white"
              >
                <option value="">{t.tasks.unassigned}</option>
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.email}
                  </option>
                ))}
              </select>
            </label>

            {editing ? (
              <label className="admin-label" htmlFor="task-status">
                {t.tasks.form.status}
                <select
                  id="task-status"
                  name="status"
                  defaultValue={editing.status}
                  className="admin-field mt-1.5 h-10 text-white"
                >
                  {TASK_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {statusLabel(value)}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <input type="hidden" name="status" value="todo" />
            )}

            {editing && editing.status !== "done" ? (
              <AdminSubmit
                idle={t.tasks.statuses.done}
                busy={t.tasks.saving}
                formAction={toggleTaskAction}
                name="status"
                value="done"
                className="admin-btn admin-btn-ghost h-9 w-fit text-[12px]"
              >
                <Check className="size-3.5" aria-hidden="true" />
                {t.tasks.statuses.done}
              </AdminSubmit>
            ) : null}
          </AdminForm>
        ) : (
          <p className="text-[13px] text-on-surface-variant">{t.tasks.empty}</p>
        )}
      </AdminSheet>
    </div>
  );
}
