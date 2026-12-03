const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

/**
 * План §6: панель говорит на языке плеера, а не Material 3.
 *
 * Тесты фиксируют не «красоту», а контракт: плоские поверхности сайта,
 * четырёхколоночный ряд цифр, строки таблицы 44px с волосяными линиями,
 * метки-чипы 12/6 и отсутствие стекла в панели. Если значения поплывут,
 * админка снова начнёт выглядеть как чужое приложение.
 */
function adminBlock() {
  const css = read("styles/globals.css");
  const start = css.indexOf(".admin-md {");
  assert.ok(start > 0, "блок .admin-md обязателен");
  return css.slice(start);
}

test("поверхности панели — плоские тона сайта, а не серые ступени MD3", () => {
  const block = adminBlock();
  for (const [token, value] of [
    ["--admin-canvas", "#000000"],
    ["--admin-workspace", "#0a0a0a"],
    ["--admin-card", "#141414"],
    ["--admin-sheet", "#141414"],
  ]) {
    assert.match(
      block,
      new RegExp(`${token}:\\s*${value};`),
      `${token} должен быть ${value}`,
    );
  }
  assert.match(block, /--admin-hairline:\s*rgb\(255 255 255 \/ 8%\);/, "кромка — white 8%");
  assert.match(block, /outline: 1px solid var\(--admin-hairline\);/, "кромка — outline, не тень");
  assert.doesNotMatch(block, /box-shadow/, "тени в панели запрещены");
});

test("ряд метрик — четыре цифры в один ряд, когда хватает ширины", () => {
  const block = adminBlock();
  assert.match(
    block,
    /grid-template-columns: repeat\(auto-fit, minmax\(11rem, 1fr\)\);/,
    "колонки подстраиваются под рабочую область, а не под окно",
  );
});

test("таблица админки — строки 44px на волосяных линиях с моно-шапкой", () => {
  const table = read("components/ui/table.tsx");
  assert.match(table, /divide-y divide-white\/\[0\.08\]/, "строки разделяет волосяная линия");
  assert.match(table, /h-11/, "строка — 44px");
  assert.match(table, /font-mono text-\[11px\]/, "шапка — моно 11px");
  // Итерация 44: капс в интерфейсе снят — подписи читаются обычным текстом.
  assert.doesNotMatch(table, /uppercase/, "шапка без капса");
  assert.match(table, /data-\[state=selected\]:before:w-0\.5/, "выделение — полоска 2px");
});

test("метки статусов — чип 12px с радиусом 6 и тоном 14%", () => {
  const block = adminBlock();
  const tag = block.slice(block.indexOf(".admin-md .admin-tag {"));
  assert.match(tag, /border-radius: 6px;/, "радиус 6");
  assert.match(tag, /font-size: 12px;/, "кегль 12");
  assert.match(tag, /rgb\(244 228 184 \/ 14%\)/, "заливка — 14% от тона");
  assert.doesNotMatch(tag, /text-transform: uppercase/, "метка больше не капс");
});

test("форма — поля 36px и главная кнопка акцентом сайта", () => {
  const ui = read("components/admin/ui.tsx");
  assert.match(ui, /export const adminInputClass = `h-9 /, "поле 36px");
  assert.match(ui, /filled: "bg-primary text-primary-foreground/, "заливка — акцент");
  assert.doesNotMatch(ui, /bg-white text-black/, "белой заливки не осталось");

  const block = adminBlock();
  const field = block.slice(block.indexOf(".admin-md .admin-field {"));
  assert.match(field, /border-radius: 8px;/, "радиус поля 8");
  assert.match(field, /height: 2\.25rem;/, "высота 36px");
});

test("стекла в панели нет: ни в рельсе, ни в шторке, ни в списке", () => {
  const files = [
    "components/admin/shell/admin-rail.tsx",
    "components/admin/shell/admin-sheet.tsx",
    "components/admin/shell/list-column.tsx",
    "components/admin/shell/order-reply.tsx",
  ];
  for (const file of files) {
    assert.doesNotMatch(read(file), /pip-glass/, `${file} не использует стекло`);
  }
});

test("шторка на широком экране — колонка, а не наложение на контент", () => {
  const sheet = read("components/admin/shell/admin-sheet.tsx");
  assert.match(sheet, /max-xl:absolute/, "до xl шторка лежит поверх");
  assert.match(sheet, /xl:my-2\.5/, "на широком экране она часть сетки");
  for (const page of ["app/(admin)/admin/page.tsx", "app/(admin)/admin/orders/page.tsx"]) {
    assert.match(read(page), /xl:flex-row/, `${page}: рабочая область и шторка — две колонки`);
  }
});

test("выбранная запись в списке — тон акцента и полоска, а не заливка карточки", () => {
  const list = read("components/admin/shell/list-column.tsx");
  assert.match(list, /admin-card-hot/, "тон системы");
  assert.match(list, /before:w-0\.5 before:bg-\[var\(--pip-accent-signal\)\]/, "полоска 2px слева");
  assert.match(list, /divide-y divide-white\/\[0\.08\]/, "строки, а не карточки");
});
