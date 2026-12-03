import Link from "next/link";

import { CookieSettings } from "@/components/site/cookie-settings";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { WordmarkLogo } from "@/components/site/logo";
import { ArrowUp, Mail, Phone } from "@/components/ui/icons";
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
  /** Подпись группы знаков соцсетей — она же доступное имя списка. */
  socialLabel: string;
}

/**
 * Подвал сайта.
 *
 * Грамматика взята у Liner: плоский холст, hairline по верхней кромке, никаких
 * эффектов. Но композиция собрана иначе, чем в первом варианте:
 *
 * 1. **Два этажа.** Верхний — бренд и четыре колонки ссылок, нижний — узкая
 *    служебная полоса: копирайт, соцсети, язык, «наверх». Раньше
 *    всё висело в одном блоке, и левая колонка обрывалась в пустоту, а нижняя
 *    строка несла только копирайт.
 * 2. **Знак крупный.** В подвале логотип был 16 px — мельче подписи под ним,
 *    из-за этого весь блок читался как сноска. Теперь 32–36 px: подвал
 *    закрывает страницу тем же знаком, что и шапка.
 * 3. **Соцсети — только знаки.** Подписи «VK», «Telegram», «YouTube» рядом с
 *    иконками дублировали то, что и так нарисовано, и растягивали строку.
 *    Теперь это квадратные цели 40 × 40 с подписью для скринридера и
 *    подсказкой при наведении: палец попадает, глаз не читает лишнего.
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
  socialLabel,
}: SiteFooterProps) {
  const contacts = Boolean(email || phone);

  return (
    <footer
      className="bg-[var(--pip-canvas)] text-foreground"
      aria-label={navLabel}
    >
      {/* Кромка подвала — волосяная линия на подложке, а не рамка элемента. */}
      <div aria-hidden="true" className="h-px w-full bg-white/[0.08]" />

      <div className="container py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-12 md:gap-10">
          {/* Бренд: знак, описание, контакты. */}
          <div className="min-w-0 md:col-span-12 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pip-focus)]"
            >
              <WordmarkLogo className="h-8 w-auto opacity-95 md:h-9" />
            </Link>

            <p className="mt-5 max-w-[32ch] text-sm leading-relaxed text-white/70">
              {description}
            </p>

            {contacts ? (
              <ul className="mt-6 flex flex-col gap-1">
                {email ? (
                  <li>
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex min-h-9 items-center gap-2 text-sm text-white/70 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
                    >
                      <Mail
                        aria-hidden="true"
                        className="size-4 shrink-0 text-white/40"
                      />
                      {email}
                    </a>
                  </li>
                ) : null}
                {phone ? (
                  <li>
                    <a
                      href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex min-h-9 items-center gap-2 text-sm text-white/70 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
                    >
                      <Phone
                        aria-hidden="true"
                        className="size-4 shrink-0 text-white/40"
                      />
                      {phone}
                    </a>
                  </li>
                ) : null}
              </ul>
            ) : null}

            {social.length ? (
              /*
                Знаки соцсетей стоят без плашек: подложка-квадрат за иконкой
                читалась как кнопка и спорила с иконкой внутри. Цель нажатия
                остаётся 44 × 44, но она невидима — только знак и его тон.
              */
              <ul
                aria-label={socialLabel}
                className="mt-6 flex items-center gap-1"
              >
                {social.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={item.name}
                      title={item.name}
                      className="inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] text-white/65 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
                    >
                      {item.brand ? (
                        <SocialIcon
                          brand={item.brand}
                          className="size-6"
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="text-xs">{item.name}</span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* Четыре колонки ссылок: 2×2 на телефоне, четыре в ряд на десктопе. */}
          <nav
            aria-label={navLabel}
            /*
              На планшете четыре узкие колонки ломали длинные подписи: бренд
              занимает строку целиком, ссылки идут 2×2, и только на ноутбуке
              собираются в четыре столбца.
            */
            className="grid min-w-0 grid-cols-2 gap-x-6 gap-y-10 md:col-span-12 md:grid-cols-2 lg:col-span-8 lg:grid-cols-4"
          >
            {columns.map((column) => (
              <div key={column.title} className="min-w-0">
                <h2 className="text-[13px] leading-none font-semibold text-white/85">
                  {column.title}
                </h2>
                {/* Ссылка — цель не меньше 32 px: в столбик палец попадает без прицела. */}
                <ul className="mt-4 space-y-1">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.href}-${link.name}`}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-9 items-center break-words text-[14px] text-white/70 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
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

        {/* Нижний этаж: копирайт слева, язык и «наверх» справа. */}
        <div className="mt-12 h-px w-full bg-white/[0.08]" aria-hidden="true" />
        <div className="flex flex-col gap-5 pt-6 md:flex-row md:items-center md:justify-between md:gap-8">
          <p className="m-0 text-xs text-white/50">{copyright}</p>

          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 md:justify-end">
            <div className="flex items-center gap-6">
              <CookieSettings />
              <LanguageSwitcher placement="up" />
              <a
                href="#top"
                className="inline-flex min-h-9 items-center gap-1.5 text-xs text-white/50 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pip-focus)]"
              >
                {backToTopLabel}
                <ArrowUp aria-hidden="true" className="size-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
