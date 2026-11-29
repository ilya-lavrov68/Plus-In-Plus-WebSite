import type { ReactNode } from "react";

import { cn } from "../lib/cn";

export interface HeaderMenuItem {
  label: string;
  href: string;
  description?: string;
  badge?: string;
}

export interface HeaderNavItem {
  label: string;
  href: string;
  /** Раскрывающийся список под пунктом. */
  items?: HeaderMenuItem[];
}

export interface HeaderStatus {
  label: string;
  /** Версия продукта или короткое состояние: «v2.4». */
  value?: string;
  href?: string;
}

export interface SiteHeaderProps {
  /** Знак или логотип проекта. Готовый узел, а не путь к файлу. */
  logo: ReactNode;
  brandHref?: string;
  nav: HeaderNavItem[];
  /** Действия справа: переключатель языка, корзина, вход. */
  actions?: ReactNode;
  /** Статус продукта в шапке: чип с точкой и версией. */
  status?: HeaderStatus;
  /** Мобильная навигация проекта: шторка, нижняя панель. */
  mobileNav?: ReactNode;
  /** Текущий путь: пункт получает `aria-current="page"`. */
  currentPath?: string;
  className?: string;
}

/**
 * Шапка сайта — эталон системы.
 *
 * Материал — `pip-glass-rail`: матовое стекло с волосяной линией по нижней
 * кромке. Светящихся элементов нет: активный пункт и статус продукта помечены
 * тоном и сигнальным цветом точки.
 *
 * Композиция: знак → крупное меню → статус продукта → действия. На узких
 * экранах меню уступает место `mobileNav`, который передаёт проект.
 *
 * Компонент не знает про роутер и авторизацию: ссылки — обычные `<a href>`,
 * действия приходят узлом. Поэтому шапку можно перенести в любой React-проект,
 * а в Next её оборачивают ссылками `next/link` через `actions`/`logo`.
 */
export function SiteHeader({
  logo,
  brandHref = "/",
  nav,
  actions,
  status,
  mobileNav,
  currentPath,
  className,
}: SiteHeaderProps) {
  return (
    <header className={cn("pip-header", className)}>
      <div className="pip-glass-rail">
        <div className="pip-header__inner">
          <a className="pip-header__logo" href={brandHref} aria-label="На главную">
            {logo}
          </a>

          <nav aria-label="Основная навигация">
            <ul className="pip-header__nav">
              {nav.map((item) => {
                const current = currentPath === item.href;
                return (
                  <li key={item.label}>
                    {item.items?.length ? (
                      <details className="pip-header__group">
                        <summary className="pip-header__link">{item.label}</summary>
                        <div className="pip-header__panel pip-glass-strong">
                          <ul className="pip-header__panel-list">
                            {item.items.map((child) => (
                              <li key={child.href}>
                                <a className="pip-header__panel-link" href={child.href}>
                                  <span className="pip-header__panel-label">
                                    {child.label}
                                    {child.badge ? (
                                      <span className="pip-badge">{child.badge}</span>
                                    ) : null}
                                  </span>
                                  {child.description ? (
                                    <span className="pip-header__panel-text">
                                      {child.description}
                                    </span>
                                  ) : null}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </details>
                    ) : (
                      <a
                        className="pip-header__link"
                        href={item.href}
                        aria-current={current ? "page" : undefined}
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {status ? (
            status.href ? (
              <a className="pip-header__status" href={status.href}>
                <span className="pip-header__status-dot" aria-hidden="true" />
                {status.label}
                {status.value ? ` · ${status.value}` : ""}
              </a>
            ) : (
              <span className="pip-header__status">
                <span className="pip-header__status-dot" aria-hidden="true" />
                {status.label}
                {status.value ? ` · ${status.value}` : ""}
              </span>
            )
          ) : null}

          <div className="pip-header__actions">{actions}</div>
        </div>
      </div>
      {mobileNav}
    </header>
  );
}
