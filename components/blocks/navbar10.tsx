"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import {
  ChevronRight,
  LayoutDashboard,
  Rocket,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  forwardRef,
  Fragment,
  type MouseEventHandler,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  LazyAccountModal,
  preloadAccountModal,
} from "@/components/site/lazy-account-modal";
import { CartIcon, useCartCount } from "@/components/site/cart-icon";
import { HeaderNews } from "@/components/site/header-news";
import { MediaPlaceholder } from "@/components/site/media-placeholder";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { MobileBottomNav } from "@/components/site/mobile-bottom-nav";
import { HeaderWordmarkLogo } from "@/components/site/logo";
import { PRODUCTS, productTagline } from "@/lib/products";
import { UserAvatar } from "@/components/site/user-avatar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Separator } from "@/components/ui/separator";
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

type DesktopMenuItemProps = {
  onOpen?: (value: string) => void;
  onPanelEnter?: (value: string) => void;
  onCloseDeferred?: () => void;
  item: MenuItem;
  index: number;
  /** Свежие материалы журнала: правая колонка каждой открытой панели. */
  news?: NavbarJournalPost[];
  newsLabel?: string;
};

interface MobileNavigationMenuProps {
  open: boolean;
  navigation: MenuItem[];
  onClose: () => void;
  contactLabel: string;
  loginLabel: string;
  profileLabel: string;
  accountLabel: string;
  onOpenAccount: () => void;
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

const Navbar10 = ({
  products,
  journal,
}: { products?: NavbarProduct[]; journal?: NavbarJournalPost[] } = {}) => {
  const [open, setOpen] = useState<boolean>(false);
  // Открытый раздел шапки: наведение мыши и клик ведут к одному состоянию,
  // поэтому подменю появляется сразу при наведении, а не только по нажатию.
  const [openSection, setOpenSection] = useState<string>("");
  const closeSectionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [accountOpen, setAccountOpen] = useState<boolean>(false);
  const [accountReturnFocusId, setAccountReturnFocusId] = useState("account-trigger");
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

  useEffect(() => {
    if (typeof document === "undefined" || !document.body) return;
    document.body.style.overflow = open ? "hidden" : "auto";
    return () => {
      if (document.body) document.body.style.overflow = "auto";
    };
  }, [open]);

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
   * триггера. Пауза 260 мс даёт дойти до содержимого, а вход в панель
   * (`onPanelEnter`) отменяет закрытие полностью.
   */
  const closeSectionDeferred = () => {
    if (closeSectionTimer.current) clearTimeout(closeSectionTimer.current);
    closeSectionTimer.current = setTimeout(() => {
      setOpenSection("");
      closeSectionTimer.current = null;
    }, 260);
  };

  /** Курсор внутри выпадающей панели — раздел остаётся открытым. */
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

  const dashboardHref =
    session?.user?.role === "FOUNDER" || session?.user?.role === "ADMIN"
      ? "/admin/dashboard"
      : session?.user?.role === "MANAGER"
        ? "/manager/orders"
        : null;

  return (
    <Fragment>
      <section className="pointer-events-auto fixed top-0 z-50 flex w-full items-center justify-center">
        {/*
          Стекло шапки живёт на отдельном слое. backdrop-filter на самой секции
          создавал бы для выпадающего меню новый backdrop root, и его блюр
          перестал бы размазывать контент страницы.
        */}
        {/*
          Материал шапки — из дизайн-системы: матовое стекло с волосяной линией
          по нижней кромке. Слой живёт отдельно от секции: backdrop-filter на
          ней создал бы новый backdrop root и сломал размытие выпадающего меню.
        */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 pip-glass-rail" />
        <NavigationMenu
          value={openSection}
          onValueChange={setOpenSection}
          onPointerLeave={closeSectionDeferred}
          className="h-16 max-w-full after:absolute after:inset-0 after:z-40 after:block after:size-full after:bg-transparent after:content-[''] [&>div:last-child>div]:mt-1.5 [&>div:last-child>div]:rounded-2xl [&>div:last-child>div]:border-0 [&>div:last-child>div]:border-b-0"
        >
          <div className="container relative z-50 flex w-full items-center gap-4 lg:gap-6 2xl:gap-10">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="inline-flex max-h-9 w-fit shrink-0 items-center transition-opacity duration-200 hover:opacity-85"
            >
              <HeaderWordmarkLogo />
            </Link>

            <div className="hidden lg:flex">
              <NavigationMenuList>
                {navigation.map((item, index) => (
                  <DesktopMenuItem
                    key={`desktop-link-${index}`}
                    item={item}
                    index={index}
                    onOpen={openSectionOnHover}
                    onPanelEnter={keepSectionOpen}
                    onCloseDeferred={closeSectionDeferred}
                    news={journal}
                    newsLabel={t("journal")}
                  />
                ))}
              </NavigationMenuList>
            </div>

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
                      <Button variant="secondary"size="sm"asChild>
                        <Link href={dashboardHref}>
                          <LayoutDashboard className="size-3.5" />
                          {t("admin")}
                        </Link>
                      </Button>
                    )}
                    <button
                      id="account-trigger"
                      type="button"
                      aria-label={t("openAccount")}
                      aria-haspopup="dialog"
                      aria-expanded={accountOpen}
                      onPointerEnter={preloadAccountModal}
                      onFocus={preloadAccountModal}
                      onClick={() => {
                        setAccountReturnFocusId("account-trigger");
                        setAccountOpen(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-full p-0.5 pr-3 text-xs font-medium text-foreground transition-colors duration-200 ease-out hover:bg-white/[0.06] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <UserAvatar user={session.user} size={36} />
                      <span className="max-w-24 truncate">
                        {session.user.firstName || session.user.email}
                      </span>
                    </button>
                  </div>
                ) : (
                  <Button size="sm" variant="ghost" asChild>
                    <Link href="/login" className="group">
                      {t("login")}
                      <ChevronRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
                    </Link>
                  </Button>
                )}
              </div>

              <div className="flex items-center lg:hidden">
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        </NavigationMenu>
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
        profileLabel={t("profile")}
        accountLabel={t("account")}
        onOpenAccount={() => {
          setOpen(false);
          setAccountReturnFocusId("mobile-menu-trigger");
          setAccountOpen(true);
        }}
        cartLabel={t("cart")}
        adminLabel={t("admin")}
        dashboardHref={dashboardHref}
        signedIn={Boolean(session?.user)}
        menuLabel={tc("mobileMainNavigation")}
        closeLabel={tc("closeMenu")}
      />
      <LazyAccountModal
        open={accountOpen}
        onOpenChange={setAccountOpen}
        returnFocusId={accountReturnFocusId}
      />
    </Fragment>
  );
};

const DesktopMenuItem = ({
  item,
  index,
  onOpen,
  onPanelEnter,
  onCloseDeferred,
  news,
  newsLabel = DEFAULT_NAVIGATION_LABELS.journal,
}: DesktopMenuItemProps) => {
  if (item.links || item.featuredLinks || item.groupLinks) {
    const value = `${index}`;
    return (
      <NavigationMenuItem
        key={`desktop-menu-item-${index}`}
        value={value}
        onPointerEnter={() => onOpen?.(value)}
      >
        <NavigationMenuTrigger className="h-fit cursor-pointer gap-2 bg-transparent font-normal text-foreground/75 hover:text-foreground data-[state=open]:bg-white/[0.08] data-[state=open]:text-foreground">
          {item.title}
          {item.badge ? <NavBadge>{item.badge}</NavBadge> : null}
        </NavigationMenuTrigger>
        <NavigationMenuContent className="hidden !rounded-2xl !border-0 !p-0 lg:block">
          <div
            onPointerEnter={() => onPanelEnter?.(value)}
            onPointerLeave={onCloseDeferred}
            className="w-dvw animate-[fade-in-slide-down_0.24s_cubic-bezier(0.22,1,0.36,1)_forwards] px-8 pt-6 pb-12"
          >
            <div className="container grid items-stretch gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="min-w-0">
                {item.id === 5 && <DropdownMenuProducts links={item.links} />}
                {item.id === 1 && <DropdownMenu1 links={item.links} />}
                {item.id === 2 && (
                  <DropdownMenu2
                    featuredLinks={item.featuredLinks}
                    links={item.links}
                  />
                )}
                {item.id === 3 && (
                  <DropdownMenu3
                    groupLinks={item.groupLinks}
                    imageLink={item.imageLink}
                  />
                )}
                {item.id === 4 && (
                  <DropdownMenuJournal
                    links={item.links}
                    allLabel={item.links?.[item.links.length - 1]?.label ?? ""}
                  />
                )}
              </div>
              {/*
                Правая колонка открытой шапки — живая лента журнала во всю
                высоту панели. Кнопки «стоп» нет: лента замирает под курсором.
              */}
              {news?.length ? <HeaderNews posts={news} label={newsLabel} /> : null}
            </div>
          </div>
        </NavigationMenuContent>
      </NavigationMenuItem>
    );
  }

  return (
    <NavigationMenuItem key={`desktop-menu-item-${index}`} value={`${index}`}>
      <NavigationMenuLink
        href={item.url}
        onPointerEnter={() => onOpen?.("")}
        className={`${navigationMenuTriggerStyle()} h-fit cursor-pointer bg-transparent font-normal text-foreground/75 hover:text-foreground`}
      >
        {item.title}
      </NavigationMenuLink>
    </NavigationMenuItem>
  );
};

/**
 * Метка новизны рядом с пунктом меню: маленький сигнальный чип.
 * Убран из шапки статус продукта, но метка «Новое» у журнала осталась —
 * она сообщает факт (свежий материал), а не украшает название.
 */
const NavBadge = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-full bg-signal px-2 py-[3px] text-[11px] leading-none font-medium text-primary-foreground">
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
const DropdownMenuJournal = ({ links, allLabel }: { links?: MenuLink[]; allLabel?: string }) => {
  if (!links?.length) return null;
  const posts = links.slice(0, 3);

  return (
    <div className="flex flex-col gap-8 py-2">
      <ul className="grid grid-cols-3 gap-6">
        {posts.map((link) => (
          <li key={link.url}>
            <Link
              href={link.url}
              className="group/journal flex h-full flex-col gap-4 bg-white/[0.04] p-3 transition-colors duration-200 hover:bg-white/[0.08] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="block aspect-[16/10] w-full overflow-hidden bg-white/[0.06]">
                {link.image ? (
                  <img
                    src={link.image}
                    alt=""
                    className="size-full object-cover transition-transform duration-300 ease-out group-hover/journal:scale-[1.02]"
                  />
                ) : (
                  <MediaPlaceholder className="size-full" />
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-2 px-1 pb-1">
                {link.description ? (
                  <span className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
                    {link.description}
                  </span>
                ) : null}
                <span className="text-[15px] leading-snug font-medium text-foreground">{link.label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/blog"
        className="group/all inline-flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        {allLabel}
        <ChevronRight className="size-3.5 transition-transform duration-200 ease-out group-hover/all:translate-x-0.5" />
      </Link>
    </div>
  );
};

/**
 * Каталог продуктов: строки «имя — версия — назначение».
 *
 * Ближайший аналог — меню Products у JetBrains: список, который растёт
 * построчно вместе с реестром `lib/products.ts`, без правки разметки.
 */
const DropdownMenuProducts = ({ links }: { links?: MenuLink[] }) => {
  if (!links?.length) return null;

  return (
    <ul className="grid w-full max-w-2xl grid-cols-1 gap-x-8 py-2 sm:grid-cols-2">
      {links.map((link) => (
        <li key={link.url}>
          <Link
            href={link.url}
            className="group/product flex items-start gap-4 px-3 py-4 transition-colors duration-200 hover:bg-white/[0.05] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center bg-white/[0.06]">
              {link.icon ? (
                <link.icon aria-hidden="true" className="size-4" />
              ) : null}
            </span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-medium">{link.label}</span>
                {link.badge ? (
                  <span className="text-xs text-muted-foreground">
                    {link.badge}
                  </span>
                ) : null}
              </span>
              <span className="mt-1 block text-sm leading-[1.6] text-muted-foreground">
                {link.description}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

const DropdownMenu1 = ({ links }: { links?: MenuLink[] }) => {
  const linksRef = useRef<HTMLAnchorElement[]>([]);
  const imageRefs = useRef<HTMLDivElement[]>([]);

  const updateImageClasses = (activeIndex: number) => {
    imageRefs.current.forEach((img, i) => {
      if (!img) return;
      const isActive = i === activeIndex;

      img.classList.toggle("opacity-100", isActive);
      img.classList.toggle("translate-y-0", isActive);
      img.classList.toggle("opacity-0", !isActive);
      img.classList.toggle("translate-y-12", !isActive);
      img.classList.toggle("z-10", isActive);
    });
  };

  const handleMouseEnter =
    (index: number) => (event: React.MouseEvent<HTMLAnchorElement>) => {
      linksRef.current.forEach((link) => {
        if (link && link !== event.currentTarget) {
          link.classList.add("opacity-50");
        }
      });

      updateImageClasses(index);
    };

  const handleMouseLeave = () => {
    linksRef.current.forEach((link) => {
      link?.classList.remove("opacity-50");
    });

    updateImageClasses(0);
  };

  if (!links) return null;

  return (
    <div className="grid grid-cols-2 gap-8">
      <ul className="grid grid-cols-2 gap-8">
        {links.map((link, index) => (
          <li key={`default-nav-link-${index}`}>
            <NavLink
              link={link}
              onMouseEnter={handleMouseEnter(index)}
              onMouseLeave={handleMouseLeave}
              ref={(el) => {
                if (el) linksRef.current[index] = el;
              }}
            />
          </li>
        ))}
      </ul>
      <div className="glass-surface relative !h-[16rem] w-full overflow-hidden rounded-2xl bg-white/[0.05]">
        {links.map((link, index) => (
          <div
            key={`default-nav-link-img-${index}`}
            ref={(el) => {
              if (el) imageRefs.current[index] = el;
            }}
            className={`absolute top-12 left-12 aspect-video w-[40rem] overflow-hidden rounded-xl transition-[transform,opacity] duration-300 ease-out will-change-[transform,opacity] ${
              index === 0
                ? "z-10 translate-y-0 opacity-100"
                : "pointer-events-none z-0 translate-y-12 opacity-0"
            }`}
          >
            {link.image ? (
              <img
                src={link.image}
                alt={link.label || ""}
                className="size-full object-cover object-left-top"
              />
            ) : (
              <MediaPlaceholder className="size-full" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const DropdownMenu2 = ({
  links,
  featuredLinks,
}: {
  links?: MenuLink[];
  featuredLinks?: MenuLink[];
}) => {
  return (
    <div>
      <div className="flex gap-8 pb-8">
        {featuredLinks &&
          featuredLinks.map((link, index) => (
            <FeaturedLink key={`desktop-featured-link-${index}`} link={link} />
          ))}
      </div>
      <Separator />
      <div className="grid grid-cols-4 pt-8">
        {links &&
          links.map((link, index) => (
            <NavLink key={`default-nav-link-${index}`} link={link} />
          ))}
      </div>
    </div>
  );
};

const DropdownMenu3 = ({
  groupLinks,
  imageLink,
}: {
  groupLinks?: MenuGroup[];
  imageLink?: MenuLink;
}) => {
  return (
    <div className="grid grid-cols-2 gap-8">
      <GroupLinks groupLinks={groupLinks} />
      <FeaturedImageLink link={imageLink} />
    </div>
  );
};

const GroupLinks = ({ groupLinks }: { groupLinks?: MenuGroup[] }) => {
  const linksRef = useRef<HTMLAnchorElement[]>([]);

  const handleMouseEnter =
    () => (event: React.MouseEvent<HTMLAnchorElement>) => {
      linksRef.current.forEach((link) => {
        if (link && link !== event.currentTarget) {
          link.classList.add("opacity-50");
        }
      });
    };

  const handleMouseLeave = () => {
    linksRef.current.forEach((link) => {
      link?.classList.remove("opacity-50");
    });
  };

  if (!groupLinks) return null;

  let linkIndex = 0;
  return (
    <div className="grid grid-cols-2 gap-8">
      {groupLinks.map((group, index1) => (
        <div key={`group-link-${index1}`}>
          <div className="mb-4 text-xs text-muted-foreground">
            {group.title}
          </div>
          <ul className="flex flex-col gap-6">
            {group.links.map((link, index2) => {
              const index = linkIndex++;
              return (
                <li key={`group-link-${index1}-${index2}`}>
                  <NavLink
                    link={link}
                    onMouseEnter={handleMouseEnter()}
                    onMouseLeave={handleMouseLeave}
                    ref={(el) => {
                      if (el) linksRef.current[index] = el;
                    }}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
};

const FeaturedImageLink = ({ link }: { link?: MenuLink }) => {
  const tCommon = useTranslations("common");
  if (!link) return null;

  return (
    <div className="hidden lg:block">
      <Link href={link.url} className="group block w-full max-w-[36.875rem]">
        <AspectRatio
          ratio={1.77245509}
          className="glass-surface overflow-hidden rounded-2xl bg-white/[0.05]"
        >
          <div className="size-full">
            <Badge className="absolute top-2 left-2">{tCommon("new")}</Badge>
            <div className="flex w-full flex-col items-center justify-center gap-6 pt-8">
              <div className="text-2xl font-semibold">{link.label}</div>
              <div className="w-[80%]">
                <AspectRatio
                  ratio={1.5}
                  className="overflow-hidden rounded-xl bg-slate-950/25"
                >
                  {link.image ? (
                    <img
                      src={link.image}
                      alt={link.label || ""}
                      className="size-full object-contain"
                    />
                  ) : (
                    <MediaPlaceholder className="size-full" />
                  )}
                </AspectRatio>
              </div>
            </div>
          </div>
        </AspectRatio>
      </Link>
    </div>
  );
};

const FeaturedLink = ({ link }: { link: MenuLink }) => {
  return (
    <a
      href={link.url}
      target={link.external ? "_blank" : undefined}
      rel={link.external ? "noopener noreferrer" : undefined}
      className="glass-surface group relative flex w-full overflow-hidden rounded-2xl bg-white/[0.055] px-8 py-7"
    >
      <div className="relative z-10 flex w-full items-center gap-6">
        <div className="flex size-12 shrink-0 rounded-lg bg-background">
          {link.icon && (
            <link.icon className="m-auto size-5 stroke-foreground" />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="text-lg font-semibold text-white">{link.label}</div>
          <div className="font-medium text-white/80">{link.description}</div>
        </div>
      </div>
      {link.background && (
        <img
          src={link.background}
          alt={link.label || ""}
          className="absolute top-0 left-0 size-full object-cover object-left-top opacity-75 brightness-50 transition-opacity duration-300 ease-out group-hover:opacity-95"
        />
      )}
    </a>
  );
};

const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(
  ({ link, onClick, onMouseEnter, onMouseLeave }, ref) => {
    const inner = (
      <>
        {link.icon && (
          <div className="flex size-6 shrink-0 rounded-md transition-colors duration-200 group-hover/navlink:bg-accent">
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
          className="group/navlink flex w-full gap-2 transition-opacity duration-200"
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
        className="group/navlink flex w-full gap-2 transition-opacity duration-200"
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
  profileLabel,
  accountLabel,
  onOpenAccount,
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
                  <Button
                    variant="outline"
                    aria-haspopup="dialog"
                    onClick={onOpenAccount}
                  >
                    {accountLabel}
                  </Button>
                  <Button variant="outline"asChild>
                    <Link href="/profile" onClick={onClose}>
                      {profileLabel}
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
