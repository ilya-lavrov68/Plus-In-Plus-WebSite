import { SiteBackdrop } from "@/components/site/site-backdrop";
import { getHeroBackground } from "@/lib/site-background";

/**
 * Свет первого экрана обычной страницы.
 *
 * Ссылку владелец задаёт один раз в настройках сайта («Фон первого экрана»)
 * и она работает на всех страницах, кроме продуктовых: у продукта свой фон.
 * Пустое значение — просто холст, без выдуманного градиента.
 */
export async function SiteGlow({ className }: { className?: string }) {
  const source = await getHeroBackground();
  if (!source) return null;
  return (
    <SiteBackdrop
      source={source}
      className={className ?? "pointer-events-none absolute inset-0 -z-10"}
    />
  );
}
