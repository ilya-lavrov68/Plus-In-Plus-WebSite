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
 * Поля товара — одна форма на все случаи.
 *
 * Форма живёт внутри шторки, и «Сохранить» стоит в ней самой: кнопка внутри
 * формы знает о её состоянии через `useFormStatus`, поэтому показывает
 * ожидание и не отправляет второй раз. Внешняя кнопка в шапке шторки для
 * серверных действий Next не перехватывает отправку — форма отправлялась бы
 * только нативным POST без отклика, поэтому здесь кнопка своя.
 */

export interface ProductFormRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  category: string | null;
  isActive: boolean;
  coverImage: string | null;
}

export function ProductForm({
  product,
  action,
  formId,
  returnTo,
  t,
}: {
  /** `null` — создание нового товара. */
  product: ProductFormRow | null;
  action: (formData: FormData) => void | Promise<void>;
  formId: string;
  /** Куда вернуться после сохранения: текущий адрес списка. */
  returnTo: string;
  t: ReturnType<typeof adminLabels>;
}) {
  const inputClass = adminInputClass;
  const textareaClass = adminTextareaClass;
  const labelClass = adminLabelClass;

  return (
    <AdminForm id={formId} action={action} className={adminFieldsetClass}>
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />

      <label className={labelClass}>
        {t.service.title}
        <input
          name="name"
          defaultValue={product?.name ?? ""}
          minLength={2}
          maxLength={120}
          required
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* `min-w-0` на ячейках: иначе поле тянет колонку по своей ширине и
            вылезе за край узкой шторки. */}
        <label className={`${labelClass} min-w-0`}>
          {t.post.slug}
          <input name="slug" defaultValue={product?.slug ?? ""} className={inputClass} placeholder="auto" />
        </label>
        <label className={`${labelClass} min-w-0`}>
          {t.table.category}
          <input name="category" defaultValue={product?.category ?? ""} className={inputClass} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={`${labelClass} min-w-0`}>
          {t.product.priceRubles}
          <input
            name="price"
            type="number"
            min={0}
            max={10_000_000}
            step="1"
            defaultValue={product ? Number(product.price) : 0}
            className={inputClass}
          />
        </label>
        <label className={`${labelClass} min-w-0`}>
          {t.table.stock}
          <input
            name="stock"
            type="number"
            min={0}
            max={1_000_000}
            step="1"
            defaultValue={product ? Number(product.stock) : 0}
            className={inputClass}
          />
        </label>
      </div>

      <label className={labelClass}>
        {t.service.shortDesc}
        <textarea
          name="description"
          defaultValue={product?.description ?? ""}
          rows={4}
          className={textareaClass}
        />
      </label>

      <fieldset className={adminInsetPanelClass}>
        <legend className="text-sm font-medium text-on-surface">{t.image.title}</legend>
        <input type="hidden" name="currentCover" value={product?.coverImage ?? ""} />
        {product?.coverImage ? (
          <div className="flex flex-col gap-2">
            <img src={product.coverImage} alt="" className="h-28 w-auto object-cover" />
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

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          name="isActive"
          defaultChecked={product ? product.isActive : true}
        />
        {t.product.isActive}
      </label>

      <div className="flex justify-end">
        <AdminSubmit idle={t.table.save} busy={t.common.saving} className={adminFilledButtonClass} />
      </div>
    </AdminForm>
  );
}
