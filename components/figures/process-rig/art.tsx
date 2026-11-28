/**
 * Серверная часть фигуры: статика собирается в JSX один раз.
 *
 * Клиенту передаются готовые элементы и числа (углы, ход каретки), поэтому в
 * браузерный бандл не попадает ни геометрия, ни kit.
 */
import { Dots, FaceText, Line, Solid, Wire } from "../../iso/react/draw";

import { BASE_ART, BLOCK_LIST, CARRIAGE_ART, RAIL_ART } from "./geometry";
import type { RigArt } from "./figure";
import { NEEDLE_PATHS } from "./needle";
import { BLOCK_CENTERS, EX, HEIGHT, WIDTH } from "./view";

const BASE = (
  <g key="base">
    <path className="iso-halo" d={BASE_ART.halo} />
    {BASE_ART.feet.map((parts, index) => (
      <g key={index}>
        {parts.map((paths, part) => (
          <Solid key={part} paths={paths} tone={part ? "mid" : "lo"} crease="faint" />
        ))}
      </g>
    ))}
    <Solid paths={BASE_ART.slab} tone="mid" crease="faint" />
    <Line d={BASE_ART.groove} tone="lo" />
    <Line d={BASE_ART.screwRings} tone="lo" />
    <Dots points={BASE_ART.screws} size={0.55} tone="mid" />
    <Line d={BASE_ART.rulerBase} tone="faint" />
    <Line d={BASE_ART.rulerMinor} tone="lo" />
    <Line d={BASE_ART.rulerMajor} tone="mid" />
    <Line d={BASE_ART.zero} tone="hi" />
    <Dots points={BASE_ART.zeroMarks} size={0.45} tone="mid" />
    <Solid paths={BASE_ART.plate} tone="lo" crease="none" />
    <Line d={BASE_ART.plateLine} tone="faint" />
    <Line d={BASE_ART.plateRule} tone="lo" />
    <Dots points={BASE_ART.plateScrews} size={0.45} tone="mid" />
  </g>
);

const RAIL = (
  <g key="rail">
    {RAIL_ART.feet.map((paths, index) => (
      <Solid key={index} paths={paths} tone="lo" crease="faint" />
    ))}
    <Dots points={RAIL_ART.footScrews} size={0.45} tone="mid" />
    {RAIL_ART.posts.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Line d={RAIL_ART.postSeams} tone="faint" />
    {RAIL_ART.postCaps.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Solid paths={RAIL_ART.rail} tone="mid" crease="faint" />
    <Line d={RAIL_ART.railRim} tone="faint" />
    <Line d={RAIL_ART.railRule} tone="faint" />
    <Line d={RAIL_ART.railTicks} tone="lo" />
    <Line d={RAIL_ART.railTickMajor} tone="mid" />
    {RAIL_ART.stops.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Dots points={RAIL_ART.stopScrews} size={0.4} tone="mid" />
  </g>
);

const BOX = (
  <g key="box">
    <Solid paths={RAIL_ART.box} tone="mid" crease="faint" />
    <Line d={RAIL_ART.boxLid} tone="faint" />
    <Solid paths={RAIL_ART.boxGland} tone="mid" crease="faint" />
    <Dots points={RAIL_ART.boxScrews} size={0.45} tone="mid" />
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
        <Dots points={block.corner} size={0.4} tone="lo" />
        <FaceText transform={block.label} size={7.2} tone="hi" anchor="start">
          {String(block.index + 1).padStart(2, "0")}
        </FaceText>
      </g>
    ))}
  </g>
);

const CARRIAGE = (
  <g key="carriage">
    <Solid paths={CARRIAGE_ART.slide} tone="mid" crease="faint" />
    <Line d={CARRIAGE_ART.slideSeams} tone="faint" />
    <Solid paths={CARRIAGE_ART.slideGib} tone="mid" crease="faint" />
    <Solid paths={CARRIAGE_ART.slideLock} tone="mid" crease="faint" />
    <Dots points={CARRIAGE_ART.slideLockDot} size={0.4} tone="mid" />
    <Solid paths={CARRIAGE_ART.probe} tone="mid" crease="none" />
    <Solid paths={CARRIAGE_ART.probeCollar} tone="mid" crease="faint" />
    <Line d={CARRIAGE_ART.probeRing} tone="faint" />
    <Solid paths={CARRIAGE_ART.probePad} tone="hi" crease="faint" />
    <Solid paths={CARRIAGE_ART.shelf} tone="mid" crease="faint" />
    <Line d={CARRIAGE_ART.shelfRib} tone="faint" />
    <Dots points={CARRIAGE_ART.shelfScrews} size={0.45} tone="mid" />
    <Solid paths={CARRIAGE_ART.body} tone="mid" crease="faint" />
    <Line d={CARRIAGE_ART.bodySeam} tone="faint" />
    {CARRIAGE_ART.bushes.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Dots points={CARRIAGE_ART.bodyScrews} size={0.4} tone="mid" />
    <Dots points={CARRIAGE_ART.bushScrews} size={0.4} tone="mid" />
    <Solid paths={CARRIAGE_ART.plate} tone="lo" crease="none" />
    <Solid paths={CARRIAGE_ART.wheel} tone="mid" crease="faint" />
    <Line d={CARRIAGE_ART.wheelKnurl} tone="lo" />
    <Solid paths={CARRIAGE_ART.wheelCap} tone="mid" crease="faint" />
    <Dots points={CARRIAGE_ART.wheelDot} size={0.5} tone="mid" />
    <Solid paths={CARRIAGE_ART.housing} tone="hi" crease="faint" />
    <Solid paths={CARRIAGE_ART.housingFlange} tone="mid" crease="faint" />
    <Line d={CARRIAGE_ART.housingSeam} tone="faint" />
    <Line d={CARRIAGE_ART.housingKnurl} tone="faint" />
    <Solid paths={CARRIAGE_ART.zeroScrew} tone="lo" crease="none" />
    {CARRIAGE_ART.jaws.map((paths, index) => (
      <Solid key={index} paths={paths} tone="mid" crease="faint" />
    ))}
    <Dots points={CARRIAGE_ART.jawScrews} size={0.4} tone="mid" />
    <Line d={CARRIAGE_ART.bezel} tone="lo" />
    <Line d={CARRIAGE_ART.face} tone="faint" />
    <Line d={CARRIAGE_ART.inner} tone="faint" />
    <Line d={CARRIAGE_ART.ticksMinor} tone="lo" />
    <Line d={CARRIAGE_ART.ticksMajor} tone="mid" />
    <Dots points={CARRIAGE_ART.sectorDots} size={0.5} tone="hi" />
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
