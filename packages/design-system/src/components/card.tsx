import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../lib/cn";

export interface CardStat {
  value: string;
  label: string;
}

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  text?: ReactNode;
  meta?: ReactNode;
  /** Крупные числа в теле карточки: «+38 %», «12 недель». */
  stats?: CardStat[];
  /** Кадр над телом карточки. Пропорции держит сам кадр, обрезки нет. */
  media?: ReactNode;
  /** Если задан, вся карточка становится ссылкой. */
  href?: string;
  /** Карточка без внутренних отступов: кадр в край, текст внутри. */
  flush?: boolean;
  /**
   * `statement` — карточка-заявление: крупная типографика и служебная подпись,
   * как на брендовых карточках из референсов. Заголовок занимает карточку.
   */
  size?: "default" | "statement";
  /** Служебная подпись над заголовком: `pip-type-label-small`. */
  eyebrow?: ReactNode;
  children?: ReactNode;
}

/**
 * Карточка системы.
 *
 * Иерархия строится тоном `surface-container-high`, наведение поднимает его до
 * `highest`. Ни рамок, ни теней: наведение видно по тону, а не по «всплытию».
 * Кадр внутри не обрезается — `height: auto`.
 */
export function Card({
  title,
  text,
  meta,
  stats,
  media,
  href,
  flush = false,
  size = "default",
  eyebrow,
  className,
  children,
  ...rest
}: CardProps) {
  const content = (
    <>
      {media ? <div className="pip-card__media">{media}</div> : null}
      <div className="pip-card__body">
        {eyebrow ? <span className="pip-eyebrow">{eyebrow}</span> : null}
        {meta ? <div className="pip-card__meta">{meta}</div> : null}
        {title ? <h3 className="pip-card__title">{title}</h3> : null}
        {text ? <p className="pip-card__text">{text}</p> : null}
        {stats?.length ? (
          <div className="pip-cluster" style={{ gap: "var(--md-sys-spacing-8)" }}>
            {stats.map((stat) => (
              <span key={stat.label} className="pip-card__stat">
                <span className="pip-card__stat-value">{stat.value}</span>
                <span className="pip-card__stat-label">{stat.label}</span>
              </span>
            ))}
          </div>
        ) : null}
        {children}
      </div>
    </>
  );

  const classes = cn(
    "pip-card",
    flush && "pip-card--flush",
    size === "statement" && "pip-card--statement",
    href && "pip-card--link",
    className,
  );

  if (href) {
    return (
      <a href={href} className={classes} {...(rest as HTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </a>
    );
  }

  return (
    <article className={classes} {...rest}>
      {content}
    </article>
  );
}
