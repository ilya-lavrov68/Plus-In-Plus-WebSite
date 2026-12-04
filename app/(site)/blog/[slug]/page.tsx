import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { localizeBlogPosts } from "@/lib/blog-localization";
import { getPublishedPosts } from "@/lib/data";
import { getRequestLocale } from "@/lib/request-locale";
import { createPageMetadata } from "@/lib/seo";
import { getRequestTranslations } from "@/lib/server-i18n";
import { mergeCatalogPosts, STUDIO_BLOG_POSTS } from "@/lib/studio-catalog";
import BlogPostContent from "./content";

export const dynamic = "force-dynamic";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  /*
   * Метаданные ищут статью тем же способом, что и страница: в базе, а если её
   * там нет — в реестре студии. Раньше здесь смотрели только базу, и статья из
   * реестра отдавала 404 ещё до рендера: из журнала в неё было не перейти.
   */
  const [dbPosts, locale, t] = await Promise.all([
    getPublishedPosts(),
    getRequestLocale(),
    getRequestTranslations("blog"),
  ]);
  const merged = mergeCatalogPosts(dbPosts);
  const post =
    localizeBlogPosts(
      merged.length ? merged : STUDIO_BLOG_POSTS,
      t,
      locale,
    ).find((item) => item.slug === slug) ?? null;
  if (!post) notFound();

  return createPageMetadata({
    title: `${post.title} — Plus In Plus`,
    description: post.excerpt,
    path: `/blog/${encodeURIComponent(slug)}`,
    image: post.image,
    type: "article",
    locale,
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;

  // Keep existence checks ahead of any loading/Suspense boundary. Otherwise
  // Next.js streams a 200 shell before the missing article can return a 404.
  return BlogPostContent({ slug });
}
