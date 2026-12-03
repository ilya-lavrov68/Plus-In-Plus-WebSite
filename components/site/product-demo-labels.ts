import type { ProductDemoLabels } from "@/components/site/product-demo";

/**
 * Сборка подписей живого макета из словаря `productDemo`.
 *
 * Макет показывается дважды — в первом экране (цикл) и в полосе продукта
 * (статичный кадр). Оба места берут текст из одного словаря, поэтому сборка
 * живёт здесь, а не дублируется в двух серверных компонентах.
 */
interface DemoTranslator {
  (key: string): string;
  raw: (key: string) => unknown;
}

export function productDemoLabels(t: DemoTranslator): ProductDemoLabels {
  return {
    library: t("library"),
    search: t("search"),
    play: t("play"),
    settings: t("settings"),
    mods: t("mods"),
    checking: t("checking"),
    ready: t("ready"),
    launching: t("launching"),
    caption: t("caption"),
    instances: t.raw("instances") as ProductDemoLabels["instances"],
    modsList: t.raw("modsList") as string[],
    facts: t.raw("facts") as ProductDemoLabels["facts"],
    files: t.raw("files") as string[],
  };
}
