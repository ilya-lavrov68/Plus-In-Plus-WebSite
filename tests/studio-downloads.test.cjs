/**
 * Сборки продукта: разбор строк админки и группировка для витрины.
 *
 * Один и тот же модуль читает и админка (для превью), и серверное действие,
 * и страница продукта. Тест держит формат строк: если разобрать иначе, чем
 * показать, владелец увидит в превью одно, а посетитель — другое.
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { pathToFileURL } = require("node:url");
const { register } = require("node:module");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const moduleUrl = pathToFileURL(path.join(root, "lib", "studio-downloads.ts")).href;

// Модуль импортирует общий разбор адресов по алиасу `@/`: Node сам его не
// разрешает, поэтому подключаем тот же резолвер, что у остальных скриптов.
register(pathToFileURL(path.join(root, "scripts", "lib", "ts-loader.mjs")).href);

// Модуль без обращения к базе: типы в нём импортируются только как типы,
// поэтому Node читает его напрямую, без сборки.
const load = () => import(moduleUrl);

test("строки админки разбираются по видам и с весом файла", async () => {
  const mod = await load();

  assert.deepEqual(
    mod.parseDownloadLines(".zip | https://example.test/main.zip | 4,2 МБ", "source"),
    [
      {
        kind: "source",
        platform: "",
        format: ".zip",
        url: "https://example.test/main.zip",
        size: "4,2 МБ",
      },
    ],
  );

  assert.deepEqual(
    mod.parseDownloadLines("Windows | .msi | https://example.test/app.msi", "installer"),
    [
      {
        kind: "installer",
        platform: "Windows",
        format: ".msi",
        url: "https://example.test/app.msi",
        size: undefined,
      },
    ],
  );

  // Мусорные и неполные строки не превращаются в сборки.
  assert.deepEqual(mod.parseDownloadLines(".zip | https://example.test/a.zip\n\n.rar", "source"), [
    {
      kind: "source",
      platform: "",
      format: ".zip",
      url: "https://example.test/a.zip",
      size: undefined,
    },
  ]);
  assert.deepEqual(mod.parseDownloadLines("Windows | .msi", "installer"), []);

  // Три поля — один список: архив, файл, установщик.
  const all = mod.parseDownloadFields({
    source: ".zip | https://example.test/a.zip",
    files: ".jar | https://example.test/plugin.jar",
    installers: "Linux | .AppImage | https://example.test/app.AppImage",
  });
  assert.deepEqual(
    all.map((row) => `${row.kind}:${row.format}`),
    ["source:.zip", "file:.jar", "installer:.AppImage"],
  );

  // Обратный разбор возвращает те же строки — превью и сохранение не расходятся.
  for (const [kind, line] of [
    ["source", ".zip | https://example.test/a.zip | 4,2 МБ"],
    ["file", ".jar | https://example.test/plugin.jar"],
    ["installer", "Windows | .msi | https://example.test/app.msi | 12,4 МБ"],
  ]) {
    const rows = mod.parseDownloadLines(line, kind);
    assert.equal(mod.formatDownloadLines(rows, kind), line);
  }
});

test("платформа узнаётся по любой записи владельца", async () => {
  const mod = await load();
  assert.equal(mod.platformKey("Windows"), "windows");
  assert.equal(mod.platformKey("Windows 11"), "windows");
  assert.equal(mod.platformKey("win"), "windows");
  assert.equal(mod.platformKey("macOS"), "apple");
  assert.equal(mod.platformKey("OSX"), "apple");
  assert.equal(mod.platformKey("Ubuntu 24.04"), "linux");
  assert.equal(mod.platformKey("Android"), null);
});

test("группировка: вид, внутри — платформы", async () => {
  const mod = await load();
  const groups = mod.groupDownloads([
    { kind: "installer", platform: "Linux", format: ".deb", url: "https://example.test/a.deb" },
    { kind: "installer", platform: "Windows", format: ".msi", url: "https://example.test/a.msi" },
    { kind: "source", platform: "", format: ".zip", url: "https://example.test/a.zip" },
  ]);

  assert.deepEqual(
    groups.map((group) => group.kind),
    ["source", "installer"],
    "порядок вкладок: сначала код, потом сборки",
  );
  assert.deepEqual(
    groups[1].platforms.map((platform) => platform.platform),
    ["Linux", "Windows"],
    "группировка не переставляет данные: порядок чипов решает витрина",
  );
  assert.equal(mod.primaryDownload(groups.flatMap((group) => group.items))?.format, ".msi");
});

test("витрина и админка берут разбор из одного модуля", () => {
  const view = read("components/site/product-downloads.tsx");
  const preview = read("components/admin/studio-downloads-field.tsx");
  const action = read("app/(admin)/admin/studio-products/actions.ts");

  for (const [file, source] of [
    ["витрина", view],
    ["превью", preview],
    ["действие", action],
  ]) {
    assert.match(source, /@\/lib\/studio-downloads/, `${file}: разбор из общего модуля`);
  }
  assert.match(view, /parseDownloadFields|groupDownloads/, "витрина не разбирает строки сама");
  assert.match(preview, /parseDownloadFields/, "превью разбирает те же строки, что сохранит действие");
});
