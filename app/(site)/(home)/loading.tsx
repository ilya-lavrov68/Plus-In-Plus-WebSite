import { PublicPageSkeleton } from "@/components/site/public-skeleton";

/**
 * Скелетон главной. Живёт в собственной группе `(home)`, а не в корне сайта:
 * иначе граница загрузки стала бы предком динамических страниц (`/work/[slug]`,
 * `/services/[slug]`) и они отдавали бы оболочку вместо честного 404.
 */
export default function HomeLoading() {
  return <PublicPageSkeleton />;
}
