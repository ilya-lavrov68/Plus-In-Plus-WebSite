/*
 * ─────────────────────────────────────────────────────────────────────────────
 * @pip/design-system · публичный API
 *
 * Библиотека собрана из восьми слоёв: токены, типографика, стекло, кнопка,
 * бейдж, карточка, поле, полоса с шапкой, шапка и подвал сайта. Этого хватает,
 * чтобы собрать каркас нового проекта, не изобретая материал заново.
 *
 * Правило расширения: новый компонент появляется здесь только тогда, когда он
 * нужен минимум двум проектам. Одноразовая разметка остаётся на месте
 * использования.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export { cn } from "./lib/cn";

export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from "./components/button";
export { GlassPanel, type GlassPanelProps, type GlassTone } from "./components/glass-panel";
export { Badge, type BadgeProps } from "./components/badge";
export { Card, type CardProps, type CardStat } from "./components/card";
export { Field, Input, Textarea, type FieldProps, type InputProps, type TextareaProps } from "./components/field";
export { Stat, StatGrid, type StatProps, type StatGridProps } from "./components/stat";
export { SectionHead, type SectionHeadProps } from "./components/section-head";
export { Band, type BandProps } from "./components/band";
export {
  SiteHeader,
  type SiteHeaderProps,
  type HeaderNavItem,
  type HeaderMenuItem,
  type HeaderStatus,
} from "./components/site-header";
export {
  SiteFooter,
  type SiteFooterProps,
  type FooterColumn,
} from "./components/site-footer";
