import { randomUUID } from "node:crypto";

import { rows, run } from "@/lib/db";

/**
 * Обращения в студию.
 *
 * Это не заказ: клиент пишет вопрос или идею, ничего не выбирая и не оплачивая.
 * Поэтому обращение живёт в своей таблице и не подмешивается в заказы —
 * выручка и воронка остаются честными, а команда видит обращение отдельной
 * очередью в админке.
 *
 * Таблица создаётся при первом обращении: свежий клон базы работает без
 * миграций, как у продуктов студии и писем по заявке.
 */

export type InquiryStatus = "new" | "in_progress" | "answered" | "closed";

export const INQUIRY_STATUSES: readonly InquiryStatus[] = [
  "new",
  "in_progress",
  "answered",
  "closed",
];

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  pageUrl: string;
  locale: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface InquiryInput {
  name: string;
  email: string;
  phone?: string;
  message: string;
  pageUrl?: string;
  locale?: string;
}

const CREATE_TABLE = `create table if not exists studio_inquiries (
  id text primary key,
  name text not null,
  email text not null,
  phone text,
  message text not null,
  page_url text,
  locale text,
  status text not null default 'new',
  created_at text not null,
  updated_at text not null
)`;

let ensured: Promise<void> | null = null;

export function ensureInquiriesSchema(): Promise<void> {
  if (!ensured) {
    ensured = (async () => {
      await run(CREATE_TABLE);
      await run(
        "create index if not exists studio_inquiries_created_idx on studio_inquiries (created_at)",
      );
    })().catch((error) => {
      ensured = null;
      throw error;
    });
  }
  return ensured;
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function mapInquiry(record: Record<string, unknown>): Inquiry {
  const status = text(record.status);
  return {
    id: String(record.id),
    name: text(record.name),
    email: text(record.email),
    phone: text(record.phone),
    message: text(record.message),
    pageUrl: text(record.page_url),
    locale: text(record.locale),
    status: (INQUIRY_STATUSES as readonly string[]).includes(status)
      ? (status as InquiryStatus)
      : "new",
    createdAt: String(record.created_at),
  };
}

export async function listInquiries(limit = 100): Promise<Inquiry[]> {
  await ensureInquiriesSchema();
  const records = await rows<Record<string, unknown>>(
    `select id, name, email, phone, message, page_url, locale, status, created_at
       from studio_inquiries order by created_at desc limit ?`,
    [Math.min(Math.max(limit, 1), 500)],
  );
  return records.map(mapInquiry);
}

export async function countNewInquiries(): Promise<number> {
  await ensureInquiriesSchema();
  const found = await rows<{ total: number }>(
    "select count(*) as total from studio_inquiries where status = 'new'",
  );
  return Number(found[0]?.total ?? 0);
}

export async function createInquiry(input: InquiryInput): Promise<string> {
  await ensureInquiriesSchema();
  const id = randomUUID();
  const now = new Date().toISOString();
  await run(
    `insert into studio_inquiries
       (id, name, email, phone, message, page_url, locale, status, created_at, updated_at)
     values (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`,
    [
      id,
      input.name.trim(),
      input.email.trim().toLowerCase(),
      (input.phone ?? "").trim(),
      input.message.trim(),
      (input.pageUrl ?? "").trim().slice(0, 500),
      (input.locale ?? "").trim().slice(0, 8),
      now,
      now,
    ],
  );
  return id;
}

export async function setInquiryStatus(
  id: string,
  status: InquiryStatus,
): Promise<void> {
  await ensureInquiriesSchema();
  await run(
    "update studio_inquiries set status = ?, updated_at = ? where id = ?",
    [status, new Date().toISOString(), id],
  );
}
