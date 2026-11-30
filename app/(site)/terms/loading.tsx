import { ContentPageSkeleton } from "@/components/site/public-skeleton";

/**
 * Скелетон страницы: при переходе сразу видно, что грузится новый экран, а не
 * остаётся прежний. Живёт в листовом сегменте, чтобы не подменять ответы
 * динамических маршрутов (`[slug]`) — у них свой статус и своя отрисовка.
 */
export default function Loading() {
  return <ContentPageSkeleton />;
}
