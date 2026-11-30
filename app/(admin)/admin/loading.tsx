import { AdminPageSkeleton } from "@/components/admin/shell/admin-skeleton";
import { adminLabels } from "@/components/admin/labels";
import { getRequestLocale } from "@/lib/request-locale";

/**
 * Скелетон всех разделов кабинета. Дашборд теперь отдаётся одним ответом
 * (см. `app/(admin)/admin/page.tsx`), поэтому ожидание закрывает этот файл:
 * рабочая область перерисовывается в скелетон, старая страница не остаётся.
 */
export default async function AdminLoading() {
  const locale = await getRequestLocale();
  const t = adminLabels(locale);
  return <AdminPageSkeleton label={t.shell.loading} />;
}
