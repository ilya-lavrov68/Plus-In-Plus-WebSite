/**
 * Серверная часть фигуры: статика собирается в JSX один раз.
 *
 * Клиенту передаются готовые элементы и числа (углы, ход каретки), поэтому в
 * браузерный бандл не попадает ни геометрия, ни kit.
 */
import { Line, Solid, Wire } from "../../iso/react/draw";

import { BASE_ART, BLOCK_LIST, CARRIAGE_ART, RAIL_ART } from "./geometry";
import type { RigArt } from "./figure";
import { NEEDLE_PATHS } from "./needle";
import { BLOCK_CENTERS, EX, HEIGHT, WIDTH } from "./view";

/*
 * Станок намеренно упрощён: ни тени под основанием, ни винтов, ни рисок
 * линейки. Осталось то, что читается как схема — плита, стойки, балка,
 * каретка с индикатором и четыре плитки этапов без номеров.
 */
const BASE = (
  <g key="base">
    <Solid paths={BASE_ART.slab} tone="mid" crease="faint" />
    <Solid paths={BASE_ART.plate} tone="lo" crease="none" />
    <Line d={BASE_ART.groove} tone="lo" />
  </g>
);

const RAIL = (
  <g key="rail">
    {RAIL_ART.posts.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    {RAIL_ART.postCaps.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Solid paths={RAIL_ART.rail} tone="mid" crease="faint" />
    {RAIL_ART.stops.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
  </g>
);

const BOX = (
  <g key="box">
    <Solid paths={RAIL_ART.box} tone="mid" crease="faint" />
    <Solid paths={RAIL_ART.boxGland} tone="mid" crease="faint" />
    <Wire from={RAIL_ART.cable[0]!} via={[RAIL_ART.cable[1]!]} to={RAIL_ART.cable[2]!} tone="lo" ends="both" />
  </g>
);

const BLOCKS = (
  <g key="blocks">
    {BLOCK_LIST.map((block) => (
      <g key={block.index}>
        <Solid paths={block.body} tone="mid" crease="faint" />
        <Line d={block.inset} tone="faint" />
        <Line d={block.edge} tone="lo" />
      </g>
    ))}
  </g>
);

const CARRIAGE = (
  <g key="carriage">
    <Solid paths={CARRIAGE_ART.slide} tone="mid" crease="faint" />
    <Solid paths={CARRIAGE_ART.slideGib} tone="mid" crease="faint" />
    <Solid paths={CARRIAGE_ART.probe} tone="mid" crease="none" />
    <Solid paths={CARRIAGE_ART.probePad} tone="hi" crease="faint" />
    <Solid paths={CARRIAGE_ART.shelf} tone="mid" crease="faint" />
    <Solid paths={CARRIAGE_ART.body} tone="mid" crease="faint" />
    {CARRIAGE_ART.bushes.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Solid paths={CARRIAGE_ART.wheel} tone="mid" crease="faint" />
    <Solid paths={CARRIAGE_ART.wheelCap} tone="mid" crease="faint" />
    <Solid paths={CARRIAGE_ART.housing} tone="hi" crease="faint" />
    <Solid paths={CARRIAGE_ART.housingFlange} tone="mid" crease="faint" />
    {CARRIAGE_ART.jaws.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Line d={CARRIAGE_ART.bezel} tone="lo" />
    <Wire from={CARRIAGE_ART.cable[0]!} via={[CARRIAGE_ART.cable[1]!]} to={CARRIAGE_ART.cable[2]!} tone="lo" ends="both" size={1} />
  </g>
);

const HUB = (
  <g key="hub">
    <Solid paths={CARRIAGE_ART.hub} tone="hi" crease="faint" />
  </g>
);

function buildArt(label: string): RigArt {
  return {
    base: BASE,
    rail: RAIL,
    box: BOX,
    blocks: BLOCKS,
    carriage: CARRIAGE,
    hub: HUB,
    needles: NEEDLE_PATHS,
    travel: BLOCK_CENTERS,
    axis: EX,
    width: WIDTH,
    height: HEIGHT,
    label,
  };
}

/** Собранная фигура для клиентской части: элементы и числа, без геометрии. */
export function processRigArt(label: string): RigArt {
  return buildArt(label);
}
