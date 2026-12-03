import { Clock3, CircleDot } from "@/components/ui/icons";

import type { AdminOrderEvent } from "@/lib/admin-queries";

/**
 * Таймлайн заказа — вертикальная история вместо строки «что дальше».
 *
 * Решение владельца: карточка заказа должна показывать, что с ним уже
 * произошло и кто это сделал, а не только текущий статус. Поэтому шаги идут
 * сверху вниз, как в операционных панелях: первый — создание, дальше — смена
 * статуса и сохранённые ответы клиенту, последний — текущее состояние.
 *
 * Подписи приходят словарём: в журнале лежит код статуса, а не фраза, поэтому
 * английская локаль получает английские названия шагов. Неизвестный код
 * (старая запись журнала) показывается как есть — врать про историю нельзя.
 */
export function OrderTimeline({
  events,
  createdAt,
  currentStatus,
  labels,
  dateTime,
  emptyLabel,
}: {
  events: AdminOrderEvent[];
  createdAt: string;
  currentStatus: string;
  labels: {
    created: string;
    statusChanged: string;
    replySaved: string;
    noteSaved: string;
    noActor: string;
    empty: string;
    statusTitle: string;
    statuses: Record<string, string>;
  };
  dateTime: Intl.DateTimeFormat;
  emptyLabel: string;
}) {
  const steps = [
    { key: "created", at: createdAt, title: labels.created, actor: "" },
    ...events.map((event) => ({
      key: event.id,
      at: event.at,
      title:
        event.action === "order.status_changed"
          ? `${labels.statusChanged}: ${labels.statuses[event.title] ?? event.title}`
          : event.action === "order.reply_saved"
            ? labels.replySaved
            : event.action === "order.note_saved"
              ? labels.noteSaved
              : event.title,
      actor: event.actor,
    })),
  ];

  return (
    <section aria-label={labels.statusTitle} className="admin-card flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="admin-label">{labels.statusTitle}</p>
        <span className="admin-tag admin-tag-soft">
          {labels.statuses[currentStatus] ?? currentStatus}
        </span>
      </div>

      {steps.length <= 1 ? (
        <p className="text-[11px] text-on-surface-variant">{emptyLabel}</p>
      ) : null}

      <ol className="flex flex-col">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          return (
            <li key={step.key} className="flex gap-3">
              {/* Ось таймлайна: точка и линия до следующего шага. */}
              <span aria-hidden="true" className="flex w-4 shrink-0 flex-col items-center">
                <CircleDot
                  className={
                    isLast
                      ? "size-3.5 shrink-0 text-[var(--pip-accent-signal)]"
                      : "size-3.5 shrink-0 text-on-surface-variant/60"
                  }
                />
                {isLast ? null : <span className="mt-0.5 w-px flex-1 bg-on-surface/10" />}
              </span>

              <div className={isLast ? "min-w-0 flex-1 pb-0" : "min-w-0 flex-1 pb-3.5"}>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <p className={isLast ? "truncate text-[13px] text-white" : "truncate text-[13px] text-on-surface"}>
                    {step.title}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] text-on-surface-variant tabular-nums">
                    <Clock3 className="size-3" aria-hidden="true" />
                    {dateTime.format(new Date(step.at))}
                  </span>
                </div>
                {step.actor ? (
                  <p className="mt-0.5 truncate text-[11px] text-on-surface-variant">{step.actor}</p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
