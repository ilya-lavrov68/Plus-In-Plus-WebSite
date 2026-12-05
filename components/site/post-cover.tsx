import { cn } from "@/lib/utils";

/**
 * Обложка материала в журнале — графика студии, а не картинка-заглушка.
 *
 * Раньше здесь стоял `post-cover.svg` с размытой световой массой: на тёмной
 * карточке он читался как мыльное пятно и обещал фотографию, которой нет.
 * Теперь обложка нарисована разметкой в той же графике, что и макеты кейсов:
 * плоские тона, крупная цифра выпуска и палитра. Ни одного градиента.
 *
 * Вариант выбирается категорией, поэтому обложки в полосе не повторяют друг
 * друга: дизайн — палитра и знак, студия — окно сайта, наружная реклама —
 * номер выпуска.
 */
export type PostCoverVariant = "board" | "window" | "index";

/** Категория материала → вариант обложки. */
export function postCoverVariant(category: string): PostCoverVariant {
  if (category === "Design") return "board";
  if (category === "Studio") return "window";
  return "index";
}

const SWATCHES = [
  "bg-[#EEEEEE]",
  "bg-[#FF5F01]",
  "bg-[#DCF4CA]",
  "bg-white/[0.14]",
];

export function PostCover({
  indexLabel,
  variant = "index",
  className,
}: {
  /** Номер выпуска: «01», «02»… */
  indexLabel: string;
  variant?: PostCoverVariant;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-[#1A1819] p-4 sm:p-5",
        className,
      )}
    >
      {/*
        Категория повторяется в подписи карточки, поэтому на обложке остаётся
        только номер выпуска: обложка не спорит с текстом под ней.
      */}
      <div className="flex items-baseline justify-end gap-3">
        <span className="font-mono text-[11px] tabular-nums text-white/30">
          {indexLabel}
        </span>
      </div>

      {variant === "board" ? (
        <div className="flex flex-1 items-end justify-between gap-4">
          <span className="text-[clamp(2rem,5vw,3.5rem)] leading-[0.8] font-medium tracking-[-0.05em] text-white/85">
            Aa
          </span>
          <span className="flex items-end gap-1.5">
            {SWATCHES.map((tone) => (
              <span
                key={tone}
                className={cn(
                  "block size-5 rounded-[var(--radius-xs)] sm:size-6",
                  tone,
                )}
              />
            ))}
          </span>
        </div>
      ) : null}

      {variant === "window" ? (
        <div className="flex flex-1 flex-col gap-2 rounded-[var(--radius-xs)] bg-black/25 p-3">
          <span className="flex items-center gap-1">
            <span className="size-1 rounded-full bg-white/25" />
            <span className="size-1 rounded-full bg-white/15" />
          </span>
          <span className="mt-2 h-3 w-2/3 rounded-[var(--radius-xs)] bg-white/70" />
          <span className="h-1.5 w-1/2 rounded-[var(--radius-xs)] bg-white/[0.16]" />
          <span className="mt-auto flex gap-2">
            <span className="h-8 flex-1 rounded-[var(--radius-xs)] bg-white/[0.08]" />
            <span className="h-8 flex-1 rounded-[var(--radius-xs)] bg-white/[0.08]" />
            <span className="h-8 w-1/4 rounded-[var(--radius-xs)] bg-white/[0.05]" />
          </span>
        </div>
      ) : null}

      {variant === "index" ? (
        <span className="flex flex-1 items-end text-[clamp(3rem,9vw,6rem)] leading-[0.78] font-medium tracking-[-0.06em] text-white/15">
          {indexLabel}
        </span>
      ) : null}
    </div>
  );
}
