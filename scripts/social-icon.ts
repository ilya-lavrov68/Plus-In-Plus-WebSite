/**
 * Подбор иконки по ссылке на группу или чат.
 *
 * Использование:
 *   npm run social:icon -- https://t.me/plusinplus
 *   node scripts/run-ts.cjs scripts/social-icon.ts vk.com/studio --json
 *
 * Скрипт печатает бренд, подпись и имя иконки из `components/ui/social-icons`,
 * которые подвал подставит сам. Неизвестный домен — понятная ошибка и код 1,
 * чтобы этим можно было пользоваться в проверках.
 */

import {
  SOCIAL_BRAND_LABEL,
  detectSocialBrand,
  type SocialBrand,
} from "../lib/social-links";

/** Имена иконок в реестре `components/ui/social-icons.tsx`. */
const ICON_COMPONENT: Record<SocialBrand, string> = {
  vk: "SocialIcon brand=\"vk\"",
  telegram: "SocialIcon brand=\"telegram\"",
  youtube: "SocialIcon brand=\"youtube\"",
  discord: "SocialIcon brand=\"discord\"",
  github: "SocialIcon brand=\"github\"",
  instagram: "SocialIcon brand=\"instagram\"",
};

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const input = args.filter((arg) => !arg.startsWith("--")).join(" ").trim();

if (!input) {
  console.error("Usage: npm run social:icon -- <ссылка на группу или чат> [--json]");
  process.exit(1);
}

const detected = detectSocialBrand(input);
if (!detected) {
  const known = (Object.keys(SOCIAL_BRAND_LABEL) as SocialBrand[]).join(", ");
  console.error(`Не удалось определить соцсеть по ссылке: ${input}`);
  console.error(`Известные бренды: ${known}`);
  process.exit(1);
}

const result = {
  input,
  brand: detected.brand,
  label: detected.label,
  handle: detected.handle,
  url: detected.url,
  icon: ICON_COMPONENT[detected.brand],
};

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`ссылка:  ${result.url}`);
  console.log(`бренд:   ${result.label} (${result.brand})`);
  console.log(`группа:  ${result.handle || "—"}`);
  console.log(`иконка:  ${result.icon}`);
}
