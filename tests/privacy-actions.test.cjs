const assert = require("node:assert/strict");
const { after, before, beforeEach, describe, test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const { createTestDatabase } = require("./helpers/test-db.cjs");

require.extensions[".ts"] = (module, filename) => {
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 },
    }).outputText,
    filename,
  );
};

/*
 * Экшены кабинета проверяются целиком: сессия, права, пароль, подтверждение,
 * запись в базу. Удаление необратимо — именно поэтому его мало проверить
 * «на бумаге»: тест идёт через настоящий экшен с настоящей SQLite.
 */
let session = null;
const cleanedUploads = [];
const revalidated = [];

const originalLoad = Module._load;
Module._load = function (name, parent, isMain) {
  if (name === "@/auth") {
    return { auth: async () => session, signOut: async () => {} };
  }
  if (name === "@/lib/action-i18n") {
    // Ключ вместо текста: важно, какой именно отказ вернулся.
    return { getActionTranslator: async () => (key) => key };
  }
  if (name === "next/cache") {
    return { revalidatePath: (value) => revalidated.push(value) };
  }
  if (name === "@/lib/uploads") {
    return { cleanupUpload: async (value, kind) => cleanedUploads.push([value, kind]) };
  }
  if (name.startsWith("@/")) name = path.resolve(__dirname, "..", name.slice(2));
  return originalLoad.call(this, name, parent, isMain);
};

const bcrypt = require("bcryptjs");
const privacy = require("../app/actions/privacy.ts");
const { DELETE_CONFIRMATION } = require("../lib/privacy-terms.ts");

let database;

before(async () => {
  database = createTestDatabase("pip-privacy-actions-");
  await database.ready;
});

after(async () => {
  await database?.close();
});

const now = () => new Date().toISOString();

beforeEach(async () => {
  await database.reset();
  session = null;
  cleanedUploads.length = 0;
  revalidated.length = 0;
});

const PASSWORD = "Testpass123!";

async function seedUser({ id = "usr-1", email = "client@example.test", role = "USER", password = PASSWORD } = {}) {
  const hash = password ? await bcrypt.hash(password, 4) : null;
  await database.exec(
    `insert into accounts (id, email, password_hash, first_name, last_name, role, is_blocked, avatar,
       mfa_secret, created_at, updated_at)
     values (?, ?, ?, 'Анна', 'Петрова', ?, 0, '/uploads/avatars/anna.webp', 'SECRET', ?, ?)`,
    [id, email, hash, role, now(), now()],
  );
  return id;
}

function deletionForm({ password = PASSWORD, confirmation = DELETE_CONFIRMATION } = {}) {
  const form = new FormData();
  form.set("password", password);
  form.set("confirmation", confirmation);
  return form;
}

describe("Выгрузка через экшен", () => {
  test("требует сессию", async () => {
    const result = await privacy.exportMyData();
    assert.deepEqual(result, { ok: false, error: "privacyLoginRequired" });
  });

  test("отдаёт данные владельцу сессии", async () => {
    await seedUser();
    session = { user: { id: "usr-1", role: "USER" } };
    const result = await privacy.exportMyData();
    assert.equal(result.ok, true);
    assert.equal(result.data.account.email, "client@example.test");
    // Чужих данных в выгрузке нет по построению: id берётся из сессии.
    assert.ok(!JSON.stringify(result.data).includes("SECRET"));
  });
});

describe("Удаление через экшен", () => {
  test("без сессии ничего не делает", async () => {
    await seedUser();
    const result = await privacy.deleteMyAccount(deletionForm());
    assert.deepEqual(result, { ok: false, error: "privacyLoginRequired" });
    const account = await database.one("select email from accounts where id = 'usr-1'");
    assert.equal(account.email, "client@example.test");
  });

  test("служебный аккаунт удаляет другой сотрудник", async () => {
    await seedUser({ role: "ADMIN" });
    session = { user: { id: "usr-1", role: "ADMIN" } };
    const result = await privacy.deleteMyAccount(deletionForm());
    assert.deepEqual(result, { ok: false, error: "privacyStaffAccount" });
    assert.equal((await database.one("select email from accounts where id = 'usr-1'")).email, "client@example.test");
  });

  test("неверное слово подтверждения останавливает удаление", async () => {
    await seedUser();
    session = { user: { id: "usr-1", role: "USER" } };
    const result = await privacy.deleteMyAccount(deletionForm({ confirmation: "удалить аккаунт" }));
    assert.deepEqual(result, { ok: false, error: "privacyConfirmationMismatch" });
    assert.equal((await database.one("select email from accounts where id = 'usr-1'")).email, "client@example.test");
  });

  test("неверный пароль останавливает удаление", async () => {
    await seedUser();
    session = { user: { id: "usr-1", role: "USER" } };
    const result = await privacy.deleteMyAccount(deletionForm({ password: "wrong-password" }));
    assert.deepEqual(result, { ok: false, error: "privacyPasswordIncorrect" });
    assert.equal((await database.one("select email from accounts where id = 'usr-1'")).email, "client@example.test");
  });

  test("верные данные обезличивают аккаунт и стирают аватар", async () => {
    await seedUser();
    await database.exec(
      `insert into orders (id, order_number, number, user_id_id, status, estimated_amount, subtotal, discount,
         total, currency, description, created_at, updated_at)
       values ('ord-1', 'ПИП-000001', 'ПИП-000001', 'usr-1', 'paid', 1000, 1000, 0, 1000, 'RUB', 'Бриф', ?, ?)`,
      [now(), now()],
    );
    session = { user: { id: "usr-1", role: "USER" } };

    const result = await privacy.deleteMyAccount(deletionForm());
    assert.deepEqual(result, { ok: true });

    const account = await database.one(
      "select email, password_hash, first_name, avatar, mfa_secret from accounts where id = 'usr-1'",
    );
    assert.match(account.email, /^deleted-usr-1@deleted\.invalid$/);
    assert.equal(account.password_hash, null);
    assert.equal(account.first_name, null);
    assert.equal(account.avatar, null);
    assert.equal(account.mfa_secret, null);

    // Заказ остался ради учёта, но без текста клиента.
    const order = await database.one("select description from orders where id = 'ord-1'");
    assert.equal(order.description, null);

    // Файл аватара удаляется после коммита, а не до него.
    assert.deepEqual(cleanedUploads, [["/uploads/avatars/anna.webp", "avatars"]]);

    // Повторное удаление тем же паролем невозможно: пароля больше нет.
    const again = await privacy.deleteMyAccount(deletionForm());
    assert.equal(again.ok, false);
  });
});
