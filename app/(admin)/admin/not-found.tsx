import Link from "next/link";

/** 404 внутри панели: заголовок, объяснение и возврат в обзор. */
export default function AdminNotFound() {
  return (
    <div className="flex min-h-[60svh] flex-col items-start justify-center gap-4 p-6 sm:p-10">
      <p className="font-mono text-[11px] tracking-[0.14em] text-on-surface-variant uppercase">404</p>
      <h1 className="text-2xl font-medium tracking-tight text-on-surface">Такого раздела нет</h1>
      <p className="max-w-[52ch] text-sm leading-relaxed text-on-surface-variant">
        Возможно, раздел переименован или ссылка устарела. Обзор, заказы и каталог доступны в рельсе слева.
      </p>
      <Link href="/admin" className="admin-btn admin-btn-primary mt-2">
        Вернуться в обзор
      </Link>
    </div>
  );
}
