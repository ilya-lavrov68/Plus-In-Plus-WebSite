"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { MediaPlaceholder } from "@/components/site/media-placeholder";
import { cn } from "@/lib/utils";

/**
 * Журнал в открытой шапке.
 *
 * Решение владельца: прежний сниппет был «вырвиглазным» — анимированное поле
 * под текстом, автолистание, полоски-таймер. Референс — спокойные продуктовые
 * сайты (Liner): тихая карточка, где всё держится на порядке строк, а не на
 * цвете и движении.
 *
 * Правила блока:
 *   • никакой анимации и автопрокрутки: лента не мигает под курсором;
 *   • ни одной заливки — только тонкая кромка и тон поверхности;
 *   • обложка маленькая (4:3, 72 px по ширине), текст — главный герой;
 *   • моно-подпись раздела задаёт ритм, как служебные метки в интерфейсе.
 */
export interface HeaderNewsPost {
  title: string;
  href: string;
  image?: string;
  /** Дата или категория: короткая строка рядом с подписью раздела. */
  meta?: string;
  /** Тизер материала: одна строка под заголовком. */
  excerpt?: string;
}

export function HeaderNews({
  posts,
  label,
  readLabel = "Read",
  className,
  onNavigate,
}: {
  posts: HeaderNewsPost[];
  /** Подпись раздела: «Журнал». */
  label: string;
  /** Подпись ссылки под списком — из словаря интерфейса. */
  readLabel?: string;
  className?: string;
  /** Закрыть панель после перехода: ссылки ведут на другую страницу. */
  onNavigate?: () => void;
}) {
  const items = posts.slice(0, 3);
  if (items.length === 0) return null;

  return (
    <aside
      aria-label={label}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </p>

      <ul className="flex flex-col divide-y divide-white/[0.07]">
        {items.map((post) => (
          <li key={post.href} className="first:pt-0 last:pb-0">
            <Link
              href={post.href}
              onClick={onNavigate}
              className="group/post flex items-start gap-3 py-3 transition-colors duration-[var(--pip-motion-hover)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="relative mt-0.5 block h-11 w-14 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-white/[0.04]">
                {post.image ? (
                  <img
                    src={post.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                ) : (
                  <MediaPlaceholder className="size-full" />
                )}
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  {post.meta ? (
                    <span className="truncate font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
                      {post.meta}
                    </span>
                  ) : null}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="ml-auto size-3.5 shrink-0 text-muted-foreground/60 transition-colors duration-[var(--pip-motion-hover)] group-hover/post:text-foreground"
                  />
                </span>
                <span className="mt-1 block text-[13px] leading-snug font-medium text-balance text-foreground/90 transition-colors duration-[var(--pip-motion-hover)] group-hover/post:text-foreground">
                  {post.title}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href={items[0].href}
        onClick={onNavigate}
        className="mt-auto inline-flex w-fit items-center gap-1.5 text-[12px] text-muted-foreground transition-colors duration-[var(--pip-motion-hover)] hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {readLabel}
        <ArrowUpRight aria-hidden="true" className="size-3.5" />
      </Link>
    </aside>
  );
}
