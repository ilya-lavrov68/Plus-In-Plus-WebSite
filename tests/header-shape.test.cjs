"use strict";

// Силуэт шапки: геометрия морфа проверяется числами, а не регулярками по коду.
//
// Владелец (итерация 35): «нужно сделать морфинг canvas или что-то подобное».
// Морф держится на одном инварианте — закрытая и открытая формы собраны из
// одного списка команд SVG. Если он разойдётся, браузер не станет
// интерполировать фигуру и подменит её рывком, поэтому тест стережёт именно
// этот инвариант.

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const moduleUrl = pathToFileURL(path.join(__dirname, "..", "lib", "header-shape.ts")).href;

const shape = {
  width: 1430,
  height: 64,
  panelLeft: 55,
  panelRight: 1375,
  panelHeight: 360,
  bottomRadius: 16,
  filletRadius: 14,
};

const commands = (d) => (d.match(/[A-Z]/g) || []).join("");

test("силуэт шапки: закрытая и открытая формы — один список команд", async () => {
  const { headerShapePath, headerShapeRect, headerShapeClip, headerRectClip } = await import(moduleUrl);

  const open = headerShapePath(shape);
  const closed = headerShapeRect({ width: shape.width, height: shape.height });

  assert.equal(
    commands(open),
    commands(closed),
    "команды совпадают один в один — иначе браузер не интерполирует форму",
  );
  assert.equal(commands(open), "MHVHAVAHAVAHZ", "структура: шапка, два выгиба, два нижних скругления");

  // Открытая форма: выгибы вписаны в угол стыка, низ листа скруглён.
  // Оба выгиба — `sweep 0`: с `sweep 1` дуга выбирала второй центр и
  // заворачивалась крючком (владелец: «правый изгиб кривой»).
  assert.match(open, /H 1389 A 14 14 0 0 0 1375 78/, "правый выгиб идёт от кромки шапки к боку листа");
  assert.match(open, /A 14 14 0 0 0 41 64/, "левый выгиб — зеркало правого");
  assert.doesNotMatch(open, /A 14 14 0 0 1/, "у выгибов не бывает sweep 1");

  assert.match(open, /A 16 16 0 0 1 1359 424/, "правый нижний угол листа скруглён");
  assert.match(open, /A 16 16 0 0 1 55 408/, "левый нижний угол листа скруглён");
  assert.ok(open.endsWith("H 0 Z"), "обход замыкается на левой кромке шапки");

  // Закрытая форма вырождена: лист нулевой высоты, радиусы нулевые.
  assert.match(closed, /^M 0 0 H 1430 V 64 /, "в покое это полоса шапки");
  assert.doesNotMatch(closed, /A (1[1-9]|[2-9]\d)/, "радиусов в закрытой форме нет");
  assert.doesNotMatch(closed, /NaN|Infinity|undefined/, "в пути только числа");

  // CSS-значения оборачивают путь в path().
  assert.match(headerShapeClip(shape), /^path\("M 0 0 H 1430/);
  assert.match(headerRectClip({ width: 1430, height: 64 }), /^path\("M 0 0 H 1430 V 64/);
});

test("силуэт шапки: радиусы не выходят за лист", async () => {
  const { headerShapePath } = await import(moduleUrl);

  // Узкий лист: выгиб и скругление ужимаются до половины ширины, но путь
  // остаётся валидным — фигура не выворачивается.
  const narrow = headerShapePath({ ...shape, width: 200, panelLeft: 10, panelRight: 30 });
  assert.match(narrow, /A 10 10/, "выгиб ужат до половины ширины листа");
  assert.doesNotMatch(narrow, /NaN|Infinity/, "чисел вне диапазона нет");

  // Лист нулевой высоты — это снова полоса шапки.
  const flat = headerShapePath({ ...shape, panelHeight: 0, panelLeft: 0, panelRight: 1430, bottomRadius: 0 });
  assert.equal(commands(flat), "MHVHAVAHAVAHZ", "список команд тот же");
  assert.doesNotMatch(flat, /A 1[0-9]/, "скруглений в плоской форме нет");
});
