import {
  Navbar10,
  type NavbarJournalPost,
  type NavbarProduct,
} from "@/components/blocks/navbar10";
import { localizeBlogPosts } from "@/lib/blog-localization";
import { POST_COVER_PLACEHOLDER } from "@/lib/content-placeholders";
import { getPublishedPosts } from "@/lib/data";
import { getRequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import { mergeCatalogPosts, STUDIO_BLOG_POSTS } from "@/lib/studio-catalog";
import { listPublishedStudioProducts, studioProductPath } from "@/lib/studio-products";

/**
 * Шапка сайта.
 *
 * Список продуктов в меню собирается из админки: опубликованные продукты
 * студии приходят из базы. Пока там пусто, работает статический реестр
 * `lib/products.ts` — шапка не остаётся без продукта на чистой установке.
 *
 * Журнал в меню — три последних материала: свежая статья видна прямо в
 * шапке, а не только полосой на главной. Как и с продуктами, пустая база не
 * оставляет меню пустым: тогда работает реестр студии.
 *
 * Ошибку чтения базы глушим осознанно: шапка не должна падать из-за витрины.
 */
export async function Navbar() {
  const locale = await getRequestLocale();

  let products: NavbarProduct[] | undefined;
  try {
    const published = await listPublishedStudioProducts();
    if (published.length > 0) {
      products = published.map((product) => ({
        name: product.name,
        badge: product.version || undefined,
        description:
          (locale === "en" ? product.taglineEn || product.taglineRu : product.taglineRu || product.taglineEn) ||
          undefined,
        href: studioProductPath(product),
      }));
    }
  } catch {
    products = undefined;
  }

  let journal: NavbarJournalPost[] | undefined;
  try {
    const [dbPosts, tBlog] = await Promise.all([
      getPublishedPosts(3),
      getRequestTranslations("blog"),
    ]);
    const fromDb = mergeCatalogPosts(dbPosts);
    const source = fromDb.length ? fromDb : STUDIO_BLOG_POSTS;
    // Свежесть считаем по исходной дате, а не по подписи: подпись уже
    // переведена на язык страницы, и разобрать её обратно нельзя.
    const localized = localizeBlogPosts(source, tBlog, locale);
    journal = localized.slice(0, 3).map((post, index) => ({
      title: post.title,
      href: `/blog/${post.slug}`,
      // Заглушку вместо обложки в шапку не отдаём: пока владелец не загрузил
      // настоящее превью, виджет живёт без картинки.
      image:
        post.image && post.image !== POST_COVER_PLACEHOLDER ? post.image : undefined,
      meta: post.dateLabel,
      // ISO-дата нужна виджету для живого отсчёта: подпись уже переведена,
      // а разобрать её обратно в момент нельзя.
      publishedAt: publicationIso(source[index].publishedAt ?? source[index].dateLabel),
      excerpt: post.excerpt,
      fresh: isFreshPost(source[index].publishedAt ?? source[index].dateLabel),
    }));
  } catch {
    journal = undefined;
  }

  return <Navbar10 products={products} journal={journal} />;
}

/**
 * «Новое» рядом с журналом — только если свежий материал действительно свежий.
 * Студия выпускает материалы раз в месяц-полтора, поэтому окно — три месяца.
 * Дальше метка снимается сама: постоянное «новое» врёт.
 */
function publicationIso(date: Date | string | null | undefined): string | undefined {
  if (date === null || date === undefined || date === "") return undefined;
  const time = date instanceof Date ? date.getTime() : Date.parse(String(date));
  return Number.isFinite(time) ? new Date(time).toISOString() : undefined;
}

function isFreshPost(date: Date | string): boolean {
  const time = date instanceof Date ? date.getTime() : Date.parse(date);
  if (!Number.isFinite(time)) return false;
  return Date.now() - time < 90 * 24 * 60 * 60 * 1000;
}
