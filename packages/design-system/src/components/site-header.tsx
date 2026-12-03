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
  /**
   * Метка рядом с названием: «Новое» у журнала, версия у продукта.
   * Это факт о содержимом, а не украшение: метка снимается, когда перестаёт
   * быть правдой.
   */
  badge?: string;
  /** Раскрывающийся список под пунктом. */
  items?: HeaderMenuItem[];
}

export interface SiteHeaderProps {
  /** Знак или логотип проекта. Готовый узел, а не путь к файлу. */
  logo: ReactNode;
  brandHref?: string;
  nav: HeaderNavItem[];
  /** Действия справа: переключатель языка, корзина, вход. */
  actions?: ReactNode;
  /** Мобильная навигация проекта: шторка, нижняя панель. */
  mobileNav?: ReactNode;
  /** Текущий путь: пункт получает `aria-current="page"`. */
  currentPath?: string;
  className?: string;
  /**
   * Имя навигации. Нужно, когда шапка стоит рядом с другой навигацией на той же
   * странице: два ориентира с одинаковым именем нельзя различить.
   */
  navLabel?: string;
}

/**
 * Шапка сайта — эталон системы.
 *
 * Материал — `pip-header-surface`: плоский тон на ступень выше холста и
 * волосяная линия по кромке. Размытия в шапке нет совсем: оно давало мигание
 * при прокрутке, а на плоских тонах ничего не добавляет. Светящихся элементов
 * нет: активный пункт помечен тоном, а не цветной точкой или чипом.
 *
 * Композиция: знак → крупное меню → действия. На узких экранах меню уступает
 * место `mobileNav`, который передаёт проект. Статусов продукта в шапке нет —
 * это шум. Допустима одна метка у пункта (`badge`), и только как факт:
 * «Новое» у журнала, пока материал действительно свежий.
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
  mobileNav,
  currentPath,
  className,
  navLabel = "Основная навигация",
}: SiteHeaderProps) {
  return (
    <header className={cn("pip-header", className)}>
      <div className="pip-header-surface" />
      <div className="pip-header-hairline" />
      <div className="relative">
        <div className="pip-header__inner">
          <a className="pip-header__logo" href={brandHref}>
            {logo}
            {/* Имя ссылки собирается из видимого знака и этой подписи: aria-label
                поверх текста давал axe label-content-name-mismatch. */}
            <span className="sr-only">На главную</span>
          </a>

          <nav aria-label={navLabel}>
            <ul className="pip-header__nav">
              {nav.map((item) => {
                const current = currentPath === item.href;
                return (
                  <li key={item.label}>
                    {item.items?.length ? (
                      <details className="pip-header__group">
                        <summary className="pip-header__link">
                          {item.label}
                          {item.badge ? <span className="pip-header__badge">{item.badge}</span> : null}
                        </summary>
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
                        {item.badge ? <span className="pip-header__badge">{item.badge}</span> : null}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="pip-header__actions">{actions}</div>
        </div>
      </div>
      {mobileNav}
    </header>
  );
}
