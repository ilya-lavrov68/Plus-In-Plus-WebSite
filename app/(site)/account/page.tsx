import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, FileText } from "@/components/ui/icons";

import { auth } from "@/auth";
import { LogoutButton } from "@/components/site/account/logout-button";
import { PrivacyControls } from "@/components/site/account/privacy-controls";
import { PasswordForm } from "@/components/site/account/password-form";
import { ProfileDetailsForm } from "@/components/site/account/profile-details-form";
import { EmptyState } from "@/components/site/empty-state";
import { OrderCard } from "@/components/site/order-card";
import { SecuritySettings } from "@/components/site/security-settings";
import { UserAvatar } from "@/components/site/user-avatar";
import { Button } from "@/components/ui/button";
import { findAccountById, listPasskeys, type PasskeyRecord } from "@/lib/accounts";
import { getCartCount } from "@/lib/cart";
import { getCustomerOrders, type CustomerOrder } from "@/lib/customer-orders";
import { formatKopecks } from "@/lib/pricing";
import { getRequestLocale, type RequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import { localAvatarPath } from "@/lib/upload-policy";
import { profileName } from "@/lib/user-profile";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getRequestTranslations("account");
  return { title: t("title"), robots: { index: false, follow: false } };
}

/**
 * Чтение аккаунта не должно ронять кабинет целиком.
 *
 * Устаревшая схема без таблицы ключей доступа или недоступный файл базы
 * раньше превращали страницу в экран ошибки. Теперь каждый запрос
 * разрешается отдельно: что прочиталось — показываем, что нет — подставляем
 * данные сессии и пишем ошибку в лог.
 */
async function loadAccount(userId: string): Promise<{
  account: Awaited<ReturnType<typeof findAccountById>>;
  passkeys: PasskeyRecord[];
}> {
  const [accountResult, passkeysResult] = await Promise.allSettled([
    findAccountById(userId),
    listPasskeys(userId),
  ]);

  if (accountResult.status === "rejected") {
    console.error("Account page: failed to read account:", accountResult.reason);
  }
  if (passkeysResult.status === "rejected") {
    console.error("Account page: failed to read passkeys:", passkeysResult.reason);
  }

  return {
    account: accountResult.status === "fulfilled" ? accountResult.value : null,
    passkeys: passkeysResult.status === "fulfilled" ? passkeysResult.value : [],
  };
}

/** Статусы, при которых заявка ещё в работе: оплачена или ждёт действий. */
const ACTIVE_ORDER_STATUSES = [
  "pending",
  "quote_requested",
  "negotiating",
  "priced",
  "awaiting_payment",
  "paid",
  "in_progress",
];

function formatDate(
  value: Date | string | null | undefined,
  locale: RequestLocale,
): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function SectionHead({
  id,
  title,
  lead,
}: {
  id: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="mb-6">
      <h2 id={`${id}-title`} className="type-title text-foreground">
        {title}
      </h2>
      {lead ? (
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {lead}
        </p>
      ) : null}
      {/* Волосяная линия вместо рамки: раздел отделяется линией, не обводкой. */}
      <div aria-hidden="true" className="mt-4 h-px bg-white/[0.08]" />
    </div>
  );
}

const formatNumber = (value: number, locale: RequestLocale) =>
  new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "en-GB").format(value);

export default async function AccountPage() {
  const [session, t, tOrders, locale] = await Promise.all([
    auth(),
    getRequestTranslations("account"),
    getRequestTranslations("orders"),
    getRequestLocale(),
  ]);

  if (!session?.user?.id) redirect("/login");

  const [{ account, passkeys }, orders, cartCount] = await Promise.all([
    loadAccount(session.user.id),
    getCustomerOrders(),
    getCartCount(),
  ]);

  if (account?.isBlocked) redirect("/login");

  const email = account?.email ?? session.user.email ?? "";
  const displayName =
    profileName({ firstName: account?.firstName, lastName: account?.lastName }) ||
    session.user.name ||
    email;
  const role = account?.role ?? session.user.role ?? "USER";
  const staff = ["FOUNDER", "ADMIN", "MANAGER"].includes(role);
  const sessionRole = session.user.role ?? "USER";
  const staffSession = ["FOUNDER", "ADMIN", "MANAGER"].includes(sessionRole);

  const activeOrders = orders.filter((order) =>
    ACTIVE_ORDER_STATUSES.includes(order.status),
  );
  const paidKopecks = orders.reduce(
    (sum, order: CustomerOrder) =>
      sum +
      order.invoices
        .filter((invoice) => invoice.status === "succeeded")
        .reduce((invoiceSum, invoice) => invoiceSum + invoice.amount, 0),
    0,
  );
  const currency = orders[0]?.currency ?? "RUB";

  const sections = [
    { id: "overview", label: t("navOverview") },
    { id: "profile", label: t("navProfile") },
    { id: "security", label: t("navSecurity") },
    { id: "orders", label: t("navOrders") },
    { id: "privacy", label: t("navPrivacy") },
  ];

  const stats = [
    {
      label: t("statOrders"),
      value: formatNumber(orders.length, locale),
    },
    {
      label: t("statActive"),
      value: formatNumber(activeOrders.length, locale),
    },
    {
      label: t("statPaid"),
      value: paidKopecks > 0 ? formatKopecks(paidKopecks, currency, locale) : "—",
    },
    {
      label: t("statCart"),
      value:
        cartCount > 0
          ? t("statCartItems", { count: cartCount })
          : t("statCartEmpty"),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-16 md:pt-24">
      <header>
        <p className="type-label text-muted-foreground">{t("eyebrow")}</p>
        <h1 className="type-display-medium mt-4 text-balance">{t("title")}</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
          {t("subtitle")}
        </p>
        <div aria-hidden="true" className="mt-8 h-px bg-white/[0.08]" />
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-16">
        {/*
          Слева — кто вошёл и оглавление кабинета, справа — разделы. На мобиле
          оглавление становится строкой-лентой под шапкой: без «селекта»,
          который прячет половину разделов за лишним нажатием.
        */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-center gap-3">
            <UserAvatar
              user={{
                firstName: account?.firstName ?? "",
                lastName: account?.lastName ?? "",
                email,
                avatar: localAvatarPath(account?.avatar ?? session.user.avatar),
              }}
              size={36}
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {displayName}
              </p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
            </div>
          </div>

          <nav aria-label={t("navLabel")} className="mt-6">
            <ul className="-mx-1 flex flex-wrap gap-1 lg:mx-0 lg:flex-col lg:flex-nowrap">
              {sections.map((section) => (
                <li key={section.id} className="shrink-0">
                  <a
                    href={`#${section.id}`}
                    className="inline-flex h-9 items-center rounded-[var(--radius-md)] px-3 text-[13px] font-medium whitespace-nowrap text-foreground/70 transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.06] hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div aria-hidden="true" className="mt-6 h-px bg-white/[0.08]" />
          <div className="mt-4 flex flex-col gap-1">
            <Link
              href="/cart"
              className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-md)] px-3 text-[13px] font-medium text-foreground/70 transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.06] hover:text-foreground"
            >
              <FileText aria-hidden="true" className="size-4" />
              {t("ordersAction")}
            </Link>
            {staff ? (
              <Link
                href={role === "MANAGER" ? "/manager/orders" : "/admin/dashboard"}
                className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-md)] px-3 text-[13px] font-medium text-foreground/70 transition-colors duration-[var(--pip-motion-hover)] hover:bg-white/[0.06] hover:text-foreground"
              >
                {role === "MANAGER" ? t("managerPanel") : t("staffPanel")}
                <ChevronRight aria-hidden="true" className="size-3.5" />
              </Link>
            ) : null}
            <LogoutButton />
          </div>
        </aside>

        <div className="min-w-0 space-y-16">
          <section id="overview" aria-labelledby="overview-title">
            <SectionHead
              id="overview"
              title={t("overviewTitle")}
              lead={t("overviewLead")}
            />

            <dl className="divide-y divide-white/[0.06]">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-wrap items-baseline justify-between gap-4 py-4"
                >
                  <dt className="type-label text-muted-foreground">
                    {stat.label}
                  </dt>
                  <dd className="text-2xl font-medium tracking-tight text-foreground">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            <dl className="mt-6 divide-y divide-white/[0.06] text-sm">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{t("roleLabel")}</dt>
                <dd className="font-medium text-foreground">{role}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{t("sessionLabel")}</dt>
                <dd className="font-medium text-foreground">
                  {staffSession ? t("sessionStaff") : t("sessionCustomer")}
                </dd>
              </div>
              {account?.createdAt ? (
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">{t("eyebrow")}</dt>
                  <dd className="font-medium text-foreground">
                    {t("memberSince", {
                      date: formatDate(account.createdAt, locale),
                    })}
                  </dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section id="profile" aria-labelledby="profile-title">
            <SectionHead
              id="profile"
              title={t("profileTitle")}
              lead={t("profileLead")}
            />
            <ProfileDetailsForm
              sessionRole={sessionRole}
              initialUser={{
                email,
                firstName: account?.firstName ?? session.user.firstName ?? "",
                lastName: account?.lastName ?? session.user.lastName ?? "",
                avatar: localAvatarPath(account?.avatar ?? session.user.avatar),
                role,
              }}
            />
          </section>

          <section id="security" aria-labelledby="security-title">
            <SectionHead
              id="security"
              title={t("securityTitle")}
              lead={t("securityLead")}
            />
            <h3 className="type-label mb-4 text-muted-foreground">
              {t("passwordTitle")}
            </h3>
            <PasswordForm />
            <div aria-hidden="true" className="mt-10 h-px bg-white/[0.08]" />
            <div className="mt-8">
              <SecuritySettings
                required={["FOUNDER", "ADMIN", "MANAGER"].includes(role)}
                initialTotpEnabled={Boolean(account?.mfaSecret)}
                initialPasskeys={passkeys.map((passkey) => ({
                  id: passkey.id,
                  name: passkey.name,
                }))}
              />
            </div>
          </section>

          <section id="privacy" aria-labelledby="privacy-title">
            <SectionHead
              id="privacy"
              title={t("privacyTitle")}
              lead={t("privacyLead")}
            />
            <PrivacyControls staff={staff} />
          </section>

          <section id="orders" aria-labelledby="orders-title">
            <SectionHead
              id="orders"
              title={t("ordersTitle")}
              lead={t("ordersLead")}
            />
            {orders.length === 0 ? (
              <EmptyState
                icon={FileText}
                title={t("ordersEmpty")}
                description={t("ordersEmptyBody")}
              />
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button asChild variant="outline">
                <Link href="/cart">
                  {t("ordersAction")}
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Link>
              </Button>
              <p className="text-xs text-muted-foreground">
                {tOrders("subtitle")}
              </p>
            </div>
          </section>

          {/* Поддержка — строка, а не плитка: раздел закрывается текстом и ссылкой. */}
          <section aria-labelledby="support-title">
            <div aria-hidden="true" className="h-px bg-white/[0.08]" />
            <h2 id="support-title" className="mt-6 text-base font-medium">
              {t("supportTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t("supportBody")}
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/contact">{t("supportAction")}</Link>
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}
