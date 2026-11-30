import { HazeSurface } from "@/components/ui/haze-surface";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";
import { BrandMark } from "@/components/site/logo";
import { cn } from "@/lib/utils";

interface MediaPlaceholderProps {
  className?: string;
  markClassName?: string;
}

/**
 * Нейтральный медиа-слот, пока студия не загрузила свою съёмку.
 * Фактуру рисует hazeglow (`slate`): графитовый растр dither без цвета и
 * движения, поэтому пустое место не спорит с содержанием полосы. Ручной
 * CSS-точечной сетки больше нет — она читалась как «ужас из точек».
 */
export function MediaPlaceholder({
  className,
  markClassName,
}: MediaPlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate flex w-full items-center justify-center overflow-hidden bg-[var(--pip-surface-dark,#0b0b0d)]",
        className,
      )}
    >
      <HazeSurface preset="slate" cell={HAZEGLOW_CELL.section} className="-z-10" />
      <BrandMark
        className={cn("h-12 w-auto opacity-30", markClassName)}
      />
    </div>
  );
}
