import Link from "next/link";
import { ArrowRight, Check, RotateCcw } from "@/components/ui/icons";

import { AdminSubmit } from "@/components/admin/pending";
import type { adminLabels } from "@/components/admin/labels";
import { TASK_STATUSES, type TaskStatus, type TeamTask } from "@/lib/team-tasks";

import { toggleTaskAction } from "@/app/(admin)/admin/tasks/actions";

/**
 * Доска задач: те же задачи, что в календаре, но разложенные по статусам.
 *
 * Календарь отвечает на вопрос «когда», доска — «что сейчас в работе».
 * Переход между колонками — та же серверная операция, что и «Готово» в
 * шторке, поэтому правила одни: карточка не уезжает молча, а показывает
 * ожидание, пока обновляется список.
 *
 * Перетаскивания нет намеренно: мышью на десктопе оно удобно, а с клавиатуры
 * и на телефоне недоступно совсем. Кнопка перехода работает везде.
 */

const NEXT_STEP: Record<TaskStatus, { to: TaskStatus; icon: "next" | "done" } | null> = {
  todo: { to: "doing", icon: "next" },
  doing: { to: "done", icon: "done" },
  done: null,
};

const PRIORITY_DOT: Record<string, string> = {
  high: "bg-[var(--admin-orange)]",
  normal: "bg-on-surface/40",
  low: "bg-on-surface/20",
};

export function TaskBoard({
  tasks,
  t,
  locale,
  hrefFor,
  emptyLabel,
}: {
  tasks: TeamTask[];
  t: ReturnType<typeof adminLabels>["tasks"];
  locale: "ru" | "en";
  /** Ссылка на шторку задачи — с сохранением текущего вида и фильтра. */
  hrefFor: (taskId: string) => string;
  emptyLabel: string;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const dateFormat = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

  return (
    <div className="mt-5 grid gap-2.5 md:grid-cols-3">
      {TASK_STATUSES.map((status) => {
        const column = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            aria-label={t.statuses[status]}
            className="flex min-w-0 flex-col gap-2 rounded-2xl bg-on-surface/4 p-2.5"
          >
            <header className="flex items-baseline justify-between gap-2 px-1">
              <h2 className="text-[12px] font-medium tracking-[0.04em] text-white uppercase">
                {t.statuses[status]}
              </h2>
              <span className="text-[11px] tabular-nums text-on-surface-variant">
                {column.length}
              </span>
            </header>

            {column.length === 0 ? (
              <p className="px-1 pb-1 text-[11px] text-on-surface-variant/70">{emptyLabel}</p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {column.map((task) => {
                  const next = NEXT_STEP[task.status];
                  const overdue = Boolean(
                    task.dueDate && task.dueDate < today && task.status !== "done",
                  );
                  return (
                    <li
                      key={task.id}
                      className="flex flex-col gap-1.5 rounded-xl bg-on-surface/5 p-2 transition-colors hover:bg-on-surface/8"
                    >
                      <Link
                        href={hrefFor(task.id)}
                        className="flex items-start gap-1.5 text-[13px] leading-snug focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <span
                          className={`mt-1.5 size-1.5 shrink-0 rounded-full ${PRIORITY_DOT[task.priority] ?? PRIORITY_DOT.normal}`}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            task.status === "done"
                              ? "text-on-surface-variant line-through"
                              : "text-white"
                          }
                        >
                          {task.title}
                        </span>
                      </Link>

                      {task.note ? (
                        <p className="line-clamp-2 pl-3 text-[11px] leading-snug text-on-surface-variant">
                          {task.note}
                        </p>
                      ) : null}

                      <div className="flex items-center justify-between gap-2 pl-3">
                        <span className="flex min-w-0 items-center gap-1.5 text-[10px] text-on-surface-variant">
                          {task.dueDate ? (
                            <span className={overdue ? "text-[var(--admin-orange)]" : undefined}>
                              {dateFormat.format(new Date(`${task.dueDate}T00:00:00Z`))}
                            </span>
                          ) : null}
                          <span className="truncate">
                            {task.assigneeEmail ?? t.unassigned}
                          </span>
                        </span>

                        {next ? (
                          <form action={toggleTaskAction} className="shrink-0">
                            <input type="hidden" name="id" value={task.id} />
                            <AdminSubmit
                              name="status"
                              value={next.to}
                              idle={t.statuses[next.to]}
                              busy={t.saving}
                              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] text-on-surface-variant transition-colors hover:bg-on-surface/10 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                              {next.icon === "done" ? (
                                <Check className="size-3" aria-hidden="true" />
                              ) : (
                                <ArrowRight className="size-3" aria-hidden="true" />
                              )}
                              {t.statuses[next.to]}
                            </AdminSubmit>
                          </form>
                        ) : (
                          <form action={toggleTaskAction} className="shrink-0">
                            <input type="hidden" name="id" value={task.id} />
                            <AdminSubmit
                              name="status"
                              value="todo"
                              idle={t.reopen}
                              busy={t.saving}
                              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] text-on-surface-variant transition-colors hover:bg-on-surface/10 hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                              <RotateCcw className="size-3" aria-hidden="true" />
                              {t.reopen}
                            </AdminSubmit>
                          </form>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
