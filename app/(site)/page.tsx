import { ClosingBand } from "@/components/site/closing-band";
import { Hero } from "@/components/site/hero";
import { HomeProduct } from "@/components/site/home-product";
import { JournalBand } from "@/components/site/journal-band";
import { ProcessSection } from "@/components/site/process-section";
import { ServicesBand } from "@/components/site/services-band";
import { WorkBand } from "@/components/site/work-band";
import { localizeBlogPosts } from "@/lib/blog-localization";
import { getPublishedPosts } from "@/lib/data";
import { getRequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import { mergeCatalogPosts, STUDIO_BLOG_POSTS } from "@/lib/studio-catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Словари берутся отдельными константами: tests/i18n.test.cjs сверяет
  // `t("ключ")` с каталогом по паре «переменная → namespace», поэтому
  // деструктуризация из Promise.all спрятала бы от проверки missing message.
  const t = await getRequestTranslations("news");
  const tHome = await getRequestTranslations("home");
  const tBlog = await getRequestTranslations("blog");
  const [dbPosts, locale] = await Promise.all([getPublishedPosts(3), getRequestLocale()]);
  // Материалы из базы; пока таблицы нет или она пуста — реестр студии, чтобы
  // журнал на главной не оставался пустым (как и продукт из реестра).
  const localized = localizeBlogPosts(mergeCatalogPosts(dbPosts), tBlog, locale);
  const posts = (localized.length ? localized : localizeBlogPosts(STUDIO_BLOG_POSTS, tBlog, locale)).slice(0, 3);

  return (
    <>
      <Hero />
      {/* После первого экрана — что студия делает: три практики строками и
          ссылка в каталог услуг. Дальше продукт, работы и процесс. */}
      <ServicesBand section={tHome("sectionServices")} />
      {/* Продукт студии — как на продуктовой странице: имя, одна строка,
          действия. Дальше доказательства и процесс. */}
      <HomeProduct section={tHome("sectionProduct")} />
      <WorkBand
        limit={3}
        allHref="/work"
        heading={tHome("workTitle")}
        lead={tHome("workLead")}
        section={tHome("sectionWork")}
      />
      <ProcessSection section={tHome("sectionProcess")} />
      <JournalBand
        heading={t("title")}
        lead={t("description")}
        posts={posts}
        categoryLabels={{
          Design: tBlog("categoryDesign"),
          Studio: tBlog("categoryStudio"),
          Outdoor: tBlog("categoryOutdoor"),
        }}
        readTimeTemplate={String(tBlog.raw("readTime"))}
        readLabel={tBlog("read")}
        allLabel={tBlog("allPosts")}
        emptyTitle={tBlog("empty.title")}
        emptyDescription={tBlog("empty.description")}
        section={tHome("sectionJournal")}
      />
      <ClosingBand section={tHome("sectionContact")} />
    </>
  );
}
