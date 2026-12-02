const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");

/**
 * Скорость админки: каждый раздел отдаётся одним ответом.
 *
 * Панель раньше собиралась по частям — у страницы было несколько
 * последовательных ожиданий (сессия, локаль, потом запрос, потом ещё запрос),
 * и каждый переход ждал сетевой круг по нескольку раз. Здесь закреплено
 * правило: все данные раздела уходят одним `Promise.all`, а ожидание
 * закрывает скелетон.
 */

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const adminRoot = "app/(admin)/admin";

function walk(dir) {
  return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const relative = `${dir}/${entry.name}`;
    return entry.isDirectory() ? walk(relative) : relative.endsWith("page.tsx") ? [relative] : [];
  });
}

// Catch-all страницы (`[...rest]`) не читают данные: они только отдают 404
// внутри оболочки панели, поэтому правило про Promise.all к ним не относится.
const pages = walk(adminRoot)
  .filter((file) => !file.includes("[..."))
  .sort();

test("каждый раздел админки грузит данные одним Promise.all", () => {
  // Формы товаров, материалов и услуг переехали в шторки, отдельных страниц
  // стало меньше: порог держим по числу самих разделов, чтобы тест ловил пропажу.
  assert.ok(pages.length >= 14, `найдены страницы кабинета (${pages.length})`);

  for (const file of pages) {
    const source = read(file);
    assert.match(source, /Promise\.all\(/, `${file}: данные читаются параллельно`);
  }
});

test("в разделах нет последовательных ожиданий данных", () => {
  // Разрешены только проверка доступа (нужна до выборки) и строка заказа,
  // которую нельзя заказать заранее — она доезжает вместе с остальными через
  // цепочку `searchParams.then`. Всё остальное обязано быть в Promise.all.
  const sequential = /^\s*(?:const|let)\s+[\w{}[\],:\s]+=\s*await\s+(?!Promise\.all\b|requireStaff\(|requireFounder\(|requireAdmin\b)/m;

  for (const file of pages) {
    const source = read(file);
    assert.doesNotMatch(source, sequential, `${file}: нет второго ожидания подряд`);
  }
});

test("сессия сотрудника читается один раз за переход", () => {
  const source = read("lib/admin-session.ts");
  assert.match(source, /const resolveStaff = cache\(/, "resolveStaff обёрнут в cache()");
  assert.match(
    source,
    /import \{ cache \} from "react"/,
    "кэш берётся из react, а не собирается вручную",
  );
  // layout и страница вызывают requireStaff: без кэша это два похода в auth()
  // и два запроса в базу на каждый переход.
  const layout = read("app/(admin)/admin/layout.tsx");
  assert.match(layout, /await requireStaff\(\)/, "layout проверяет доступ");
  const overview = read("app/(admin)/admin/page.tsx");
  assert.match(overview, /await requireStaff\(\)/, "обзор берёт ту же сессию из кэша");
});

test("обзор отдаёт и очередь, и финансы одним ответом", () => {
  const page = read("app/(admin)/admin/page.tsx");
  assert.doesNotMatch(page, /<Suspense/, "блоки не стримятся по одному");
  assert.match(page, /await Promise\.all\(\[\s*getRequestLocale\(\)/, "локаль в общем ожидании");
  assert.match(
    page,
    /FinanceSummaryStrip\(\{ labels: t\.finance, locale \}\),\s*CandlesSection/,
    "финансовые секции тоже в общем ожидании",
  );
});

test("заказы: счётчики, список и переписка приходят вместе", () => {
  const page = read("app/(admin)/admin/orders/page.tsx");
  assert.match(page, /const ordersPromise = searchParams\.then/, "фильтр читается из ссылки");
  assert.match(page, /const messagesPromise = searchParams\.then/, "переписка заказа в общем ожидании");
  assert.doesNotMatch(
    page,
    /const messages = selected \? await listOrderMessages\(selected\.id\) : \[\];/,
    "нет отдельного ожидания переписки",
  );
});

test("админка показывает скелетон на время перехода", () => {
  const loading = read(`${adminRoot}/loading.tsx`);
  assert.match(loading, /AdminPageSkeleton/, "рабочая область заменяется скелетоном");
  const skeleton = read("components/admin/shell/admin-skeleton.tsx");
  assert.match(skeleton, /animate-pulse|animate-shimmer/, "скелетон пульсирует, а не висит пустым");
});
