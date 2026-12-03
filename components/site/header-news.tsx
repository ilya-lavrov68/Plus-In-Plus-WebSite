"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "@/components/ui/icons";
import { useLocale } from "next-intl";

import {
  freshnessRatio,
  NEWS_TIMER_INTERVAL_MS,
  relativeAgeLabel,
} from "@/lib/relative-time";
import { cn } from "@/lib/utils";

/**
 * Виджет журнала в открытой шапке.
 *
 * Панель из трёх слоёв: подпись раздела со ссылкой на весь журнал, свежий
 * материал и две тихие строки под ним. Так виджет читается как блок
 * интерфейса, а не как список ссылок, и не спорит с колонками меню слева.
 *
 * Отсчёт времени. Рядом с датой живёт возраст материала и тонкая шкала
 * свежести: полоска отсчитывает окно в 90 дней от публикации до нуля.
 * Значение пересчитывает таймер раз в полминуты, поэтому открытая шапка не
 * врёт про «3 часа назад» к вечеру. До гидрации показывается обычная дата из
 * словаря — серверный и клиентский текст не расходятся, предупреждений React
 * о разметке нет.
 *
 * Правила:
 *   • никакого автолистания и анимации — материал не меняется под курсором;
 *   • акцент один: точка «свежий материал» и шкала свежести;
 *   • градиентов нет: шкала — сплошная полоса акцентного тона;
 *   • превью показывается только если файл действительно загружен;
 *   • подписи приходят из словаря, поэтому виджет полностью двуязычный.
 */
export interface HeaderNewsPost {
  title: string;
  href: string;
  image?: string;
  /** Дата из словаря: показывается до гидрации и как подпись под заголовком. */
  meta?: string;
  /** ISO-дата публикации: по ней считается живой отсчёт. */
  publishedAt?: string;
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
  freshLabel,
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
  /** Подпись над свежим материалом: «Свежий материал». */
  freshLabel?: string;
  className?: string;
  /** Закрыть панель после перехода: ссылки ведут на другую страницу. */
  onNavigate?: () => void;
}) {
  const locale = useLocale() === "en" ? "en" : "ru";
  // null до гидрации: серверный HTML показывает дату, клиент — живой отсчёт.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    // Отсчёт стартует сразу после монтирования и дальше идёт по таймеру.
    // setState зовём из колбэка, а не в теле эффекта: иначе React ругается
    // на каскадный рендер, и первый кадр совпадает с серверной разметкой.
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, NEWS_TIMER_INTERVAL_MS);
    const kickoff = setTimeout(tick, 0);
    return () => {
      clearInterval(timer);
      clearTimeout(kickoff);
    };
  }, []);

  const [lead, ...rest] = posts.slice(0, 3);
  if (!lead) return null;

  const leadAge = now === null ? null : relativeAgeLabel(lead.publishedAt, now, locale);
  const leadFreshness = now === null ? null : freshnessRatio(lead.publishedAt, now);

  return (
    <aside
      aria-label={label}
      className={cn(
        // Виджет держит свою высоту: тянуться на всю панель — значит получить
        // пустоту внутри плашки. Угол на ступень меньше, чем у панели.
        "flex min-w-0 flex-col self-start overflow-hidden rounded-md bg-white/[0.035]",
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

      {/* Свежий материал: отсчёт, заголовок в две строки, превью и шкала свежести. */}
      <Link
        href={lead.href}
        onClick={onNavigate}
        className="group/lead flex flex-col px-4 pb-3.5 transition-colors duration-[var(--pip-motion-hover)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex items-start gap-3">
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.08em] text-white/50 uppercase">
              {lead.fresh ? (
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-[var(--pip-accent-signal)]"
                />
              ) : null}
              {/* Живой отсчёт подменяет дату только после монтирования. */}
              <span className="truncate">{leadAge ?? lead.meta}</span>
            </span>
            <span className="mt-1.5 block text-[15px] leading-snug font-medium text-balance text-foreground/90 transition-colors duration-[var(--pip-motion-hover)] group-hover/lead:text-foreground">
              {lead.title}
            </span>
            {/*
              Шкала свежести: полоса акцента на волосяном рельсе прямо под
              заголовком. Она тает от публикации к концу окна в 90 дней —
              сплошной тон, без градиента. Подпись живёт в подсказке: рядом
              с полосой она читалась второй строкой заголовка.
            */}
            {leadFreshness !== null && leadFreshness > 0.02 ? (
              <span
                aria-hidden="true"
                title={freshLabel}
                className="mt-2 block h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]"
              >
                <span
                  className="block h-full bg-[var(--pip-accent-signal)]"
                  style={{ width: `${Math.round(leadFreshness * 100)}%` }}
                />
              </span>
            ) : null}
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
        </span>
      </Link>

      {rest.length > 0 ? (
        <ul className="divide-y divide-white/[0.06]">
          {rest.map((post) => {
            const age = now === null ? null : relativeAgeLabel(post.publishedAt, now, locale);
            return (
              <li key={post.href}>
                <Link
                  href={post.href}
                  onClick={onNavigate}
                  className="group/row flex items-center gap-3 px-4 py-2.5 transition-colors duration-[var(--pip-motion-hover)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="min-w-0 flex-1 truncate text-[13px] text-white/65 transition-colors duration-[var(--pip-motion-hover)] group-hover/row:text-foreground">
                    {post.title}
                  </span>
                  {age ? (
                    <span className="shrink-0 font-mono text-[10px] whitespace-nowrap text-white/35 tabular-nums">
                      {age}
                    </span>
                  ) : null}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-white/25 transition-colors duration-[var(--pip-motion-hover)] group-hover/row:text-white/70"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </aside>
  );
}
