"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Newspaper } from "lucide-react";
import { useEffect, useState } from "react";

import { MediaPlaceholder } from "@/components/site/media-placeholder";
import { HazeSurface } from "@/components/ui/haze-surface";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { cn } from "@/lib/utils";

/**
 * Новостной сниппет в открытой шапке.
 *
 * Правая часть mega menu — не украшение, а живая лента журнала: студия пишет
 * редко, и свежий материал должен попадаться на глаза прямо в навигации.
 * Блок занимает всю высоту открытой панели: обложка сверху, под ней метка,
 * заголовок и тизер, внизу — полоски-таймер.
 *
 * Правила (решение владельца):
 *   • таймер обязателен: материал меняется сам раз в 7 секунд;
 *   • клик по крайней левой трети плашки — предыдущий материал, по крайней
 *     правой — следующий, не дожидаясь таймера; после ручного переключения
 *     отсчёт начинается заново. Средняя треть — под текст и ссылку;
 *   • кнопки «стоп» нет — лента замирает, пока курсор или фокус на блоке;
 *   • при `prefers-reduced-motion` автолистание выключено, остаются ручные
 *     полоски и крайние зоны;
 *   • фон — hazeglow в неподвижном режиме и в стандартной клетке 4 px.
 */
const DURATION = 7000;

export interface HeaderNewsPost {
  title: string;
  href: string;
  image?: string;
  /** Дата или категория: короткая строка рядом с подписью раздела. */
  meta?: string;
  /** Тизер материала: одна-две строки под заголовком. */
  excerpt?: string;
}

export function HeaderNews({
  posts,
  label,
  readLabel = "Read",
  prevLabel = "Previous article",
  nextLabel = "Next article",
  className,
}: {
  posts: HeaderNewsPost[];
  /** Подпись раздела: «Журнал». */
  label: string;
  /** Подпись ссылки под тизером — из словаря интерфейса. */
  readLabel?: string;
  /** Подсказки зон перелистывания — тоже из словаря, чтобы шапка не мешала языки. */
  prevLabel?: string;
  nextLabel?: string;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [autoplay, setAutoplay] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAutoplay(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  if (posts.length === 0) return null;
  const count = posts.length;
  const active = index % count;
  const post = posts[active];
  const showProgress = autoplay && count > 1;

  // Ручное переключение сбрасывает отсчёт: полоска прогресса стартует заново,
  // потому что анимация привязана к номеру материала.
  const go = (step: number) => setIndex((value) => (value + step + count) % count);

  return (
    <aside
      aria-label={label}
      className={cn(
        "group/news relative isolate hidden h-full min-h-[22rem] w-full flex-col overflow-hidden rounded-2xl xl:flex",
        className,
      )}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <HazeSurface preset="news" cell={HAZEGLOW_CELL.section} hover={0.45} className="-z-10" />

      {/* Обложка: 16:10, тот же пропорциональный шаг, что у карточек журнала. */}
      <span className="relative block aspect-[16/10] w-full overflow-hidden bg-white/[0.06]">
        {post.image ? (
          <img src={post.image} alt="" className="size-full object-cover" />
        ) : (
          <MediaPlaceholder className="size-full" />
        )}
      </span>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 overflow-hidden p-5 pb-3">
        <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.12em] text-white/70 uppercase">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15 text-white">
            <Newspaper className="size-3" aria-hidden="true" />
          </span>
          {label}
          {post.meta ? (
            <span className="truncate normal-case tracking-normal text-white/55">· {post.meta}</span>
          ) : null}
        </div>

        <p className="text-[17px] leading-snug font-medium text-balance text-white">
          {post.title}
        </p>

        {post.excerpt ? (
          <p className="line-clamp-3 text-[13px] leading-relaxed text-white/65">
            {post.excerpt}
          </p>
        ) : null}
      </div>

      {/*
        Крайние трети плашки — зоны перелистывания. Узкие полосы у кромок, а не
        половина карточки: середина остаётся под текст и ссылку чтения, так
        что случайный клик по содержанию не листает ленту.
      */}
      <button
        type="button"
        aria-label={`${label}: ${prevLabel}`}
        onClick={() => go(-1)}
        className="absolute top-0 bottom-[4.75rem] left-0 w-1/3 cursor-w-resize focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <ChevronLeft
          aria-hidden="true"
          className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/0 transition-colors duration-[var(--pip-motion-hover)] group-hover/news:text-white/70"
        />
      </button>
      <button
        type="button"
        aria-label={`${label}: ${nextLabel}`}
        onClick={() => go(1)}
        className="absolute top-0 right-0 bottom-[4.75rem] w-1/3 cursor-e-resize focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <ChevronRight
          aria-hidden="true"
          className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-white/0 transition-colors duration-[var(--pip-motion-hover)] group-hover/news:text-white/70"
        />
      </button>

      <div className="relative z-10 flex items-center justify-between gap-3 px-5">
        <Link
          href={post.href}
          className="inline-flex w-fit items-center gap-1.5 text-[12px] text-white/80 transition-colors hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label={`${label}: ${post.title}`}
        >
          {readLabel}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="relative z-10 mt-2.5 flex items-center gap-1 px-5 pb-4">
        {posts.map((item, itemIndex) => {
          const isActive = itemIndex === active;
          return (
            <button
              key={item.href}
              type="button"
              aria-label={item.title}
              aria-current={isActive ? "true" : undefined}
              onClick={() => setIndex(itemIndex)}
              className={cn(
                "h-[3px] cursor-pointer overflow-hidden rounded-full transition-colors duration-[var(--pip-motion-hover)]",
                "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                isActive ? "flex-[2] bg-white/30" : "flex-1 bg-white/20 hover:bg-white/35",
              )}
            >
              {isActive && showProgress ? (
                <span
                  key={index}
                  className="block h-full w-full origin-left rounded-full bg-white"
                  style={{
                    animation: `header-news-progress ${DURATION}ms linear forwards`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                  onAnimationEnd={() => setIndex((value) => (value + 1) % count)}
                />
              ) : isActive ? (
                <span className="block h-full w-full rounded-full bg-white/70" />
              ) : null}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
