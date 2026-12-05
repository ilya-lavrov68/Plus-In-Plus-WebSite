import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";

import { hasPublicAsset } from "@/lib/asset-exists";
import { SectionHead } from "@/components/site/section-head";
import { productDemoLabels } from "@/components/site/product-demo-labels";
import { WorkShowcase } from "@/components/site/work-showcase";
import type { WorkCoverScene } from "@/components/site/work-cover";
import { getRequestLocale } from "@/lib/request-locale";
import { getRequestTranslations } from "@/lib/server-i18n";
import { localizeWorkCases, WORK_CASES } from "@/lib/work-cases";
import { cn } from "@/lib/utils";

interface WorkBandProps {
  /** Сколько работ показывать в полосе. */
  limit?: number;
  /** Адрес раздела «Работы» — тихая ссылка в шапке полосы. */
  allHref?: string;
  heading?: string;
  lead?: string;
  /** Имя раздела для шапки полосы. */
  section?: string;
  className?: string;
}

/**
 * Полоса «Работы» на главной.
 *
 * Одна витрина вместо лестницы: крупный кадр выбранной работы и полоса
 * миниатюр под ним (`components/site/work-showcase.tsx`). Владелец назвал
 * прежнюю сетку «фуфулшмерцем»: карточки разного размера и на разных уровнях
 * читались как случайность, а не как замысел. Кадр по-прежнему показывается
 * целиком, в собственных пропорциях.
 */
export async function WorkBand({
  limit,
  allHref,
  heading,
  lead,
  section = "Работы",
  className,
}: WorkBandProps) {
  const [locale, t, demoT] = await Promise.all([
    getRequestLocale(),
    getRequestTranslations("work"),
    getRequestTranslations("productDemo"),
  ]);
  const workLocale = locale === "ru" ? "ru" : "en";
  const items = localizeWorkCases(WORK_CASES, workLocale).slice(
    0,
    limit ?? WORK_CASES.length,
  );

  return (
    <section id="work" className={cn("section-y", className)}>
      <div className="container">
        <SectionHead
          label={section}
          heading={heading ?? t("title")}
          lead={lead ?? t("lead")}
          action={
            allHref ? (
              <Link
                href={allHref}
                className="group inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-[6px] transition-colors hover:text-signal hover:underline focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {t("all")}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:translate-x-1"
                />
              </Link>
            ) : null
          }
        />

        <WorkShowcase
          items={items.map((item) => ({
            slug: item.slug,
            title: item.title,
            discipline: item.discipline,
            year: item.year,
            summary: item.summary,
            cover: item.cover ?? "",
            coverAlt: item.coverAlt,
            hasCover: hasPublicAsset(item.cover),
            /*
             * Обложка кейса — макет студии: у «Line Launcher» окно продукта, у
             * «Сайта студии» окно сайта, у айдентики доска бренда. Пока нет
             * съёмки кейсов, показываем то, что действительно сделано.
             */
            scene: workCoverScene(item.slug, item.frame),
          }))}
          openLabel={t("open")}
          demoLabels={productDemoLabels(demoT)}
        />
      </div>
    </section>
  );
}

/**
 * Какая сцена рисует обложку кейса.
 *
 * Кадр приложения и кадр сайта уже есть в данных кейса (`frame`), айдентика
 * узнаётся по слагу: это единственный кейс, у которого обложка — знак студии.
 */
function workCoverScene(
  slug: string,
  frame?: "app" | "site",
): WorkCoverScene | undefined {
  if (frame === "app") return "app";
  if (frame === "site") return "site";
  if (slug === "plus-in-plus-brand") return "brand";
  return undefined;
}
