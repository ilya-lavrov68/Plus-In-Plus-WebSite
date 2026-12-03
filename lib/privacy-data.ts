import { findAccountById, listPasskeys } from "@/lib/accounts";
import { rows } from "@/lib/db";

/**
 * Выгрузка данных аккаунта (GDPR, ст. 15 и 20).
 *
 * Собираем то, что человек действительно дал сайту и что сайт о нём знает:
 * профиль, заказы и заявки, счета, историю действий и метаданные ключей
 * доступа. Секретов здесь нет по построению: ни хеша пароля, ни TOTP-секрета,
 * ни кодов восстановления, ни публичных ключей WebAuthn — выгрузка не должна
 * превращаться в набор данных для взлома аккаунта.
 *
 * Аналитика в выгрузку не попадает: там псевдонимные идентификаторы, которые
 * не связаны с аккаунтом (и по согласию посетителя, а не по договору).
 */
export interface AccountExport {
  format: "pip.account-export";
  version: 1;
  exportedAt: string;
  account: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    role: string;
    createdAt: string | null;
    twoFactorEnabled: boolean;
    passkeys: Array<{ name: string; createdAt: string | null; lastUsedAt: string | null }>;
  };
  orders: Array<{
    number: string;
    status: string;
    total: number;
    currency: string;
    createdAt: string;
    paidAt: string | null;
    description: string | null;
    customerNote: string | null;
    items: Array<{ title: string; quantity: number; totalPrice: number }>;
    invoices: Array<{ amount: number; status: string; createdAt: string; paidAt: string | null }>;
  }>;
  activity: Array<{ at: string; action: string; title: string }>;
  notes: string[];
}

/**
 * Заказы тянем лениво: модуль заказов тянет за собой сессию NextAuth, а сама
 * выгрузка должна оставаться доступной и проверяемой без HTTP-слоя.
 */
async function loadOrders() {
  try {
    const { getCustomerOrders } = await import("@/lib/customer-orders");
    return await getCustomerOrders();
  } catch {
    return [];
  }
}

export async function buildAccountExport(userId: string): Promise<AccountExport | null> {
  const account = await findAccountById(userId);
  if (!account) return null;

  const [passkeys, orders, activity] = await Promise.all([
    listPasskeys(userId).catch(() => []),
    loadOrders(),
    rows(
      `select action, title, created_at from activity_logs
       where entity_type = 'user' and entity_id = ? order by created_at desc limit 500`,
      [userId],
    ).catch(() => []),
  ]);

  return {
    format: "pip.account-export",
    version: 1,
    exportedAt: new Date().toISOString(),
    account: {
      id: account.id,
      email: account.email,
      firstName: account.firstName,
      lastName: account.lastName,
      role: account.role,
      createdAt: account.createdAt ? new Date(account.createdAt).toISOString() : null,
      twoFactorEnabled: Boolean(account.mfaSecret),
      passkeys: passkeys.map((passkey) => ({
        name: passkey.name,
        createdAt: passkey.createdAt ? new Date(passkey.createdAt).toISOString() : null,
        lastUsedAt: passkey.lastUsedAt ? new Date(passkey.lastUsedAt).toISOString() : null,
      })),
    },
    orders: orders.map((order) => ({
      number: order.orderNumber || order.number,
      status: order.status,
      total: order.total,
      currency: order.currency,
      createdAt: new Date(order.createdAt).toISOString(),
      paidAt: order.paidAt ? new Date(order.paidAt).toISOString() : null,
      description: order.description,
      customerNote: order.customerNote,
      items: order.items.map((item) => ({
        title: item.title,
        quantity: item.quantity,
        totalPrice: item.totalPrice,
      })),
      invoices: order.invoices.map((invoice) => ({
        amount: invoice.amount,
        status: invoice.status,
        createdAt: new Date(invoice.createdAt).toISOString(),
        paidAt: invoice.paidAt ? new Date(invoice.paidAt).toISOString() : null,
      })),
    })),
    activity: activity.map((entry) => ({
      at: String(entry.created_at ?? ""),
      action: String(entry.action ?? ""),
      title: String(entry.title ?? ""),
    })),
    notes: [
      "Пароль, секрет двухфакторной защиты и коды восстановления в выгрузку не входят: это не данные о вас, а ключи к аккаунту.",
      "Аналитика сайта не связана с аккаунтом и собирается только с согласия посетителя.",
      "Сроки хранения и получатели данных описаны в политике конфиденциальности.",
    ],
  };
}
