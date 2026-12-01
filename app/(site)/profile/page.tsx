import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getRequestTranslations } from "@/lib/server-i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getRequestTranslations("account");
  return { title: t("title"), robots: { index: false, follow: false } };
}

/**
 * Профиль больше не отдельная страница: кабинет один, `/account`.
 *
 * Адрес оставлен редиректом ради старых ссылок, писем и закладок. Экран
 * «личные данные» — раздел кабинета, поэтому приземляем сразу на него.
 */
export default function ProfilePage() {
  redirect("/account#profile");
}
