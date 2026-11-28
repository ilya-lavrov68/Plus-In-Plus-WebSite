"use client";

/**
 * Полоса «Как мы работаем».
 *
 * Слева — четыре этапа строками без карточек, справа — поверочный станок.
 * Наведение (и касание на телефоне) на этап переводит каретку на его плитку,
 * стрелка индикатора встаёт на его сектор, табло повторяет номер. Пока
 * посетитель не вмешался, станок один раз спокойно проходит все этапы.
 */
import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProcessRigFigure, type RigArt } from "@/components/figures/process-rig/figure";
import { labelOf, readoutOf, shownCount } from "@/components/figures/process-rig/model";
import { cn } from "@/lib/utils";

export interface ProcessBandStep {
  title: string;
  body: string;
}

interface Props {
  steps: ProcessBandStep[];
  art: RigArt;
  allLabel: string;
  href: string;
  hint: string;
}

const TOUR_START = 1400;
const TOUR_DWELL = 1700;
const TOUR_STEP = 900;

export function ProcessBand({ steps, art, allLabel, href, hint }: Props) {
  const count = shownCount(Math.min(steps.length, art.travel.length));
  const [active, setActive] = React.useState(0);
  const [touched, setTouched] = React.useState(false);
  const root = React.useRef<HTMLDivElement | null>(null);

  const pick = React.useCallback((index: number) => {
    setTouched(true);
    setActive(Math.max(0, Math.min(count - 1, index)));
  }, [count]);

  // Один проход по этапам при первом появлении полосы в кадре.
  React.useEffect(() => {
    if (touched || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = root.current;
    if (!node) return;

    let timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1)?.isIntersecting) return;
        observer.disconnect();
        for (let step = 1; step <= count; step++) {
          const index = step % count;
          timers.push(
            window.setTimeout(
              () => setActive((current) => (current === (step + count - 1) % count ? index : current)),
              TOUR_START + (step - 1) * (TOUR_DWELL + TOUR_STEP),
            ),
          );
        }
      },
      { threshold: 0.45 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
    };
  }, [count, touched]);

  const shown = steps.slice(0, count);
  const current = shown[active];

  return (
    <div
      ref={root}
      className="mt-12 grid items-start gap-10 lg:mt-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16"
    >
      <ol className="flex flex-col">
        {shown.map((step, index) => {
          const selected = index === active;
          return (
            <li key={step.title} className="group">
              <div className="h-px w-full bg-white/12" aria-hidden="true" />
              <div
                role="presentation"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") pick(index);
                }}
                onClick={() => pick(index)}
                className={cn(
                  "-mx-3 grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 px-3 py-5 transition-colors duration-200",
                  selected ? "bg-white/[0.035] text-foreground" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "row-span-2 mt-1 font-mono text-xs tabular-nums transition-colors duration-200",
                    selected ? "text-foreground" : "text-muted-foreground/70",
                  )}
                >
                  {labelOf(index)}
                </span>
                <h3 className="text-lg font-medium tracking-tight">{step.title}</h3>
                <p className="max-w-sm text-sm leading-[1.7]">{step.body}</p>
              </div>
            </li>
          );
        })}
        <li aria-hidden="true">
          <div className="h-px w-full bg-white/12" />
        </li>
      </ol>

      <div className="lg:sticky lg:top-24">
        <ProcessRigFigure art={art} active={active} />
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
          <span data-readout="" className="text-foreground/80">
            {current ? readoutOf(active, current.title) : ""}
          </span>
          <span className="hidden md:inline">{hint}</span>
        </div>
        <div className="mt-8 flex">
          <Link
            href={href}
            className="inline-flex items-center gap-2 text-sm text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            {allLabel}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
