"use client";

/**
 * Полоса «Как мы работаем» — sticky-сценарий.
 *
 * Слева идут четыре этапа, справа липнет артефакт активного этапа: лист
 * брифа, три направления концепта, макет страницы, папка исходников. Сцена не
 * украшает полосу — она показывает, что клиент получает на каждом шаге.
 *
 * Активный этап выбирается тремя способами: наведением, фокусом с клавиатуры
 * и прокруткой — наблюдатель отмечает этап, который сейчас в середине экрана.
 * Поэтому сценарий работает и мышью, и с клавиатуры, и без наведения вовсе.
 */
import * as React from "react";

import {
  ProcessArtifact,
  processArtifactKind,
} from "@/components/site/process-artifact";
import { cn } from "@/lib/utils";

export interface ProcessBandStep {
  title: string;
  body: string;
}

interface Props {
  steps: ProcessBandStep[];
  /** Подпись под сценой: что именно видно справа. */
  hint: string;
}

export function ProcessBand({ steps, hint }: Props) {
  const [active, setActive] = React.useState(0);
  const [hovered, setHovered] = React.useState<number | null>(null);
  const itemRefs = React.useRef<(HTMLLIElement | null)[]>([]);
  /*
   * Прокрутка не должна отменять выбор человека: после наведения, фокуса или
   * клика наблюдатель молчит пару секунд, иначе он тут же возвращает этап,
   * который сейчас в середине экрана.
   */
  const manualUntil = React.useRef(0);
  const hold = () => {
    manualUntil.current = Date.now() + 2500;
  };

  // Прокрутка ведёт сценарий: активен этап, который сейчас в середине экрана.
  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < manualUntil.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const index = itemRefs.current.indexOf(visible.target as HTMLLIElement);
        if (index >= 0) setActive(index);
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.2, 0.5, 0.9] },
    );
    for (const node of itemRefs.current) if (node) observer.observe(node);
    return () => observer.disconnect();
  }, [steps.length]);

  const shown = hovered ?? active;
  const step = steps[Math.min(shown, steps.length - 1)];

  return (
    <div className="mt-12 grid items-start gap-10 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
      <ol className="flex flex-col">
        {steps.map((item, index) => {
          const selected = index === shown;
          return (
            <li
              key={item.title}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              className="group"
            >
              <div className="h-px w-full bg-white/12" aria-hidden="true" />
              <button
                type="button"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    hold();
                    setHovered(index);
                  }
                }}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => {
                  hold();
                  setHovered(index);
                }}
                onBlur={() => setHovered(null)}
                onClick={() => {
                  hold();
                  setActive(index);
                }}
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
                    {item.title}
                  </span>
                </span>
                <span className="max-w-md pl-[1.9rem] text-sm leading-[1.7] md:text-base">
                  {item.body}
                </span>

                {/*
                  На телефоне сцена не липнет: артефакт идёт внутри своего
                  этапа, чтобы его было видно без прокрутки туда-обратно.
                */}
                <span className="mt-3 block lg:hidden">
                  <span className="pip-frame block">
                    <span className="nested-radius relative isolate block aspect-[4/3] overflow-hidden bg-[var(--pip-canvas)]">
                      <ProcessArtifact
                        kind={processArtifactKind(index)}
                        title={item.title}
                      />
                    </span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        <li aria-hidden="true">
          <div className="h-px w-full bg-white/12" />
        </li>
      </ol>

      <div className="hidden lg:sticky lg:top-24 lg:block">
        <figure className="pip-frame m-0">
          <div className="nested-radius relative isolate aspect-[4/3] overflow-hidden bg-[var(--pip-canvas)]">
            <ProcessArtifact
              kind={processArtifactKind(shown)}
              title={step?.title}
            />
          </div>
        </figure>
        <p className="mt-3 text-xs leading-relaxed text-white/45">{hint}</p>
      </div>
    </div>
  );
}
