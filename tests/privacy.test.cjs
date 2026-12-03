const assert = require("node:assert/strict");
const { after, before, beforeEach, describe, test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { register } = require("node:module");
const { pathToFileURL } = require("node:url");
const { createTestDatabase } = require("./helpers/test-db.cjs");

register(pathToFileURL(path.resolve(__dirname, "..", "scripts", "lib", "ts-loader.mjs")).href);

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

let database;
let privacyData;
let privacyDelete;
let retention;

before(async () => {
  database = createTestDatabase("pip-privacy-");
  await database.ready;
  privacyData = await import("../lib/privacy-data.ts");
  privacyDelete = await import("../lib/privacy-delete.ts");
  retention = await import("../lib/retention.ts");
});

after(async () => {
  await database?.close();
});

beforeEach(async () => {
  await database.reset();
});

const iso = (value) => new Date(value).toISOString();
const daysAgo = (days) => iso(Date.now() - days * 24 * 60 * 60 * 1000);

async function seedAccount() {
  await database.exec(
    `insert into accounts (id, email, password_hash, first_name, last_name, role, is_blocked,
       avatar, mfa_secret, created_at, updated_at)
     values ('usr-1', 'client@example.test', '$2a$10$hash', 'Анна', 'Петрова', 'USER', 0,
       '/uploads/avatars/anna.webp', 'JBSWY3DPEHPK3PXP', ?, ?)`,
    [iso("2025-02-01T10:00:00Z"), iso("2025-02-01T10:00:00Z")],
  );
}

async function seedRelated() {
  await database.exec(
    `insert into orders (id, order_number, number, user_id_id, status, estimated_amount, subtotal, discount,
       total, currency, description, customer_note, cart_key, created_at, updated_at)
     values ('ord-paid', 'ПИП-000001', 'ПИП-000001', 'usr-1', 'paid', 10000, 10000, 0, 10000, 'RUB',
       'Нужна вывеска у входа', 'Позвонить после 18:00', 'cart-1', ?, ?)`,
    [iso("2025-03-01T10:00:00Z"), iso("2025-03-01T10:00:00Z")],
  );
  await database.exec(
    `insert into order_items (id, order_id_id, title, quantity, total_price, created_at, updated_at)
     values ('item-1', 'ord-paid', 'Вывеска', 1, 10000, ?, ?)`,
    [iso("2025-03-01T10:00:00Z"), iso("2025-03-01T10:00:00Z")],
  );
  await database.exec(
    `insert into orders (id, order_number, number, user_id_id, status, estimated_amount, subtotal, discount,
       total, currency, description, created_at, updated_at)
     values ('ord-cart', 'ПИП-000002', 'ПИП-000002', 'usr-1', 'cart', 5000, 5000, 0, 5000, 'RUB',
       'Черновик корзины', ?, ?)`,
    [iso("2025-03-02T10:00:00Z"), iso("2025-03-02T10:00:00Z")],
  );
  await database.exec(
    `insert into payments (id, order_id_id, provider, external_id, provider_key, status, amount, currency,
       created_at, updated_at)
     values ('pay-paid', 'ord-paid', 'robokassa', '7001', 'ord-paid:7001', 'succeeded', 10000, 'RUB', ?, ?)`,
    [iso("2025-03-01T11:00:00Z"), iso("2025-03-01T11:00:00Z")],
  );
  await database.exec(
    `insert into webauthn_credentials (id, user_id_id, public_key, counter, transports, name, created_at, updated_at)
     values ('pk-1', 'usr-1', 'pk', '0', '', 'MacBook', ?, ?)`,
    [iso("2025-03-05T10:00:00Z"), iso("2025-03-05T10:00:00Z")],
  );
  await database.exec(
    `insert into mfa_backup_codes (id, user_id_id, code_hash, created_at, updated_at)
     values ('bc-1', 'usr-1', 'hash', ?, ?)`,
    [iso("2025-03-05T10:00:00Z"), iso("2025-03-05T10:00:00Z")],
  );
  await database.exec(
    `insert into auth_sessions (id, user_id_id, refresh_hash, device_hash, last_used_at, expires_at,
       created_at, updated_at)
     values ('sess-1', 'usr-1', 'rh', 'dh', ?, ?, ?, ?)`,
    [iso("2025-03-10T10:00:00Z"), iso("2025-04-10T10:00:00Z"), iso("2025-03-10T10:00:00Z"), iso("2025-03-10T10:00:00Z")],
  );
  await database.exec(
    `insert into activity_logs (id, action, entity_type, entity_id, title, actor_id_id, created_at, updated_at)
     values ('log-1', 'order.paid', 'order', 'ord-paid', 'Заказ оплачен', 'usr-1', ?, ?)`,
    [iso("2025-03-01T11:00:00Z"), iso("2025-03-01T11:00:00Z")],
  );
}

describe("Выгрузка данных", () => {
  test("отдаёт профиль, но не секреты аккаунта", async () => {
    await seedAccount();
    await seedRelated();

    const exported = await privacyData.buildAccountExport("usr-1");
    assert.ok(exported, "export must exist for an existing account");
    assert.equal(exported.format, "pip.account-export");
    assert.equal(exported.version, 1);
    assert.equal(exported.account.email, "client@example.test");
    assert.equal(exported.account.firstName, "Анна");

    const serialized = JSON.stringify(exported);
    // Хеш пароля, TOTP-секрет и публичный ключ WebAuthn — ключи к аккаунту,
    // а не данные о человеке: в выгрузку они попадать не должны.
    for (const secret of ["$2a$10$hash", "JBSWY3DPEHPK3PXP", "passwordHash", "mfaSecret", "publicKey"]) {
      assert.ok(!serialized.includes(secret), `export must not contain ${secret}`);
    }
    // Только метаданные ключей доступа.
    assert.equal(exported.account.passkeys.length, 1);
    assert.equal(exported.account.passkeys[0].name, "MacBook");
    assert.ok(exported.notes.length >= 3, "export must explain what is missing and why");
  });

  test("несуществующий аккаунт не выгружается", async () => {
    assert.equal(await privacyData.buildAccountExport("usr-none"), null);
  });
});

describe("Удаление аккаунта", () => {
  test("обезличивает профиль, корзину и ключи, но сохраняет оплаченный заказ", async () => {
    await seedAccount();
    await seedRelated();

    await privacyDelete.anonymizeAccount(database, {
      accountId: "usr-1",
      placeholderEmail: "deleted-usr-1@deleted.invalid",
      pseudonym: "deleted-usr-1",
      now: iso("2026-05-01T00:00:00Z"),
    });

    const account = await database.one(
      `select email, password_hash, first_name, last_name, avatar, mfa_secret, is_blocked from accounts where id = 'usr-1'`,
    );
    assert.equal(account.email, "deleted-usr-1@deleted.invalid");
    assert.equal(account.password_hash, null);
    assert.equal(account.first_name, null);
    assert.equal(account.last_name, null);
    assert.equal(account.avatar, null);
    assert.equal(account.mfa_secret, null);
    // Заблокирован: обезличенный аккаунт не должен пускать внутрь.
    assert.equal(Number(account.is_blocked), 1);

    // Корзина удаляется, оплаченный заказ остаётся ради учёта.
    const orders = await database.rows("select id, customer_note, description, cart_key from orders order by id");
    assert.deepEqual(orders.map((row) => row.id), ["ord-paid"]);
    assert.equal(orders[0].customer_note, null);
    assert.equal(orders[0].description, null);
    assert.equal(orders[0].cart_key, null);
    assert.equal(
      (await database.rows("select id from order_items")).length,
      1,
      "items of a paid order must stay",
    );
    assert.equal(
      (await database.rows("select id from payments")).length,
      1,
      "invoice of a paid order must stay",
    );

    // Ключи доступа и второй фактор стёрты, сессии отозваны.
    assert.equal((await database.rows("select id from webauthn_credentials")).length, 0);
    assert.equal((await database.rows("select id from mfa_backup_codes")).length, 0);
    const session = await database.one("select revoked_at, revoke_reason from auth_sessions where id = 'sess-1'");
    assert.ok(session.revoked_at, "session must be revoked");
    assert.equal(session.revoke_reason, "account_deleted");

    // Журнал остаётся, но без прямой ссылки на человека.
    const log = await database.one("select actor_id_id, actor_pseudonym from activity_logs where id = 'log-1'");
    assert.equal(log.actor_id_id, null);
    assert.equal(log.actor_pseudonym, "deleted-usr-1");
  });

  test("аккаунт без связанных строк тоже обезличивается", async () => {
    await seedAccount();
    await privacyDelete.anonymizeAccount(database, {
      accountId: "usr-1",
      placeholderEmail: "deleted-usr-1@deleted.invalid",
      pseudonym: "deleted-usr-1",
    });
    const account = await database.one("select email from accounts where id = 'usr-1'");
    assert.equal(account.email, "deleted-usr-1@deleted.invalid");
  });
});

describe("Ретенция", () => {
  async function seedAgedRows() {
    // Внешние ключи сессий и ожидающих входов смотрят на аккаунт.
    await database.exec(
      `insert into accounts (id, email, role, is_blocked) values ('u', 'user@example.test', 'USER', 0)`,
    );
    await database.exec(
      `insert into page_views (id, path, created_at, updated_at) values ('pv-old', '/x', ?, ?)`,
      [daysAgo(120), daysAgo(120)],
    );
    await database.exec(
      `insert into page_views (id, path, created_at, updated_at) values ('pv-fresh', '/x', ?, ?)`,
      [daysAgo(10), daysAgo(10)],
    );
    await database.exec(
      `insert into activity_logs (id, action, entity_type, entity_id, title, created_at, updated_at)
       values ('log-old', 'a', 'user', 'u', 't', ?, ?)`,
      [daysAgo(400), daysAgo(400)],
    );
    await database.exec(
      `insert into activity_logs (id, action, entity_type, entity_id, title, created_at, updated_at)
       values ('log-fresh', 'a', 'user', 'u', 't', ?, ?)`,
      [daysAgo(30), daysAgo(30)],
    );
    await database.exec(
      `insert into auth_sessions (id, user_id_id, refresh_hash, device_hash, last_used_at, expires_at, revoked_at,
         created_at, updated_at)
       values ('sess-old', 'u', 'rh-old', 'dh-old', ?, ?, ?, ?, ?)`,
      [daysAgo(200), daysAgo(100), daysAgo(90), daysAgo(200), daysAgo(200)],
    );
    await database.exec(
      `insert into auth_sessions (id, user_id_id, refresh_hash, device_hash, last_used_at, expires_at,
         created_at, updated_at)
       values ('sess-live', 'u', 'rh-live', 'dh-live', ?, ?, ?, ?)`,
      [daysAgo(1), daysAgo(-6), daysAgo(1), daysAgo(1)],
    );
    await database.exec(
      `insert into pending_logins (id, user_id_id, secret_hash, expires_at, created_at, updated_at)
       values ('pending-old', 'u', 'h', ?, ?, ?)`,
      [daysAgo(2), daysAgo(2), daysAgo(2)],
    );
  }

  test("считает просроченные строки, но ничего не удаляет в режиме подсчёта", async () => {
    await seedAgedRows();
    const counted = await retention.countRetention(database);
    const byTable = Object.fromEntries(counted.map(({ target, matched }) => [target.table, matched]));
    assert.equal(byTable.page_views, 1);
    assert.equal(byTable.activity_logs, 1);
    assert.equal(byTable.auth_sessions, 1);
    assert.equal(byTable.pending_logins, 1);
    assert.equal((await database.rows("select id from page_views")).length, 2, "dry-run must not delete");
  });

  test("удаляет только просроченное и сохраняет свежие строки", async () => {
    await seedAgedRows();
    const report = await retention.pruneRetention(database);
    const deleted = Object.fromEntries(report.map((row) => [row.table, row.deleted]));
    assert.equal(deleted.page_views, 1);
    assert.equal(deleted.activity_logs, 1);
    assert.equal(deleted.auth_sessions, 1);
    assert.equal(deleted.pending_logins, 1);

    assert.deepEqual((await database.rows("select id from page_views")).map((row) => row.id), ["pv-fresh"]);
    assert.deepEqual((await database.rows("select id from activity_logs")).map((row) => row.id), ["log-fresh"]);
    assert.deepEqual((await database.rows("select id from auth_sessions")).map((row) => row.id), ["sess-live"]);
    assert.equal((await database.rows("select id from pending_logins")).length, 0);
  });

  test("сроки в коде совпадают со сроками в политике конфиденциальности", () => {
    const page = read("app/(site)/privacy/page.tsx");
    assert.ok(page.includes("90 дней"), "policy must state the analytics retention");
    assert.ok(page.includes("12 месяцев"), "policy must state the log retention");
    assert.ok(page.includes("30 дней"), "policy must state the session retention");
    assert.equal(retention.RETENTION.pageViewsDays, 90);
    assert.equal(retention.RETENTION.activityLogsDays, 365);
    assert.equal(retention.RETENTION.authSessionsDays, 30);
  });
});

describe("Права в кабинете и в текстах", () => {
  test("в кабинете есть раздел «Мои данные» с выгрузкой и удалением", () => {
    const page = read("app/(site)/account/page.tsx");
    assert.ok(page.includes('id: "privacy"'), "account must expose the privacy section");
    assert.ok(page.includes("<PrivacyControls"), "privacy controls must be rendered");
    const controls = read("components/site/account/privacy-controls.tsx");
    assert.ok(controls.includes("exportMyData"));
    assert.ok(controls.includes("deleteMyAccount"));
    // Сотрудник не удаляет себя сам — иначе админка может остаться без владельца.
    assert.ok(controls.includes("privacyStaffNote"));
  });

  test("согласие на аналитику можно отозвать из подвала", () => {
    const footer = read("components/site/site-footer.tsx");
    assert.ok(footer.includes("<CookieSettings"));
    const settings = read("components/site/cookie-settings.tsx");
    assert.ok(settings.includes("reopenConsentPreferences"));
    const consent = read("lib/analytics-consent.ts");
    assert.ok(consent.includes("CONSENT_REOPEN_EVENT"));
    assert.ok(consent.includes("clearAnalyticsIdentifiers"), "withdrawal must erase stored identifiers");
  });

  test("политика описывает оператора, cookie, получателей, сроки и права", () => {
    const page = read("app/(site)/privacy/page.tsx");
    for (const id of ["operator", "data", "purposes", "cookies", "recipients", "retention", "rights", "security"]) {
      assert.ok(page.includes(`id: "${id}"`), `policy section missing: ${id}`);
    }
    assert.ok(page.includes("hello@plusinplus.studio"), "policy must give a contact address");
    const cookies = JSON.parse(read("messages/ru.json")).cookies;
    // Баннер не просит согласие на обработку, которой нет.
    assert.ok(!("marketing" in cookies), "marketing cookies are not used by the product");
    assert.ok(!("functional" in cookies), "functional cookies are not used by the product");
    assert.ok(cookies.settingsLink, "footer needs a cookie settings label");
  });
});
