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
 * Материал: текст и обложка — одна форма, галерея — вторая.
 *
 * Галерея намеренно отдельная форма: файлы, перемешанные с текстом, терялись бы
 * при ошибке валидации текста. Обе формы живут в шторке списка, каждая со своей
 * кнопкой сохранения — она внутри формы и поэтому показывает ожидание.
 */

export interface PostFormRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  readTime: number;
  sourceUrl: string | null;
  published: boolean;
  featured: boolean;
  coverImage: string | null;
}

export interface PostGalleryItem {
  mediaId: string;
  url: string;
}

export function PostForm({
  post,
  action,
  returnTo,
  t,
}: {
  post: PostFormRow | null;
  action: (formData: FormData) => void | Promise<void>;
  returnTo: string;
  t: ReturnType<typeof adminLabels>;
}) {
  const inputClass = adminInputClass;
  const textareaClass = adminTextareaClass;
  const labelClass = adminLabelClass;

  return (
    <AdminForm action={action} className={adminFieldsetClass}>
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />

      <label className={labelClass}>
        {t.post.title}
        <input
          name="title"
          defaultValue={post?.title ?? ""}
          minLength={2}
          maxLength={160}
          required
          className={inputClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={`${labelClass} min-w-0`}>
          {t.post.slug}
          <input name="slug" defaultValue={post?.slug ?? ""} className={inputClass} placeholder="auto" />
        </label>
        <label className={`${labelClass} min-w-0`}>
          {t.post.readTime}
          <input
            name="readTime"
            type="number"
            min={1}
            max={60}
            defaultValue={post?.readTime ?? 5}
            className={inputClass}
          />
        </label>
      </div>

      <label className={labelClass}>
        {t.post.excerpt}
        <textarea name="excerpt" defaultValue={post?.excerpt ?? ""} rows={3} className={textareaClass} />
      </label>

      <label className={labelClass}>
        {t.post.content}
        <textarea
          name="content"
          defaultValue={post?.content ?? ""}
          rows={10}
          spellCheck={false}
          className={`${textareaClass} font-mono`}
        />
      </label>

      <label className={labelClass}>
        {t.post.sourceUrl}
        <input name="sourceUrl" defaultValue={post?.sourceUrl ?? ""} className={inputClass} />
      </label>

      <fieldset className={adminInsetPanelClass}>
        <legend className="px-2 text-sm font-semibold">{t.image.title}</legend>
        <input type="hidden" name="currentCover" value={post?.coverImage ?? ""} />
        {post?.coverImage ? (
          <div className="flex flex-col gap-2">
            <img src={post.coverImage} alt="" className="h-28 w-auto object-cover" />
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
            defaultChecked={post?.published ?? false}
          />
          {t.post.isPublished}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            name="isFeatured"
            defaultChecked={post?.featured ?? false}
          />
          {t.post.isFeatured}
        </label>
      </div>

      <p className="text-xs text-on-surface-variant">{t.post.hint}</p>

      <div className="flex justify-end">
        <AdminSubmit idle={t.table.save} busy={t.common.saving} className={adminFilledButtonClass} />
      </div>
    </AdminForm>
  );
}

/** Галерея: отдельная форма со своим сохранением. */
export function PostGalleryForm({
  postId,
  gallery,
  action,
  returnTo,
  t,
}: {
  postId: string;
  gallery: PostGalleryItem[];
  action: (formData: FormData) => void | Promise<void>;
  returnTo: string;
  t: ReturnType<typeof adminLabels>;
}) {
  return (
    <AdminForm action={action} className={adminInsetPanelClass}>
      <input type="hidden" name="id" value={postId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold">{t.gallery.title}</h3>
        <p className="text-xs text-on-surface-variant">{t.gallery.hint}</p>
      </div>

      {gallery.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {gallery.map((image) => (
            <label key={image.mediaId} className="flex flex-col gap-2 rounded-lg bg-surface-container p-2 text-xs">
              <img src={image.url} alt="" className="h-20 w-full object-cover" />
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  name="removeGallery"
                  value={image.mediaId}
                />
                {t.gallery.remove}
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="text-xs text-on-surface-variant">{t.gallery.empty}</p>
      )}

      <label className={adminLabelClass}>
        {t.gallery.add}
        <input
          type="file"
          name="gallery"
          multiple
          accept={IMAGE_ACCEPT}
          className="text-sm text-on-surface-variant file:mr-3 file:rounded-sm file:bg-transparent file:px-4 file:py-2 file:text-sm file:font-medium file:text-on-surface"
        />
      </label>

      <div className="flex justify-end">
        <AdminSubmit idle={t.table.save} busy={t.common.saving} className={adminFilledButtonClass} />
      </div>
    </AdminForm>
  );
}
