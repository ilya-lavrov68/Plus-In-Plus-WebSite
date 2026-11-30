"use client";

import Link from "next/link";
import { ArrowUpRight, Newspaper } from "lucide-react";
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
 *   • кнопки «стоп» нет — лента замирает, пока курсор или фокус на блоке;
 *   • при `prefers-reduced-motion` автолистание выключено, остаются ручные
 *     полоски;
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
  className,
}: {
  posts: HeaderNewsPost[];
  /** Подпись раздела: «Журнал». */
  label: string;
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
  const active = index % posts.length;
  const post = posts[active];
  const showProgress = autoplay && posts.length > 1;

  return (
    <aside
      aria-label={label}
      className={cn(
        "relative isolate hidden h-full min-h-[21rem] w-full overflow-hidden rounded-2xl xl:block",
        className,
      )}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <HazeSurface preset="news" cell={HAZEGLOW_CELL.section} hover={0.45} className="-z-10" />

      <Link
        href={post.href}
        className="flex h-full w-full flex-col focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        aria-label={`${label}: ${post.title}`}
      >
        {/* Обложка: 16:10, тот же пропорциональный шаг, что у карточек журнала. */}
        <span className="relative block aspect-[16/10] w-full overflow-hidden bg-white/[0.06]">
          {post.image ? (
            <img src={post.image} alt="" className="size-full object-cover" />
          ) : (
            <MediaPlaceholder className="size-full" />
          )}
        </span>

        <span className="flex min-w-0 flex-1 flex-col gap-2.5 p-5 pb-9">
          <span className="flex items-center gap-2 text-[10px] font-medium tracking-[0.12em] text-white/70 uppercase">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15 text-white">
              <Newspaper className="size-3" aria-hidden="true" />
            </span>
            {label}
            {post.meta ? (
              <span className="truncate normal-case tracking-normal text-white/55">· {post.meta}</span>
            ) : null}
          </span>

          <span className="text-[17px] leading-snug font-medium text-balance text-white">
            {post.title}
          </span>

          {post.excerpt ? (
            <span className="line-clamp-3 text-[13px] leading-relaxed text-white/65">
              {post.excerpt}
            </span>
          ) : null}

          <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-[12px] text-white/80">
            {label}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </span>
        </span>
      </Link>

      <div className="pointer-events-auto absolute inset-x-5 bottom-4 flex items-center gap-1">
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
                "h-[3px] cursor-pointer overflow-hidden rounded-full transition-colors duration-200",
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
                  onAnimationEnd={() => setIndex((value) => (value + 1) % posts.length)}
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
