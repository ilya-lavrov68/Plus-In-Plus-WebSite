import { PublicPageSkeleton } from "@/components/site/public-skeleton";

/**
 * Скелетон посадочной страницы: полотно на всю ширину и сетка карточек —
 * та же геометрия, что у готового экрана, поэтому подмена не «прыгает».
 */
export default function Loading() {
  return <PublicPageSkeleton />;
}
