"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import { findAccountById, recordActivity } from "@/lib/accounts";
import { revokeAllAuthSessions } from "@/lib/auth-session-revoke";
import { getActionTranslator } from "@/lib/action-i18n";
import { withTransaction, type DbTransaction } from "@/lib/db";
import { anonymizeAccount } from "@/lib/privacy-delete";
import { DELETE_CONFIRMATION } from "@/lib/privacy-terms";
import { buildAccountExport, type AccountExport } from "@/lib/privacy-data";
import { checkRateLimitAsync, hashRateLimitIdentifier } from "@/lib/rate-limit";
import { logServerError } from "@/lib/security-log";
import { cleanupUpload } from "@/lib/uploads";
import { roleLevel } from "@/lib/user-profile";

const WINDOW_MS = 60 * 60 * 1000;
const STAFF_ROLES = new Set(["FOUNDER", "ADMIN", "MANAGER"]);

export type ExportResult = { ok: true; data: AccountExport } | { ok: false; error: string };
export type DeleteResult = { ok: true } | { ok: false; error: string };

/**
 * Выгрузка своих данных (GDPR, ст. 15 и 20).
 *
 * Работает только для своего аккаунта: `userId` берётся из сессии, а не из
 * запроса, поэтому подставить чужой идентификатор нельзя.
 */
export async function exportMyData(): Promise<ExportResult> {
  const t = await getActionTranslator();
  try {
    const session = await auth();
    if (!session?.user?.id) return { ok: false, error: t("privacyLoginRequired") };

    const limit = await checkRateLimitAsync(
      hashRateLimitIdentifier(`privacy-export:${session.user.id}`),
      5,
      WINDOW_MS,
    );
    if (!limit.allowed) return { ok: false, error: t("tooManyRequests") };

    const data = await buildAccountExport(session.user.id);
    if (!data) return { ok: false, error: t("privacyLoginRequired") };
    return { ok: true, data };
  } catch (error) {
    logServerError("privacy.export.failed", error);
    return { ok: false, error: t("privacyExportFailed") };
  }
}

/**
 * Удаление аккаунта (GDPR, ст. 17).
 *
 * Что удаляется: профиль, пароль, второй фактор, ключи доступа, сессии,
 * корзина, аватар и свободный текст заявок. Что остаётся: сами заказы и счета
 * с суммами и датами — их требует бухгалтерский учёт, но без имени, почты и
 * описания задачи. Строка аккаунта не стирается, а обезличивается: на неё
 * ссылаются заказы, и внешний ключ должен остаться целым.
 *
 * Восстановить аккаунт после этого нельзя — поэтому пароль и слово
 * подтверждения проверяются до любых изменений.
 */
export async function deleteMyAccount(formData: FormData): Promise<DeleteResult> {
  const t = await getActionTranslator();
  try {
    const session = await auth();
    if (!session?.user?.id) return { ok: false, error: t("privacyLoginRequired") };

    const account = await findAccountById(session.user.id);
    if (!account) return { ok: false, error: t("privacyLoginRequired") };

    // Служебные аккаунты удаляет другой сотрудник из админки: иначе можно
    // остаться без единственного владельца панели.
    if (STAFF_ROLES.has(account.role) || roleLevel(session.user.role) >= 1) {
      return { ok: false, error: t("privacyStaffAccount") };
    }

    const limit = await checkRateLimitAsync(
      hashRateLimitIdentifier(`privacy-delete:${account.id}`),
      3,
      WINDOW_MS,
    );
    if (!limit.allowed) return { ok: false, error: t("tooManyRequests") };

    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("confirmation") ?? "").trim().toUpperCase();
    if (confirmation !== DELETE_CONFIRMATION) {
      return { ok: false, error: t("privacyConfirmationMismatch") };
    }
    if (!account.passwordHash) return { ok: false, error: t("privacyPasswordRequired") };
    if (!password || !(await bcrypt.compare(password, account.passwordHash))) {
      return { ok: false, error: t("privacyPasswordIncorrect") };
    }

    const anonymizedEmail = `deleted-${account.id}@deleted.invalid`;
    const avatarToRemove = account.avatar;

    await withTransaction(async (tx: DbTransaction) => {
      await anonymizeAccount(tx, {
        accountId: account.id,
        placeholderEmail: anonymizedEmail,
        pseudonym: `deleted-${account.id.slice(0, 8)}`,
      });
      // Событие пишем после обезличивания и без ссылки на аккаунт: в журнале
      // не должно остаться ни почты, ни id, по которому её можно вернуть.
      await recordActivity(
        {
          action: "privacy.account.deleted",
          entityType: "user",
          entityId: `deleted-${account.id.slice(0, 8)}`,
          title: "Учётная запись удалена по запросу владельца",
          actorId: null,
        },
        tx,
      );
    });

    await revokeAllAuthSessions(account.id, "account_deleted");
    if (avatarToRemove) await cleanupUpload(avatarToRemove, "avatars").catch(() => {});

    revalidatePath("/account");
    revalidatePath("/admin/accounts");
    return { ok: true };
  } catch (error) {
    logServerError("privacy.delete.failed", error);
    return { ok: false, error: t("privacyDeleteFailed") };
  }
}
