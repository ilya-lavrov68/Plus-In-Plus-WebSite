import { cn } from "@/lib/utils";

/**
 * Кадр приложения.
 *
 * Скриншотов Line Launcher у студии пока нет, а пустой прямоугольник на первом
 * экране читается как сломанная картинка. Поэтому кадр собран из разметки:
 * строка окна с точками, рейл разделов и сетка серверов — та же геометрия, что
 * у лаунчера (рейл 56 px, карточка сетки, радиус ступени small). Сетка
 * растягивается по высоте кадра, поэтому внутри не остаётся пустой плоскости.
 * Когда появится снимок, он встанет внутрь рамки без правок композиции.
 *
 * Всё декоративное: `aria-hidden`, никакого текста, кроме имени продукта в
 * строке окна.
 */
export function ProductFrame({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 flex flex-col overflow-hidden bg-[var(--pip-canvas)]",
        className,
      )}
    >
      {/* Строка окна: три точки и имя продукта моно. */}
      <div className="flex h-9 shrink-0 items-center gap-1.5 bg-white/[0.04] px-3">
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/10" />
        <span className="size-2 rounded-full bg-white/10" />
        {label ? (
          <span className="ml-2 font-mono text-[10px] tracking-[0.14em] text-white/35 uppercase">
            {label}
          </span>
        ) : null}
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Рейл разделов: та же ширина и шаг, что в лаунчере. */}
        <div className="flex w-14 shrink-0 flex-col items-center gap-2 bg-white/[0.02] py-3">
          <span className="size-7 rounded-sm bg-white/[0.10]" />
          <span className="size-7 rounded-sm bg-white/[0.05]" />
          <span className="size-7 rounded-sm bg-white/[0.05]" />
          <span className="size-7 rounded-sm bg-white/[0.05]" />
        </div>

        {/* Рабочая область: титул и сетка серверов, которая забирает высоту. */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 md:gap-4 md:p-6">
          <div className="flex items-center justify-between">
            <span className="h-2.5 w-28 rounded-sm bg-white/[0.14]" />
            <span className="h-2 w-12 rounded-sm bg-white/[0.06]" />
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2 md:gap-3">
            {[0, 1, 2, 3].map((card) => (
              <div
                key={card}
                className={cn(
                  "flex min-h-0 flex-col overflow-hidden rounded-md p-2",
                  card === 0 ? "bg-white/[0.07]" : "bg-white/[0.04]",
                )}
              >
                {/* Обложка сервера забирает высоту карточки, подпись — под ней. */}
                <span className="min-h-0 flex-1 rounded-sm bg-white/[0.05]" />
                <span className="mt-2 flex items-center gap-2">
                  <span className="size-5 shrink-0 rounded-sm bg-white/[0.10]" />
                  <span className="h-2 w-1/2 rounded-sm bg-white/[0.10]" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
