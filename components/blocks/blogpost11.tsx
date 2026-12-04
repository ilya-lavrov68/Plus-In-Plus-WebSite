import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@/components/ui/icons";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { POST_COVER_PLACEHOLDER } from "@/lib/content-placeholders";
import { STUDIO_BLOG_POSTS, type CatalogBlogPost } from "@/lib/studio-catalog";

export interface Blogpost11Props {
  post?: CatalogBlogPost;
  previousPost?: CatalogBlogPost | null;
  nextPost?: CatalogBlogPost | null;
  previousLabel?: string;
  nextLabel?: string;
  navigationLabel?: string;
}

const Blogpost11 = ({
  post = STUDIO_BLOG_POSTS[0],
  previousPost,
  nextPost,
  previousLabel = "Previous",
  nextLabel = "Next",
  navigationLabel = "Article navigation",
}: Blogpost11Props) => {
  // Заглушка вместо обложки не рисуется: превью загружает владелец, а пока его
  // нет — статья живёт текстом на всю ширину, без пустого кадра.
  const cover =
    post.image && post.image !== POST_COVER_PLACEHOLDER
      ? post.image
      : undefined;

  return (
    <article className="section-y">
      <div className="container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {cover ? (
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-lg bg-[var(--pip-canvas)] lg:sticky lg:top-28">
                <img
                  src={cover}
                  alt={post.title}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          ) : null}

          <div
            className={
              cover
                ? "flex flex-col justify-center lg:col-span-7"
                : "flex flex-col justify-center lg:col-span-9"
            }
          >
            <p className="text-sm text-muted-foreground">{post.metaLabel}</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
              {post.title}
            </h1>
            {/* Мера набора: на широком экране строка не должна тянуться
                через весь контейнер — 68 знаков читаются, 120 нет. */}
            <p className="mt-6 max-w-[68ch] text-lg leading-[1.75] text-muted-foreground">
              {post.lead}
            </p>

            {post.author ? (
              <div className="mt-8 flex items-center gap-3.5">
                <Avatar className="size-11">
                  <AvatarFallback className="bg-secondary text-xs font-semibold text-foreground">
                    {post.author.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-sm font-medium text-foreground">
                    {post.author.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {post.author.role}
                  </div>
                </div>
              </div>
            ) : null}

            {post.author || post.quote?.trim() ? (
              <Separator className="my-8" />
            ) : null}

            {post.quote?.trim() ? (
              /*
               * Цитата — выноска на холсте: вертикальная волосяная линия
               * вместо плашки, как строки справки на остальных страницах.
               */
              <figure className="relative pl-6 md:pl-8">
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-px bg-white/[0.14]"
                />
                <blockquote className="text-lg leading-[1.7] font-medium text-foreground">
                  &ldquo;{post.quote}&rdquo;
                </blockquote>
                {post.quoteAttribution && (
                  <figcaption className="mt-3 text-xs text-muted-foreground">
                    — {post.quoteAttribution}
                  </figcaption>
                )}
              </figure>
            ) : null}

            {!post.htmlContent && post.sections && post.sections.length > 0 ? (
              <div className="mt-14 max-w-[68ch] space-y-12">
                {post.sections.map((section, idx) => (
                  <section key={idx} className="space-y-5">
                    <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                      {section.title}
                    </h2>
                    {section.subtitle && (
                      <p className="text-lg font-medium text-foreground/90">
                        {section.subtitle}
                      </p>
                    )}
                    {section.paragraphs.map((paragraph, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-base leading-[1.8] text-muted-foreground"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </section>
                ))}
                {post.closing && (
                  <p className="pt-2 text-lg font-medium text-foreground">
                    {post.closing}
                  </p>
                )}
              </div>
            ) : post.htmlContent ? (
              <div
                className="article-content mt-10 max-w-[68ch]"
                dangerouslySetInnerHTML={{ __html: post.htmlContent }}
              />
            ) : null}

            {(previousPost || nextPost) && (
              <>
                <Separator className="my-12" />
                <nav
                  aria-label={navigationLabel}
                  className="flex flex-wrap items-center justify-between gap-4"
                >
                  {previousPost ? (
                    <Button variant="outline" asChild>
                      <Link
                        href={`/blog/${previousPost.slug}`}
                        className="group"
                      >
                        <ArrowLeft className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:-translate-x-1" />
                        {previousLabel}
                      </Link>
                    </Button>
                  ) : (
                    <span />
                  )}

                  {nextPost ? (
                    <Button variant="outline" asChild>
                      <Link href={`/blog/${nextPost.slug}`} className="group">
                        {nextLabel}
                        <ArrowRight className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  ) : (
                    <span />
                  )}
                </nav>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export { Blogpost11 };
