import { cn } from "@/lib/utils";

/**
 * Скелетон рабочей области кабинета.
 *
 * Показывается при переходе между разделами `/admin` (`loading.tsx`): рабочая
 * область сразу перерисовывается в скелетон, поэтому посетитель не смотрит на
 * старую страницу, пока грузится новая. Рельс и колонка навигации остаются на
 * месте — их рисует layout, он не перемонтируется.
 */
export function AdminPageSkeleton({
  label,
  className,
}: {
  /** Текст для скринридера: «Загрузка раздела». */
  label: string;
  className?: string;
}) {
  const block = "animate-pulse rounded-xl bg-on-surface/8 motion-reduce:animate-none";
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn("flex min-h-0 flex-1 flex-col gap-4 p-4 sm:p-6", className)}
    >
      <span className="sr-only">{label}…</span>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className={cn(block, "h-7 w-56")} />
          <div className={cn(block, "h-4 w-72 max-w-full")} />
        </div>
        <div className={cn(block, "h-10 w-36 rounded-md")} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className={cn(block, "h-28")} />
        ))}
      </div>

      <div className={cn(block, "h-[280px]")} />
      <div className={cn(block, "h-[360px]")} />
    </div>
  );
}
