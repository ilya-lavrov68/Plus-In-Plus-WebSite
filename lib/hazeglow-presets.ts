import { decodeConfig, type GradientConfig } from "hazeglow";

/**
 * Градиенты, которые владелец собирает сам в редакторе hazeglow.
 *
 * Ссылка копируется из редактора как есть — целиком или только хвост. Формат
 * ссылки заранее не фиксируем: поддерживаем `#<payload>`, `?c=`, `?config=`,
 * `?gradient=` и голый payload. Payload — base64url от JSON конфига.
 *
 * Здесь живут только «краски» градиента: палитра, форма, центр, мягкость.
 * Правила проекта (эффект, размер ячейки, анимация, маска) применяются поверх,
 * чтобы присланный градиент не отменил крупный растр и не включил движение
 * там, где его быть не должно.
 */
export const HAZEGLOW_LINKS: Record<HazeglowPreset, string | null> = {
  /** Первый экран главной: свой фон от владельца. */
  hero: null,
  /** Фон сайта по умолчанию, пока у секции нет своего градиента. */
  site: "https://hazeglow.dev/generator#c=eyJ2ZXJzaW9uIjoxLCJzZWVkIjozLCJzaGFwZSI6ImJsb2IiLCJjZW50ZXIiOlswLjUsMC4zXSwic2l6ZSI6WzAuOSwxXSwicm91bmRuZXNzIjowLjQ1LCJzb2Z0bmVzcyI6MC4yMiwicm90YXRpb24iOjAsInJhbXBEaXJlY3Rpb24iOjAuNTUsImFuZ2xlIjo5MCwid2FycCI6MC42LCJ3YXJwU2NhbGUiOjEsInBhbGV0dGUiOlsiI2EwYjJjZiIsIiNhNWIxYzAiLCIjYTlhMzljIiwiI2Y1ODIyMCIsIiNlYTRmMDgiXSwiYmFja2dyb3VuZCI6IiMwMDAwMDAiLCJtZXNoIjpbWzAuODkxLDAuMDA3LCIjMWQyYzQ0Il0sWzAuMDExLDAuNjc5LCIjNWI2ZjhhIl0sWzAuOTQ3LDAuNzc3LCIjYTlhMzljIl0sWzAuNDIzLDAuODkzLCIjZjU4MjIwIl0sWzAuMTIxLDAuMTM5LCIjZWE0ZjA4Il0sWzAuNDQ1LDAuNDMzLCIjMDAwMDAwIl0sWzAuMzg5LDAuMTEyLCIjMWQyYzQ0Il0sWzAuMTcxLDAuODIsIiM1YjZmOGEiXV0sImdyYWluIjowLjI1LCJtb3Rpb24iOiJkcmlmdCIsInNwZWVkIjoxLCJsb29wIjowLCJob3ZlciI6MCwiaG92ZXJNb2RlIjoicHVzaCIsImVmZmVjdCI6ImRpdGhlciIsImVmZmVjdFNpemUiOjQsImVmZmVjdEFtb3VudCI6MC4xNX0",
  /** Line Launcher и страницы софта: ascii-фон. */
  software:
    "https://hazeglow.dev/generator#c=eyJ2ZXJzaW9uIjoxLCJzZWVkIjozLCJzaGFwZSI6InJpbmciLCJjZW50ZXIiOlswLjUsMC4zXSwic2l6ZSI6WzAuOSwxXSwicm91bmRuZXNzIjowLjQ1LCJzb2Z0bmVzcyI6MC4yMiwicm90YXRpb24iOjAsInJhbXBEaXJlY3Rpb24iOjAuNTUsImFuZ2xlIjo5MCwid2FycCI6MC42LCJ3YXJwU2NhbGUiOjIsInBhbGV0dGUiOlsiI2EwYjJjZiIsIiNhNWIxYzAiLCIjOGM5M2NhIiwiIzJjNGE4YyIsIiMwMDMzZmYiXSwiYmFja2dyb3VuZCI6IiMwMDAwMDAiLCJtZXNoIjpbWzAuODkxLDAuMDA3LCIjMWQyYzQ0Il0sWzAuMDExLDAuNjc5LCIjNWI2ZjhhIl0sWzAuOTQ3LDAuNzc3LCIjYTlhMzljIl0sWzAuNDIzLDAuODkzLCIjZjU4MjIwIl0sWzAuMTIxLDAuMTM5LCIjZWE0ZjA4Il0sWzAuNDQ1LDAuNDMzLCIjMDAwMDAwIl0sWzAuMzg5LDAuMTEyLCIjMWQyYzQ0Il0sWzAuMTcxLDAuODIsIiM1YjZmOGEiXV0sImdyYWluIjowLjI1LCJtb3Rpb24iOiJkcmlmdCIsInNwZWVkIjoxLCJsb29wIjowLCJob3ZlciI6MC4zLCJob3Zlck1vZGUiOiJwdXNoIiwiZWZmZWN0IjoiYXNjaWkiLCJlZmZlY3RTaXplIjoxOCwiZWZmZWN0QW1vdW50IjowLjg1fQ",
  /** Секции главной: каждая получает свой фон от владельца. */
  work: null,
  directions: null,
  process: null,
  community: null,
  journal: null,
  cta: null,
};

export type HazeglowPreset =
  | "hero"
  | "site"
  | "software"
  | "work"
  | "directions"
  | "process"
  | "community"
  | "journal"
  | "cta";

/**
 * Правило проекта: фоны секций рисует владелец.
 *
 * Агент не придумывает градиент сам и не «улучшает» присланный: пока ссылки
 * для секции нет, она берёт фон сайта (`site`), а не собственную выдумку.
 * Как только владелец присылает ссылку — она кладётся в свой ключ и
 * применяется только к этой секции.
 */
export function presetFor(section: HazeglowPreset): HazeglowPreset {
  return HAZEGLOW_LINKS[section] ? section : "site";
}

/** Вытащить payload из ссылки или вернуть строку как есть. */
export function payloadOf(link: string): string | null {
  const value = link.trim();
  if (!value) return null;
  const hash = value.includes("#") ? value.slice(value.indexOf("#") + 1) : "";
  if (hash) {
    // Ссылка редактора кладёт в хеш параметр целиком: `#c=<payload>`.
    const inner = hash.includes("=") ? hash.slice(hash.indexOf("=") + 1) : hash;
    return inner || null;
  }
  const queryStart = value.indexOf("?");
  if (queryStart >= 0) {
    const params = new URLSearchParams(value.slice(queryStart + 1));
    for (const key of ["c", "config", "gradient", "preset"]) {
      const found = params.get(key);
      if (found) return found;
    }
    return null;
  }
  return value;
}

/**
 * Разобрать присланную ссылку в конфиг.
 *
 * `decodeConfig` из библиотеки молча отдаёт конфиг по умолчанию на битых данных,
 * поэтому сначала проверяем JSON сами: иначе опечатка в ссылке выглядела бы как
 * «градиент применился, но какой-то чужой».
 */
export function presetConfig(preset: HazeglowPreset): GradientConfig | null {
  const link = HAZEGLOW_LINKS[presetFor(preset)];
  return link ? linkConfig(link) : null;
}

/**
 * Форма и поведение поля первого экрана.
 *
 * Краски, палитра, ступени и клетка — из градиента владельца (ссылка `site`).
 * Владелец попросил другое: цветное поле лежит широкой полосой только под
 * текстом, а страница остаётся тёмной. Поэтому здесь только геометрия, база
 * холста и поведение:
 *
 * - `background` — светлая бумага: правила проекта требуют тёмный текст
 *   `#110F10` на светлом градиенте, а пресет владельца собран для чёрного фона;
 * - `effectAmount` тише исходных 0.15 → растр читается как печатный, а не как
 *   шум под мелким текстом;
 * - поле вытянуто по горизонтали (`size`) и очень мягкое по краям, поэтому
 *   сам градиент не даёт рамки: полосу растворяет маска секции;
 * - `motion`/`speed` — тот же поток, но вдвое медленнее;
 * - `hover: 0` — под курсором первый экран не дёргается.
 */
export const HERO_FIELD: Partial<GradientConfig> = {
  shape: "pill",
  center: [0.5, 0.5],
  size: [1.3, 0.92],
  roundness: 0.6,
  softness: 0.92,
  rotation: 172,
  warp: 0.18,
  background: "#efe9e1",
  effectAmount: 0.4,
  motion: "flow",
  speed: 0.16,
  hover: 0,
};

/**
 * Конфиг из произвольной ссылки редактора.
 *
 * Нужен там, где фон выбирает владелец в админке, а не код: у каждого продукта
 * своя ссылка, и цвет у продуктов разный. Возвращает `null` на битой ссылке —
 * страница тогда берёт фон по умолчанию, а не «какой-то чужой» градиент.
 */
export function linkConfig(link: string | null | undefined): GradientConfig | null {
  const payload = link ? payloadOf(link) : null;
  if (!payload) return null;
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  try {
    const json = JSON.parse(atob(padded)) as { version?: number };
    if (json?.version !== 1) return null;
    return decodeConfig(payload);
  } catch {
    return null;
  }
}
