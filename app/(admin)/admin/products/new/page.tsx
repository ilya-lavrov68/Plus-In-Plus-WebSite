import { AdminSubmit, AdminForm } from "@/components/admin/pending";
import Link from "next/link";
import { redirect } from "next/navigation";

import { adminLabels } from "@/components/admin/labels";
import {
  AdminPageHeader,
  AdminStatus,
  adminFieldsetClass,
  adminFilledButtonClass,
  adminInputClass,
  adminTextareaClass,
  adminInsetPanelClass,
  adminLabelClass,
  adminTonalButtonClass,
} from "@/components/admin/ui";
import { IMAGE_ACCEPT } from "@/lib/upload-policy";
import { requireStaff } from "@/lib/admin-session";
import { getRequestLocale } from "@/lib/request-locale";

import { createProduct } from "../actions";

const inputClass = adminInputClass;
const textareaClass = adminTextareaClass;
const labelClass = adminLabelClass;

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const staff = await requireStaff();
  if (!staff?.isAdmin) redirect("/admin/products");

  const [query, locale] = await Promise.all([searchParams, getRequestLocale()]);
  const t = adminLabels(locale);
  const error = typeof query.error === "string" && query.error ? query.error : null;

  return (
    <div className="admin-page max-w-3xl">
      <AdminPageHeader back={{ href: "/admin/products", label: t.products.title }} title={t.product.create} />

      {error ? (
        <AdminStatus tone="error">{error}</AdminStatus>
      ) : null}

      <AdminForm action={createProduct} className={adminFieldsetClass}>
        <label className={labelClass}>
          {t.service.title}
          <input name="name"minLength={2} maxLength={120} required autoFocus className={inputClass} />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            {t.post.slug}
            <input name="slug" className={inputClass} placeholder="auto" />
          </label>
          <label className={labelClass}>
            {t.table.category}
            <input name="category" className={inputClass} />
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className={labelClass}>
            {t.product.priceRubles}
            <input name="price" type="number"min={0} max={10_000_000} step="1"required className={inputClass} />
          </label>
          <label className={labelClass}>
            {t.table.stock}
            <input name="stock" type="number"min={0} max={1_000_000} step="1"defaultValue={0} className={inputClass} />
          </label>
        </div>

        <label className={labelClass}>
          {t.service.shortDesc}
          <textarea name="description"rows={5} className={textareaClass} />
        </label>

        <fieldset className={adminInsetPanelClass}>
          <legend className="text-sm font-medium text-on-surface">{t.image.title}</legend>
          <label className={labelClass}>
            {t.image.upload}
            <input type="file" name="cover"accept={IMAGE_ACCEPT} className="text-sm text-on-surface-variant file:mr-3 file:rounded-sm file:bg-transparent file:px-4 file:py-2 file:text-sm file:font-medium file:text-on-surface" />
          </label>
          <p className="text-xs text-on-surface-variant">{t.image.hint}</p>
        </fieldset>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-primary" name="isActive"defaultChecked />
          {t.product.isActive}
        </label>

        <div className="flex gap-3">
          <AdminSubmit idle={t.table.create} busy={t.common.creating} className={adminFilledButtonClass} />
          <Link
            href="/admin/products"
            className={adminTonalButtonClass}
          >
            {t.service.cancel}
          </Link>
        </div>
      </AdminForm>
    </div>
  );
}
