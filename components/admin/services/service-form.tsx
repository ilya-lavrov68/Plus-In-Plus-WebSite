import { AdminForm, AdminSubmit } from "@/components/admin/pending";

import type { adminLabels } from "@/components/admin/labels";
import {
  adminFieldsetClass,
  adminFilledButtonClass,
  adminInputClass,
  adminInsetPanelClass,
  adminLabelClass,
  adminTextareaClass,
} from "@/components/admin/ui";
import { IMAGE_ACCEPT } from "@/lib/upload-policy";

/**
 * Услуга каталога — одна форма на создание и правку.
 *
 * Живёт в шторке поверх списка: кнопка «Сохранить» внутри формы показывает
 * ожидание через `useFormStatus`, а `returnTo` возвращает в ту же выборку —
 * с поиском и фильтром, которые были до правки.
 */

export interface ServiceFormRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  priceType: string;
  basePrice: number;
  sortOrder: number;
  shortDesc: string;
  fullDesc: string;
  published: boolean;
  active: boolean;
  coverImage: string | null;
}

export function ServiceForm({
  service,
  action,
  returnTo,
  t,
}: {
  service: ServiceFormRow | null;
  action: (formData: FormData) => void | Promise<void>;
  returnTo: string;
  t: ReturnType<typeof adminLabels>;
}) {
  const inputClass = adminInputClass;
  const textareaClass = adminTextareaClass;
  const labelClass = adminLabelClass;

  return (
    <AdminForm action={action} className={adminFieldsetClass}>
      {service ? <input type="hidden" name="id" value={service.id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />

      <label className={labelClass}>
        {t.service.title}
        <input
          name="title"
          defaultValue={service?.title ?? ""}
          minLength={2}
          maxLength={120}
          required
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={`${labelClass} min-w-0`}>
          {t.table.category}
          <select name="category" defaultValue={service?.category === "large" ? "large" : "small"} className={inputClass}>
            <option value="small">{t.service.categorySmall}</option>
            <option value="large">{t.service.categoryLarge}</option>
          </select>
        </label>
        <label className={`${labelClass} min-w-0`}>
          {t.service.priceType}
          <select name="priceType" defaultValue={service?.priceType === "quote" ? "quote" : "from"} className={inputClass}>
            <option value="from">{t.service.priceFrom}</option>
            <option value="quote">{t.service.priceQuote}</option>
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={`${labelClass} min-w-0`}>
          {t.service.basePrice}
          <input
            name="basePrice"
            type="number"
            min={0}
            max={100_000_000}
            step="1"
            defaultValue={service ? Number(service.basePrice) : 0}
            className={inputClass}
          />
        </label>
        <label className={`${labelClass} min-w-0`}>
          {t.service.sortOrder}
          <input
            name="sortOrder"
            type="number"
            min={0}
            max={999}
            step="1"
            defaultValue={service?.sortOrder ?? 0}
            className={inputClass}
          />
        </label>
      </div>

      <label className={labelClass}>
        {t.service.shortDesc}
        <textarea name="shortDesc" defaultValue={service?.shortDesc ?? ""} rows={3} className={textareaClass} />
      </label>

      <label className={labelClass}>
        {t.service.fullDesc}
        <textarea name="fullDesc" defaultValue={service?.fullDesc ?? ""} rows={8} className={textareaClass} />
      </label>

      <fieldset className={adminInsetPanelClass}>
        <legend className="text-sm font-medium text-on-surface">{t.image.title}</legend>
        <input type="hidden" name="currentCover" value={service?.coverImage ?? ""} />
        {service?.coverImage ? (
          <div className="flex flex-col gap-2">
            <img src={service.coverImage} alt="" className="h-28 w-auto object-cover" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-primary" name="removeCover" />
              {t.image.remove}
            </label>
          </div>
        ) : null}
        <label className={labelClass}>
          {t.image.upload}
          <input
            type="file"
            name="cover"
            accept={IMAGE_ACCEPT}
            className="text-sm text-on-surface-variant file:mr-3 file:rounded-sm file:bg-transparent file:px-4 file:py-2 file:text-sm file:font-medium file:text-on-surface"
          />
        </label>
        <p className="text-xs text-on-surface-variant">{t.image.hint}</p>
      </fieldset>

      <div className="flex flex-wrap gap-5">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            name="isPublished"
            defaultChecked={service?.published ?? false}
          />
          {t.service.isPublished}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            name="isActive"
            defaultChecked={service?.active ?? true}
          />
          {t.product.isActive}
        </label>
      </div>

      <div className="flex justify-end">
        <AdminSubmit idle={t.table.save} busy={t.common.saving} className={adminFilledButtonClass} />
      </div>
    </AdminForm>
  );
}
