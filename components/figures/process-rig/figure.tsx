"use client";

/**
 * Клиентская часть станка: сцена и движение.
 *
 * Ничего не рисует само — получает готовые группы с сервера. Здесь только
 * каретка (перенос по x), стрелка (путь из набора) и спокойное сглаживание.
 * При `prefers-reduced-motion` фигура сразу встаёт в нужное положение.
 */
import * as React from "react";

import { asksForStillness } from "../../iso/react/live";

export interface RigArt {
  base: React.ReactNode;
  rail: React.ReactNode;
  box: React.ReactNode;
  blocks: React.ReactNode;
  carriage: React.ReactNode;
  hub: React.ReactNode;
  needles: string[];
  travel: number[];
  axis: [number, number];
  width: number;
  height: number;
  label: string;
}

const FOLLOW = 0.22;
const MOST_DT = 1 / 30;

interface Props {
  art: RigArt;
  active: number;
}

export function ProcessRigFigure({ art, active }: Props) {
  const group = React.useRef<SVGGElement | null>(null);
  const needle = React.useRef<SVGPathElement | null>(null);
  const angle = React.useRef(0);
  const slide = React.useRef(art.travel[0] ?? 0);
  const frame = React.useRef(0);
  const start = art.travel[0] ?? 0;

  const draw = React.useCallback(() => {
    const index = Math.max(0, Math.min(art.needles.length - 1, Math.round(angle.current)));
    const path = art.needles[index] ?? art.needles[0];
    if (path) needle.current?.setAttribute("d", path);
    group.current?.setAttribute(
      "transform",
      `translate(${(art.axis[0] * slide.current).toFixed(2)} ${(art.axis[1] * slide.current).toFixed(2)})`,
    );
  }, [art]);

  React.useEffect(() => {
    const wantAngle = active * 90;
    const wantSlide = art.travel[active] ?? 0;

    if (asksForStillness()) {
      angle.current = wantAngle;
      slide.current = wantSlide;
      draw();
      return;
    }

    cancelAnimationFrame(frame.current);
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, MOST_DT) : 1 / 60;
      last = now;
      const step = 1 - Math.exp(-dt / FOLLOW);
      angle.current += (wantAngle - angle.current) * step;
      slide.current += (wantSlide - slide.current) * step;
      const done = Math.abs(wantAngle - angle.current) < 0.08 && Math.abs(wantSlide - slide.current) < 0.02;
      if (done) {
        angle.current = wantAngle;
        slide.current = wantSlide;
      }
      draw();
      frame.current = done ? 0 : requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [active, art.travel, draw]);

  return (
    <div className="iso-figure">
      <svg
        className="iso-svg"
        viewBox={`0 0 ${art.width} ${art.height}`}
        role="img"
        aria-label={art.label}
        focusable="false"
      >
        {art.base}
        {art.rail}
        {art.box}
        {art.blocks}
        <g
          ref={group}
          transform={`translate(${art.axis[0] * start} ${art.axis[1] * start})`}
        >
          {art.carriage}
          <path ref={needle} className="iso-needle" d={art.needles[0]} />
          {art.hub}
        </g>
      </svg>
    </div>
  );
}
