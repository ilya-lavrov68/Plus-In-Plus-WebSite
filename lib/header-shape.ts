/**
 * Силуэт шапки: одна фигура, которая морфится.
 *
 * Владелец (итерация 35): «нужно сделать морфинг canvas или что-то подобное,
 * просто иначе выглядит как наложение объектов друг на друга». Поэтому шапка и
 * лист меню — не два прямоугольника и не прямоугольник с приставленными
 * наплывами, а один силуэт: полоса шапки, вогнутые выгибы по бокам и лист,
 * вписанный в ширину сетки.
 *
 * Обе формы (закрытая и открытая) собираются из одного набора команд: M, H, V,
 * три пары A/V/H — дуги выгибов, нижние скругления и ещё пара служебных дуг.
 * В закрытой форме все радиусы и отступы равны нулю, поэтому дуги вырождаются в
 * прямые, а лист схлопывается в кромку шапки. Список команд совпадает один в
 * один — значит браузер интерполирует формы, а не подменяет одну другой.
 */

export type HeaderShape = {
  /** Ширина окна: у шапки она всегда во всю ширину. */
  width: number;
  /** Высота строки шапки (4rem). */
  height: number;
  /** Левый край листа — по левому краю сетки контента. */
  panelLeft: number;
  /** Правый край листа. */
  panelRight: number;
  /** Высота листа; в закрытой форме — 0. */
  panelHeight: number;
  /** Скругление нижних углов листа. */
  bottomRadius: number;
  /** Радиус выгиба на стыке: дуга вписана в угол между шапкой и листом. */
  filletRadius: number;
};

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Открытая форма: полоса шапки, выгибы и лист.
 *
 * Обход по часовой стрелке: верхняя кромка → правый бок шапки → правый выгиб →
 * правый бок листа → нижнее скругление → низ листа → левое скругление → левый
 * бок листа → левый выгиб → кромка шапки.
 *
 * Выгибы — зеркальные дуги с одним и тем же `sweep 0`: у левого и правого угла
 * центр дуги лежит на одной горизонтали с низом шапки, поэтому кромка из шапки
 * перетекает в бок листа без ступеньки. У нижних скруглений наоборот `sweep 1`:
 * там дуга выгнута наружу.
 */
export function headerShapePath(shape: HeaderShape): string {
  const { width, height, panelLeft, panelRight, panelHeight, bottomRadius, filletRadius } = shape;
  const bottom = height + panelHeight;
  /*
   * Нулевая высота листа — это закрытая шапка: радиусы обнуляются, иначе дуги
   * выгнулись бы ниже кромки шапки, хотя листа нет.
   */
  const active = panelHeight > 0;
  const fillet = active ? Math.max(0, Math.min(filletRadius, (panelRight - panelLeft) / 2)) : 0;
  const corner = active
    ? Math.max(0, Math.min(bottomRadius, (panelRight - panelLeft) / 2, panelHeight / 2))
    : 0;
  return [
    `M 0 0`,
    `H ${round(width)}`,
    `V ${round(height)}`,
    `H ${round(panelRight + fillet)}`,
    /*
     * Правый выгиб идёт против часовой (`sweep 0`) — как и левый. С `sweep 1`
     * дуга выбирала второй из двух возможных центров и заворачивалась крючком:
     * на кромке появлялась ступенька вместо перетекания.
     */
    `A ${round(fillet)} ${round(fillet)} 0 0 0 ${round(panelRight)} ${round(height + fillet)}`,
    `V ${round(bottom - corner)}`,
    `A ${round(corner)} ${round(corner)} 0 0 1 ${round(panelRight - corner)} ${round(bottom)}`,
    `H ${round(panelLeft + corner)}`,
    `A ${round(corner)} ${round(corner)} 0 0 1 ${round(panelLeft)} ${round(bottom - corner)}`,
    `V ${round(height + fillet)}`,
    `A ${round(fillet)} ${round(fillet)} 0 0 0 ${round(panelLeft - fillet)} ${round(height)}`,
    `H 0`,
    `Z`,
  ].join(" ");
}

/**
 * Закрытая форма — тот же список команд, но вырожденный: лист нулевой высоты,
 * выгибы и скругления нулевого радиуса. Геометрия совпадает с открытой в
 * каждой точке, поэтому переход читается как рост одной фигуры.
 */
export function headerShapeRect(shape: Pick<HeaderShape, "width" | "height">): string {
  const { width, height } = shape;
  return [
    `M 0 0`,
    `H ${round(width)}`,
    `V ${round(height)}`,
    `H ${round(width)}`,
    `A 0 0 0 0 0 ${round(width)} ${round(height)}`,
    `V ${round(height)}`,
    `A 0 0 0 0 1 ${round(width)} ${round(height)}`,
    `H 0`,
    `A 0 0 0 0 1 ${round(width)} ${round(height)}`,
    `V ${round(height)}`,
    `A 0 0 0 0 0 0 ${round(height)}`,
    `H 0`,
    `Z`,
  ].join(" ");
}

/** CSS-значение для `clip-path` из набора чисел. */
export function headerShapeClip(shape: HeaderShape): string {
  return `path("${headerShapePath(shape)}")`;
}

/** CSS-значение закрытого силуэта: одна полоса шапки. */
export function headerRectClip(shape: Pick<HeaderShape, "width" | "height">): string {
  return `path("${headerShapeRect(shape)}")`;
}
