"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import {
  Document,
  FileText,
  Home,
  HomeSmile,
  TilesRound,
  TilesSquare,
  type IconComponent,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface MobileBottomNavProps {
  cartCount: number;
  menuOpen: boolean;
  onMenuToggle: () => void;
  onNavigate: () => void;
}

type MobileNavigationIcon = "home" | "services" | "request";

interface MobileNavigationItem {
  href: string;
  label: MobileNavigationIcon;
}

/**
 * Заявка и заказы объединены на /cart, поэтому отдельной вкладки «Заказы»
 * в мобильной навигации нет: все отправленные заявки видны под заявкой.
 */
const ITEMS: MobileNavigationItem[] = [
  { href: "/", label: "home" },
  { href: "/services", label: "services" },
  { href: "/cart", label: "request" },
];

function normalizePathname(pathname: string) {
  const pathOnly = pathname.split(/[?#]/, 1)[0] || "/";
  const withoutLocale = pathOnly.replace(/^\/(?:en|ru)(?=\/|$)/, "");
  const withoutTrailingSlash = withoutLocale.replace(/\/+$/, "");
  return withoutTrailingSlash || "/";
}

export function isMobileNavigationActive(pathname: string, href: string) {
  const current = normalizePathname(pathname);

  if (href === "/services") {
    return current === "/services" || current.startsWith("/services/");
  }

  if (href === "/") return current === "/";
  return current === href || current.startsWith(`${href}/`);
}

type NavGlyphPair = { idle: IconComponent; active: IconComponent };

/**
 * У вкладки не одна картинка, а пара: спокойный знак и выбранный.
 *
 * Пары подобраны так, чтобы менялась именно форма, а не только цвет: у
 * «Главной» дом меняет внутреннюю деталь на улыбку, у «Услуг» круглые плитки
 * становятся квадратными, у «Заявки» на листе проступают строки. Оба знака —
 * Solar Bold, поэтому вес и цвет совпадают, и переход читается как морфинг
 * одной иконки, а не как подмена картинки.
 */
const GLYPHS: Record<MobileNavigationIcon, NavGlyphPair> = {
  home: { idle: Home, active: HomeSmile },
  services: { idle: TilesRound, active: TilesSquare },
  request: { idle: Document, active: FileText },
};

/**
 * Волна, которая проходит по знаку при выборе вкладки.
 *
 * `feTurbulence` даёт шум, `feDisplacementMap` смещает по нему пиксели знака —
 * форма буквально изгибается, как жидкость, а не просто выезжает снизу. Оба
 * параметра (частота шума и сила смещения) ждут команды: SMIL-анимации с
 * `begin="indefinite"` запускает `beginElement()` из `useNavWave`. Фильтр в
 * документе один — на всю навигацию.
 */
function NavWaveFilter() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
      <defs>
        <filter id="pip-nav-wave" x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.015 0.04"
            numOctaves="1"
            seed="7"
            result="wave"
          >
            <animate
              id="pip-nav-wave-noise"
              attributeName="baseFrequency"
              dur="0.46s"
              values="0.015 0.04;0.07 0.1;0.015 0.04"
              begin="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="wave"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          >
            <animate
              id="pip-nav-wave-scale"
              attributeName="scale"
              dur="0.46s"
              values="0;9;0"
              begin="indefinite"
            />
          </feDisplacementMap>
        </filter>
      </defs>
    </svg>
  );
}

/**
 * Запуск волны. Класс `is-morphing` живёт только на время перехода: фильтр —
 * самая дорогая часть эффекта, держать его на знаке постоянно незачем.
 * При `prefers-reduced-motion: reduce` остаётся обычная смена состояний.
 */
function useNavWave(active: boolean, glyph: React.RefObject<HTMLSpanElement | null>) {
  useEffect(() => {
    if (!active) return;
    const node = glyph.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    node.classList.add("is-morphing");
    for (const id of ["pip-nav-wave-noise", "pip-nav-wave-scale"]) {
      const animation = document.getElementById(id) as
        | (HTMLElement & { beginElement?: () => void })
        | null;
      animation?.beginElement?.();
    }

    const timer = window.setTimeout(() => node.classList.remove("is-morphing"), 480);
    return () => {
      window.clearTimeout(timer);
      node.classList.remove("is-morphing");
    };
  }, [active, glyph]);
}

function MobileNavIcon({
  name,
  active,
}: {
  name: MobileNavigationIcon;
  active: boolean;
}) {
  const { idle: Idle, active: Active } = GLYPHS[name];
  const glyphRef = useRef<HTMLSpanElement>(null);
  useNavWave(active, glyphRef);

  return (
    <span
      ref={glyphRef}
      aria-hidden="true"
      data-icon={name}
      data-nav-state={active ? "active" : "idle"}
      className={cn("mobile-nav-glyph", active && "is-active")}
    >
      <Idle data-nav-layer="idle" className="mobile-nav-layer mobile-nav-layer-idle" />
      <Active data-nav-layer="active" className="mobile-nav-layer mobile-nav-layer-active" />
      {/* Рябь вокруг знака — та самая волна, что расходится рядом. */}
      <span className="mobile-nav-ripple" aria-hidden="true" />
    </span>
  );
}

/**
 * Меню: три плотные полосы расходятся в крестик. Полосы — заливка, а не
 * штрих: толщина та же, что у знаков Solar Bold, поэтому крестик не тоньше
 * остальных иконок панели.
 */
function MobileMenuIcon({ open }: { open: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-icon="menu"
      data-nav-state={open ? "open" : "closed"}
      className={cn("mobile-nav-glyph mobile-nav-menu-glyph", open && "is-open")}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <rect className="mobile-nav-bar mobile-nav-bar-top" x="3" y="6.2" width="18" height="2.6" rx="1.3" />
        <rect className="mobile-nav-bar mobile-nav-bar-middle" x="3" y="10.7" width="18" height="2.6" rx="1.3" />
        <rect className="mobile-nav-bar mobile-nav-bar-bottom" x="3" y="15.2" width="18" height="2.6" rx="1.3" />
      </svg>
    </span>
  );
}

const itemClassName =
  "group flex h-full min-h-14 min-w-0 touch-manipulation select-none flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-[10px] leading-none font-medium transition-colors duration-[var(--pip-motion-hover)] ease-out active:bg-accent/70 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export function MobileBottomNav({
  cartCount,
  menuOpen,
  onMenuToggle,
  onNavigate,
}: MobileBottomNavProps) {
  const pathname = usePathname() || "/";
  const t = useTranslations("mobileNav");
  const tCart = useTranslations("cart");
  const tc = useTranslations("common");

  return (
    <nav
      aria-label={t("label")}
      data-testid="mobile-bottom-nav"
      className="fixed inset-x-0 bottom-0 z-50 bg-background/90 pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] backdrop-blur-2xl lg:hidden"
    >
      <NavWaveFilter />
      <div className="mx-auto grid h-[var(--mobile-bottom-nav-height)] max-w-xl grid-cols-4 items-stretch gap-1 px-2">
        {ITEMS.map((item) => {
          const active = isMobileNavigationActive(pathname, item.href);
          const count = item.href === "/cart" ? cartCount : 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              aria-label={count > 0 ? tCart("openWithCount", { count }) : undefined}
              onClick={onNavigate}
              className={cn(
                itemClassName,
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span
                className={cn(
                  "relative flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors duration-[var(--pip-motion-hover)] ease-out motion-reduce:transition-none",
                  active
                    ? "text-signal"
                    : "group-hover:bg-white/[0.08] group-hover:text-foreground"
                )}
              >
                <MobileNavIcon name={item.label} active={active} />
                {count > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] leading-none font-semibold text-destructive-foreground tabular-nums"
                  >
                    {count > 99 ? "99+" : count}
                  </span>
                ) : null}
              </span>
              <span className="max-w-full truncate">{t(item.label)}</span>
            </Link>
          );
        })}

        <button
          id="mobile-menu-trigger"
          type="button"
          aria-label={menuOpen ? tc("closeMenu") : tc("openMenu")}
          aria-controls="mobile-navigation-dialog"
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          onClick={onMenuToggle}
          className={cn(
            itemClassName,
            menuOpen
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors duration-[var(--pip-motion-hover)] ease-out motion-reduce:transition-none",
              menuOpen
                ? "text-signal"
                : "group-hover:bg-white/[0.08] group-hover:text-foreground"
            )}
          >
            <MobileMenuIcon open={menuOpen} />
          </span>
          <span className="max-w-full truncate">{t("menu")}</span>
        </button>
      </div>
    </nav>
  );
}
