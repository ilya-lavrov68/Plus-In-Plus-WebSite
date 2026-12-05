import { AdminForm, AdminSubmit } from "@/components/admin/pending";
import {
  adminFieldsetClass,
  adminLabelClass,
  adminLabelHintClass,
  adminInputClass,
  adminTextareaClass,
  adminFilledButtonClass,
} from "@/components/admin/ui";
import type { AdminLabels } from "@/components/admin/labels";
import { StudioDownloadsField } from "@/components/admin/studio-downloads-field";
import { IMAGE_ACCEPT } from "@/lib/upload-policy";
import type { StudioProduct } from "@/lib/studio-products";
import { formatDownloadLines } from "@/lib/studio-downloads";

interface StudioProductFormProps {
  t: AdminLabels;
  action: (formData: FormData) => Promise<void>;
  product?: StudioProduct;
  /** Язык админки: подписи превью и живого блока загрузки. */
  locale: string;
}

/**
 * Форма продукта — одна и та же для создания и правки.
 *
 * Разбита на три смысловых блока: что это за продукт (тексты), откуда брать
 * историю версий (репозиторий), и когда он виден посетителю (публикация).
 */
export function StudioProductForm({
  t,
  action,
  product,
  locale,
}: StudioProductFormProps) {
  const copy = t.studioProduct;

  return (
    <AdminForm action={action} className="flex flex-col gap-8">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <fieldset className={adminFieldsetClass}>
        <legend className="mb-4 text-sm font-medium text-on-surface">
          {copy.title}
        </legend>

        <label className={adminLabelClass}>
          {copy.title}
          <input
            name="name"
            required
            minLength={2}
            maxLength={120}
            autoFocus={!product}
            defaultValue={product?.name ?? ""}
            className={adminInputClass}
          />
        </label>

        <label className={adminLabelClass}>
          {copy.slug}
          <input
            name="slug"
            maxLength={80}
            defaultValue={product?.slug ?? ""}
            placeholder="line-launcher"
            className={adminInputClass}
          />
          <span className={adminLabelHintClass}>{copy.slugHint}</span>
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className={adminLabelClass}>
            {copy.taglineRu}
            <input
              name="taglineRu"
              maxLength={200}
              defaultValue={product?.taglineRu ?? ""}
              className={adminInputClass}
            />
          </label>
          <label className={adminLabelClass}>
            {copy.taglineEn}
            <input
              name="taglineEn"
              maxLength={200}
              defaultValue={product?.taglineEn ?? ""}
              className={adminInputClass}
            />
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className={adminLabelClass}>
            {copy.summaryRu}
            <textarea
              name="summaryRu"
              rows={4}
              maxLength={600}
              defaultValue={product?.summaryRu ?? ""}
              className={adminTextareaClass}
            />
          </label>
          <label className={adminLabelClass}>
            {copy.summaryEn}
            <textarea
              name="summaryEn"
              rows={4}
              maxLength={600}
              defaultValue={product?.summaryEn ?? ""}
              className={adminTextareaClass}
            />
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className={adminLabelClass}>
            {copy.version}
            <input
              name="version"
              maxLength={40}
              defaultValue={product?.version ?? ""}
              placeholder="0.15.4"
              className={adminInputClass}
            />
          </label>
          <label className={adminLabelClass}>
            {copy.statusLabel}
            <input
              name="statusLabel"
              maxLength={40}
              defaultValue={product?.statusLabel ?? ""}
              placeholder="В разработке"
              className={adminInputClass}
            />
          </label>
        </div>

        <label className={adminLabelClass}>
          {copy.facts}
          <textarea
            name="facts"
            rows={4}
            className={adminTextareaClass}
            defaultValue={
              product?.facts.map((fact) => fact.value).join("\n") ?? ""
            }
            placeholder={"Windows | Linux\nTauri 2.12 | Rust | React 19"}
          />
        </label>
      </fieldset>

      {/*
        Превью первого экрана. Загрузка и ссылка в одном блоке: файл важнее
        строки, но ссылку оставляем для кадров из медиатеки и внешних адресов.
      */}
      <fieldset className={adminFieldsetClass}>
        <legend className="mb-4 text-sm font-medium text-on-surface">
          {copy.cover}
        </legend>

        {product?.previewUrl ? (
          <div className="overflow-hidden rounded-lg bg-white/[0.04] p-2">
            <img
              src={product.previewUrl}
              alt=""
              className="aspect-[16/10] w-full rounded-md object-cover"
            />
          </div>
        ) : null}

        <label className={adminLabelClass}>
          {copy.cover}
          <input
            type="file"
            name="cover"
            accept={IMAGE_ACCEPT}
            className={adminInputClass}
          />
          <span className={adminLabelHintClass}>{copy.coverHint}</span>
        </label>

        <label className={adminLabelClass}>
          {copy.coverUrl}
          <input
            name="previewUrl"
            maxLength={400}
            defaultValue={product?.previewUrl ?? ""}
            placeholder="/uploads/media/..."
            className={adminInputClass}
          />
        </label>

        {product?.previewUrl ? (
          <label className="flex items-center gap-3 text-sm text-on-surface">
            <input type="checkbox" name="removeCover" className="size-4" />
            {copy.removeCover}
          </label>
        ) : null}
      </fieldset>

      {/*
        Фон страницы. Владелец собирает градиент в генераторе hazeglow и
        вставляет ссылку целиком — конфиг приезжает в ней. Готовый адрес
        картинки тоже подходит: у продукта может быть свой растровый фон.
      */}
      <fieldset className={adminFieldsetClass}>
        <legend className="mb-4 text-sm font-medium text-on-surface">
          {copy.pageBackground}
        </legend>

        <label className={adminLabelClass}>
          {copy.pageBackgroundUrl}
          <input
            name="backgroundUrl"
            maxLength={2000}
            defaultValue={product?.backgroundUrl ?? ""}
            placeholder="https://hazeglow.dev/generator#c=…"
            className={adminInputClass}
          />
          <span className={adminLabelHintClass}>{copy.pageBackgroundHint}</span>
        </label>

        {product?.backgroundUrl ? (
          <span className="text-xs break-all text-on-surface/60">
            {product.backgroundUrl}
          </span>
        ) : null}
      </fieldset>

      {/*
        Кадры блока «Интерфейс». Существующие показываются превью с галочкой
        удаления, новые добавляются файлами или строками ссылок — порядок
        остаётся тем, в котором владелец их видит на странице.
      */}
      <fieldset className={adminFieldsetClass}>
        <legend className="mb-4 text-sm font-medium text-on-surface">
          {copy.gallery}
        </legend>
        <span className={adminLabelHintClass}>{copy.galleryHint}</span>

        {product?.gallery.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {product.gallery.map((url) => (
              <li
                key={url}
                className="overflow-hidden rounded-lg bg-white/[0.04] p-2"
              >
                <img
                  src={url}
                  alt=""
                  className="aspect-[16/10] w-full rounded-md object-cover"
                />
                <label className="mt-2 flex items-center gap-2 px-1 text-xs text-on-surface">
                  <input
                    type="checkbox"
                    name="galleryRemove"
                    value={url}
                    className="size-3.5"
                  />
                  {copy.removeShot}
                </label>
              </li>
            ))}
          </ul>
        ) : null}

        <label className={adminLabelClass}>
          {copy.galleryAdd}
          <input
            type="file"
            name="gallery"
            accept={IMAGE_ACCEPT}
            multiple
            className={adminInputClass}
          />
        </label>

        <label className={adminLabelClass}>
          {copy.galleryUrls}
          <textarea
            name="galleryUrls"
            rows={3}
            className={adminTextareaClass}
            placeholder="/uploads/media/line-launcher-1.webp"
          />
        </label>
      </fieldset>

      <fieldset className={adminFieldsetClass}>
        <legend className="mb-4 text-sm font-medium text-on-surface">
          {copy.repoUrl}
        </legend>

        <label className={adminLabelClass}>
          {copy.repoUrl}
          <input
            name="repoUrl"
            maxLength={300}
            defaultValue={product?.repoUrl ?? ""}
            placeholder="https://github.com/ilya-lavrov68/Line-Launcher"
            className={adminInputClass}
          />
        </label>

        <label className={adminLabelClass}>
          {copy.changelogPath}
          <input
            name="changelogPath"
            maxLength={120}
            defaultValue={product?.changelogPath ?? "CHANGELOG.md"}
            className={adminInputClass}
          />
        </label>

        <StudioDownloadsField
          t={t}
          locale={locale}
          productName={product?.name ?? ""}
          version={product?.version ?? ""}
          defaults={{
            source: formatDownloadLines(product?.downloads ?? [], "source"),
            files: formatDownloadLines(product?.downloads ?? [], "file"),
            installers: formatDownloadLines(
              product?.downloads ?? [],
              "installer",
            ),
          }}
        />

        <label className={adminLabelClass}>
          {copy.pagePath}
          <input
            name="pagePath"
            maxLength={200}
            defaultValue={product?.pagePath ?? ""}
            placeholder="/line-launcher"
            className={adminInputClass}
          />
          <span className={adminLabelHintClass}>{copy.pagePathHint}</span>
        </label>
      </fieldset>

      <fieldset className={adminFieldsetClass}>
        <legend className="mb-4 text-sm font-medium text-on-surface">
          {copy.published}
        </legend>

        <label className="flex items-center gap-3 text-sm text-on-surface">
          <input
            type="checkbox"
            name="published"
            defaultChecked={product?.published ?? false}
            className="size-4"
          />
          {copy.published}
        </label>

        <label className={adminLabelClass}>
          {copy.sortOrder}
          <input
            type="number"
            name="sortOrder"
            defaultValue={product?.sortOrder ?? 0}
            className={adminInputClass}
          />
        </label>
      </fieldset>

      <div>
        <AdminSubmit
          idle={t.table.save}
          busy={t.common.saving}
          className={adminFilledButtonClass}
        />
      </div>
    </AdminForm>
  );
}
