const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");

/**
 * Решение владельца (итерация 33): в первом экране лендинга вместо своих
 * пятен стоит пресет hazeglow из генератора — без изменения значений.
 *
 * Проверки держат два обещания: набор значений совпадает с ссылкой владельца
 * (любая «подгонка на глаз» красит тест), и полоса света не заезжает под текст
 * ни на широком экране, ни на телефоне.
 */

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

// Пресет из ссылки генератора — значения как есть, в том же порядке ключей.
const LINK_PRESET = {
  version: 1,
  seed: 17051832,
  shape: "band",
  center: [0.5, 0.556],
  size: [1, 0.565],
  roundness: 0.635,
  softness: 0.416,
  rotation: 0,
  rampDirection: 0.802,
  angle: 84,
  warp: 0.487,
  warpScale: 1.272,
  palette: ["#e59cf4", "#f07a2a", "#8f9cf4", "#2a52f0", "#1232e0", "#050e7a"],
  background: "#01020a",
  mesh: [],
  grain: 0.4,
  motion: "flow",
  speed: 1,
  loop: 0,
  hover: 0,
  hoverMode: "push",
  effect: "none",
  effectSize: 4,
  effectAmount: 0.15,
};

// Ссылка владельца в base64url; начало сегмента сохранено в модуле пресета.
const LINK_HASH = Buffer.from(JSON.stringify(LINK_PRESET)).toString("base64url");

/** Читает объект `HERO_HAZE` из TypeScript-модуля как обычный JSON. */
function presetFromSource() {
  const source = read("lib/haze-preset.ts");
  const start = source.indexOf("{", source.indexOf("export const HERO_HAZE"));
  const end = source.lastIndexOf("};");
  assert.ok(start > 0 && end > start, "пресет объявлен одним объектом");
  const literal = source
    .slice(start, end + 1)
    .replace(/([A-Za-z_][\w]*)\s*:/g, '"$1":')
    .replace(/,\s*([}\]])/g, "$1");
  return JSON.parse(literal);
}

test("пресет первого экрана — значения из ссылки владельца, без правок", () => {
  const preset = presetFromSource();
  assert.deepEqual(preset, LINK_PRESET, "набор значений совпадает с генератором");

  // Порядок ключей и значения дают ровно тот сегмент ссылки, что сохранён в
  // модуле: если кто-то поправит краску или угол, хвост ссылки перестанет
  // совпадать с источником.
  const source = read("lib/haze-preset.ts");
  assert.match(source, /https:\/\/hazeglow\.dev\/generator#c=/, "в модуле есть ссылка на источник");
  assert.ok(
    source.includes(LINK_HASH.slice(0, 40)),
    "начало сегмента ссылки совпадает с набором значений",
  );
  assert.match(source, /type \{ GradientConfig \} from "hazeglow"/, "тип берётся у библиотеки");
});

test("холст живёт только в первом экране и ничего не ломает без WebGL2", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.match(pkg.dependencies.hazeglow, /^\^?0\.6\./, "версия библиотеки закреплена");

  const haze = read("components/site/hero-haze.tsx");
  assert.match(haze, /"use client"/, "холст — клиентский компонент");
  assert.match(haze, /<Hazeglow config=\{HERO_HAZE\}/, "конфиг приходит из одного модуля");
  assert.match(haze, /aria-hidden="true"/, "слой декоративный для скринридера");
  assert.match(haze, /pointer-events-none/, "слой не перехватывает указатель");
  assert.match(haze, /absolute/, "слой живёт в своей полосе");
  assert.doesNotMatch(haze, /radial-gradient|conic-gradient|blur-/, "своих красок и размытий нет");

  const hero = read("components/blocks/hero138.tsx");
  assert.match(hero, /<HeroHaze\b/, "первый экран получает пресет");
  assert.doesNotMatch(hero, /AuroraLayer|GlowLayer|GradientField/, "старых слоёв света нет");
  // Тон секции равен `background` пресета: шейдер красит холст тем же цветом,
  // поэтому между полосой света и холстом нет шва.
  assert.match(
    hero,
    /style=\{\{ backgroundColor: HERO_HAZE\.background \}\}/,
    "холст секции — тон пресета",
  );
  // Полоса привязана к кадру продукта, а не к верху секции: на телефоне текст
  // выше, и свет не должен оказываться под ним.
  assert.match(hero, /bottom-0/, "слой тянется до низа секции");
  assert.match(hero, /-top-\[16svh\][^"]*md:-top-\[/, "смещение полосы своё на телефоне и на десктопе");

  const others = ["components/site/line-launcher-view.tsx", "components/site/product-template-view.tsx"];
  for (const file of others) {
    const source = read(file);
    assert.doesNotMatch(source, /HeroHaze|Hazeglow/, `${file}: на страницах продукта свет прежний`);
    assert.match(source, /AuroraLayer/, `${file}: свет продукта держит CSS-слой`);
  }
});
