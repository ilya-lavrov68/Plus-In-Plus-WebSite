import {
  ProductDemo,
  type ProductDemoLabels,
} from "@/components/site/product-demo";
import { SiteFrame } from "@/components/site/site-frame";
import { cn } from "@/lib/utils";

/**
 * Обложка кейса — макет, а не картинка-заглушка.
 *
 * Владелец выбрал для витрины направление «макеты и скриншоты»: у студии нет
 * фотосъёмки кейсов, зато есть собственный интерфейс, собственный сайт и
 * собственный знак. Показываем именно их — тот же лаунчер, что в первом
 * экране, тот же сайт, ту же айдентику. Так обложка не врёт о работе и не
 * выглядит стоком.
 *
 * Все три сцены рисуются разметкой: резко на любом экране, без веса картинок
 * и без градиентной дымки.
 */
export type WorkCoverScene = "app" | "site" | "brand";

export function WorkCover({
  scene,
  labels,
  className,
}: {
  scene: WorkCoverScene;
  labels?: ProductDemoLabels;
  className?: string;
}) {
  if (scene === "app" && labels) {
    return (
      <div
        className={cn(
          "absolute inset-0 overflow-hidden bg-[#0B0A0B]",
          className,
        )}
      >
        <ProductDemo labels={labels} still />
      </div>
    );
  }

  if (scene === "site") {
    return (
      <div className={cn("absolute inset-0 overflow-hidden", className)}>
        <SiteFrame />
      </div>
    );
  }

  return <BrandCover className={className} />;
}

/** Палитра студии — четыре плоских тона, без переходов. */
const BRAND_SWATCHES = [
  { hex: "#110F10", className: "bg-[#110F10]" },
  { hex: "#EEEEEE", className: "bg-[#EEEEEE]" },
  { hex: "#FF5F01", className: "bg-[#FF5F01]" },
  { hex: "#DCF4CA", className: "bg-[#DCF4CA]" },
];

/**
 * Айдентика: знак, шрифтовой образец, палитра и три носителя в одном кадре.
 *
 * Пустая плоскость на большом кадре читалась бы как незаполненная работа,
 * поэтому доска собрана как настоящая презентация айдентики: сверху знак,
 * в середине образец шрифта, ниже палитра с номерами и полоса носителей —
 * визитка, постер и бейдж.
 */
function BrandCover({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col justify-between overflow-hidden bg-[#1C1A1B] p-5 sm:p-7 lg:p-10",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <img
          src="/assets/logos/npip.svg"
          alt=""
          width={180}
          height={42}
          className="h-6 w-auto sm:h-8 lg:h-10"
        />
        <span className="font-mono text-[10px] text-white/40 sm:text-[11px]">
          2024—2026
        </span>
      </div>

      <div className="flex flex-1 items-center justify-between gap-6">
        <span className="text-[clamp(3rem,9vw,7rem)] leading-[0.78] font-medium tracking-[-0.05em] text-white/90">
          Aa
        </span>

        <ul className="flex items-end gap-2 sm:gap-3">
          {BRAND_SWATCHES.map((swatch) => (
            <li key={swatch.hex} className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "block size-7 rounded-[var(--radius-xs)] sm:size-10 lg:size-12",
                  swatch.className,
                )}
              />
              <span className="font-mono text-[9px] text-white/35 sm:text-[10px]">
                {swatch.hex}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/*
        Носители: три плоские плашки показывают, как знак живёт на визитке,
        постере и бейдже. Это композиция из настоящих элементов бренда, а не
        картинка из стока.
      */}
      <div className="mt-5 flex items-stretch gap-2 sm:gap-3 lg:mt-7">
        <span className="flex h-14 flex-1 items-center justify-center rounded-[var(--radius-sm)] bg-white/[0.05] sm:h-16 lg:h-20">
          <img
            src="/assets/logos/npip.svg"
            alt=""
            width={180}
            height={42}
            className="h-3 w-auto opacity-70 sm:h-3.5"
          />
        </span>
        <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[#FF5F01] sm:h-16 sm:w-20 lg:h-20 lg:w-24">
          <span className="text-[clamp(1rem,2vw,1.75rem)] leading-none font-medium text-[#0E1015]">
            +
          </span>
        </span>
        <span className="flex h-14 w-16 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-white/[0.05] sm:h-16 sm:w-20 lg:h-20 lg:w-24">
          <span className="grid size-7 place-items-center rounded-full bg-[#DCF4CA] sm:size-8">
            <span className="text-[11px] font-semibold text-[#0E1015]">
              PIP
            </span>
          </span>
        </span>
      </div>
    </div>
  );
}

/**
 * Миниатюра кейса: та же сцена, сведённая к знаку.
 *
 * В полосе миниатюр окно продукта в 160 px превращается в шум, поэтому каждая
 * сцена повторяется тремя-четырьмя деталями — по ним работа узнаётся, а
 * читаемость даёт подпись под миниатюрой.
 */
export function WorkCoverMini({
  scene,
  className,
}: {
  scene: WorkCoverScene;
  className?: string;
}) {
  if (scene === "brand") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex size-full items-center justify-center bg-[#161415]",
          className,
        )}
      >
        <img
          src="/assets/logos/npip.svg"
          alt=""
          width={180}
          height={42}
          className="h-4 w-auto"
        />
      </span>
    );
  }

  if (scene === "site") {
    return (
      <span
        aria-hidden="true"
        className={cn("flex size-full flex-col bg-[#0B0A0B]", className)}
      >
        <span className="flex h-4 shrink-0 items-center gap-1 bg-white/[0.05] px-2">
          <span className="size-1 rounded-full bg-white/25" />
          <span className="size-1 rounded-full bg-white/15" />
        </span>
        <span className="flex min-h-0 flex-1 flex-col justify-between p-2">
          <span className="h-1.5 w-1/2 rounded-[var(--radius-xs)] bg-white/70" />
          <span className="flex flex-col gap-1">
            <span className="h-1 w-3/4 rounded-[var(--radius-xs)] bg-white/[0.16]" />
            <span className="h-1 w-2/3 rounded-[var(--radius-xs)] bg-white/[0.10]" />
          </span>
        </span>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn("flex size-full gap-1 bg-[#0B0A0B] p-1.5", className)}
    >
      <span className="flex w-3 shrink-0 flex-col items-center gap-1">
        <span className="size-2 rounded-[var(--radius-xs)] bg-[var(--pip-accent-signal)]/80" />
        <span className="size-2 rounded-[var(--radius-xs)] bg-white/[0.10]" />
        <span className="size-2 rounded-[var(--radius-xs)] bg-white/[0.10]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="h-1 w-2/3 rounded-[var(--radius-xs)] bg-white/60" />
        <span className="h-1 w-1/2 rounded-[var(--radius-xs)] bg-white/[0.14]" />
        <span className="mt-auto h-1 w-1/3 rounded-[var(--radius-xs)] bg-white/[0.10]" />
      </span>
    </span>
  );
}
