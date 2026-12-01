import { AdminSubmit, AdminForm } from "@/components/admin/pending";
import Link from "next/link";
import { notFound } from "next/navigation";

import { adminLabels } from "@/components/admin/labels";
import {
  AdminPageHeader,
  AdminStatus,
  adminFieldsetClass,
  adminFilledButtonClass,
  adminInputClass,
  adminInsetPanelClass,
  adminTextareaClass,
  adminLabelClass,
  adminTonalButtonClass,
} from "@/components/admin/ui";
import { IMAGE_ACCEPT } from "@/lib/upload-policy";
import { requireStaff } from "@/lib/admin-session";
import { row } from "@/lib/db";
import { countActiveServiceOrders } from "@/lib/service-rules";
import { getRequestLocale } from "@/lib/request-locale";

import { saveService } from "../actions";

interface ServiceRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  short_desc: string;
  full_desc: string;
  base_price: number;
  price_type: string;
  is_published: number;
  is_active: number;
  sort_order: number;
  cover_image: string | null;
}

const inputClass = adminInputClass;
const textareaClass = adminTextareaClass;
const labelClass = adminLabelClass;

export default async function AdminServicePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const staff = await requireStaff();
  const [{ id }, query, locale] = await Promise.all([params, searchParams, getRequestLocale()]);
  const t = adminLabels(locale);
  const [service, activeOrders] = await Promise.all([
    row<ServiceRow>(
      `select id, title, slug, category, short_desc, full_desc, base_price, price_type,
         is_published, is_active, sort_order, cover_image
       from services where id = ?`,
      [id],
    ),
    countActiveServiceOrders(id),
  ]);
  if (!service) notFound();
  const pricingLocked = activeOrders > 0 && !staff?.isFounder;
  const canEdit = Boolean(staff?.isAdmin);
  const error = typeof query.error === "string" && query.error ? query.error : null;
  const saved = query.saved === "1";

  return (
    <div className="admin-page max-w-3xl">
      <AdminPageHeader
        back={{ href: "/admin/services", label: t.services.title }}
        title={service.title}
        description={`/${service.slug} · ${t.services.subtitle}`}
      />

      {error ? (
        <AdminStatus tone="error">{error}</AdminStatus>
      ) : null}
      {saved ? (
        <AdminStatus tone="success">{t.service.saved}</AdminStatus>
      ) : null}
      {activeOrders > 0 ? (
        <p className="px-4 py-3 text-sm text-on-surface-variant">
          {t.service.activeOrders.replace("{count}", String(activeOrders))}
        </p>
      ) : null}

      {canEdit ? (
        <AdminForm action={saveService} className={adminFieldsetClass}>
          <input type="hidden" name="id" value={service.id} />

          <label className={labelClass}>
            {t.service.title}
            <input name="title"defaultValue={service.title} maxLength={120} required className={inputClass} />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              {t.table.category}
              <select name="category"defaultValue={service.category === "large" ? "large" : "small"} className={inputClass}>
                <option value="small">{t.service.categorySmall}</option>
                <option value="large">{t.service.categoryLarge}</option>
              </select>
            </label>
            <label className={labelClass}>
              {t.service.priceType}
              <select name="priceType"defaultValue={service.price_type === "quote" ? "quote" : "from"} className={inputClass}>
                <option value="from">{t.service.priceFrom}</option>
                <option value="quote">{t.table.quote}</option>
              </select>
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              {t.service.priceRubles}
              <input
                name="basePrice"
                type="number"
                min={0}
                max={100_000_000}
                step="1"
                defaultValue={Math.round(Number(service.base_price) / 100)}
                disabled={pricingLocked}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              {t.service.sortOrder}
              <input
                name="sortOrder"
                type="number"
                step="1"
                defaultValue={Number(service.sort_order)}
                className={inputClass}
              />
            </label>
          </div>

          <label className={labelClass}>
            {t.service.shortDesc}
            <textarea name="shortDesc"defaultValue={service.short_desc} rows={3} className={textareaClass} />
          </label>

          <label className={labelClass}>
            {t.service.fullDesc}
            <textarea name="fullDesc"defaultValue={service.full_desc} rows={8} className={textareaClass} />
          </label>

        <fieldset className={adminInsetPanelClass}>
          <legend className="px-2 text-sm font-semibold">{t.image.title}</legend>
          <input type="hidden" name="currentCover" value={service.cover_image ?? ""} />
          {service.cover_image ? (
            <div className="flex flex-col gap-2">
              <img src={service.cover_image} alt="" className="h-32 w-auto object-cover" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-primary" name="removeCover" />
                {t.image.remove}
              </label>
            </div>
          ) : null}
          <label className={labelClass}>
            {t.image.upload}
            <input type="file" name="cover"accept={IMAGE_ACCEPT} className="text-sm text-on-surface-variant file:mr-3 file:rounded-sm file:bg-transparent file:px-4 file:py-2 file:text-sm file:font-medium file:text-on-surface" />
          </label>
          <p className="text-xs text-on-surface-variant">{t.image.hint}</p>
        </fieldset>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-primary" name="isPublished"defaultChecked={Boolean(service.is_published)} />
              {t.service.isPublished}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-primary" name="isActive"defaultChecked={Boolean(service.is_active)} />
              {t.service.isActive}
            </label>
          </div>

          {pricingLocked ? (
            <p className="text-xs text-on-surface-variant">{t.service.pricingLocked}</p>
          ) : null}

          <div className="flex gap-3">
            <AdminSubmit idle={t.table.save} busy={t.common.saving} className={adminFilledButtonClass} />
            <Link
              href="/admin/services"
              className={adminTonalButtonClass}
            >
              {t.service.cancel}
            </Link>
          </div>
        </AdminForm>
      ) : (
        <p className="text-sm text-on-surface-variant">{t.service.readOnly}</p>
      )}
    </div>
  );
}
