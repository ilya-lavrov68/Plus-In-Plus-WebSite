const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");

/**
 * Подвал переписан по референсу Liner: плоский холст, четыре текстовые
 * колонки, одна hairline-кромка, никаких эффектов. Эти тесты держат форму
 * подвала, а не его содержание — тексты живут в словарях.
 */
const rootDir = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(rootDir, file), "utf8");
const messages = (locale) =>
  JSON.parse(read(path.join("messages", `${locale}.json`)));

const source = read("components/site/site-footer.tsx");
const data = read("components/site/footer.tsx");

/** Относительная яркость sRGB и контраст пары — по WCAG. */
function luminance(hex) {
  const channels = hex
    .replace("#", "")
    .match(/.{2}/g)
    .map((pair) => parseInt(pair, 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground, background) {
  const [a, b] = [luminance(foreground), luminance(background)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

test("подвал — четыре колонки, как у Liner", () => {
  const titles = [...data.matchAll(/title: t\("columns\.([a-z]+)"\)/g)].map((m) => m[1]);
  assert.deepEqual(titles, ["product", "studio", "resources", "legal"], "ровно четыре колонки в этом порядке");
  assert.doesNotMatch(data, /columns\.services/, "пятой колонки «Услуги» нет");

  const links = [...data.matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.length >= 14, "колонки не пустые");
  assert.equal(new Set(links).size, links.length, "одна ссылка не дублируется под разными названиями");
  for (const href of ["/line-launcher", "/line-launcher/changelog", "/work", "/services", "/studio", "/blog", "/account", "/contact", "/privacy", "/terms"]) {
    assert.ok(links.includes(href), `подвал ведёт на ${href}`);
  }
  // Вход и регистрация из подвала ушли: гость входит из шапки, ссылка в
  // подвале — на личный кабинет.
  assert.ok(!links.includes("/login") && !links.includes("/register"), "в подвале нет входа и регистрации");
  assert.ok(!/getServices|listServices|services\.map/.test(data), "каталог услуг в подвал не тянется");
});

test("каждая ссылка подвала ведёт туда, где цель есть", () => {
  // Подвал — последний экран страницы: ссылка в пустоту здесь заметнее всего.
  // Хэш-адреса проверяются по файлу, который этот маршрут рендерит.
  const anchors = {
    "/line-launcher#download": ["components/site/line-launcher-view.tsx", "download"],
    "/studio#process": ["components/site/studio-view.tsx", "process"],
    "/studio#partners": ["components/site/studio-view.tsx", "partners"],
    "/terms#offer": ["app/(site)/terms/page.tsx", "offer"],
    "/terms#agreement": ["app/(site)/terms/page.tsx", "agreement"],
  };
  for (const [href, [file, id]] of Object.entries(anchors)) {
    assert.ok(data.includes(`"${href}"`), `подвал ведёт на ${href}`);
    assert.match(
      read(file),
      new RegExp(`id="${id}"`),
      `${href}: в ${file} нет якоря #${id}`,
    );
  }
  // Верхнее меню сюда же: адреса разделов должны существовать как маршруты.
  for (const route of ["line-launcher", "work", "services", "studio", "blog", "profile", "contact", "privacy", "terms"]) {
    const candidates = [`app/(site)/${route}/page.tsx`, `app/(site)/${route}/(index)/page.tsx`];
    assert.ok(candidates.some((file) => fs.existsSync(path.join(rootDir, file))), `нет маршрута /${route}`);
  }
});

test("подвал плоский: hairline вместо рамок и ни одного эффекта", () => {
  assert.doesNotMatch(source, /pip-glass|backdrop-blur|backdrop-filter/, "в подвале нет стекла");
  assert.doesNotMatch(source, /shadow-|drop-shadow/, "в подвале нет теней");
  assert.doesNotMatch(source, /HazeSurface|hazeglow|webgl|<canvas/i, "в подвале нет растрового поля");
  assert.doesNotMatch(source, /(?<![\w-])border(?:-|\s|"|')/, "кромка подвала — не рамка элемента");
  assert.match(source, /bg-white\/\[0\.08\]/, "волосяные линии на подложке");
  assert.match(source, /bg-\[var\(--pip-canvas\)\]/, "холст подвала — чистый чёрный");
  assert.match(source, /md:grid-cols-12/, "бренд и четыре колонки делят одну сетку");
  assert.match(source, /lg:col-span-4/, "на ноутбуке бренд занимает треть");
});

test("подвал читается сверху вниз: полужирные заголовки, приглушённые ссылки", () => {
  // Итерация 44: капс и моно-подписи убраны — заголовок колонки это обычный
  // полужирный текст 13 px, он держит иерархию без «служебного» вида.
  assert.match(source, /text-\[13px\][^"]*font-semibold/, "заголовки колонок — полужирный текст");
  assert.doesNotMatch(source, /uppercase/, "капса в подвале нет");
  assert.match(source, /text-white\/85/, "заголовок светлее ссылок");
  assert.match(source, /text-\[14px\] text-white\/70/, "ссылки — обычный текст");
  assert.match(source, /hover:text-white/, "наведение осветляет ссылку");
  assert.doesNotMatch(source, /rounded-full/, "круглых подложек в подвале нет");
});

test("по подвалу видно, куда жмёшь с клавиатуры", () => {
  const interactive = (source.match(/<(?:Link|a)\b/g) || []).length;
  const focusRings = (source.match(/focus-visible:outline-2/g) || []).length;
  assert.ok(interactive >= 3, "в подвале есть ссылки и знак");
  assert.equal(focusRings, interactive, "каждая интерактивная цель показывает фокус");
  assert.match(source, /outline-\[var\(--pip-focus\)\]/, "фокус — фирменное кольцо");
  assert.doesNotMatch(source, /outline-none/, "фокус не выключается");
});

test("подвал не сбивается на телефоне", () => {
  assert.match(source, /grid-cols-2/, "на телефоне колонки идут 2×2");
  assert.match(source, /lg:grid-cols-4/, "четыре в ряд только там, где хватает ширины");
  assert.match(source, /md:col-span-12 lg:col-span-4/, "на планшете бренд занимает строку");
  assert.match(source, /flex-col gap-5[\s\S]*md:flex-row/, "нижний этаж собирается в столбик");
});

test("соцсети в подвале — знаки без подписей", () => {
  // Подпись рядом с иконкой дублировала рисунок и растягивала строку: теперь
  // имя живёт только в aria-label и подсказке, а цель нажатия — 44 × 44.
  const socialStart = source.indexOf("aria-label={socialLabel}");
  const social = source.slice(socialStart, source.indexOf("</ul>", socialStart));
  assert.ok(social.length > 0, "список соцсетей на месте");
  assert.match(social, /aria-label=\{item\.name\}/, "у знака есть доступное имя");
  assert.match(social, /title=\{item\.name\}/, "по наведению видно название сети");
  assert.match(social, /size-11 items-center justify-center/, "цель нажатия — квадрат 44 × 44");
  // Плашка за иконкой читалась как кнопка и спорила со знаком: остаётся
  // только сам знак, тон меняется наведением и фокусом.
  assert.doesNotMatch(social, /bg-white\/\[0\.0\d+\]/, "за иконкой нет подложки");
  assert.doesNotMatch(social, /rounded-md bg-/, "знак не превращается в кнопку");
  assert.doesNotMatch(social, /<span className="text-sm">/, "подписи рядом со знаком нет");
  assert.match(source, /aria-label=\{socialLabel\}/, "группа знаков подписана");
});

test("знак в подвале — того же порядка, что в шапке", () => {
  // 16 px в подвале читались как сноска под описанием.
  assert.match(source, /h-8 w-auto opacity-95 md:h-9/, "логотип 32–36 px");
  assert.match(source, /min-h-11 items-center rounded-\[var\(--radius-sm\)\]/, "знак остаётся целью не меньше 44 px");
});

test("оба словаря дают подписи всех колонок и копирайт с годом", () => {
  for (const locale of ["ru", "en"]) {
    const footer = messages(locale).footer;
    for (const key of ["product", "studio", "resources", "legal"]) {
      assert.equal(typeof footer.columns?.[key], "string", `${locale}: нет footer.columns.${key}`);
    }
    assert.match(footer.copyrightLine, /^© \{year\} /, `${locale}: копирайт начинается с года`);
    assert.equal(typeof footer.backToTop, "string", `${locale}: нет «наверх»`);
    assert.equal(typeof footer.downloadApp, "string", `${locale}: нет ссылки на приложение`);
  }
});

test("фисташковый акцент читается и на холсте, и на заливке", () => {
  const tokens = read("packages/design-system/src/styles/tokens.css");
  const accent = tokens.match(/--pip-accent-signal:\s*(#[0-9a-f]{6})/i)?.[1];
  const ink = tokens.match(/--pip-ink-on-accent:\s*(#[0-9a-f]{6})/i)?.[1];
  const canvas = tokens.match(/--pip-canvas:\s*(#[0-9a-f]{6})/i)?.[1];
  assert.ok(accent && ink && canvas, "акцент, текст на нём и холст объявлены");

  assert.ok(contrast(ink, accent) >= 4.5, `текст на заливке даёт ${contrast(ink, accent).toFixed(2)}:1`);
  assert.ok(contrast(accent, canvas) >= 4.5, `заливка на холсте даёт ${contrast(accent, canvas).toFixed(2)}:1`);

  // Кремовый тон ушёл из интерфейса: он остаётся только в знаке и градиентах,
  // поэтому в подвале и в фокусе фисташка, а не масло.
  assert.doesNotMatch(source, /#f4e4b8/i, "в подвале нет кремового акцента");
});
