"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Mail } from "@/components/ui/icons";

import { AdminForm, AdminSubmit } from "@/components/admin/pending";
import type { OrderMessage } from "@/lib/order-messages";

/**
 * Карточка ответа клиенту.
 *
 * Композер живёт на клиенте: тема и текст нужны, чтобы собрать `mailto:` —
 * почтовый клиент менеджера откроется уже заполненным. Кнопка «Сохранить»
 * отправляет ту же форму на сервер и оставляет письмо в истории заявки.
 */
export function OrderReply({
  action,
  orderId,
  recipient,
  defaultSubject,
  history,
  labels,
  locale,
}: {
  action: (formData: FormData) => void | Promise<void>;
  orderId: string;
  recipient: string;
  defaultSubject: string;
  history: OrderMessage[];
  labels: {
    title: string;
    to: string;
    subject: string;
    body: string;
    open: string;
    save: string;
    /** Подпись ожидания: пока ответ уходит на сервер. */
    saving: string;
    placeholder: string;
    history: string;
    empty: string;
  };
  /** Локаль списка писем: даты в шторке идут на языке интерфейса. */
  locale: string;
}) {
  const [subject, setSubject] = React.useState(defaultSubject);
  const [body, setBody] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const router = useRouter();

  const mailto = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const dateFormat = React.useMemo(
    () => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
    [locale],
  );

  return (
    <section className="admin-card flex flex-col gap-2.5 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[12px] font-medium text-white">{labels.title}</h3>
        <Mail className="size-3.5 text-on-surface-variant" aria-hidden="true" />
      </div>

      <AdminForm
        action={async (formData) => {
          await action(formData);
          setBody("");
          setSaved(true);
          // История приходит с сервера: без обновления новый ответ не виден.
          router.refresh();
        }}
        className="flex flex-col gap-2.5"
      >
        <input type="hidden" name="orderId" value={orderId} />
        <input type="hidden" name="recipient" value={recipient} />
        <input type="hidden" name="subject" value={subject} />
        <input type="hidden" name="body" value={body} />

        <div className="flex items-center gap-2 px-1 text-[11px] text-on-surface-variant">
          <span className="shrink-0">{labels.to}</span>
          <span className="min-w-0 truncate text-white/85">{recipient || labels.empty}</span>
        </div>

        <label className="admin-label" htmlFor="reply-subject">
          {labels.subject}
          <input
            id="reply-subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className="admin-field mt-1.5 h-9 text-white"
          />
        </label>

        <label className="admin-label" htmlFor="reply-body">
          {labels.body}
          <textarea
            id="reply-body"
            value={body}
            onChange={(event) => {
              setBody(event.target.value);
              setSaved(false);
            }}
            rows={4}
            placeholder={labels.placeholder}
            className="admin-field mt-1.5"
          />
        </label>

        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <AdminSubmit
            idle={labels.save}
            busy={labels.saving}
            disabled={!body.trim()}
            className="admin-btn admin-btn-ghost h-8 px-3 text-[11px]"
          />
          <a
            href={mailto}
            className="admin-btn admin-btn-primary h-8 px-3 text-[11px]"
            aria-disabled={!body.trim()}
          >
            {labels.open}
          </a>
        </div>
        {saved ? <p className="text-right text-[10px] text-on-surface-variant">{labels.history}</p> : null}
      </AdminForm>

      {history.length ? (
        <ul className="mt-2 flex flex-col gap-1 pt-2">
          {history.map((message) => (
            <li key={message.id} className="flex items-baseline gap-2 text-[10.5px] text-on-surface-variant">
              <span className="shrink-0 tabular-nums">{dateFormat.format(new Date(message.createdAt))}</span>
              <span className="min-w-0 flex-1 truncate text-white/70">{message.subject || message.body}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
