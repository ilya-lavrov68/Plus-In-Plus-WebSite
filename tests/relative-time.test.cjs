const assert = require("node:assert/strict");
const { before, test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { register } = require("node:module");
const { pathToFileURL } = require("node:url");

register(pathToFileURL(path.resolve(__dirname, "..", "scripts", "lib", "ts-loader.mjs")).href);

const read = (relative) => fs.readFileSync(path.resolve(__dirname, "..", relative), "utf8");

// `lib/relative-time.ts` берёт только тип локали — импорт остаётся пустым.
const originalLoad = Module._load;
Module._load = function (name, parent, isMain) {
  if (name === "@/i18n") return {};
  if (name.startsWith("@/")) name = path.resolve(__dirname, "..", name.slice(2));
  return originalLoad.call(this, name, parent, isMain);
};

let relativeTime;

before(async () => {
  relativeTime = await import("../lib/relative-time.ts");
  assert.equal(typeof relativeTime.relativeAgeLabel, "function");
});

const NOW = Date.parse("2026-11-02T12:00:00.000Z");
const minutesAgo = (value) => new Date(NOW - value * 60 * 1000).toISOString();
const hoursAgo = (value) => new Date(NOW - value * 60 * 60 * 1000).toISOString();
const daysAgo = (value) => new Date(NOW - value * 24 * 60 * 60 * 1000).toISOString();

test("возраст материала переводится в человеческую форму на двух языках", () => {
  const { relativeAgeLabel } = relativeTime;
  // Первую минуту не дробим на секунды.
  assert.equal(relativeAgeLabel(minutesAgo(0.2), NOW, "ru"), "в эту минуту");
  assert.equal(relativeAgeLabel(minutesAgo(0.2), NOW, "en"), "this minute");
  assert.equal(relativeAgeLabel(minutesAgo(12), NOW, "ru"), "12 минут назад");
  assert.equal(relativeAgeLabel(minutesAgo(12), NOW, "en"), "12 minutes ago");
  assert.equal(relativeAgeLabel(hoursAgo(1), NOW, "ru"), "1 час назад");
  assert.equal(relativeAgeLabel(hoursAgo(3), NOW, "en"), "3 hours ago");
  assert.equal(relativeAgeLabel(daysAgo(1), NOW, "ru"), "вчера");
  // numeric: "auto" даёт «позавчера» — это и есть человеческая форма.
  assert.equal(relativeAgeLabel(daysAgo(2), NOW, "ru"), "позавчера");
  assert.equal(relativeAgeLabel(daysAgo(5), NOW, "ru"), "5 дней назад");
  assert.equal(relativeAgeLabel(daysAgo(5), NOW, "en"), "5 days ago");
  assert.equal(relativeAgeLabel(daysAgo(40), NOW, "ru"), "в прошлом месяце");
  assert.equal(relativeAgeLabel(daysAgo(800), NOW, "en"), "2 years ago");
});

test("непонятная дата не превращается в «в эту минуту»", () => {
  const { relativeAgeLabel } = relativeTime;
  assert.equal(relativeAgeLabel(undefined, NOW, "ru"), null);
  assert.equal(relativeAgeLabel(null, NOW, "ru"), null);
  assert.equal(relativeAgeLabel("", NOW, "ru"), null);
  assert.equal(relativeAgeLabel("не дата", NOW, "ru"), null);
});

test("будущая дата читается как «сейчас», а не как минус", () => {
  const { relativeAgeLabel } = relativeTime;
  const future = new Date(NOW + 60 * 60 * 1000).toISOString();
  assert.equal(relativeAgeLabel(future, NOW, "ru"), "в эту минуту");
});

test("шкала свежести убывает от публикации и упирается в границы", () => {
  const { freshnessRatio } = relativeTime;
  assert.equal(freshnessRatio(daysAgo(0), NOW), 1);
  assert.equal(Math.round(freshnessRatio(daysAgo(45), NOW) * 100), 50);
  assert.equal(freshnessRatio(daysAgo(90), NOW), 0);
  // Старше окна — ровно ноль, отрицательной ширины не бывает.
  assert.equal(freshnessRatio(daysAgo(400), NOW), 0);
  assert.equal(freshnessRatio("мусор", NOW), 0);
  // Свой горизонт: месяц вместо квартала.
  assert.equal(Math.round(freshnessRatio(daysAgo(15), NOW, 30) * 100), 50);
});

test("виджет журнала обновляет время таймером и не рисует градиентов", () => {
  const news = read("components/site/header-news.tsx");
  assert.match(news, /NEWS_TIMER_INTERVAL_MS/, "интервал берётся из модуля отсчёта");
  assert.match(news, /setInterval\(tick, NEWS_TIMER_INTERVAL_MS\)/, "таймер запускается в эффекте");
  assert.match(news, /clearInterval\(timer\)/, "таймер снимается при размонтировании");
  assert.match(news, /useState<number \| null>\(null\)/, "до гидрации показывается дата из словаря");
  assert.doesNotMatch(news, /linear-gradient|radial-gradient|conic-gradient/, "градиентов в виджете нет");
  // Навигация по журналу по-прежнему передаёт ISO-дату публикации.
  const navbar = read("components/site/navbar.tsx");
  assert.match(navbar, /publishedAt: publicationIso\(/, "дата публикации уходит в виджет как ISO");
  const block = read("components/blocks/navbar10.tsx");
  assert.match(block, /publishedAt\?: string/, "тип сниппета знает про дату публикации");
  assert.match(block, /freshLabel=\{t\("journalFresh"\)\}/, "подпись шкалы приходит из словаря");
});

test("подпись свежего материала есть в обоих словарях", () => {
  for (const locale of ["ru", "en"]) {
    const header = JSON.parse(read(`messages/${locale}.json`)).header;
    assert.equal(typeof header.journalFresh, "string", `${locale}: нет header.journalFresh`);
    assert.ok(header.journalFresh.trim().length > 0, `${locale}: подпись пустая`);
  }
});
