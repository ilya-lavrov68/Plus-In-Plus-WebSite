"use client";

/**
 * Полоса «Как мы работаем».
 *
 * Слева — четыре этапа строками, справа — изометрическая сцена студии: стол,
 * планшет, листы, светильник и полка с постерами. Сцена нарисована плотными
 * заливками без прозрачности: раньше на этом месте стояла полупрозрачная
 * схема станка, и детали просвечивали друг сквозь друга.
 *
 * Сцена статичная. Реакция на наведение осталась у строк: активный этап
 * получает акцентный номер и полный тон текста, соседние притушены. Так список
 * читается как оглавление процесса, а картинка не притворяется интерфейсом.
 */
import Image from "next/image";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface ProcessBandStep {
  title: string;
  body: string;
}

interface Props {
  steps: ProcessBandStep[];
  /** Куда положить сцену и её подпись. */
  figure: { src: string; alt: string };
  hint: string;
}

export function ProcessBand({ steps, figure, hint }: Props) {
  const [active, setActive] = React.useState(0);

  return (
    <div className="mt-12 grid items-start gap-10 lg:mt-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16">
      <ol className="flex flex-col">
        {steps.map((step, index) => {
          const selected = index === active;
          return (
            <li key={step.title} className="group">
              <div className="h-px w-full bg-white/12" aria-hidden="true" />
              <button
                type="button"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActive(index);
                }}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
                aria-current={selected ? "step" : undefined}
                className={cn(
                  "flex w-full flex-col gap-2 py-6 text-left transition-colors duration-[var(--pip-motion-hover)] md:py-7",
                  selected
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-white/80",
                )}
              >
                <span className="flex items-baseline gap-3">
                  <span
                    className={cn(
                      "text-[13px] font-semibold tabular-nums transition-colors",
                      selected ? "text-signal" : "text-white/35",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-xl font-medium tracking-tight md:text-2xl">
                    {step.title}
                  </span>
                </span>
                <span className="max-w-md pl-[1.9rem] text-sm leading-[1.7] md:text-base">
                  {step.body}
                </span>
              </button>
            </li>
          );
        })}
        <li aria-hidden="true">
          <div className="h-px w-full bg-white/12" />
        </li>
      </ol>

      <div className="lg:sticky lg:top-24">
        <figure className="pip-frame m-0">
          <div className="nested-radius relative isolate aspect-[11/6] overflow-hidden bg-[var(--pip-canvas)]">
            <Image
              src={figure.src}
              alt={figure.alt}
              width={1408}
              height={768}
              sizes="(min-width: 1024px) 620px, 100vw"
              className="h-full w-full object-cover"
            />
          </div>
        </figure>
        <p className="mt-3 text-xs leading-relaxed text-white/45">{hint}</p>
      </div>
    </div>
  );
}
