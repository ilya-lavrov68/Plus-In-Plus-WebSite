import { anonymizeAccountRow, type SqlExecutor } from "@/lib/accounts";

/**
 * Обезличивание аккаунта по запросу владельца (GDPR ст. 17, 152-ФЗ).
 *
 * Логика отделена от server action, чтобы её можно было проверить на настоящей
 * SQLite: экшен занимается только сессией, паролем и лимитами.
 *
 * Что стирается полностью: корзина, ключи доступа, коды восстановления,
 * ожидающие входы, аватар, пароль, второй фактор, имя и почта.
 * Что остаётся: заказы и счета — их требует учёт, — но без свободного текста
 * клиента. Строка `accounts` не удаляется, а обезличивается: на неё ссылаются
 * заказы, и внешний ключ должен остаться целым.
 */
export interface AnonymizeAccountOptions {
  accountId: string;
  /** Куда писать обезличенную почту: `deleted-<id>@deleted.invalid`. */
  placeholderEmail: string;
  /** Псевдоним для журнала: без id, чтобы связать записи было нельзя. */
  pseudonym: string;
  now?: string;
}

export async function anonymizeAccount(
  db: SqlExecutor,
  { accountId, placeholderEmail, pseudonym, now = new Date().toISOString() }: AnonymizeAccountOptions,
): Promise<void> {
  // Корзина — рабочий черновик, а не документ: удаляем целиком.
  await db.run(
    `delete from order_items where order_id_id in (select id from orders where user_id_id = ? and status = 'cart')`,
    [accountId],
  );
  await db.run(
    `delete from order_services where order_id_id in (select id from orders where user_id_id = ? and status = 'cart')`,
    [accountId],
  );
  await db.run(
    `delete from payments where order_id_id in (select id from orders where user_id_id = ? and status = 'cart')`,
    [accountId],
  );
  await db.run(`delete from orders where user_id_id = ? and status = 'cart'`, [accountId]);

  // Заказы остаются ради учёта, но без свободного текста клиента.
  await db.run(
    `update orders set customer_note = null, description = null, cart_key = null, updated_at = ?
     where user_id_id = ?`,
    [now, accountId],
  );

  // Ключи доступа и второй фактор удаляются, а не отключаются.
  await db.run(`delete from webauthn_credentials where user_id_id = ?`, [accountId]);
  await db.run(`delete from mfa_backup_codes where user_id_id = ?`, [accountId]);
  await db.run(`delete from pending_logins where user_id_id = ?`, [accountId]);

  await db.run(
    `update auth_sessions set revoked_at = ?, revoke_reason = 'account_deleted', updated_at = ?
     where user_id_id = ? and revoked_at is null`,
    [now, now, accountId],
  );

  // Журнал сохраняет событие, но не человека.
  await db.run(
    `update activity_logs set actor_id_id = null, actor_pseudonym = ? where actor_id_id = ?`,
    [pseudonym, accountId],
  );

  await anonymizeAccountRow(db, { accountId, placeholderEmail, now });
}
