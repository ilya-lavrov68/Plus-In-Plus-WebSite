const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    filename,
  );

const originalLoad = Module._load;
Module._load = function (name, parent, isMain) {
  if (name.startsWith("@/")) name = path.resolve(__dirname, "..", name.slice(2));
  return originalLoad.call(this, name, parent, isMain);
};

const {
  buildSocialEntries,
  detectSocialBrand,
} = require("../lib/social-links.ts");

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("любая ссылка на группу или чат получает свой бренд", () => {
  const cases = [
    ["https://vk.com/plusinplus", "vk"],
    ["vk.ru/club123", "vk"],
    ["m.vk.com/studio", "vk"],
    ["https://t.me/plusinplus", "telegram"],
    ["t.me/+abcdef", "telegram"],
    ["telegram.me/studio", "telegram"],
    ["https://www.youtube.com/@plusinplus", "youtube"],
    ["youtu.be/dQw4w9WgXcQ", "youtube"],
    ["https://discord.gg/abc123", "discord"],
    ["discord.com/invite/abc123", "discord"],
    ["github.com/plusinplus", "github"],
    ["instagram.com/plusinplus", "instagram"],
  ];

  for (const [url, brand] of cases) {
    assert.equal(detectSocialBrand(url)?.brand, brand, url);
  }
});

test("домен сравнивается по суффиксу, а не по вхождению подстроки", () => {
  assert.equal(detectSocialBrand("https://notvk.com/studio"), null);
  assert.equal(detectSocialBrand("https://vk.com.evil.example/studio"), null);
  assert.equal(detectSocialBrand("https://example.com/t.me"), null);
  assert.equal(detectSocialBrand(""), null);
  assert.equal(detectSocialBrand(null), null);
  assert.equal(detectSocialBrand("просто текст"), null);
});

test("пустые настройки не превращаются в ссылки, дубли бренда схлопываются", () => {
  const entries = buildSocialEntries([
    undefined,
    "",
    "https://t.me/plusinplus",
    "vk.com/plusinplus",
    "https://t.me/second_chat",
    "example.com",
  ]);

  assert.deepEqual(
    entries.map((entry) => entry.brand),
    ["telegram", "vk"],
  );
  assert.equal(entries[0].name, "Telegram");
  assert.equal(entries[1].href, "https://vk.com/plusinplus");
});

test("подвал не подставляет ссылки сам и строит иконки из настроек", () => {
  const footer = read("components/site/footer.tsx");

  assert.ok(footer.includes("buildSocialEntries"));
  assert.ok(footer.includes("settings.vkUrl"));
  // Хардкод-фолбэков больше нет: нет ссылки в админке — нет иконки.
  assert.equal(/https:\/\/(vk\.com|t\.me|www\.youtube\.com)/.test(footer), false);
});

test("админка знает все бренды, которые умеет распознавать сайт", () => {
  const labels = read("components/admin/labels.ts");
  for (const key of ["vkUrl", "telegramUrl", "youtubeUrl", "discordUrl", "githubUrl", "instagramUrl"]) {
    assert.ok(labels.includes(`"${key}"`), `${key} должен быть в группе настроек`);
    assert.ok(read("lib/site-settings.ts").includes(`"${key}"`), `${key} должен быть в allowlist`);
  }
});

test("форма обращения живёт отдельно от заказа и не требует логина", () => {
  const page = read("app/(site)/contact/page.tsx");
  const inquiryForm = read("components/site/contact-inquiry-form.tsx");
  const action = read("app/actions/inquiries.ts");

  assert.ok(page.includes("ContactInquiryForm"));
  assert.ok(page.includes("ContactOrderForm"));
  assert.ok(page.includes("ContactScreens"));
  // Обращение не создаёт заказ в корзине и не требует сессии.
  assert.equal(inquiryForm.includes("createOrder"), false);
  assert.equal(inquiryForm.includes("useSession"), false);
  assert.equal(action.includes("createOrder"), false);
  assert.ok(action.includes("submitInquiry"));
  assert.ok(action.includes("checkRateLimitAsync"));
});

test("обращения видны в админке отдельной очередью", () => {
  const page = path.join(root, "app/(admin)/admin/inquiries/page.tsx");
  const layout = read("app/(admin)/admin/layout.tsx");

  assert.equal(fs.existsSync(page), true);
  assert.ok(read("app/(admin)/admin/inquiries/page.tsx").includes("listInquiries"));
  assert.ok(read("app/(admin)/admin/inquiries/actions.ts").includes("requireStaff"));
  assert.ok(layout.includes("/admin/inquiries"));
});

test("скрипт подбора иконки печатает бренд по ссылке", () => {
  const { spawnSync } = require("node:child_process");
  const result = spawnSync(
    process.execPath,
    ["scripts/run-ts.cjs", "scripts/social-icon.ts", "discord.gg/plusinplus"],
    { cwd: root, encoding: "utf8" },
  );

  assert.equal(result.status, 0, result.stderr);
  assert.ok(result.stdout.includes("Discord"));
  assert.ok(result.stdout.includes('brand="discord"'));

  const unknown = spawnSync(
    process.execPath,
    ["scripts/run-ts.cjs", "scripts/social-icon.ts", "https://example.com/chat"],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(unknown.status, 1);
});
