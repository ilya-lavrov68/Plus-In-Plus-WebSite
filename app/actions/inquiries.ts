"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { getActionTranslator } from "@/lib/action-i18n";
import { createInquiry } from "@/lib/inquiries";
import {
  checkRateLimitAsync,
  getClientAddress,
  hashRateLimitIdentifier,
} from "@/lib/rate-limit";

export interface InquiryActionState {
  ok: boolean;
  error?: string;
  /** Номер обращения для экрана «спасибо» — короткий, чтобы его можно было продиктовать. */
  reference?: string;
}

const WINDOW_MS = 10 * 60 * 1000;
const ADDRESS_LIMIT = 5;
const EMAIL_LIMIT = 3;

function read(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Обращение в студию: свободный текст, без выбора услуг и без оплаты.
 * Авторизация не нужна — клиент может просто написать, но частота ограничена
 * по адресу и по почте, как у формы поддержки.
 */
export async function submitInquiry(input: {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  message?: unknown;
  pageUrl?: unknown;
  locale?: unknown;
}): Promise<InquiryActionState> {
  const t = await getActionTranslator();
  const requestHeaders = await headers();
  const address = getClientAddress(
    requestHeaders.get("x-real-ip") ?? requestHeaders.get("x-forwarded-for"),
  );

  const addressLimit = await checkRateLimitAsync(
    hashRateLimitIdentifier(`inquiry-address:${address}`),
    ADDRESS_LIMIT,
    WINDOW_MS,
  );
  if (!addressLimit.allowed) {
    return { ok: false, error: t("tooManyRequests") };
  }

  const name = read(input.name, 120);
  const email = read(input.email, 160).toLowerCase();
  const phone = read(input.phone, 40);
  const message = read(input.message, 4000);

  if (name.length < 2) return { ok: false, error: t("invalidName") };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: t("invalidEmail") };
  }
  if (message.length < 10) return { ok: false, error: t("inquiryTooShort") };

  const emailLimit = await checkRateLimitAsync(
    hashRateLimitIdentifier(`inquiry-email:${email}`),
    EMAIL_LIMIT,
    WINDOW_MS,
  );
  if (!emailLimit.allowed) {
    return { ok: false, error: t("tooManyRequests") };
  }

  try {
    const id = await createInquiry({
      name,
      email,
      phone,
      message,
      pageUrl: read(input.pageUrl, 500),
      locale: read(input.locale, 8),
    });
    revalidatePath("/admin/inquiries");
    revalidatePath("/admin");
    return { ok: true, reference: id.slice(0, 8).toUpperCase() };
  } catch (error) {
    console.error("Failed to save studio inquiry:", error);
    return { ok: false, error: t("inquiryFailed") };
  }
}
