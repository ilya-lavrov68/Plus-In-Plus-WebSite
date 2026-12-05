const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

/**
 * Витрина продуктов студии.
 *
 * Проверяем правила, а не вёрстку: продукт попадает на сайт только из
 * админки, без публикации не виден, история версий приходит из репозитория, а
 * меню шапки не остаётся пустым на чистой установке.
 */

const root = path.resolve(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("продукт публикуется и снимается из админки, а не правкой кода", () => {
  const queries = read("lib/studio-products.ts");
  assert.match(
    queries,
    /where is_published = 1/,
    "сайт читает только опубликованные продукты",
  );
  assert.match(queries, /export async function setStudioProductPublished/, "есть переключатель публикации");
  assert.match(queries, /export function studioProductPath/, "у продукта один адрес страницы");

  const actions = read("app/(admin)/admin/studio-products/actions.ts");
  assert.match(actions, /requireAdmin\(\)/, "публикация требует прав администратора");
  assert.match(actions, /toggleStudioProductPublishedAction/, "публикация доступна одной кнопкой из списка");
  assert.match(actions, /revalidatePath\("\/products\/" \+ input\.slug\)/, "правка продукта обновляет его страницу");
});

test("страница продукта — шаблон, а не отдельный файл под каждый продукт", () => {
  const page = read("app/(site)/products/[slug]/page.tsx");
  assert.match(page, /getStudioProductBySlug\(slug\)/, "страница берётся из записи продукта");
  assert.match(page, /if \(!product \|\| !product\.published\) notFound\(\)/, "неопубликованный продукт отдаёт 404");

  const view = read("components/site/product-template-view.tsx");
  for (const section of ["contactCta", "whatsNew", "aboutTitle"]) {
    assert.ok(view.includes(section), `в шаблоне есть секция ${section}`);
  }
  assert.match(
    view,
    /bg-\[var\(--pip-canvas\)\]/,
    "фон шаблона — плоский холст сайта",
  );
});

test("история версий подтягивается из репозитория продукта", () => {
  const sync = read("lib/studio-product-sync.ts");
  assert.match(sync, /CHANGELOG/i, "читается CHANGELOG.md репозитория");
  assert.match(sync, /\/tags\?per_page=100/, "читаются теги");
  assert.match(sync, /\/releases\?per_page=100/, "читаются релизы");
  assert.match(sync, /parseChangelog/, "разбор тот же, что у changelog:sync");
  assert.match(sync, /process\.env\.GITHUB_TOKEN/, "токен только из окружения и необязателен");

  const actions = read("app/(admin)/admin/studio-products/actions.ts");
  assert.match(actions, /fetchStudioChangelog/, "синхронизация запускается из админки");
  assert.match(actions, /saveStudioProductChangelog/, "результат сохраняется у продукта");
});

test("схема витрины догоняет код сама: no such table не роняет страницы", () => {
  const schema = read("lib/studio-products-schema.ts");
  assert.match(schema, /CREATE TABLE IF NOT EXISTS/, "таблица создаётся идемпотентно");
  assert.match(schema, /ALTER TABLE `studio_products` ADD COLUMN `page_path`/, "поздние колонки добавляются");
  assert.match(schema, /let ensured: Promise<void> \| null = null/, "DDL выполняется один раз за процесс");

  const queries = read("lib/studio-products.ts");
  assert.match(
    queries,
    /export async function listStudioProducts\(\): Promise<StudioProduct\[]> \{\n  await ensureStudioProductsSchema\(\)/,
    "каждый запрос гарантирует схему перед чтением",
  );

  // Ошибка схемы не должна превращаться в 500 на сайте и стектрейс в админке.
  const adminPage = read("app/(admin)/admin/studio-products/page.tsx");
  assert.match(adminPage, /catch \(error\)/, "админка показывает текст ошибки вместо падения");
  const publicPage = read("app/(site)/products/[slug]/page.tsx");
  assert.match(publicPage, /getStudioProductBySlug\(slug\)\.catch\(\(\) => null\)/, "публичная страница отдаёт 404");

  // dev-сервер применяет схему сам — иначе после обновления ветки снова «no such table».
  const dev = read("scripts/dev.cjs");
  assert.match(dev, /db-migrate\.cjs/, "npm run dev сам применяет db/schema.sql");
});

test("загрузка — матрица «платформа × формат», а не одна ссылка", () => {
  const { buildFromAsset, buildsFromReleases, sourceArchives, sourceRef } = require("../lib/studio-builds.ts");

  const builds = [
    ["Line.Launcher_0.15.4_x64-setup.exe", "Windows", ".exe"],
    ["Line.Launcher_0.15.4_x64_en-US.msi", "Windows", ".msi"],
    ["Line.Launcher_0.15.4_amd64.AppImage", "Linux", ".AppImage"],
    ["Line.Launcher_0.15.4_amd64.deb", "Linux", ".deb"],
  ];
  for (const [name, platform, format] of builds) {
    assert.deepEqual(
      buildFromAsset(name, "https://example.test/" + name),
      { kind: "installer", platform, format, url: "https://example.test/" + name },
      `${name} разбирается в установщик платформы`,
    );
  }

  // Плагин или мод — одиночный файл, а не установщик.
  assert.equal(buildFromAsset("survival-plugin.jar", "https://example.test/p.jar").kind, "file");

  // Служебные файлы релиза в панель загрузки не попадают.
  assert.equal(buildFromAsset("latest.json", "https://example.test/latest.json"), null);
  assert.equal(buildFromAsset("app.exe.sig", "https://example.test/app.exe.sig"), null);

  const fromRelease = buildsFromReleases(
    [
      {
        tag_name: "v0.15.4",
        assets: [
          ...builds.map(([name]) => ({ name, browser_download_url: "https://example.test/" + name })),
          { name: "latest.json", browser_download_url: "https://example.test/latest.json" },
        ],
      },
    ],
    "0.15.4",
  );
  assert.deepEqual(
    fromRelease.map((build) => `${build.platform} ${build.format}`),
    ["Windows .exe", "Windows .msi", "Linux .AppImage", "Linux .deb"],
    "из релиза собирается таблица сборок",
  );

  // Архив с кодом: GitHub отдаёт его сам, поэтому он есть ещё до релиза.
  const source = sourceArchives("owner/repo", "heads/main");
  assert.deepEqual(
    source.map((item) => `${item.kind} ${item.format}`),
    ["source .zip", "source .tar.gz"],
  );
  assert.equal(source[0].url, "https://github.com/owner/repo/archive/refs/heads/main.zip");
  assert.equal(sourceRef("0.15.4", "main"), "tags/v0.15.4");
  assert.equal(sourceRef(null, "main"), "heads/main");

  // Форма админки: три вида загрузки в трёх полях — их нельзя перепутать.
  // Поля сборок переехали в отдельный блок с превью, имена полей те же.
  const fields = read("components/admin/studio-downloads-field.tsx");
  for (const field of ["downloadsSource", "downloadsFiles", "downloadsInstallers"]) {
    assert.match(fields, new RegExp(`name: "${field}"`), `в админке есть поле ${field}`);
  }
  const view = read("components/site/product-downloads.tsx");
  assert.match(view, /groupDownloads\(downloads\)/, "панель группирует сборки по видам");
  assert.match(view, /source: \{[\s\S]{0,200}Архив с кодом/, "архив кода подписан отдельно");
  assert.match(read("components/site/line-launcher-view.tsx"), /ProductDownloads/, "страница лаунчера берёт загрузки из админки");
  assert.match(read("components/site/product-template-view.tsx"), /ProductDownloads/, "шаблон страницы продукта тоже");

  // Панель — выбор, а не список ссылок: вкладки видов, чипы платформ, кнопки.
  assert.match(view, /role="tablist"/, "вид загрузки выбирается вкладкой");
  assert.match(view, /role="tabpanel"/, "у вкладок есть панель");
  assert.match(view, /PlatformIcon/, "у платформы своя марка");
  assert.match(view, /<Button size="lg" asChild>/, "скачивание — кнопка системы, а не подчёркнутая ссылка");
  assert.doesNotMatch(view, /underline/, "подчёркивания в блоке загрузки нет");

  // Живое превью в админке собирается тем же компонентом и тем же разбором.
  const preview = read("components/admin/studio-downloads-field.tsx");
  assert.match(preview, /<ProductDownloads/, "превью — тот же блок, что на сайте");
  assert.match(preview, /parseDownloadFields/, "превью разбирает строки общим модулем");
  assert.match(preview, /downloadsSource|name="downloadsSource"|downloadsSource,/, "поле архива на месте");
  assert.match(read("components/admin/studio-product-form.tsx"), /<StudioDownloadsField/, "форма подключает блок сборок");

  // Разбор строк общий: действие админки не дублирует парсер.
  const action = read("app/(admin)/admin/studio-products/actions.ts");
  assert.match(action, /parseDownloadFields/, "действие разбирает строки общим модулем");
  assert.doesNotMatch(action, /function parseDownloads/, "своего парсера в действии больше нет");
});

test("главная: первый экран с одной фразой и блок продукта из админки", () => {
  const page = read("app/(site)/(home)/page.tsx");
  assert.match(page, /<HomeProduct\b/, "после первого экрана идёт продукт студии");
  assert.equal(page.includes("<BrandDirections />"), false, "направления бренда с главной убраны");
  assert.equal(page.includes("<Community />"), false, "партнёры переехали в подвал");

  const product = read("components/site/home-product.tsx");
  assert.match(product, /listPublishedStudioProducts/, "продукт берётся из админки");
  assert.match(product, /catch \{/, "падение базы не роняет главную");
  assert.match(product, /PRODUCTS\[0\]/, "на пустой базе работает реестр");
  // Полоса продукта — строка, а не карточка: ни плашки, ни подсветки поверхности.
  assert.doesNotMatch(product, /bg-card|HoverGlow/, "продукт больше не плашка с подсветкой");
  assert.doesNotMatch(product, /object-cover/, "кадр продукта не обрезается");
  assert.match(product, /h-auto w-full/, "кадр держит собственные пропорции");

  const hero = read("components/blocks/hero138.tsx");
  assert.match(hero, /lead\?: string/, "первый экран принимает одну фразу о студии");
  assert.match(read("messages/ru.json"), /heroLine/, "фраза переводится");
});

test("фон и превью продукта приходят из админки", () => {
  /*
   * Владелец задаёт у каждого продукта свой фон ссылкой из генератора
   * hazeglow и своё превью первого экрана. Код ничего не рисует от себя:
   * самодельные слои света (AuroraLayer, GradientField) удалены, радиальный
   * градиент живёт только внутри компонента фона как маска.
   */
  for (const file of [
    "components/site/product-template-view.tsx",
    "components/site/line-launcher-view.tsx",
  ]) {
    const source = read(file);
    assert.match(source, /bg-\[var\(--pip-canvas\)\]/, `${file}: холст сайта`);
    assert.doesNotMatch(source, /AuroraLayer|GlowLayer|GradientField/, `${file}: света нет`);
    assert.doesNotMatch(source, /radial-gradient/, `${file}: градиент живёт в компоненте фона`);
    assert.match(source, /SiteBackdrop/, `${file}: фон рисует общий компонент фона`);
    assert.match(source, /backgroundUrl/, `${file}: фон берётся у продукта`);
    assert.match(source, /previewUrl/, `${file}: кадр берётся у продукта`);
  }

  // Ссылка генератора разбирается в конфиг, битая ссылка — просто «фона нет».
  const link = read("lib/product-background.ts");
  assert.match(link, /decodeConfig/, "конфиг достаётся из ссылки hazeglow");
  assert.match(link, /parseConfig/, "конфиг проверяется перед отрисовкой");
  assert.match(link, /catch \{/, "битая ссылка не роняет страницу");

  // В админке: файл превью, ссылка на превью и отдельная ссылка на фон.
  const form = read("components/admin/studio-product-form.tsx");
  assert.match(form, /name="cover"/, "превью загружается файлом");
  assert.match(form, /name="previewUrl"/, "ссылку на превью тоже можно вписать");
  assert.match(form, /name="backgroundUrl"/, "фон задаётся отдельной ссылкой");
  assert.match(form, /accept=\{IMAGE_ACCEPT\}/, "типы файлов ограничены политикой загрузки");

  const actions = read("app/(admin)/admin/studio-products/actions.ts");
  assert.match(
    actions,
    /applyCoverChange\("studioProducts"/,
    "загруженный файл проходит общий путь обложек",
  );
  assert.doesNotMatch(actions, /linkConfig/, "ссылок редактора фонов больше нет");
});

test("меню шапки берёт продукты из админки, но не пустеет без базы", () => {
  const navbar = read("components/site/navbar.tsx");
  assert.match(navbar, /listPublishedStudioProducts/, "меню читает опубликованные продукты");
  assert.match(navbar, /catch \{/, "ошибка базы не роняет шапку");

  const block = read("components/blocks/navbar10.tsx");
  assert.match(
    block,
    /products\?\.length\s*\?\s*products\.map/,
    "опубликованные продукты приоритетнее реестра",
  );
  assert.match(block, /PRODUCTS\.map/, "на чистой установке работает статический реестр");
});
