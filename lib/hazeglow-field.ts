import type { GradientConfig } from "hazeglow";

/**
 * Растворение краёв поля — свойство самого градиента, а не CSS-маска.
 *
 * Решение владельца: `mask-image` для растворения не используем. У hazeglow
 * это умеет сам шейдер — `softness` («насколько далеко гаснет кромка»):
 * при 0.85–0.95 затухание растянуто на большую часть холста, силуэт при этом
 * ещё и размывается шумом (`warp`). База холста совпадает с тоном страницы из
 * дизайн-системы, поэтому кромки холста не видно: поле гаснет в фон, а не
 * обрывается прямоугольником.
 */
export const FIELD_BASE = "var(--pip-surface-dark, #110f10)";

/** Мягкость кромки по умолчанию: ниже этой ступени виден край поля. */
export const FIELD_SOFTNESS = 0.85;

/**
 * Свести конфиг к «полю сайта»: кромка гаснет шейдером, база — тон поверхности.
 * Явные значения из `extra` (или присланного градиента) не понижаются, а
 * только поднимаются до минимальной мягкости.
 */
export function dissolveEdge(
  config: GradientConfig,
  extra?: Partial<GradientConfig>,
): GradientConfig {
  const merged: GradientConfig = { ...config, ...extra };
  return {
    ...merged,
    softness: Math.max(merged.softness, FIELD_SOFTNESS),
    background: extra?.background ?? FIELD_BASE,
  };
}
