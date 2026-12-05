import { decodeConfig, parseConfig, type GradientConfig } from "hazeglow";

/**
 * Фон продукта из ссылки генератора hazeglow.
 *
 * Владелец не рисует градиент кодом: он собирает его на hazeglow.dev и
 * копирует ссылку `…/generator#c=…`, где после `c=` лежит конфиг в
 * URL-безопасном виде. Здесь ссылка разбирается в тот же конфиг, который
 * понимает компонент `Hazeglow`, — с проверкой полей через `parseConfig`.
 *
 * Ничего не бросаем: битая ссылка означает «фона нет», а не падение страницы.
 */
export function gradientFromLink(value: string): GradientConfig | null {
  const raw = value.trim();
  if (!raw) return null;

  // Ссылки вида `https://hazeglow.dev/generator#c=…&w=1080&h=1920`.
  const hashIndex = raw.indexOf("#c=");
  if (hashIndex !== -1) {
    const encoded = raw.slice(hashIndex + 3).split("&")[0];
    if (!encoded) return null;
    try {
      return parseConfig(decodeConfig(encoded));
    } catch {
      return null;
    }
  }

  // Конфиг, вставленный целиком: `{ "version": 1, … }`.
  if (raw.startsWith("{")) {
    try {
      return parseConfig(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  return null;
}

/** Ссылка — это градиент hazeglow, а не картинка. */
export function isGradientLink(value: string): boolean {
  return gradientFromLink(value) !== null;
}

/**
 * Маска фона: свет виден полностью в центре и гаснет к краям полосы.
 *
 * Раньше слой дополнительно приглушался `opacity` — владелец попросил убрать
 * затемнение, поэтому яркость держим полной, а мягкими остаются только края.
 * Сама маска живёт здесь, чтобы страницы не знали, каким градиентом гасить.
 */
export const BACKDROP_FADE =
  "radial-gradient(88% 72% at 64% 20%, black 26%, rgba(0, 0, 0, 0.5) 58%, transparent 88%)";

/**
 * Вариант маски под продуктовый первый экран: там свет держится не по центру
 * полосы, а вокруг кадра справа — он и должен подсвечивать его края.
 */
export const BACKDROP_FADE_FRAME =
  "radial-gradient(72% 78% at 74% 42%, black 30%, rgba(0, 0, 0, 0.55) 62%, transparent 92%)";

/**
 * Верхняя кромка света гаснет всегда.
 *
 * Радиальная маска делает прозрачными края и низ, но верх полосы остаётся
 * плотным: на экране это читалось ровной линией там, где свет упирается в
 * шапку. Вторая маска — вертикальный градиент — гасит только верхние 22 %,
 * поэтому свет выходит из темноты, а не начинается обрезом.
 */
export const BACKDROP_FADE_TOP =
  "linear-gradient(to bottom, transparent 0%, black 22%)";

/** Маска света: радиальная форма и мягкий верх, пересечённые. */
export function backdropMask(focus: "top" | "frame"): string {
  const shape = focus === "frame" ? BACKDROP_FADE_FRAME : BACKDROP_FADE;
  return `${shape}, ${BACKDROP_FADE_TOP}`;
}

/**
 * Ссылка на картинку, которую можно показать как фон.
 * Абсолютные адреса и пути сайта — да, всё остальное — нет.
 */
export function isImageLink(value: string): boolean {
  const raw = value.trim();
  if (!raw) return false;
  if (/^https?:\/\//i.test(raw)) return true;
  return raw.startsWith("/") && !raw.startsWith("//");
}
