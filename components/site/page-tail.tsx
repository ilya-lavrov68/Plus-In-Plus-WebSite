import { SectionGlow } from "@/components/site/section-glow";
import { HAZEGLOW_CELL } from "@/lib/hazeglow-scale";

/**
 * Хвост страницы: одна стеклянная подложка поля от финальной полосы до низа.
 *
 * Решение владельца: поле «Расскажите о задаче» не заканчивается на секции —
 * оно продолжается до конца документа, заходит под футер и уходит в его
 * нижнюю кромку. Поэтому поле живёт не в полосе и не в подвале, а в общем
 * контейнере хвоста (`app/(site)/layout.tsx`): один холст, один конфиг, без
 * стыков и перекрытий. Футер лежит поверх него стеклянной панелью.
 *
 * Поле декоративное: `pointer-events-none` и `aria-hidden` — ссылки и кнопки
 * над ним остаются кликабельными.
 */
export function PageTailGlow({ className }: { className?: string }) {
  return (
    <SectionGlow
      className={className}
      variant="dither"
      preset="cta"
      cell={HAZEGLOW_CELL.section}
      intensity={0.5}
    />
  );
}
