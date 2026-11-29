import type { ReactNode } from "react";

import { cn } from "../lib/cn";

export interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface SiteFooterProps {
  /** Знак и подпись проекта. */
  brand: ReactNode;
  tagline?: ReactNode;
  columns: FooterColumn[];
  /** Нижняя строка: копирайт, юридические ссылки. */
  baseline?: ReactNode;
  /** Соцсети или другие иконки-действия. */
  social?: ReactNode;
  className?: string;
}

/**
 * Подвал системы.
 *
 * Тон — `surface-container-lowest`: подвал темнее страницы, поэтому взгляд
 * останавливается на нём как на основании, а не как на ещё одной карточке.
 * Колонки выравниваются по 12-колоночной сетке, на мобильном — в одну.
 */
export function SiteFooter({
  brand,
  tagline,
  columns,
  baseline,
  social,
  className,
}: SiteFooterProps) {
  return (
    <footer className={cn("pip-footer", className)}>
      <div className="pip-band__inner">
        <div className="pip-footer__grid">
          <div className="pip-stack" style={{ gap: "var(--md-sys-spacing-4)" }}>
            {brand}
            {tagline ? <p className="pip-type-body-medium" style={{ color: "var(--md-sys-color-on-surface-variant)" }}>{tagline}</p> : null}
            {social}
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="pip-footer__title">{column.title}</h2>
              <ul className="pip-footer__list">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.href}-${link.label}`}>
                    <a className="pip-footer__link" href={link.href}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {baseline ? <div className="pip-footer__baseline">{baseline}</div> : null}
      </div>
    </footer>
  );
}
