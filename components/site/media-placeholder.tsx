import { BrandMark } from "@/components/site/logo";
import { GradientField } from "@/components/site/gradient-field";
import { cn } from "@/lib/utils";

interface MediaPlaceholderProps {
  className?: string;
  markClassName?: string;
  /** Пресет поля: кадр студии тёплый, кадр софта холодный. */
  preset?: "studio" | "product" | "quiet";
}

/**
 * Нейтральный медиа-слот, пока студия не загрузила свою съёмку.
 *
 * Фактуру даёт мягкое градиентное поле и знак по центру — ни растра, ни
 * точечной сетки: пустое место не спорит с содержанием полосы и не выглядит
 * сломанной картинкой.
 */
export function MediaPlaceholder({
  className,
  markClassName,
  preset = "studio",
}: MediaPlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate flex w-full items-center justify-center overflow-hidden bg-[var(--pip-surface-dark)]",
        className,
      )}
    >
      <GradientField preset={preset} intensity={0.55} className="-z-10" />
      <BrandMark
        className={cn("h-5 w-auto text-white/25", markClassName)}
      />
    </div>
  );
}
