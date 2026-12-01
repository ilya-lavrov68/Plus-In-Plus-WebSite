import Link from "next/link";

import { MediaPlaceholder } from "@/components/site/media-placeholder";
import { ProductFrame } from "@/components/site/product-frame";
import { SiteFrame } from "@/components/site/site-frame";
import { hasPublicAsset } from "@/lib/asset-exists";
import { ArrowUpRight } from "lucide-react";

import type { LocalizedWorkCase } from "@/lib/work-cases";
import { cn } from "@/lib/utils";

interface WorkCardProps {
  item: LocalizedWorkCase;
  openLabel: string;
  featured?: boolean;
  className?: string;
}

/**
 * Карточка работы. Кликабельна целиком и не использует масштабирование при
 * наведении: движение только в стрелке и подложке.
 */
export function WorkCard({ item, openLabel, featured = false, className }: WorkCardProps) {
  return (
    <Link
      href={`/work/${item.slug}`}
      data-reveal=""
      className={cn(
        "group flex h-full flex-col gap-5",
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-white/[0.055] p-1.5",
          featured && "p-2",
        )}
      >
        {item.frame === "app" ? (
          <div className="relative aspect-video w-full overflow-hidden bg-[var(--pip-canvas)]">
            <ProductFrame label={item.title} />
          </div>
        ) : item.frame === "site" ? (
          <div className="relative aspect-video w-full overflow-hidden bg-[var(--pip-canvas)]">
            <SiteFrame />
          </div>
        ) : hasPublicAsset(item.cover) ? (
          <img
            src={item.cover}
            alt={item.coverAlt ?? ""}
            loading="lazy"
            decoding="async"
            className={cn("aspect-video w-full object-contain")}
          />
        ) : (
          <MediaPlaceholder className="aspect-video" />
        )}
      </div>

      <div className="relative flex flex-1 flex-col gap-3 overflow-hidden px-1 py-1">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
          <span>{item.discipline}</span>
          <span className="tracking-normal normal-case">{item.year}</span>
        </p>
        <h3
          className={cn(
            "font-medium tracking-tight text-balance",
            featured ? "text-3xl md:text-4xl" : "text-xl md:text-2xl",
          )}
        >
          {item.title}
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground md:text-base">
          {item.summary}
        </p>
        <span className="mt-auto inline-flex items-center gap-2 pt-1 text-sm font-medium text-foreground">
          {openLabel}
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 text-muted-foreground transition-transform duration-[var(--pip-motion-hover)] ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
          />
        </span>
      </div>
    </Link>
  );
}
