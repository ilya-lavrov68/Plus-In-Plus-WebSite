/**
 * Набор иконок интерфейса.
 *
 * Владелец попросил один язык знаков: Solar Bold — заливка, один цвет.
 * Соцсети — MingCute в двух тонах: контур основным цветом и заливка тем же
 * цветом на 35 %. Тест держит три вещи: ни одного чужого набора в разметке,
 * единый источник знаков и двухцветность соцсетей.
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(relative, acc);
    else if (/\.(tsx|ts)$/.test(entry.name)) acc.push(relative);
  }
  return acc;
}

const sources = [...walk("components"), ...walk("app"), ...walk("lib")];

test("в разметке нет второго набора иконок", () => {
  const offenders = sources.filter((file) => /from\s+["']lucide-react["']/.test(fs.readFileSync(path.join(root, file), "utf8")));
  assert.deepEqual(offenders, [], "иконки должны приходить из components/ui/icons");

  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.dependencies?.["lucide-react"], undefined, "lucide-react больше не зависимость");
  assert.ok(pkg.devDependencies?.["@iconify-json/solar"], "набор Solar подключён для генератора");
  assert.ok(pkg.devDependencies?.["@iconify-json/mingcute"], "набор MingCute подключён для генератора");
});

test("иконки интерфейса — Solar Bold: заливка и один цвет", () => {
  const icons = fs.readFileSync(path.join(root, "components/ui/icons.tsx"), "utf8");

  assert.match(icons, /Solar Bold/, "файл называет источник знаков");
  assert.match(icons, /viewBox="0 0 24 24"/, "сетка 24");
  assert.match(icons, /dangerouslySetInnerHTML/, "знак приходит телом из пакета, а не переписан руками");
  // Знак Solar Bold — это путь с заливкой в текущий цвет, без обводки.
  assert.match(icons, /fill=\\?"currentColor\\?"/, "заливка наследует цвет текста");
  assert.doesNotMatch(icons, /stroke="currentColor"/, "обводок в этом наборе нет");

  for (const name of ["ArrowRight", "Check", "Search", "X", "ShoppingCart", "Settings"]) {
    assert.match(icons, new RegExp(`export const ${name} =`), `нет экспорта ${name}`);
  }
});

test("соцсети — MingCute в двух тонах", () => {
  const social = fs.readFileSync(path.join(root, "components/ui/social-icons.tsx"), "utf8");

  assert.match(social, /MingCute/, "файл называет источник знаков");
  assert.match(social, /const FILL_OPACITY = 0\.35/, "второй тон — 35 % прозрачности");
  assert.match(social, /opacity=\{FILL_OPACITY\}/, "заливка рисуется приглушённым слоем");
  assert.match(social, /dangerouslySetInnerHTML=\{\{ __html: layers\.fill \}\}/, "слой заливки");
  assert.match(social, /dangerouslySetInnerHTML=\{\{ __html: layers\.line \}\}/, "слой контура");
  for (const brand of ["vk", "telegram", "youtube", "discord"]) {
    assert.match(social, new RegExp(`${brand}: \\{`), `нет бренда ${brand}`);
  }
});

test("подвал показывает бренд соцсети, а не одну подпись", () => {
  const footer = fs.readFileSync(path.join(root, "components/site/footer.tsx"), "utf8");
  const siteFooter = fs.readFileSync(path.join(root, "components/site/site-footer.tsx"), "utf8");

  // Подвал больше не перечисляет бренды руками: он передаёт ссылки из
  // настроек, а бренд и иконка выводятся из домена (lib/social-links.ts).
  assert.match(footer, /buildSocialEntries\(/, "бренд определяется по ссылке");
  for (const key of ["settings.vkUrl", "settings.telegramUrl", "settings.youtubeUrl"]) {
    assert.ok(footer.includes(key), `в подвале нет ${key}`);
  }
  assert.doesNotMatch(
    footer,
    /https:\/\/(vk\.com|t\.me|www\.youtube\.com)/,
    "фолбэк-ссылки в подвале не живут",
  );
  assert.match(
    siteFooter,
    /<SocialIcon[\s\S]{0,120}brand=\{item\.brand\}/,
    "иконка рисуется по бренду",
  );
  assert.match(siteFooter, /aria-label=\{item\.name\}/, "имя сети читает ссылка, знак декоративен");
  assert.match(siteFooter, /aria-hidden="true"/, "иконка скрыта от скринридера");
});
