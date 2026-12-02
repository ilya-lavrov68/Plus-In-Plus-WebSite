"use client";

import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/icons";

import { cn } from "@/lib/utils";

/**
 * Виджет журнала в открытой шапке.
 *
 * Это не колонка меню и не лента: панель из трёх слоёв — подпись раздела со
 * ссылкой на весь журнал, один свежий материал и две тихие строки под ним.
 * Так виджет читается как блок интерфейса, а не как список ссылок, и не
 * спорит с двумя колонками меню слева.
 *
 * Правила:
 *   • никакого автолистания и анимации — материал не меняется под курсором;
 *   • акцент один: точка «свежий материал» рядом с датой;
 *   • превью показывается только если файл действительно загружен: заглушек
 *     вместо картинок в шапке нет;
 *   • подписи приходят из словаря, поэтому виджет полностью двуязычный.
 */
export interface HeaderNewsPost {
  title: string;
  href: string;
  image?: string;
  /** Дата: короткая строка рядом с подписью раздела. */
  meta?: string;
  /** Тизер материала: одна строка под заголовком. */
  excerpt?: string;
  /** Свежий материал: рядом с датой появляется акцентная точка. */
  fresh?: boolean;
}

export function HeaderNews({
  posts,
  label,
  allHref = "/blog",
  allLabel,
  className,
  onNavigate,
}: {
  posts: HeaderNewsPost[];
  /** Подпись раздела: «Журнал». */
  label: string;
  /** Ссылка на весь журнал. */
  allHref?: string;
  /** Подпись ссылки «Все материалы». */
  allLabel?: string;
  className?: string;
  /** Закрыть панель после перехода: ссылки ведут на другую страницу. */
  onNavigate?: () => void;
}) {
  const [lead, ...rest] = posts.slice(0, 3);
  if (!lead) return null;

  return (
    <aside
      aria-label={label}
      className={cn(
        // Виджет держит свою высоту: тянуться на всю панель — значит получить
        // пустоту внутри плашки, а воздух должен оставаться вокруг неё.
        // Угол на ступень меньше, чем у панели: карточка стоит внутри неё с
        // отступом, и равный радиус читался бы как «два одинаковых угла рядом».
        "flex min-w-0 flex-col self-start rounded-md bg-white/[0.035] pb-1",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-3.5 pb-2">
        <p className="font-mono text-[10px] tracking-[0.16em] text-white/50 uppercase">
          {label}
        </p>
        {allLabel ? (
          <Link
            href={allHref}
            onClick={onNavigate}
            className="group/all inline-flex items-center gap-1 text-[11px] font-medium text-white/50 transition-colors duration-[var(--pip-motion-hover)] hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {allLabel}
            <ArrowUpRight
              aria-hidden="true"
              className="size-3 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover/all:-translate-y-px group-hover/all:translate-x-px"
            />
          </Link>
        ) : null}
      </div>

      {/* Свежий материал: дата, заголовок в две строки, превью — если оно есть. */}
      <Link
        href={lead.href}
        onClick={onNavigate}
        className="group/lead flex items-start gap-3 px-4 pb-3.5 transition-colors duration-[var(--pip-motion-hover)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.08em] text-white/50 uppercase">
            {lead.fresh ? (
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-[var(--pip-accent-signal)]"
              />
            ) : null}
            {lead.meta}
          </span>
          <span className="mt-1.5 block text-[15px] leading-snug font-medium text-balance text-foreground/90 transition-colors duration-[var(--pip-motion-hover)] group-hover/lead:text-foreground">
            {lead.title}
          </span>
        </span>
        {lead.image ? (
          <span className="mt-0.5 block h-12 w-16 shrink-0 overflow-hidden rounded-sm bg-white/[0.04]">
            <img
              src={lead.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-full object-cover"
            />
          </span>
        ) : null}
      </Link>

      {rest.length > 0 ? (
        <ul className="divide-y divide-white/[0.06]">
          {rest.map((post) => (
            <li key={post.href}>
              <Link
                href={post.href}
                onClick={onNavigate}
                className="group/row flex items-center gap-3 px-4 py-2.5 transition-colors duration-[var(--pip-motion-hover)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <span className="min-w-0 flex-1 truncate text-[13px] text-white/65 transition-colors duration-[var(--pip-motion-hover)] group-hover/row:text-foreground">
                  {post.title}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-white/25 transition-colors duration-[var(--pip-motion-hover)] group-hover/row:text-white/70"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </aside>
  );
}
