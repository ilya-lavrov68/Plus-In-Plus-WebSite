"use client";

import Link from "next/link";
import { ArrowUpRight, Newspaper } from "lucide-react";
import { useEffect, useState } from "react";

import { HazeSurface } from "@/components/ui/haze-surface";
import { cn } from "@/lib/utils";

/**
 * Плашка новостей в шапке.
 *
 * Правая часть мастер-шапки занята не кнопкой, а живой лентой: студия пишет
 * редко, и свежий материал должен попадаться на глаза сам, без похода в
 * «Журнал». Сниппеты листаются по таймеру, полоски внизу показывают, какой из
 * них сейчас на экране.
 *
 * Правила:
 *   • кнопки «стоп» нет — лента замирает, пока курсор или фокус на плашке;
 *   • при `prefers-reduced-motion` автолистание выключено полностью, остаётся
 *     первый материал и ручные ссылки-полоски;
 *   • фон — hazeglow в неподвижном режиме, поэтому плашка не спорит с шапкой.
 */
const DURATION = 7000;

export interface HeaderNewsPost {
  title: string;
  href: string;
  meta?: string;
}

export function HeaderNews({
  posts,
  label,
}: {
  posts: HeaderNewsPost[];
  /** Подпись раздела: «Журнал». */
  label: string;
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
  const post = posts[index % posts.length];
  const showProgress = autoplay && posts.length > 1;

  return (
    <div
      className="relative isolate hidden h-[3.25rem] w-[15rem] shrink-0 overflow-hidden rounded-2xl xl:block 2xl:w-[20rem]"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <HazeSurface preset="news" cell={4} hover={0.45} className="-z-10" />

      <Link
        href={post.href}
        className="flex h-full w-full cursor-pointer items-center gap-2.5 px-3 focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        aria-label={`${label}: ${post.title}`}
      >
        <span
          className="grid size-7 shrink-0 place-items-center rounded-full bg-white/15 text-white"
          aria-hidden="true"
        >
          <Newspaper className="size-3.5" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-[9px] font-medium tracking-[0.1em] text-white/65 uppercase">
            {label}
            {post.meta ? <span className="truncate normal-case tracking-normal text-white/50">· {post.meta}</span> : null}
          </span>
          <span className="mt-0.5 block truncate text-[12.5px] leading-tight text-white">
            {post.title}
          </span>
        </span>

        <ArrowUpRight className="size-3.5 shrink-0 text-white/60" aria-hidden="true" />
      </Link>

      <div className="pointer-events-auto absolute inset-x-3 bottom-1.5 flex items-center gap-1">
        {posts.map((item, itemIndex) => {
          const active = itemIndex === index % posts.length;
          return (
            <button
              key={item.href}
              type="button"
              aria-label={item.title}
              aria-current={active ? "true" : undefined}
              onClick={() => setIndex(itemIndex)}
              className={cn(
                "h-[3px] cursor-pointer overflow-hidden rounded-full transition-colors duration-200",
                "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active ? "flex-[2] bg-white/30" : "flex-1 bg-white/20 hover:bg-white/35",
              )}
            >
              {active && showProgress ? (
                <span
                  key={index}
                  className="block h-full w-full origin-left rounded-full bg-white"
                  style={{
                    animation: `header-news-progress ${DURATION}ms linear forwards`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                  onAnimationEnd={() => setIndex((value) => (value + 1) % posts.length)}
                />
              ) : active ? (
                <span className="block h-full w-full rounded-full bg-white/70" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
