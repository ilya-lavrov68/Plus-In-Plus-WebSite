/**
 * Соцсети студии: одна ссылка — один бренд.
 *
 * Админка хранит только URL. Бренд не спрашиваем отдельным полем: он
 * вычисляется из домена, поэтому любая ссылка на группу или чат — `vk.com`,
 * `t.me`, `youtube.com/@…`, `discord.gg/…` — получает свою иконку сама,
 * а пустое значение просто не попадает в подвал.
 */

export type SocialBrand =
  | "vk"
  | "telegram"
  | "youtube"
  | "discord"
  | "github"
  | "instagram";

export const SOCIAL_BRANDS: readonly SocialBrand[] = [
  "vk",
  "telegram",
  "youtube",
  "discord",
  "github",
  "instagram",
];

/** Подпись бренда — она же `aria-label` иконки. */
export const SOCIAL_BRAND_LABEL: Record<SocialBrand, string> = {
  vk: "VK",
  telegram: "Telegram",
  youtube: "YouTube",
  discord: "Discord",
  github: "GitHub",
  instagram: "Instagram",
};

/**
 * Домены, по которым узнаём бренд. Ключ — хвост хоста, поэтому `m.vk.com` и
 * `vk.com` попадают в одну запись; сравнение идёт по суффиксу с точкой, чтобы
 * `notvk.com` не считался VK.
 */
const BRAND_DOMAINS: Array<{ brand: SocialBrand; domains: string[] }> = [
  { brand: "vk", domains: ["vk.com", "vk.ru", "vk.me", "vk.cc"] },
  { brand: "telegram", domains: ["t.me", "telegram.me", "telegram.dog", "telegram.org"] },
  { brand: "youtube", domains: ["youtube.com", "youtu.be", "youtube-nocookie.com"] },
  { brand: "discord", domains: ["discord.gg", "discord.com", "discordapp.com", "discord.me"] },
  { brand: "github", domains: ["github.com", "github.io"] },
  { brand: "instagram", domains: ["instagram.com", "instagr.am"] },
];

export interface DetectedSocial {
  brand: SocialBrand;
  /** Нормализованный URL: без пробелов и без завершающего слэша у корня. */
  url: string;
  label: string;
  /** Хвост ссылки: `plusinplus` для `t.me/plusinplus`. */
  handle: string;
}

/** Разбирает ссылку в бренд; неизвестный домен возвращает `null`. */
export function detectSocialBrand(raw: string | null | undefined): DetectedSocial | null {
  const value = (raw ?? "").trim();
  if (!value) return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    // Админ вводит «t.me/plusinplus» без схемы — это нормальный ввод.
    try {
      url = new URL(`https://${value.replace(/^\/+/, "")}`);
    } catch {
      return null;
    }
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const match = BRAND_DOMAINS.find((entry) =>
    entry.domains.some((domain) => host === domain || host.endsWith(`.${domain}`)),
  );
  if (!match) return null;

  return {
    brand: match.brand,
    url: url.toString(),
    label: SOCIAL_BRAND_LABEL[match.brand],
    handle: url.pathname.replace(/^\/+|\/+$/g, ""),
  };
}

export interface SocialEntry {
  href: string;
  name: string;
  brand: SocialBrand;
}

/**
 * Собирает список соцсетей из настроек сайта: пустые значения отбрасываются,
 * повторный бренд (например, канал и чат в Telegram) схлопывается в первую
 * ссылку, чтобы в подвале не было двух одинаковых иконок.
 */
export function buildSocialEntries(
  values: Array<string | null | undefined>,
): SocialEntry[] {
  const seen = new Set<SocialBrand>();
  const entries: SocialEntry[] = [];
  for (const value of values) {
    const detected = detectSocialBrand(value);
    if (!detected || seen.has(detected.brand)) continue;
    seen.add(detected.brand);
    entries.push({ href: detected.url, name: detected.label, brand: detected.brand });
  }
  return entries;
}
