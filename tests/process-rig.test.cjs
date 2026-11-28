// Фигура «поверочный станок» в полосе процесса.
//
// Проверяем не картинку, а контракт: станок показывает столько этапов, сколько
// их в словаре, клиенту не уезжает геометрия, движение уважает
// prefers-reduced-motion, а палитра фигуры не тащит запрещённые приёмы.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.join(__dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");
const rig = (file) => read(path.join("components/figures/process-rig", file));

const ru = JSON.parse(read("messages/ru.json"));
const en = JSON.parse(read("messages/en.json"));

test("станок показывает ровно столько этапов, сколько их в словаре", () => {
  const blocks = Number(rig("model.ts").match(/export const BLOCKS = (\d+);/)?.[1]);
  assert.equal(blocks, 4, "у станка четыре плитки");
  for (const [locale, messages] of [["ru", ru], ["en", en]]) {
    assert.equal(
      messages.studio.process.length,
      blocks,
      `${locale}: этапов в словаре должно быть столько же, сколько плиток`,
    );
  }
});

test("подписи фигуры живут в словарях и не написаны в компоненте", () => {
  for (const [locale, messages] of [["ru", ru], ["en", en]]) {
    for (const key of ["processFigure", "processHint"]) {
      assert.equal(typeof messages.studio[key], "string", `${locale}: нет studio.${key}`);
      assert.ok(messages.studio[key].trim().length > 0, `${locale}: studio.${key} пустой`);
    }
  }
  for (const file of ["model.ts", "art.tsx", "figure.tsx", "view.ts", "geometry.ts", "needle.ts"]) {
    // Русский текст допустим в комментариях, но не в строковых литералах:
    // подписи приходят из `messages/*.json`, иначе EN-версия разъедется.
    const literal = rig(file)
      .split("\n")
      .filter((line) => !/^\s*(?:\/\/|\*|\/\*)/.test(line))
      .filter((line) => /["'`][^"'`]*[а-яА-ЯёЁ][^"'`]*["'`]/.test(line))
      .map((line) => line.trim());
    assert.deepEqual(literal, [], `${file}: русский текст в литералах — только из словаря`);
  }
});

test("геометрия остаётся на сервере, клиент получает готовые пути", () => {
  assert.doesNotMatch(
    rig("figure.tsx"),
    /^import[^;]*from\s+"(?:\.\.\/)*(?:iso-kit|needle|geometry|view|art)"/m,
    "figure.tsx: клиентская часть не должна тянуть геометрию в бандл",
  );
  assert.match(rig("figure.tsx"), /"use client"/, "figure.tsx — клиентский компонент");
  assert.match(rig("figure.tsx"), /asksForStillness/, "движение уважает reduced-motion");
  assert.match(rig("figure.tsx"), /role="img"/, "у сцены есть роль изображения");
  assert.match(rig("figure.tsx"), /aria-label=\{art\.label\}/, "подпись фигуры приходит пропом");
});

test("полоса процесса связывает этапы со станком", () => {
  const band = read("components/site/process-band.tsx");
  assert.match(band, /onPointerEnter/, "наведение на этап двигает каретку");
  assert.match(band, /onClick=\{\(\) => pick\(index\)\}/, "касание на телефоне тоже выбирает этап");
  assert.match(band, /prefers-reduced-motion: reduce/, "автопроход отключается при reduced-motion");
  assert.match(band, /data-readout/, "табло этапа выводится рядом со станком");
  assert.match(band, /ProcessRigFigure/, "фигура подключена к полосе");

  const section = read("components/site/process-section.tsx");
  assert.match(section, /ProcessBand/, "полоса собирается в секции процесса");
  assert.match(section, /processRigArt\(t\("processFigure"\)\)/, "подпись фигуры — из словаря");
  assert.match(section, /hint=\{t\("processHint"\)\}/, "подсказка — из словаря");
});

test("палитра фигуры не тащит тени, скругления и чужие цвета", () => {
  const css = read("components/iso/iso.css");
  assert.doesNotMatch(css, /box-shadow|text-shadow|drop-shadow/, "тени запрещены");
  assert.doesNotMatch(css, /border-radius:\s*(?!0\b)/, "скругления контейнеров запрещены");
  assert.match(css, /--anatomy-lit: var\(--pip-accent-signal/, "акцент — из палитры проекта");
  assert.match(read("components/iso/iso-kit.ts"), /outline:1px solid var\(--anatomy-mid\)/,
    "рамка карточки навыка заменена обводкой");

  // Компоненты фигуры не рисуют собственных подложек и рамок.
  const band = read("components/site/process-band.tsx");
  assert.doesNotMatch(band, /rounded-|shadow-|border-/, "полоса остаётся без рамок и теней");
});
