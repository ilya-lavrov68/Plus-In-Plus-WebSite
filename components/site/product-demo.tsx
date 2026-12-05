"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface ProductDemoLabels {
  library: string;
  search: string;
  play: string;
  settings: string;
  mods: string;
  checking: string;
  ready: string;
  launching: string;
  caption: string;
  instances: { name: string; meta: string }[];
  modsList: string[];
  facts: { label: string; value: string }[];
  files: string[];
}

/**
 * Живой макет интерфейса Line Launcher — главный герой первого экрана.
 *
 * Владелец попросил первый экран «с упором на продукт»: не декоративная
 * картинка, а окно приложения, в котором что-то происходит. Сценарий короткий
 * и честный — то, что лаунчер действительно делает:
 *
 *   1. библиотека сборок: выбрана 1.21.4 · Fabric, справа карточка сборки;
 *   2. моды: вкладка списка, переключатель закрывает последний мод;
 *   3. проверка файлов: строки проверки отмечаются, полоса доходит до конца.
 *
 * Курсор переходит между целями — движение читается как запись экрана, но
 * остаётся векторным: резкое на любом экране, вес — байты, без артефактов
 * GIF. Анимация идёт только по transform и ширине полосы, останавливается вне
 * экрана и в скрытой вкладке, а при `prefers-reduced-motion` остаётся первый
 * кадр — он самодостаточен.
 *
 * Всё декоративно: `aria-hidden`, никаких фокусируемых элементов — смысл несёт
 * подпись под кадром.
 */
const STEP_MS = 3400;
const STEPS = 3;

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// Без matchMedia (тестовый рендер) считаем, что движение разрешено.
const reducedMotionSnapshot = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.(REDUCED_QUERY).matches);

export function ProductDemo({
  labels,
  className,
  still = false,
  watermark = false,
}: {
  labels: ProductDemoLabels;
  className?: string;
  /** Статичный кадр для полос продукта ниже: тот же интерфейс без цикла. */
  still?: boolean;
  /**
   * Крупная версия водяным знаком. Только для высокого кадра первого экрана:
   * в компактной рамке она наезжает на кнопку запуска.
   */
  watermark?: boolean;
}) {
  const reduced = React.useSyncExternalStore(
    subscribeReducedMotion,
    reducedMotionSnapshot,
    () => false,
  );
  const [step, setStep] = React.useState(0);
  const [visible, setVisible] = React.useState(true);
  const rootRef = React.useRef<HTMLDivElement>(null);

  // Вне экрана и в скрытой вкладке цикл молчит: батарея и внимание дороже.
  React.useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      {
        threshold: 0.15,
      },
    );
    observer.observe(node);
    const onVisibility = () =>
      setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  React.useEffect(() => {
    // Без window (сервер, тестовый рендер) цикл не запускается вовсе.
    if (typeof window === "undefined" || reduced || !visible || still) return;
    const timer = globalThis.setInterval(
      () => setStep((previous) => (previous + 1) % STEPS),
      STEP_MS,
    );
    /*
     * `unref` нужен тестам: без него интервал держит процесс живым, даже когда
     * компонент уже размонтирован. В браузере метода нет — вызов необязательный.
     */
    (timer as unknown as { unref?: () => void }).unref?.();
    return () => globalThis.clearInterval(timer);
  }, [reduced, visible, still]);

  const current = reduced || still ? 0 : step;
  const activeInstance = labels.instances[0];

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-step={current}
      className={cn(
        "relative flex h-full w-full select-none flex-col overflow-hidden bg-[#0B0A0B] text-[13px] sm:text-[15px] leading-tight text-white",
        className,
      )}
    >
      {/* Строка окна: три точки, имя продукта и версия. */}
      <div className="flex h-8 shrink-0 items-center gap-1.5 bg-white/[0.05] px-3">
        <span className="size-1.5 rounded-full bg-white/20" />
        <span className="size-1.5 rounded-full bg-white/12" />
        <span className="size-1.5 rounded-full bg-white/12" />
        <span className="ml-2 text-[12px] sm:text-[14px] font-medium text-white/70">
          Line Launcher
        </span>
        <span className="ml-auto rounded-sm bg-white/[0.08] px-2 py-0.5 text-[12px] sm:text-[14px] tabular-nums text-white/55">
          0.15.4
        </span>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Рейл разделов. */}
        <div className="flex w-10 shrink-0 flex-col items-center gap-2 bg-white/[0.025] py-3 sm:w-12">
          {[0, 1, 2, 3].map((slot) => (
            <span
              key={slot}
              className={cn(
                "size-6 rounded-[var(--radius-sm)] transition-[background-color] duration-[520ms]",
                slot === current
                  ? "bg-[var(--pip-accent-signal)]/85"
                  : "bg-white/[0.07]",
              )}
            />
          ))}
          <span className="mt-auto size-6 rounded-[var(--radius-sm)] bg-white/[0.05]" />
        </div>

        <div className="flex min-w-0 flex-1">
          {/* Библиотека сборок: на телефоне скрыта, кадр отдаётся карточке. */}
          <div className="hidden w-[40%] shrink-0 flex-col gap-2 p-3 pr-2 sm:flex lg:w-[32%]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] sm:text-[15px] font-semibold text-white/85">
                {labels.library}
              </span>
              <span className="rounded-sm bg-white/[0.06] px-1.5 py-0.5 text-[12px] sm:text-[14px] tabular-nums text-white/50">
                {labels.instances.length}
              </span>
            </div>

            <div className="flex h-7 items-center gap-1.5 rounded-[var(--radius-sm)] bg-white/[0.05] px-2.5">
              <span className="size-2 rounded-full bg-white/20" />
              <span className="text-[12px] sm:text-[14px] text-white/35">
                {labels.search}
              </span>
            </div>

            <div className="flex min-h-0 flex-col gap-1 overflow-hidden">
              {labels.instances.map((instance, index) => (
                <div
                  key={instance.name}
                  className={cn(
                    "flex items-center gap-2 rounded-[var(--radius-sm)] px-2 py-2 transition-[background-color] duration-[520ms]",
                    index === 0
                      ? "bg-white/[0.09] text-white/90"
                      : "text-white/55",
                  )}
                >
                  <span
                    className={cn(
                      "size-6 shrink-0 rounded-[var(--radius-xs)]",
                      index === 0
                        ? "bg-[var(--pip-accent-signal)]/70"
                        : "bg-white/[0.10]",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] sm:text-[14px] font-medium">
                      {instance.name}
                    </span>
                    <span className="block text-[11px] sm:text-[13px] text-white/35">
                      {instance.meta}
                    </span>
                  </span>
                </div>
              ))}
              <div className="mt-1 flex flex-1 items-center justify-center rounded-[var(--radius-sm)] bg-white/[0.03]">
                <span className="text-[22px] leading-none text-white/20">
                  +
                </span>
              </div>
            </div>
          </div>

          {/* Карточка сборки: три вкладки одного экрана. */}
          <div className="relative flex min-w-0 flex-1 flex-col p-3 sm:pl-3">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] sm:text-[16px] font-semibold text-white/90">
                  {activeInstance.name}
                </p>
                <p className="mt-0.5 text-[11px] sm:text-[13px] text-white/40">
                  {activeInstance.meta}
                </p>
              </div>
              <span className="hidden rounded-[var(--radius-sm)] bg-white/[0.06] px-2.5 py-1.5 text-[13px] sm:text-[15px] text-white/50 sm:inline-flex">
                {labels.settings}
              </span>
              <span className="rounded-[var(--radius-sm)] bg-[var(--pip-accent-signal)] px-3 py-1.5 text-[14px] sm:text-[16px] font-semibold text-[var(--pip-ink-light)]">
                {labels.play}
              </span>
            </div>

            {/* Вкладки: активная зависит от шага. */}
            <div className="mt-3 flex items-center gap-1">
              {[labels.library, labels.mods, labels.settings].map(
                (tab, index) => (
                  <span
                    key={tab}
                    className={cn(
                      "rounded-[var(--radius-sm)] px-2.5 py-1.5 text-[13px] sm:text-[15px] transition-[background-color,color] duration-[520ms]",
                      index === current
                        ? "bg-white/[0.10] text-white/85"
                        : "text-white/40",
                    )}
                  >
                    {tab}
                  </span>
                ),
              )}
            </div>

            <div className="relative mt-2 min-h-0 flex-1">
              {/* Шаг 1: обзор сборки. */}
              <div
                className={cn(
                  "absolute inset-0 flex flex-col justify-center gap-3 transition-[opacity,transform] duration-[520ms]",
                  current === 0
                    ? "animate-[product-demo-step_420ms_cubic-bezier(0.2,0,0,1)_both]"
                    : "hidden",
                )}
              >
                <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] bg-white/[0.04]">
                  {watermark ? (
                    <span
                      aria-hidden="true"
                      // В узкой рамке watermark не нужен: цифра перерастает
                      // кнопку и обрезается краем кадра.
                      className="pointer-events-none absolute inset-x-0 bottom-1 hidden text-center text-[clamp(20px,9cqw,72px)] leading-none font-semibold tracking-[-0.05em] text-white/[0.06] @[30rem]:block"
                    >
                      1.21.4
                    </span>
                  ) : null}
                  {/* Знак продукта — настоящий файл студии, а не нарисованная заглушка. */}
                  <span className="relative z-10 flex flex-col items-center gap-3">
                    <img
                      src="/assets/line-launcher/logo.svg"
                      alt=""
                      width={64}
                      height={64}
                      className="h-10 w-10 opacity-75 sm:h-16 sm:w-16"
                    />
                    {/* Кнопка запуска внутри кадра: у премиальных лендингов
                        герой-снимок тоже умеет «играть». */}
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-4 py-2 text-[13px] sm:text-[15px] font-medium text-white/80">
                      <svg
                        viewBox="0 0 12 12"
                        aria-hidden="true"
                        className="size-2.5 fill-current"
                      >
                        <path d="M3 1.6 10 6l-7 4.4V1.6Z" />
                      </svg>
                      {labels.play}
                    </span>
                  </span>
                  <span className="absolute top-2 left-2 rounded-[var(--radius-xs)] bg-black/40 px-2 py-1 text-[11px] sm:text-[13px] text-white/60">
                    1.21.4 · Fabric
                  </span>
                  <span className="absolute right-2 bottom-2 rounded-[var(--radius-xs)] bg-black/40 px-2 py-1 text-[11px] sm:text-[13px] text-white/60">
                    82 мода
                  </span>
                </div>
                {/*
                  Три факта под кадром — украшение широкой версии. В портретной
                  рамке телефона они не помещаются и обрезались снизу, поэтому
                  в узком контейнере их нет.
                */}
                <div className="hidden shrink-0 grid-cols-3 gap-1.5 @[26rem]:grid">
                  {labels.facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="rounded-[var(--radius-sm)] bg-white/[0.05] px-2 py-1.5"
                    >
                      <span className="block text-[10px] sm:text-[12px] text-white/35">
                        {fact.label}
                      </span>
                      <span className="block text-[12px] sm:text-[14px] font-medium text-white/80">
                        {fact.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Шаг 2: моды. */}
              <div
                className={cn(
                  "absolute inset-0 flex flex-col justify-center gap-2 transition-[opacity,transform] duration-[520ms]",
                  current === 1
                    ? "animate-[product-demo-step_420ms_cubic-bezier(0.2,0,0,1)_both]"
                    : "hidden",
                )}
              >
                <div className="flex items-baseline justify-between px-0.5 pb-1">
                  <span className="text-[12px] sm:text-[14px] text-white/45">
                    {labels.mods}
                  </span>
                  <span className="text-[11px] sm:text-[13px] tabular-nums text-white/30">
                    {labels.modsList.length} / 82
                  </span>
                </div>
                <div className="flex flex-col divide-y divide-white/[0.06] rounded-[var(--radius-sm)] bg-white/[0.03]">
                  {labels.modsList.map((mod, index) => (
                    <div
                      key={mod}
                      className="flex items-center gap-2.5 px-2.5 py-3"
                    >
                      {/* Знак мода — первая буква названия, без стоковых иконок. */}
                      <span className="grid size-5 shrink-0 place-items-center rounded-[var(--radius-xs)] bg-white/[0.08] text-[10px] sm:text-[12px] font-semibold text-white/45">
                        {mod.slice(0, 1)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[12px] sm:text-[14px] text-white/75">
                        {mod}
                      </span>
                      <span
                        className={cn(
                          "relative h-3.5 w-7 rounded-full",
                          index === labels.modsList.length - 1
                            ? "bg-white/[0.12]"
                            : "bg-[var(--pip-accent-signal)]/80",
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-0.5 size-2.5 rounded-full bg-[#0B0A0B]",
                            index === labels.modsList.length - 1
                              ? "left-0.5"
                              : "left-4",
                          )}
                        />
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Шаг 3: проверка файлов. */}
              <div
                className={cn(
                  "absolute inset-0 flex flex-col justify-center gap-3 transition-[opacity,transform] duration-[520ms]",
                  current === 2
                    ? "animate-[product-demo-step_420ms_cubic-bezier(0.2,0,0,1)_both]"
                    : "hidden",
                )}
              >
                <div className="flex items-baseline justify-between px-0.5 pb-1">
                  <span className="text-[12px] sm:text-[14px] text-white/45">
                    {labels.checking}
                  </span>
                  <span className="text-[11px] sm:text-[13px] tabular-nums text-white/30">
                    {labels.files.length} / {labels.files.length}
                  </span>
                </div>
                <div className="flex flex-col divide-y divide-white/[0.06] rounded-[var(--radius-sm)] bg-white/[0.03]">
                  {labels.files.map((file, index) => (
                    <div
                      key={file}
                      className="flex items-center gap-2.5 px-2.5 py-3.5"
                    >
                      <span
                        className={cn(
                          "grid size-4 place-items-center rounded-full",
                          index < current - 1 + 3
                            ? "bg-[var(--pip-accent-signal)]/80 text-[#0B0A0B]"
                            : "bg-white/[0.08] text-white/30",
                        )}
                      >
                        <svg
                          viewBox="0 0 12 12"
                          className="size-2"
                          aria-hidden="true"
                        >
                          <path
                            d="M2 6.5 4.6 9 10 3.6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[12px] sm:text-[14px] text-white/60">
                        {file}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-auto">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <span
                      className="block h-full rounded-full bg-[var(--pip-accent-signal)] transition-[width] ease-out"
                      style={{
                        width: current === 2 ? "100%" : "0%",
                        transitionDuration: `${STEP_MS - 800}ms`,
                      }}
                    />
                  </div>
                  <p className="mt-2 text-[12px] sm:text-[14px] text-white/45">
                    {current === 2 ? labels.ready : labels.checking}
                  </p>
                </div>
              </div>
            </div>

            {/* Курсор: одна точка, которая переходит между целями. */}
            <span
              className={cn(
                "pointer-events-none absolute z-10 size-2.5 rounded-full bg-white/90 transition-[bottom,right] duration-[var(--pip-motion-hover)] ease-out",
                current === 0 && "right-3 bottom-3",
                current === 1 && "right-10 bottom-8",
                current === 2 && "right-24 bottom-6",
              )}
            />
          </div>
        </div>
      </div>

      {/* Строка состояния: что происходит прямо сейчас. */}
      <div className="flex h-6 shrink-0 items-center justify-between gap-2 bg-white/[0.03] px-3 text-[12px] sm:text-[14px] text-white/40">
        <span>
          {current === 0
            ? labels.ready
            : current === 1
              ? `${labels.mods}: ${labels.modsList.length}`
              : labels.launching}
        </span>
        <span className="tabular-nums">{activeInstance.meta}</span>
      </div>
    </div>
  );
}
