"use client";

import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/icons";
import { useState } from "react";

import { MediaPlaceholder } from "@/components/site/media-placeholder";
import type { ProductDemoLabels } from "@/components/site/product-demo";
import {
  WorkCover,
  WorkCoverMini,
  type WorkCoverScene,
} from "@/components/site/work-cover";
import { cn } from "@/lib/utils";

export interface WorkShowcaseItem {
  slug: string;
  title: string;
  discipline: string;
  year: string;
  summary: string;
  cover: string;
  coverAlt?: string;
  /** Кадр есть в `public/`: считается на сервере, клиент только рисует. */
  hasCover: boolean;
  /**
   * Макет вместо картинки: окно продукта, окно сайта или доска айдентики.
   * Пока фотографий кейсов нет, обложка — настоящий макет студии.
   */
  scene?: WorkCoverScene;
}

/**
 * «Работы» на главной — одна витрина вместо лестницы.
 *
 * Решение владельца: прежняя асимметричная сетка читалась как случайность —
 * одна карточка крупная, вторая мельче и ниже, третья вообще в стороне. Здесь
 * один спокойный кадр по центру и полоса миниатюр под ним: выбранная работа
 * показывается крупно, остальные доступны одним нажатием.
 *
 * Правила:
 *   • кадр не обрезается — показывается в собственных пропорциях;
 *   • переключение мгновенное, без карусели и автопрокрутки;
 *   • миниатюры — кнопки с `aria-pressed`, работают с клавиатуры;
 *   • подпись и ссылка всегда относятся к выбранной работе.
 */
export function WorkShowcase({
  items,
  openLabel,
  demoLabels,
  className,
}: {
  items: WorkShowcaseItem[];
  openLabel: string;
  /** Подписи окна продукта, если у кейса сцена «app». */
  demoLabels?: ProductDemoLabels;
  className?: string;
}) {
  /*
   * Витрина открывается на первой работе с готовым кадром: студия снимает
   * работы постепенно, и показывать пустой слот по умолчанию — плохое
   * приглашение. Если кадров нет ни у кого, остаётся первая работа.
   */
  const [activeIndex, setActiveIndex] = useState(() => {
    const withCover = items.findIndex((item) => item.hasCover);
    if (withCover >= 0) return withCover;
    // Кадров в `public/` ещё нет — открываем кейс с макетом: он тоже кадр.
    const withScene = items.findIndex((item) => Boolean(item.scene));
    return withScene >= 0 ? withScene : 0;
  });
  if (items.length === 0) return null;

  const active = items[Math.min(activeIndex, items.length - 1)];

  return (
    <div className={cn("mt-10 md:mt-14", className)}>
      <div className="mx-auto max-w-5xl">
        <Link
          href={`/work/${active.slug}`}
          className="group block overflow-hidden rounded-[var(--radius-xl)] bg-[var(--md-sys-color-surface-container-high)] transition-colors duration-[var(--pip-motion-hover)] hover:bg-[var(--md-sys-color-surface-container-highest)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <div className="relative overflow-hidden">
            {active.scene ? (
              // Макет держит собственные пропорции кадра: 16:10, без обрезки.
              <div className="relative aspect-[2/1] w-full">
                <WorkCover scene={active.scene} labels={demoLabels} />
              </div>
            ) : active.hasCover ? (
              <img
                src={active.cover}
                alt={active.coverAlt ?? ""}
                loading="lazy"
                decoding="async"
                className="h-auto w-full"
              />
            ) : (
              <MediaPlaceholder className="aspect-[16/10]" />
            )}
          </div>

          <div className="flex flex-col gap-3 p-5 md:flex-row md:items-end md:justify-between md:gap-8 md:p-6">
            <div className="min-w-0">
              <p className="type-label flex flex-wrap items-center gap-x-3 text-[var(--md-sys-color-on-surface-variant)]">
                <span>{active.discipline}</span>
                <span className="normal-case tracking-normal">
                  {active.year}
                </span>
              </p>
              <h3 className="type-title mt-2 text-balance underline-offset-4 group-hover:underline">
                {active.title}
              </h3>
              <p className="type-body mt-2 max-w-xl text-sm text-muted-foreground md:text-[0.9375rem]">
                {active.summary}
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-foreground">
              {openLabel}
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 text-muted-foreground transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
              />
            </span>
          </div>
        </Link>

        {items.length > 1 ? (
          /*
           * Ряд миниатюр прокручивается вбок: справа тускнеет край, чтобы
           * обрезанная подпись читалась как «дальше есть ещё», а не как брак.
           */
          <ul className="mt-4 flex snap-x gap-2 overflow-x-auto pb-1 [mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)] [scrollbar-width:none] md:[mask-image:none] [&::-webkit-scrollbar]:hidden">
            {items.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <li key={item.slug} className="shrink-0 snap-start">
                  <button
                    type="button"
                    aria-pressed={isActive}
                    aria-label={item.title}
                    onClick={() => setActiveIndex(index)}
                    className={cn(
                      "group/thumb flex w-[8.5rem] flex-col gap-2 rounded-[var(--radius-md)] p-1.5 text-left transition-colors duration-[var(--pip-motion-hover)] md:w-[10rem]",
                      "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      // Выбранная миниатюра отличается тоном, а не обводкой:
                      // состояние читается заливкой, как во всей системе.
                      isActive ? "bg-white/[0.09]" : "hover:bg-white/[0.05]",
                    )}
                  >
                    <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-sm)] bg-white/[0.04]">
                      {item.scene ? (
                        <WorkCoverMini scene={item.scene} />
                      ) : item.hasCover ? (
                        <img
                          src={item.cover}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="size-full object-cover"
                        />
                      ) : (
                        <MediaPlaceholder className="size-full" />
                      )}
                    </span>
                    <span
                      className={cn(
                        "line-clamp-2 text-[12px] leading-snug transition-colors",
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground group-hover/thumb:text-foreground/90",
                      )}
                    >
                      {item.title}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
