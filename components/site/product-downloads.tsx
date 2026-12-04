"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Archive,
  Check,
  Copy,
  Download,
  FileText,
  type IconComponent,
} from "@/components/ui/icons";
import {
  PlatformIcon,
  type PlatformName,
} from "@/components/ui/platform-icons";
import { cn } from "@/lib/utils";
import {
  groupDownloads,
  platformKey,
  PLATFORM_PRIORITY,
  type DownloadGroup,
  type StudioProductDownload,
} from "@/lib/studio-downloads";
import type { StudioDownloadKind } from "@/lib/studio-builds";

/**
 * Панель загрузки продукта.
 *
 * У продукта три вида загрузки, и это три разных намерения посетителя:
 *
 * 1. **Архив с кодом** — продукт поставляется в разобранном виде, его собирают
 *    под свой проект;
 * 2. **Файлы** — готовый файл вроде `.jar` мода или плагина;
 * 3. **Установщики** — сборка под платформу: Windows, Linux, macOS.
 *
 * Раньше это были три колонки со ссылками в подчёркивании — посетителю
 * приходилось читать весь список, чтобы найти свой файл. Теперь вид выбирается
 * вкладкой, платформа — чипом с маркой системы, а скачивание — кнопкой с
 * форматом и весом файла. Пустые виды не показываются: лучше одна честная
 * вкладка, чем три с заглушками.
 */

const KIND_COPY: Record<
  StudioDownloadKind,
  {
    label: Record<"ru" | "en", string>;
    hint: Record<"ru" | "en", string>;
    icon: IconComponent;
  }
> = {
  source: {
    label: { ru: "Архив с кодом", en: "Source archive" },
    hint: {
      ru: "Соберите под свой проект — этим продукт и задуман.",
      en: "Build it for your project — that is the point of the product.",
    },
    icon: Archive,
  },
  file: {
    label: { ru: "Файлы", en: "Files" },
    hint: {
      ru: "Готовый файл: мод, плагин или расширение.",
      en: "A ready-made file: mod, plugin or extension.",
    },
    icon: FileText,
  },
  installer: {
    label: { ru: "Приложение", en: "Application" },
    hint: {
      ru: "Готовая сборка под вашу систему.",
      en: "A ready-made build for your system.",
    },
    icon: Download,
  },
};

const PLATFORM_LABELS: Record<PlatformName, string> = {
  windows: "Windows",
  apple: "macOS",
  linux: "Linux",
};

/** Собираем платформы группы в один список: ключ нужен для иконки. */
function platformsOf(group: DownloadGroup): Array<{
  key: PlatformName | null;
  label: string;
  items: StudioProductDownload[];
}> {
  const seen = new Map<
    string,
    { key: PlatformName | null; label: string; items: StudioProductDownload[] }
  >();
  for (const platform of group.platforms) {
    const key = platformKey(platform.platform);
    const id = key ?? platform.platform;
    const existing = seen.get(id);
    if (existing) {
      existing.items = [...existing.items, ...platform.items];
      continue;
    }
    seen.set(id, {
      key,
      label: key ? PLATFORM_LABELS[key] : platform.platform || "Все системы",
      items: [...platform.items],
    });
  }

  return [...seen.values()].sort((a, b) => {
    const order = (key: PlatformName | null) =>
      key ? PLATFORM_PRIORITY.indexOf(key) : PLATFORM_PRIORITY.length;
    return order(a.key) - order(b.key);
  });
}

function joinSize(size?: string) {
  return size?.trim() || null;
}

export function ProductDownloads({
  downloads,
  title,
  version,
  locale,
  repoUrl,
  flat = false,
}: {
  downloads: StudioProductDownload[];
  title: string;
  version?: string;
  locale: string;
  repoUrl?: string;
  /**
   * Плоский режим для витрины: блок остаётся строкой на волосяных линиях, без
   * карточки. В админке панель по-прежнему нужна — там она отделяет превью.
   */
  flat?: boolean;
}) {
  const groups = useMemo(() => groupDownloads(downloads), [downloads]);
  const [activeKind, setActiveKind] = useState<StudioDownloadKind | null>(null);
  const [activePlatform, setActivePlatform] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const group = groups.find((item) => item.kind === activeKind) ?? groups[0];
  const platforms = group ? platformsOf(group) : [];

  // Ранний выход — после всех хуков: порядок хуков не должен зависеть от данных.
  if (!group) return null;

  const ru = locale !== "en";
  const copy = KIND_COPY[group.kind];
  // Вкладка «все системы» нужна только установщикам: у архива и файла она одна.
  const showPlatforms = group.kind === "installer" && platforms.length > 1;
  const selected =
    platforms.find((platform) => platform.label === activePlatform) ??
    platforms[0];
  const [primary, ...rest] = selected?.items ?? [];

  // Отступы панели и плоской строки разные: у карточки они внутренние, у строки
  // их задаёт колонка страницы.
  const pad = flat ? "" : "px-5 sm:px-8";
  const inset = flat ? "" : "mx-5 sm:mx-8";

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      // Буфер обмена недоступен: ссылка остаётся в самой кнопке скачивания.
    }
  };

  return (
    <section
      aria-labelledby="product-downloads-title"
      // Панель живёт и на витрине, и в узкой колонке админки, поэтому раскладка
      // спрашивает не ширину окна, а свою собственную: @2xl — около 672 px.
      className={cn(
        "@container",
        !flat && "overflow-hidden rounded-lg bg-card",
      )}
    >
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-5 pb-4",
          pad,
        )}
      >
        <div className="flex items-center gap-3">
          <h2
            id="product-downloads-title"
            className="text-lg font-medium tracking-tight sm:text-xl"
          >
            {title}
          </h2>
          {version ? (
            <span className="rounded-sm bg-white/[0.07] px-2 py-1 font-mono text-[11px] leading-none text-white/70">
              v{version.replace(/^v/, "")}
            </span>
          ) : null}
          {/*
            Один вид загрузки — это не выбор, а факт: вкладка из одной кнопки
            выглядела бы поломанной. Подпись встаёт в строку заголовка.
          */}
          {groups.length === 1 ? (
            <span className="text-xs text-white/45">
              {copy.label[ru ? "ru" : "en"]}
            </span>
          ) : null}
        </div>
        {repoUrl ? (
          <a
            href={repoUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 text-xs text-white/60 transition-colors duration-[var(--pip-motion-hover)] hover:text-white focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {ru ? "Репозиторий" : "Repository"}
          </a>
        ) : null}
      </div>
      <div aria-hidden="true" className={cn("h-px bg-white/[0.08]", inset)} />

      {/* Вид загрузки: вкладки, а не три колонки со ссылками. */}
      {/*
        Вкладки на телефоне не сжимаются: подписи вроде «Архив с кодом»
        ломались на три строки, а третья вкладка уезжала за край панели.
        Ряд прокручивается, полоса прокрутки спрятана.
      */}
      {groups.length > 1 ? (
        <div
          role="tablist"
          aria-label={ru ? "Вид загрузки" : "Download kind"}
          className={cn(
            "flex gap-1.5 overflow-x-auto pt-4 [mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)] [scrollbar-width:none] @2xl:[mask-image:none] [&::-webkit-scrollbar]:hidden",
            pad,
          )}
        >
          {groups.map((item) => {
            const ItemIcon = KIND_COPY[item.kind].icon;
            const isActive = item.kind === group.kind;
            return (
              <button
                key={item.kind}
                type="button"
                id={`download-tab-${item.kind}`}
                role="tab"
                aria-selected={isActive}
                aria-controls="product-downloads-panel"
                tabIndex={isActive ? 0 : -1}
                data-kind={item.kind}
                onClick={() => {
                  setActiveKind(item.kind);
                  setActivePlatform(null);
                }}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3.5 text-sm font-medium transition-colors duration-[var(--pip-motion-hover)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isActive
                    ? "bg-white/[0.10] text-foreground"
                    : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground",
                )}
              >
                <ItemIcon aria-hidden="true" className="size-4" />
                {KIND_COPY[item.kind].label[ru ? "ru" : "en"]}
                <span className="text-xs tabular-nums text-white/40">
                  {item.items.length}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        id="product-downloads-panel"
        role="tabpanel"
        aria-labelledby={`download-tab-${group.kind}`}
        className={cn("pt-4 pb-6 sm:pb-8", pad)}
      >
        {/* Платформа — подвид выбранного вида: строка стоит над действиями, а не
            справа от подсказки, иначе на широком экране между ними зияла дыра. */}
        {showPlatforms ? (
          <div
            role="group"
            aria-label={ru ? "Платформа" : "Platform"}
            className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [mask-image:linear-gradient(to_right,#000_calc(100%-1.5rem),transparent)] [scrollbar-width:none] sm:flex-wrap sm:overflow-visible sm:pb-0 sm:[mask-image:none] [&::-webkit-scrollbar]:hidden"
          >
            {platforms.map((platform) => {
              const isActive = platform.label === selected?.label;
              return (
                <button
                  key={platform.label}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActivePlatform(platform.label)}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 text-sm transition-colors duration-[var(--pip-motion-hover)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    isActive
                      ? "bg-signal/15 text-signal"
                      : "bg-white/[0.05] text-white/70 hover:bg-white/[0.09] hover:text-foreground",
                  )}
                >
                  {platform.key ? (
                    <PlatformIcon
                      platform={platform.key}
                      aria-hidden="true"
                      className="size-4"
                    />
                  ) : null}
                  {platform.label}
                  <span className="text-xs tabular-nums text-white/40">
                    {platform.items.length}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Подсказка и действия: на телефоне подсказка уходит вниз, под кнопки. */}
        <div className="mt-4 flex flex-col-reverse gap-4 @2xl:mt-5 @2xl:flex-row @2xl:items-end @2xl:justify-between @2xl:gap-10">
          <p className="measure text-sm text-muted-foreground">
            {copy.hint[ru ? "ru" : "en"]}
          </p>

          <div className="flex flex-col gap-3">
            {primary ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <Button size="lg" asChild>
                  <a
                    href={primary.url}
                    download
                    className="w-full justify-center sm:w-auto"
                  >
                    <Download aria-hidden="true" className="size-4" />
                    <span>
                      {ru ? "Скачать" : "Download"} {primary.format}
                    </span>
                    {joinSize(primary.size) ? (
                      <span className="font-mono text-xs opacity-70">
                        {joinSize(primary.size)}
                      </span>
                    ) : null}
                  </a>
                </Button>

                {rest.map((item) => (
                  <Button
                    key={`${item.format}-${item.url}`}
                    size="lg"
                    variant="neutral"
                    className="flex-1 justify-center sm:flex-none"
                    asChild
                  >
                    <a href={item.url} download>
                      {item.format}
                      {joinSize(item.size) ? (
                        <span className="font-mono text-xs opacity-60">
                          {joinSize(item.size)}
                        </span>
                      ) : null}
                    </a>
                  </Button>
                ))}

                <Button
                  type="button"
                  size="lg"
                  variant="ghost"
                  className="shrink-0 justify-center bg-white/[0.06] px-3 hover:bg-white/[0.10] sm:w-auto sm:bg-transparent sm:px-4 sm:hover:bg-white/[0.06]"
                  onClick={() => copyLink(primary.url)}
                  aria-label={ru ? "Скопировать ссылку" : "Copy link"}
                >
                  {copied === primary.url ? (
                    <Check aria-hidden="true" className="size-4 text-signal" />
                  ) : (
                    <Copy aria-hidden="true" className="size-4" />
                  )}
                  <span className="hidden sm:inline">
                    {ru ? "Ссылка" : "Link"}
                  </span>
                  <span className="sr-only">
                    {ru ? "Ссылка скопирована" : "Link copied"}
                  </span>
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
