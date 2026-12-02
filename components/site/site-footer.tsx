import Link from "next/link";

import { WordmarkLogo } from "@/components/site/logo";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { SocialIcon, type SocialBrand } from "@/components/ui/social-icons";

export interface FooterLink {
  name: string;
  href: string;
  /** Бренд соцсети: подвал рисует двухцветную иконку MingCute. */
  brand?: SocialBrand;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface SiteFooterProps {
  description: string;
  columns: FooterColumn[];
  social: FooterLink[];
  email?: string;
  phone?: string;
  copyright: string;
  backToTopLabel: string;
  navLabel: string;
}

/**
 * Подвал сайта.
 *
 * Грамматика взята у Liner: плоский холст, hairline по верхней кромке,
 * описание студии в левых четырёх колонках и четыре колонки текстовых ссылок
 * справа. Ни стекла, ни растра, ни иконок-кружков: подвал — «земля» страницы,
 * самый спокойный её блок, поэтому здесь нет ни одного эффекта.
 *
 * Ссылки колонок — обычный текст: приглушённый тон, при наведении белый.
 * Заголовки колонок набраны моно и намеренно мельче ссылок, чтобы взгляд шёл
 * по содержанию, а не по структуре.
 */
export function SiteFooter({
  description,
  columns,
  social,
  email,
  phone,
  copyright,
  backToTopLabel,
  navLabel,
}: SiteFooterProps) {
  return (
    <footer className="bg-[var(--pip-canvas)] text-foreground" aria-label={navLabel}>
      {/* Кромка подвала — волосяная линия на подложке, а не рамка элемента. */}
      <div aria-hidden="true" className="h-px w-full bg-white/[0.08]" />
      <div className="container py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          {/* Бренд-блок: знак, одно описание, текстовые соцсети. */}
          <div className="md:col-span-4">
            <Link
              href="/"
              className="inline-flex min-h-9 items-center rounded-[var(--radius-sm)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pip-focus)]"
            >
              <WordmarkLogo className="h-4 w-auto opacity-90" />
            </Link>
            <p className="mt-5 max-w-[34ch] text-sm leading-relaxed text-white/70">
              {description}
            </p>
            {social.length ? (
              <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                {social.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 py-1.5 text-sm text-white/55 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
                    >
                      {item.brand ? (
                        <SocialIcon brand={item.brand} className="size-5 shrink-0" aria-hidden="true" />
                      ) : null}
                      {item.name}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            {email ? (
              <a
                href={`mailto:${email}`}
                className="mt-4 inline-flex items-center py-1.5 text-xs text-white/50 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
              >
                {email}
              </a>
            ) : null}
            {phone ? (
              <a
                href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                className="mt-2 flex items-center py-1.5 text-xs text-white/50 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
              >
                {phone}
              </a>
            ) : null}
          </div>

          {/* Четыре колонки ссылок: 2×2 на телефоне, четыре в ряд на десктопе. */}
          <nav
            aria-label={navLabel}
            className="grid grid-cols-2 gap-8 md:col-span-8 md:grid-cols-4"
          >
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="font-mono text-[11px] leading-none font-normal tracking-[0.08em] text-white/50 uppercase">
                  {column.title}
                </h2>
                {/* Ссылка — цель не меньше 32 px: в столбик палец попадает без прицела. */}
                <ul className="mt-4 space-y-1.5">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.href}-${link.name}`}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-8 items-center text-sm text-white/70 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Нижняя строка: копирайт слева, язык и «наверх» справа. */}
        <div className="mt-12 h-px w-full bg-white/[0.08]" aria-hidden="true" />
        <div className="flex flex-col gap-4 pt-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p className="m-0">{copyright}</p>
          <div className="flex items-center gap-6">
            <LanguageSwitcher />
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 py-2 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
            >
              {backToTopLabel}
              <svg
                aria-hidden="true"
                viewBox="0 0 12 12"
                className="size-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
