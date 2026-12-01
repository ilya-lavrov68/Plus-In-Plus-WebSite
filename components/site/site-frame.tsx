import { cn } from "@/lib/utils";

/**
 * Кадр сайта для кейса «Сайт студии».
 *
 * Скриншотов сайта у студии пока нет, а пустое поле читается как сломанная
 * картинка. Поэтому кадр собран из той же разметки, что и настоящий первый
 * экран: строка браузера, навигация и утверждение крупной строкой. Это не
 * выдуманный интерфейс — это сам сайт, набранный тем же шрифтом и теми же
 * размерами, поэтому кадр не врёт о работе.
 */
export function SiteFrame({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 flex flex-col overflow-hidden bg-[var(--pip-canvas)]",
        className,
      )}
    >
      {/* Строка браузера: адрес моно, как в остальных кадрах. */}
      <div className="flex h-9 shrink-0 items-center gap-1.5 bg-white/[0.04] px-3">
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/10" />
        <span className="size-2 rounded-full bg-white/10" />
        <span className="ml-2 font-mono text-[10px] tracking-[0.14em] text-white/35 uppercase">
          plusinplus.ru
        </span>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:gap-6 md:p-8">
        {/* Навигация: имя студии слева, разделы справа. */}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.14em] text-white/50 uppercase">
            Plus In Plus
          </span>
          <span className="flex items-center gap-3">
            <span className="h-1.5 w-10 rounded-sm bg-white/[0.10]" />
            <span className="h-1.5 w-10 rounded-sm bg-white/[0.10]" />
            <span className="h-1.5 w-10 rounded-sm bg-white/[0.10]" />
          </span>
        </div>

        {/* Утверждение первого экрана — настоящее, тем же шрифтом. */}
        <p className="max-w-[16ch] text-[clamp(1.75rem,4.6vw,3.75rem)] leading-[0.94] font-medium tracking-[-0.03em] text-white">
          Plus In Plus
        </p>

        <div className="mt-auto flex flex-col gap-2">
          <span className="h-2 w-2/3 rounded-sm bg-white/[0.08]" />
          <span className="h-2 w-1/2 rounded-sm bg-white/[0.06]" />
        </div>
      </div>
    </div>
  );
}
