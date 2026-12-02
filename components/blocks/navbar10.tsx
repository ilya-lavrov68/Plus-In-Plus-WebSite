"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import {
  Briefcase,
  ChevronDown,
  ChevronRight,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Newspaper,
  Rocket,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  forwardRef,
  Fragment,
  type CSSProperties,
  type MouseEventHandler,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { CartIcon, useCartCount } from "@/components/site/cart-icon";
import { HeaderNews } from "@/components/site/header-news";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { MobileBottomNav } from "@/components/site/mobile-bottom-nav";
import { HeaderWordmarkLogo } from "@/components/site/logo";
import { PRODUCTS, productTagline } from "@/lib/products";
import { UserAvatar } from "@/components/site/user-avatar";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

export interface MenuLink {
  label?: string;
  description?: string;
  /** Версия или статус рядом с названием продукта. */
  badge?: string;
  url: string;
  external?: boolean;
  icon?: LucideIcon;
  image?: string;
  background?: string;
}

export interface MenuGroup {
  title: string;
  links: MenuLink[];
}

/** Материал журнала в шапке: заголовок, обложка и подпись даты. */
export interface NavbarJournalPost {
  title: string;
  href: string;
  image?: string;
  meta?: string;
  /** Тизер для сниппета в открытой шапке. */
  excerpt?: string;
  /** Свежий материал: рядом с «Журналом» появляется метка «Новое». */
  fresh?: boolean;
}

export interface MenuItem {
  id?: number;
  title: string;
  url?: string;
  /** Короткая метка рядом с названием пункта: точка новизны, версия. */
  badge?: string;
  links?: MenuLink[];
  featuredLinks?: MenuLink[];
  imageLink?: MenuLink;
  groupLinks?: MenuGroup[];
}

interface MobileNavigationMenuProps {
  open: boolean;
  navigation: MenuItem[];
  onClose: () => void;
  contactLabel: string;
  loginLabel: string;
  accountLabel: string;
  cartLabel: string;
  adminLabel: string;
  dashboardHref: string | null;
  signedIn: boolean;
  menuLabel: string;
  closeLabel: string;
}

type NavLinkProps = {
  link: MenuLink;
  onClick?: () => void;
  onMouseEnter?: MouseEventHandler<HTMLAnchorElement>;
  onMouseLeave?: MouseEventHandler<HTMLAnchorElement>;
};

/** Продукт для меню шапки: приходит из админки, без React-иконок. */
export interface NavbarProduct {
  name: string;
  description?: string;
  badge?: string;
  href: string;
}

export interface NavigationLabels {
  products: string;
  work: string;
  services: string;
  studio: string;
  journal: string;
}

/**
 * Меню сайта: четыре задачи посетителя вместо разделов-метафор.
 *
 * Раньше здесь жили «FOR PLAY», «ABOUT PIP» и «SOCNET»: метки ничего не
 * обещали, а половина пунктов вела на якоря главной. Теперь каждый пункт — это
 * отдельная страница: работы, услуги, студия, журнал. Соцсети и аккаунт живут в
 * подвале и в правом верхнем углу, а не в основном меню.
 */
export const DEFAULT_NAVIGATION_LABELS: NavigationLabels = {
  products: "Продукты",
  work: "Работы",
  services: "Услуги",
  studio: "Студия",
  journal: "Журнал",
};

export function buildNavigation(
  labels: Partial<NavigationLabels> = {},
  locale: string = "ru",
  products?: NavbarProduct[],
  journal?: NavbarJournalPost[],
  journalLabels?: { badge?: string; all?: string },
): MenuItem[] {
  const merged = { ...DEFAULT_NAVIGATION_LABELS, ...labels };

  // Опубликованные продукты из админки важнее статического реестра: реестр —
  // подстраховка для чистой установки, где витрина ещё пустая.
  const productLinks: MenuLink[] = products?.length
    ? products.map((product) => ({
        label: product.name,
        description: product.description,
        badge: product.badge,
        url: product.href,
        icon: Rocket,
      }))
    : PRODUCTS.map((product) => ({
        label: product.name,
        description: productTagline(product, locale),
        badge: product.badge,
        url: product.href,
        icon: Rocket,
      }));

  return [
    {
      id: 5,
      title: merged.products,
      links: productLinks,
    },
    { id: 1, title: merged.work, url: "/work" },
    { id: 2, title: merged.services, url: "/services" },
    { id: 3, title: merged.studio, url: "/studio" },
    journal?.length
      ? {
          id: 4,
          title: merged.journal,
          url: "/blog",
          badge: journalLabels?.badge,
          links: [
            ...journal.map((post) => ({
              label: post.title,
              description: post.meta,
              url: post.href,
              image: post.image,
            })),
            // Последней строкой — тихий переход в архив журнала: и в мобильном
            // меню, и в выпадашке она закрывает список.
            { label: journalLabels?.all ?? "Все материалы", url: "/blog" },
          ],
        }
      : { id: 4, title: merged.journal, url: "/blog" },
  ];
}

const MOBILE_BREAKPOINT = 1024;

/**
 * Замер кромки нужен до первой отрисовки, но на сервере layout-эффекта нет.
 * Поэтому берём layout-эффект в браузере и обычный на сервере — без предупреждений
 * React и без кадра, где наплывы стоят не на месте.
 */
const Navbar10 = ({
  products,
  journal,
}: { products?: NavbarProduct[]; journal?: NavbarJournalPost[] } = {}) => {
  const [open, setOpen] = useState<boolean>(false);
  // Открытый раздел шапки: наведение мыши и клик ведут к одному состоянию,
  // поэтому подменю появляется сразу при наведении, а не только по нажатию.
  const [openSection, setOpenSection] = useState<string>("");
  const closeSectionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /*
   * Gooey-налив: пока лист раскрывается, шапку и лист рисует одна масса. Стекло
   * на это время гасится — полупрозрачные фигуры фильтр не сваривает, а
   * складывает, и на стыке появлялась бы вторая полоса тона.
   */
  const [gooVisible, setGooVisible] = useState(false);
  /*
   * Высота листа для массы: слой отдельный, поэтому размер берётся замером.
   * `ResizeObserver` отдаёт настоящую высоту содержимого — без магических чисел.
   */
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [sheetHeight, setSheetHeight] = useState(0);
  const { data: session } = useSession();
  const cartCount = useCartCount();
  const t = useTranslations("header");
  const tc = useTranslations("common");
  const locale = useLocale();
  const navigation = useMemo(() => {
    return buildNavigation(
      {
        products: t("products"),
        work: t("work"),
        services: t("services"),
        studio: t("studio"),
        journal: t("journal"),
      },
      locale,
      products,
      journal,
      {
        badge: journal?.some((post) => post.fresh) ? t("newBadge") : undefined,
        all: t("journalAll"),
      },
    );
  }, [t, locale, products, journal]);

  // Вторая колонка мега-панели: разделы сайта, а не повтор пунктов шапки.
  const menuSections = useMemo<MenuLink[]>(
    () => [
      { label: t("work"), url: "/work", icon: Briefcase },
      { label: t("services"), url: "/services", icon: Layers },
      { label: t("studio"), url: "/studio", icon: Users },
      { label: t("journal"), url: "/blog", icon: Newspaper },
      { label: t("contact"), url: "/contact", icon: MessageSquare },
    ],
    [t],
  );

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= MOBILE_BREAKPOINT) {
        setOpen(false);
      }
    };

    handleResize();

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const megaOpen = openSection === MEGA_VALUE;
  // Корень шапки: по нему понимаем, был ли клик «мимо» открытого меню.
  const headerRef = useRef<HTMLDivElement | null>(null);
  const megaItem = useMemo(
    () => navigation.find((item) => item.id === MEGA_MENU_ITEM_ID),
    [navigation],
  );

  const handleMobileMenu = () => {
    setOpen((prev) => !prev);
  };

  /** Наведение открывает раздел; повторное наведение отменяет отложенное закрытие. */
  const openSectionOnHover = (value: string) => {
    if (closeSectionTimer.current) {
      clearTimeout(closeSectionTimer.current);
      closeSectionTimer.current = null;
    }
    setOpenSection(value);
  };

  /**
   * Закрытие с запасом по времени.
   *
   * Пока курсор едет от пункта к панели, он неизбежно выходит за пределы
   * триггера. Пауза 160 мс даёт дойти до листа меню, а вход в панель
   * (`keepSectionOpen`) отменяет закрытие. Всё, что мимо — закрывает меню
   * сразу: слушаем `pointerdown` на документе (см. эффект ниже), поэтому
   * перехватчика поверх страницы нет и клики по сайту не съедаются.
   */
  const closeSectionDeferred = () => {
    if (closeSectionTimer.current) clearTimeout(closeSectionTimer.current);
    closeSectionTimer.current = setTimeout(() => {
      setOpenSection("");
      closeSectionTimer.current = null;
    }, 160);
  };

  /** Курсор внутри листа меню — раздел остаётся открытым. */
  const keepSectionOpen = (value: string) => {
    if (closeSectionTimer.current) {
      clearTimeout(closeSectionTimer.current);
      closeSectionTimer.current = null;
    }
    setOpenSection(value);
  };

  useEffect(() => {
    return () => {
      if (closeSectionTimer.current) clearTimeout(closeSectionTimer.current);
    };
  }, []);

  useEffect(() => {
    const node = sheetRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      setSheetHeight(Math.round(entries[0]?.contentRect.height ?? 0));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Масса показывается на каждом переходе: и налив, и втягивание. Первый
  // рендер не считаем — там меню ещё закрыто.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setGooVisible(true);
    /*
     * Уход массы расписан в CSS (`pip-goo-give-way`), чтобы смена фона не ждала
     * рендера React. Таймер остаётся страховкой: он сбрасывает состояние, если
     * анимации отключены (reduced-motion) или событие не пришло.
     */
    const timer = setTimeout(() => setGooVisible(false), 700);
    return () => clearTimeout(timer);
  }, [megaOpen]);


  /**
   * Закрытие по клику мимо меню.
   *
   * Раньше под шапкой лежала полноэкранная зона-перехватчик: она закрывала
   * меню, но заодно съедала клики по всей странице. Теперь слушаем документ:
   * клик мимо шапки и панели закрывает меню, а сам клик доходит до страницы —
   * перехватчика в разметке нет вовсе.
   */
  useEffect(() => {
    if (!megaOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && headerRef.current?.contains(target)) return;
      setOpenSection("");
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [megaOpen]);

  const dashboardHref =
    session?.user?.role === "FOUNDER" || session?.user?.role === "ADMIN"
      ? "/admin/dashboard"
      : session?.user?.role === "MANAGER"
        ? "/manager/orders"
        : null;

  return (
    <Fragment>
      {/*
        Обёртка шапки не ловит указатель (`pointer-events-none`): иначе её
        блок растягивался под меню и накрывал первый экран — на лендинге
        переставали нажиматься ссылки и кнопки. Указатель получают только
        строка шапки и сам лист меню.
      */}
      <section className="pointer-events-none fixed top-0 z-50 w-full">
        <div ref={headerRef} className="relative">
          {/*
            Шапка — плоский слой без стекла и размытия. Тон постоянный: при
            открытии меню шапка не перекрашивается и не накрывается маской,
            меняется только линия-волосок под ней.
          */}
          {/*
            Определение gooey-фильтра: размытие сваривает фигуры, матрица
            поднимает контраст альфы. На выходе — одно тело с вогнутыми
            переходами вместо двух приставленных прямоугольников.
          */}
          <svg aria-hidden="true" focusable="false" className="absolute size-0 overflow-hidden">
            <defs>
              <filter id="pip-goo" colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="pip-goo-blur" />
                <feColorMatrix
                  in="pip-goo-blur"
                  type="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                  result="pip-goo-body"
                />
              </filter>
            </defs>
          </svg>

          {/*
            Масса налива: тело шапки и тело листа одним тоном, сваренные
            фильтром. Пока она видна, стекло шапки и листа погашено — иначе
            полупрозрачный тон сложился бы вдвое и на стыке проступила полоса.
          */}
          <div
            aria-hidden="true"
            className="pip-goo"
            data-visible={gooVisible ? "true" : "false"}
            data-pour={megaOpen ? "true" : "false"}
            style={{ "--pip-mega-height": `${sheetHeight}px` } as CSSProperties}
          >
            <div className="pip-goo-bar" />
            <div className="container">
              <div className="relative">
                {/*
                  Массу после налива снимает сам CSS (анимация с задержкой
                  гаснет в `visibility: hidden`), поэтому реакция на конец
                  нужна только для втягивания: иначе тёмное тело осталось бы
                  висеть над страницей.
                */}
                <div
                  className="pip-goo-sheet"
                  onAnimationEnd={(event) => {
                    if (event.animationName === "pip-goo-drain") setGooVisible(false);
                  }}
                />
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pip-header-surface pointer-events-none absolute inset-x-0 top-0 h-16 [--pip-header-height:4rem]"
          />
          {/* Волосок гаснет при открытом меню: шапка и лист читаются как одна деталь. */}
          <div
            aria-hidden="true"
            data-lifted={megaOpen ? "true" : "false"}
            className="pip-header-hairline pointer-events-none absolute inset-x-0 top-16 h-px bg-white/[0.08]"
          />
          <div className="container pointer-events-auto relative z-30 flex h-16 items-center gap-4 lg:gap-6 2xl:gap-10">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="inline-flex max-h-9 w-fit shrink-0 items-center transition-opacity duration-[var(--pip-motion-hover)] hover:opacity-85"
            >
              <HeaderWordmarkLogo />
            </Link>

            <nav aria-label={tc("mainNavigation")} className="hidden lg:block">
              <ul className="flex items-center gap-0.5">
                {navigation.map((item) => {
                  if (item.id === MEGA_MENU_ITEM_ID) {
                    const expanded = openSection === MEGA_VALUE;
                    return (
                      <li key={item.title}>
                        <button
                          type="button"
                          aria-expanded={expanded}
                          aria-controls="header-mega-panel"
                          onPointerEnter={() => openSectionOnHover(MEGA_VALUE)}
                          onPointerLeave={closeSectionDeferred}
                          onFocus={() => openSectionOnHover(MEGA_VALUE)}
                          onClick={() => setOpenSection(expanded ? "" : MEGA_VALUE)}
                          className={cn(
                            "inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] px-3 text-[13px] font-medium transition-colors duration-[var(--pip-motion-hover)]",
                            "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                            expanded
                              ? "bg-[var(--pip-accent-signal)] text-[var(--pip-ink-on-accent)]"
                              : "text-foreground/75 hover:bg-white/[0.06] hover:text-foreground",
                          )}
                        >
                          {item.title}
                          {item.badge ? <NavBadge>{item.badge}</NavBadge> : null}
                          <ChevronDown
                            aria-hidden="true"
                            className={cn(
                              "size-3.5 transition-transform duration-[var(--pip-motion-hover)]",
                              expanded && "rotate-180",
                            )}
                          />
                        </button>
                      </li>
                    );
                  }

                  return (
                    <li key={item.title}>
                      <Link
                        href={item.url || "/"}
                        onPointerEnter={() => openSectionOnHover("")}
                        className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] px-3 text-[13px] font-medium text-foreground/75 transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {item.title}
                        {item.badge ? <NavBadge>{item.badge}</NavBadge> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="ml-auto">
              <div className="hidden items-center gap-2.5 lg:flex">
                <LanguageSwitcher />
                {session?.user ? <CartIcon count={cartCount} /> : null}
                <Button variant="primary" size="sm" asChild>
                  <Link href="/contact">{t("startProject")}</Link>
                </Button>
                {session?.user ? (
                  <div className="flex items-center gap-2">
                    {dashboardHref && (
                      <Button variant="secondary" size="sm" asChild>
                        <Link href={dashboardHref}>
                          <LayoutDashboard className="size-3.5" />
                          {t("admin")}
                        </Link>
                      </Button>
                    )}
                    {/*
                      Аккаунт — страница кабинета, а не диалог: аватар в шапке
                      ведёт на `/account`, где лежат данные, безопасность и
                      заказы. Так шапка не открывает поверх сайта ещё один
                      экран.
                    */}
                    <Link
                      id="account-trigger"
                      href="/account"
                      aria-label={t("openAccount")}
                      className="inline-flex items-center gap-2 rounded-[var(--radius-md)] p-0.5 pr-3 text-xs font-medium text-foreground transition-colors duration-[var(--pip-motion-hover)] ease-out hover:bg-white/[0.06] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <UserAvatar user={session.user} size={36} />
                      <span className="max-w-24 truncate">
                        {session.user.firstName || session.user.email}
                      </span>
                    </Link>
                  </div>
                ) : (
                  <Button size="sm" variant="ghost" asChild>
                    <Link href="/login" className="group">
                      {t("login")}
                      <ChevronRight className="transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                )}
              </div>

              <div className="flex items-center lg:hidden">
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        </div>

        {/*
          Мега-панель — лист, который разворачивается из шапки.
          Живёт в той же секции, выровнена по ширине контента, `absolute` —
          поэтому не участвует в раскладке: секция шапки остаётся высотой в
          4rem и не накрывает первый экран.
        */}
        <div
          id="header-mega-panel"
          data-open={megaOpen ? "true" : "false"}
          aria-hidden={!megaOpen}
          inert={!megaOpen}
          className="pip-mega pointer-events-auto absolute inset-x-0 top-16 z-20 hidden lg:block"
          onPointerEnter={() => keepSectionOpen(MEGA_VALUE)}
          onPointerLeave={closeSectionDeferred}
        >
          <div className="container">
            <div className="relative">
              {/*
                Воротник стыка: прозрачная полоса с тем же размытием, что у
                стекла. Два backdrop-filter не продолжают друг друга — на
                границе остаётся неразмытая щель и у кромки вспыхивает светлая
                линия. Воротник лежит поверх шва и растирает его, не добавляя
                тона: фона у него нет.
              */}
              <div aria-hidden="true" className="pip-mega-collar" />
              {/*
                Сварка стыка в покое. Пока лист выливается, дугу держит масса,
                но после анимации от неё остаётся стекло — и без этих двух
                наплывов стык снова читался бы прямым углом, а не перетеканием.
                Наплыв — четверть окружности, вписанная в угол стыка: дуга
                касается и нижней кромки шапки, и боковой кромки листа, поэтому
                материал расширяется к шапке и сходит на нет к листу. Обратный
                (расширяющийся книзу) наплыв читался бы загнутым шипом.
              */}
              <svg
                aria-hidden="true"
                focusable="false"
                className="pip-notch pip-notch-left"
                viewBox="0 0 14 14"
                width={14}
                height={14}
              >
                <path d="M0 0A14 14 0 0 1 14 14L14 0Z" />
              </svg>
              <svg
                aria-hidden="true"
                focusable="false"
                className="pip-notch pip-notch-right"
                viewBox="0 0 14 14"
                width={14}
                height={14}
              >
                <path d="M14 0A14 14 0 0 0 0 14L0 0Z" />
              </svg>
              <div className="pip-unfurl">
                <div className="pip-unfurl-inner">
                  <div ref={sheetRef} className="pip-mega-sheet">
                    <div className="pip-mega-body">
                    {/*
                      Три равные колонки: продукт, разделы, журнал. В равной
                      сетке колонки читаются как оглавление, а не как «список
                      и сирота». Отступ панели и радиус — по правилу
                      вложенного скругления: внутренние строки получают радиус
                      на ступень меньше.
                    */}
                    <div className="grid items-start gap-x-8 gap-y-6 px-6 py-6 lg:grid-cols-3 [--pip-radius-outer:var(--radius-lg)] [--pip-nest-gap:1.5rem]">
                      <MegaMenuColumn title={megaItem?.title ?? ""} links={megaItem?.links} />
                      <MegaMenuColumn title={t("menuSections")} links={menuSections} />
                      {journal?.length ? (
                        <HeaderNews
                          posts={journal}
                          label={t("journal")}
                          allHref="/blog"
                          allLabel={t("journalAll")}
                          onNavigate={() => setOpenSection("")}
                        />
                      ) : null}
                    </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <MobileBottomNav
        cartCount={cartCount}
        menuOpen={open}
        onMenuToggle={handleMobileMenu}
        onNavigate={() => setOpen(false)}
      />
      <MobileNavigationMenu
        open={open}
        navigation={navigation}
        onClose={() => setOpen(false)}
        contactLabel={t("startProject")}
        loginLabel={t("login")}
        accountLabel={t("account")}
        cartLabel={t("cart")}
        adminLabel={t("admin")}
        dashboardHref={dashboardHref}
        signedIn={Boolean(session?.user)}
        menuLabel={tc("mobileMainNavigation")}
        closeLabel={tc("closeMenu")}
      />
    </Fragment>
  );
};

/** Значение открытого раздела: у сайта одна мега-панель — каталог продуктов. */
const MEGA_VALUE = "products";

/**
 * Единственная мега-панель сайта.
 *
 * Решение владельца: не пять полупустых панелей, которые открывают одно и то
 * же, а одна панель на весь сайт — каталог продуктов и разделы в двух
 * колонках, справа одна карточка новостей. Открывает её каталог продуктов;
 * остальные пункты шапки ведут на свои страницы напрямую.
 */
const MEGA_MENU_ITEM_ID = 5;

/** Иконка раздела по адресу: строки панели читаются как список, а не абзац. */
const SECTION_ICONS: Record<string, LucideIcon> = {
  "/work": Briefcase,
  "/services": Layers,
  "/studio": Users,
  "/blog": Newspaper,
  "/contact": MessageSquare,
};

/**
 * Колонка мега-панели: подпись раздела и строки «иконка — название — пояснение».
 * Такой список растёт сам: строки приходят из каталога и словаря, разметку
 * править не нужно.
 */
const MegaMenuColumn = ({ title, links }: { title: string; links?: MenuLink[] }) => {
  if (!links?.length) return null;

  return (
    <div className="flex flex-col gap-4">
      <p className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
        {title}
      </p>
      <ul className="flex flex-col gap-0.5">
        {links.map((link) => {
          const Icon = link.icon ?? SECTION_ICONS[link.url];
          return (
            <li key={`${link.url}-${link.label}`}>
              <Link
                href={link.url}
                className="group/mega flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.06] focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                {Icon ? (
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md bg-white/[0.06] text-foreground/80">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                ) : null}
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[15px] leading-snug font-medium text-foreground">
                      {link.label}
                    </span>
                    {link.badge ? (
                      <span className="text-[11px] text-muted-foreground">{link.badge}</span>
                    ) : null}
                  </span>
                  {link.description ? (
                    <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">
                      {link.description}
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const NavBadge = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-xs bg-signal px-2 py-[3px] text-[11px] leading-none font-medium text-primary-foreground">
    {children}
  </span>
);

/**
 * Журнал в шапке: три последних материала обложками.
 *
 * Приём тот же, что у каталога продуктов: панель во всю ширину, только здесь
 * не строки, а карточки. Свежая статья видна сразу из шапки — не нужно
 * спускаться к полосе журнала на главной.
 */
const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(
  ({ link, onClick, onMouseEnter, onMouseLeave }, ref) => {
    const inner = (
      <>
        {link.icon && (
          <div className="flex size-6 shrink-0 rounded-md transition-colors duration-[var(--pip-motion-hover)] group-hover/navlink:bg-accent">
            <link.icon className="m-auto size-3.5" />
          </div>
        )}
        <div className="flex flex-col items-start gap-2">
          {link.label && (
            <div className="text-base leading-normal">{link.label}</div>
          )}
          <div className="text-sm leading-normal text-muted-foreground">
            {link.description}
          </div>
        </div>
      </>
    );

    if (link.external) {
      return (
        <a
          ref={ref}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          className="group/navlink flex w-full gap-2 transition-opacity duration-[var(--pip-motion-hover)]"
        >
          {inner}
        </a>
      );
    }

    return (
      <Link
        ref={ref}
        href={link.url}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className="group/navlink flex w-full gap-2 transition-opacity duration-[var(--pip-motion-hover)]"
      >
        {inner}
      </Link>
    );
  }
);
NavLink.displayName = "NavLink";

const MobileNavigationMenu = ({
  open,
  navigation,
  onClose,
  contactLabel,
  loginLabel,
  accountLabel,
  cartLabel,
  adminLabel,
  dashboardHref,
  signedIn,
  menuLabel,
  closeLabel,
}: MobileNavigationMenuProps) => {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        id="mobile-navigation-dialog"
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          document.getElementById("mobile-menu-trigger")?.focus({ preventScroll: true });
        }}
        side="top"
        className="inset-0 z-[70] h-dvh w-full overflow-y-auto bg-background p-0 [&>button]:hidden"
      >
        <div className="container flex min-h-full flex-col pt-[calc(1rem+env(safe-area-inset-top))] pb-[var(--mobile-bottom-nav-clearance)]">
          <div className="flex h-16 shrink-0 items-center justify-between gap-4">
            <SheetTitle className="text-base font-medium">
              {menuLabel}
            </SheetTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 shrink-0"
              aria-label={closeLabel}
              onClick={onClose}
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>
          <div className="flex flex-1 flex-col gap-6 pb-8">
            <Accordion type="multiple" className="w-full">
              {navigation.map((item, index) =>
                renderMobileMenuItem(item, index, onClose)
              )}
            </Accordion>

            <div className="flex flex-col gap-3 [&_a]:min-h-12 [&_button]:min-h-12">
              <Button variant="outline"asChild>
                <Link href="/contact" onClick={onClose}>
                  {contactLabel}
                </Link>
              </Button>
              {signedIn ? (
                <>
                  <Button variant="outline"asChild>
                    <Link href="/account" onClick={onClose}>
                      {accountLabel}
                    </Link>
                  </Button>
                  <Button variant="outline"asChild>
                    <Link href="/cart" onClick={onClose}>
                      {cartLabel}
                    </Link>
                  </Button>
                  {dashboardHref ? (
                    <Button variant="secondary"asChild>
                      <Link href={dashboardHref} onClick={onClose}>
                        {adminLabel}
                      </Link>
                    </Button>
                  ) : null}
                </>
              ) : (
                <Button asChild>
                  <Link href="/login" onClick={onClose}>
                    {loginLabel}
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

const renderMobileMenuItem = (
  item: MenuItem,
  index: number,
  onClose: () => void
) => {
  if (item.links || item.featuredLinks || item.groupLinks) {
    return (
      <AccordionItem
        key={item.title}
        value={`nav-${index}`}
        className="border-b-0"
      >
        <AccordionTrigger className="min-h-12 items-center text-base font-normal text-foreground hover:no-underline">
          <span className="flex items-center gap-2">
            {item.title}
            {item.badge ? <NavBadge>{item.badge}</NavBadge> : null}
          </span>
        </AccordionTrigger>
        <AccordionContent className="flex flex-col gap-6 p-2 [&_a]:min-h-12 [&_a]:rounded-xl [&_a]:p-3 [&_a]:transition-colors [&_a]:active:bg-accent">
          {item.featuredLinks && (
            <div className="flex flex-col gap-2 p-2">
              {item.featuredLinks.map((link, idx) => (
                <NavLink
                  key={`default-nav-link-${idx}`}
                  link={link}
                  onClick={onClose}
                />
              ))}
            </div>
          )}

          {item.links && (
            <div className="flex flex-col gap-2 p-2">
              {item.links.map((link, idx) => (
                <NavLink
                  key={`default-nav-link-${idx}`}
                  link={link}
                  onClick={onClose}
                />
              ))}
            </div>
          )}

          {item.groupLinks && (
            <div className="flex flex-col gap-2 p-2">
              {item.groupLinks.map((group, index1) => (
                <div className="mb-8 last:mb-0" key={`group-link-${index1}`}>
                  <div className="mb-4 text-xs text-muted-foreground">
                    {group.title}
                  </div>
                  <ul className="flex flex-col gap-2">
                    {group.links.map((link, index2) => (
                      <li key={`group-link-${index1}-${index2}`}>
                        <NavLink link={link} onClick={onClose} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </AccordionContent>
      </AccordionItem>
    );
  }

  return (
    <Link
      key={item.title}
      href={item.url || "/"}
      onClick={onClose}
      className="flex min-h-12 items-center rounded-xl px-3 text-left text-base leading-normal font-normal text-foreground transition-colors active:bg-accent"
    >
      {item.title}
    </Link>
  );
};

export { Navbar10 };
