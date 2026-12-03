/**
 * Сборка `components/ui/icons.tsx` из набора Solar Bold (Iconify).
 *
 * Solar Bold — заливка, один цвет, никаких обводок: иконки читаются как
 * плотные знаки и совпадают по весу с крупной типографикой студии. Файл
 * генерируется, поэтому правки делают в таблице MAP ниже, а не в самом
 * `icons.tsx`.
 *
 * Запуск: `node scripts/generate-icons.mjs`
 */
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const solar = require("@iconify-json/solar/icons.json");
const mingcute = require("@iconify-json/mingcute/icons.json");

/**
 * Старое имя → иконка Solar Bold. Слева — имя, которое уже стоит в коде;
 * так замена импорта не трогает разметку и тесты.
 */
const MAP = {
  Activity: "pulse-2-bold",
  Archive: "archive-bold",
  ArrowDown: "arrow-down-bold",
  ArrowDownRight: "arrow-right-down-bold",
  ArrowLeft: "arrow-left-bold",
  ArrowRight: "arrow-right-bold",
  ArrowUp: "arrow-up-bold",
  ArrowUpRight: "arrow-right-up-bold",
  Boxes: "box-bold",
  Briefcase: "case-bold",
  Building2: "buildings-2-bold",
  Calendar: "calendar-bold",
  CalendarDays: "calendar-date-bold",
  CalendarPlus: "calendar-plus-bold",
  Check: "check-bold",
  CheckCheck: "check-read-bold",
  CheckCircle: "check-circle-bold",
  CheckCircle2: "check-circle-bold",
  ChevronDown: "alt-arrow-down-bold",
  ChevronLeft: "alt-arrow-left-bold",
  ChevronRight: "alt-arrow-right-bold",
  ChevronUp: "alt-arrow-up-bold",
  ChevronsUpDown: "sort-bold",
  Circle: "circle-bold",
  CircleDot: "record-circle-bold",
  Clock: "clock-circle-bold",
  Clock3: "clock-circle-bold",
  Columns3: "columns-3-bold",
  Compass: "compass-bold",
  Cookie: "cookie-bold",
  Copy: "copy-bold",
  CornerDownLeft: "arrow-left-down-bold",
  Document: "document-bold",
  Download: "download-minimalistic-bold",
  ExternalLink: "square-arrow-right-up-bold",
  FileText: "document-text-bold",
  Frame: "frame-bold",
  Globe: "globe-bold",
  GripVertical: "grip-vertical-bold",
  Home: "home-2-bold",
  HomeSmile: "home-smile-bold",
  History: "history-bold",
  Images: "gallery-bold",
  Languages: "translation-bold",
  Layers: "layers-minimalistic-bold",
  LayoutDashboard: "widget-2-bold",
  ListChecks: "checklist-bold",
  Loader2: "refresh-circle-bold",
  Lock: "lock-keyhole-bold",
  LogIn: "login-2-bold",
  LogOut: "logout-2-bold",
  Mail: "letter-bold",
  Menu: "hamburger-menu-bold",
  MessageSquare: "chat-round-dots-bold",
  Minus: "minus-circle-bold",
  Newspaper: "documents-bold",
  Package: "box-minimalistic-bold",
  PanelLeft: "panel-left-bold",
  PanelLeftClose: "panel-left-close-bold",
  PanelLeftOpen: "panel-left-open-bold",
  PanelRight: "panel-right-bold",
  Phone: "phone-bold",
  Plus: "add-bold",
  Receipt: "bill-bold",
  RefreshCw: "refresh-bold",
  Rocket: "rocket-bold",
  RotateCcw: "undo-left-round-bold",
  Search: "minimalistic-magnifer-bold",
  Settings: "settings-bold",
  ShoppingBag: "bag-bold",
  ShoppingCart: "cart-large-bold",
  Sparkles: "stars-bold",
  TilesRound: "widget-6-bold",
  TilesSquare: "widget-bold",
  Trash2: "trash-bin-minimalistic-bold",
  Upload: "upload-minimalistic-bold",
  User: "user-rounded-bold",
  Users: "users-group-rounded-bold",
  Wrench: "wrench-bold",
  X: "close-bold",
  XCircle: "close-circle-bold",
};

/**
 * Имя константы для пути: слаг `alt-arrow-right-bold` → `ALT_ARROW_RIGHT_BOLD`.
 * Дефисы в идентификатор JSX не допускаются, поэтому они становятся `_`.
 */
const constantFor = (slug) => slug.replace(/[^a-zA-Z0-9]+/g, "_").toUpperCase();

const missing = Object.entries(MAP).filter(([, icon]) => !solar.icons[icon]);
if (missing.length) {
  throw new Error(`В Solar нет иконок: ${missing.map(([name, icon]) => `${name} → ${icon}`).join(", ")}`);
}

const bodies = new Map();
for (const [, icon] of Object.entries(MAP)) {
  if (bodies.has(icon)) continue;
  bodies.set(icon, solar.icons[icon].body);
}

// Один и тот же знак под двумя именами кода (CheckCircle/CheckCircle2) не
// должен попадать в файл дважды.
const usedIcons = [...new Set(Object.values(MAP))];

const constants = usedIcons
  .map((icon) => `const ${constantFor(icon)} =\n  '${bodies.get(icon).replace(/'/g, "\\'")}';`)
  .join("\n\n");

const components = Object.entries(MAP)
  .map(
    ([name, icon]) =>
      `/** Solar Bold: ${icon}. */\nexport const ${name} = (props: IconProps) => <Icon body={${constantFor(icon)}} {...props} />;`,
  )
  .join("\n");

const file = `/**
 * Иконки интерфейса — Solar Bold (заливка, один цвет).
 *
 * Файл сгенерирован: \`node scripts/generate-icons.mjs\`. Правки — в таблице
 * MAP скрипта, не здесь. Имена экспортов совпадают с прежним набором, поэтому
 * замена импорта не меняет разметку и тесты.
 *
 * Размер приходит классами (\`className="size-4"\`), цвет — \`currentColor\`,
 * поэтому иконка наследует тон текста и не требует отдельных пропсов.
 */
import type { SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & {
  /**
   * Размер в пикселях, как у прежнего набора. Классы размеров сильнее:
   * Tailwind задаёт width/height через CSS и перекрывает атрибуты.
   */
  size?: number | string;
};
/** Тип для пропсов «иконка»: \`icon: IconComponent\`. */
export type IconComponent = (props: IconProps) => React.ReactElement;

function Icon({ body, size, width, height, ...props }: IconProps & { body: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size ?? width ?? 24}
      height={size ?? height ?? 24}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
      // Знак статический и приходит из пакета иконок: пользовательских данных
      // здесь нет, поэтому innerHTML безопасен и экономит сотни узлов JSX.
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}

${constants}

${components}
`;

writeFileSync("components/ui/icons.tsx", file);
console.log(`components/ui/icons.tsx: ${Object.keys(MAP).length} имён, ${usedIcons.length} знаков`);

/**
 * Соцсети — MingCute в двухцветном виде: контур основным цветом, заливка тем
 * же цветом на 35 % прозрачности. Из одного пути двух тонов не получить,
 * поэтому слоёв два — `-line` сверху и `-fill` под ним.
 */
const BRANDS = {
  vk: "vkontakte",
  telegram: "telegram",
  youtube: "youtube",
  discord: "discord",
  github: "github",
  instagram: "instagram",
};

const brandMissing = Object.entries(BRANDS).filter(
  ([, slug]) => !mingcute.icons[`${slug}-fill`] || !mingcute.icons[`${slug}-line`],
);
if (brandMissing.length) {
  throw new Error(`В MingCute нет иконок: ${brandMissing.map(([brand]) => brand).join(", ")}`);
}

const brandConstants = Object.entries(BRANDS)
  .map(([brand, slug]) => {
    const fill = mingcute.icons[`${slug}-fill`].body.replace(/'/g, "\\'");
    const line = mingcute.icons[`${slug}-line`].body.replace(/'/g, "\\'");
    return `  ${brand}: {\n    fill: '${fill}',\n    line: '${line}',\n  },`;
  })
  .join("\n");

const brandExports = Object.entries(BRANDS)
  .map(
    ([brand]) =>
      `/** MingCute, два тона. */\nexport const ${brand[0].toUpperCase()}${brand.slice(1)}Icon = (props: Omit<SocialIconProps, "brand">) => (\n  <SocialIcon brand="${brand}" {...props} />\n);`,
  )
  .join("\n");

const socialFile = `/**
 * Иконки соцсетей — MingCute, двухцветные.
 *
 * Контур рисуется основным цветом (\`currentColor\`), заливка — тем же цветом
 * на 35 %: так знак читается как «основной + мутный прозрачный», даже когда он
 * стоит на тёмном подвале в один тон. Файл сгенерирован:
 * \`node scripts/generate-icons.mjs\`.
 */
import type { SVGProps } from "react";

export type SocialBrand = ${Object.keys(BRANDS).map((b) => `"${b}"`).join(" | ")};

export interface SocialIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  brand: SocialBrand;
  /** Размер в пикселях: классы размеров перекрывают атрибуты. */
  size?: number | string;
}

/** Прозрачность заливки: второй, «мутный» тон знака. */
const FILL_OPACITY = 0.35;

/** Пары слоёв MingCute: заливка и контур одного знака. */
const REGISTRY: Record<SocialBrand, { fill: string; line: string }> = {
${brandConstants}
};

export function SocialIcon({ brand, size, width, height, ...props }: SocialIconProps) {
  const layers = REGISTRY[brand];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size ?? width ?? 24}
      height={size ?? height ?? 24}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <g opacity={FILL_OPACITY} dangerouslySetInnerHTML={{ __html: layers.fill }} />
      <g dangerouslySetInnerHTML={{ __html: layers.line }} />
    </svg>
  );
}

${brandExports}
`;

/**
 * Платформы для блока загрузки: Windows, Apple, Linux.
 *
 * В Solar марок платформ нет, а MingCute держит их заливкой — одноцветный
 * знак, который наследует цвет текста так же, как остальные иконки.
 */
const PLATFORMS = {
  windows: "windows",
  apple: "apple",
  linux: "linux",
};

const platformMissing = Object.entries(PLATFORMS).filter(
  ([, slug]) => !mingcute.icons[`${slug}-fill`],
);
if (platformMissing.length) {
  throw new Error(`В MingCute нет платформ: ${platformMissing.map(([name]) => name).join(", ")}`);
}

const platformBodies = Object.entries(PLATFORMS)
  .map(([name, slug]) => {
    const body = mingcute.icons[`${slug}-fill`].body.replace(/'/g, "\\'");
    return `  ${name}: '${body}',`;
  })
  .join("\n");

const platformExports = Object.entries(PLATFORMS)
  .map(
    ([name]) =>
      `/** MingCute, одноцветная марка платформы. */\nexport const ${name[0].toUpperCase()}${name.slice(1)}Mark = (props: PlatformIconProps) => (\n  <PlatformIcon platform="${name}" {...props} />\n);`,
  )
  .join("\n");

const platformFile = `/**
 * Марки платформ для блока загрузки — MingCute, один тон.
 *
 * Пользователь скачивает файл под свою систему, поэтому система должна
 * читаться знаком, а не словом в подписи. Файл сгенерирован:
 * \`node scripts/generate-icons.mjs\`.
 */
import type { SVGProps } from "react";

export type PlatformName = ${Object.keys(PLATFORMS).map((name) => `"${name}"`).join(" | ")};

export interface PlatformIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  platform?: PlatformName;
  /** Размер в пикселях: классы размеров перекрывают атрибуты. */
  size?: number | string;
}

const REGISTRY: Record<PlatformName, string> = {
${platformBodies}
};

export function PlatformIcon({ platform, size, width, height, ...props }: PlatformIconProps) {
  const body = platform ? REGISTRY[platform] : "";
  return (
    <svg
      viewBox="0 0 24 24"
      width={size ?? width ?? 24}
      height={size ?? height ?? 24}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}

${platformExports}
`;

writeFileSync("components/ui/platform-icons.tsx", platformFile);
console.log(`components/ui/platform-icons.tsx: ${Object.keys(PLATFORMS).length} платформы`);

writeFileSync("components/ui/social-icons.tsx", socialFile);
console.log(`components/ui/social-icons.tsx: ${Object.keys(BRANDS).length} брендов`);

