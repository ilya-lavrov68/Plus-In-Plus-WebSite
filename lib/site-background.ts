import { getPublicSiteSettings } from "@/lib/public-site-settings";

/**
 * Фон первого экрана из настроек сайта.
 * `""` означает «света нет» — страница остаётся на холсте.
 */
export async function getHeroBackground(): Promise<string> {
  const settings = await getPublicSiteSettings();
  return (settings.heroBackground ?? "").trim();
}
