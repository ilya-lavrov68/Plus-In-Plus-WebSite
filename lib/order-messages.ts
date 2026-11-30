import { randomUUID } from "node:crypto";

import { rows, run } from "@/lib/db";

/**
 * Письма клиенту по заявке.
 *
 * Своего SMTP у студии нет, поэтому админка не притворяется, что отправила
 * письмо: менеджер пишет ответ здесь, кнопка «Открыть в почте» передаёт
 * получателя, тему и текст в его почтовый клиент, а текст сохраняется в
 * истории — команда видит, что уже отвечали.
 */

export interface OrderMessage {
  id: string;
  subject: string;
  body: string;
  recipient: string;
  createdAt: string;
}

const CREATE_TABLE = `create table if not exists order_messages (
  id text primary key,
  order_id text not null,
  recipient text,
  subject text,
  body text not null,
  created_by_id text,
  created_at text not null
)`;

let ensured: Promise<void> | null = null;

/** Таблица создаётся при первом обращении: свежая база работает без миграций. */
export function ensureOrderMessagesSchema(): Promise<void> {
  if (!ensured) {
    ensured = (async () => {
      await run(CREATE_TABLE);
      await run("create index if not exists order_messages_order_idx on order_messages (order_id, created_at)");
    })().catch((error) => {
      ensured = null;
      throw error;
    });
  }
  return ensured;
}

export async function listOrderMessages(orderId: string, limit = 5): Promise<OrderMessage[]> {
  await ensureOrderMessagesSchema();
  const result = await rows<Record<string, unknown>>(
    `select id, subject, body, recipient, created_at from order_messages
     where order_id = ? order by created_at desc limit ?`,
    [orderId, Math.min(Math.max(limit, 1), 20)],
  );
  return result.map((item) => ({
    id: String(item.id),
    subject: String(item.subject ?? ""),
    body: String(item.body ?? ""),
    recipient: String(item.recipient ?? ""),
    createdAt: String(item.created_at),
  }));
}

export async function saveOrderMessage(input: {
  orderId: string;
  recipient: string;
  subject: string;
  body: string;
  actorId: string;
}): Promise<boolean> {
  await ensureOrderMessagesSchema();
  const body = input.body.trim();
  if (!input.orderId || !body) return false;
  await run(
    "insert into order_messages (id, order_id, recipient, subject, body, created_by_id, created_at) values (?, ?, ?, ?, ?, ?, ?)",
    [randomUUID(), input.orderId, input.recipient.trim() || null, input.subject.trim() || null, body, input.actorId, new Date().toISOString()],
  );
  return true;
}
