import { GradientBackdrop } from "@/components/site/gradient-backdrop";
import {
  BACKDROP_FADE,
  BACKDROP_FADE_FRAME,
  gradientFromLink,
  isImageLink,
} from "@/lib/product-background";

/**
 * Фон страницы из админки.
 *
 * Источник один и тот же для продуктов и для остальных страниц: ссылка
 * hazeglow (`…/generator#c=…`) или адрес картинки. Здесь только раскладка —
 * разбор ссылки и рисование живут в `lib/product-background.ts` и
 * `gradient-backdrop.tsx`, поэтому страница не знает, чем именно светится.
 */
export function SiteBackdrop({
  source,
  className,
  focus = "top",
}: {
  source?: string;
  className?: string;
  /** `frame` — свет собран вокруг кадра продукта, `top` — по верху страницы. */
  focus?: "top" | "frame";
}) {
  const value = (source ?? "").trim();
  if (!value) return null;

  const gradient = gradientFromLink(value);
  const image = !gradient && isImageLink(value) ? value : null;
  if (!gradient && !image) return null;

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        maskImage: focus === "frame" ? BACKDROP_FADE_FRAME : BACKDROP_FADE,
        WebkitMaskImage:
          focus === "frame" ? BACKDROP_FADE_FRAME : BACKDROP_FADE,
      }}
    >
      {gradient ? (
        <GradientBackdrop config={gradient} className="absolute inset-0" />
      ) : (
        <img src={image ?? ""} alt="" className="size-full object-cover" />
      )}
    </div>
  );
}
