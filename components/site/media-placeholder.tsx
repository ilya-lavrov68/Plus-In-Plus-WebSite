import { BrandMark } from "@/components/site/logo";
import { cn } from "@/lib/utils";

interface MediaPlaceholderProps {
  className?: string;
  markClassName?: string;
}

/**
 * Нейтральный медиа-слот, пока студия не загрузила свою съёмку.
 *
 * Пустой слот — это ровная поверхность и знак по центру: ни растра, ни
 * градиентных кругов, ни «набора» вместо фотографии. Пустое место не спорит с
 * содержанием полосы и не выглядит сломанной картинкой.
 */
export function MediaPlaceholder({ className, markClassName }: MediaPlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate flex w-full items-center justify-center overflow-hidden bg-[var(--pip-surface-dark)]",
        className,
      )}
    >
      <BrandMark
        className={cn("h-5 w-auto text-white/25", markClassName)}
      />
    </div>
  );
}
