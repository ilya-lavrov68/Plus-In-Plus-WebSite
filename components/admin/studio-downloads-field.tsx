"use client";

import { useState } from "react";

import { ProductDownloads } from "@/components/site/product-downloads";
import {
  adminHintClass,
  adminLabelClass,
  adminTextareaClass,
} from "@/components/admin/ui";
import type { AdminLabels } from "@/components/admin/labels";
import { parseDownloadFields } from "@/lib/studio-downloads";

/**
 * Сборки продукта в админке: три поля и живое превью.
 *
 * Владелец заполняет строки «формат | ссылка | размер» (у установщика перед
 * форматом идёт платформа) и сразу видит, как панель загрузки будет выглядеть
 * на странице продукта. Превью собирается тем же компонентом, что и витрина, и
 * тем же разбором строк, поэтому расхождения между редактором и сайтом быть не
 * может.
 *
 * Поля остаются текстовыми: продукт можно завести целиком руками, без загрузки
 * файлов в репозиторий и без отдельного экрана.
 */
export function StudioDownloadsField({
  t,
  defaults,
  productName,
  version,
  locale,
}: {
  t: AdminLabels;
  defaults: { source: string; files: string; installers: string };
  productName: string;
  version: string;
  locale: string;
}) {
  const copy = t.studioProduct;
  const [source, setSource] = useState(defaults.source);
  const [files, setFiles] = useState(defaults.files);
  const [installers, setInstallers] = useState(defaults.installers);
  const [open, setOpen] = useState(true);

  const downloads = parseDownloadFields({ source, files, installers });
  const ru = locale !== "en";

  const fields = [
    { name: "downloadsSource", label: copy.downloadsSource, value: source, set: setSource, rows: 2, placeholder: ".zip | https://github.com/…/archive/refs/heads/main.zip | 4,2 МБ" },
    { name: "downloadsFiles", label: copy.downloadsFiles, value: files, set: setFiles, rows: 2, placeholder: ".jar | https://github.com/…/plugin.jar | 820 КБ" },
    { name: "downloadsInstallers", label: copy.downloadsInstallers, value: installers, set: setInstallers, rows: 5, placeholder: "Windows | .msi | https://github.com/…/app.msi | 12,4 МБ\nLinux | .AppImage | https://github.com/…/app.AppImage | 14,1 МБ" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-on-surface">{copy.downloads}</p>
        <p className="text-xs leading-relaxed text-on-surface-variant">{copy.downloadsHint}</p>
      </div>

      {fields.map((field) => (
        <label key={field.name} className={adminLabelClass}>
          {field.label}
          <textarea
            name={field.name}
            rows={field.rows}
            className={adminTextareaClass}
            value={field.value}
            onChange={(event) => field.set(event.target.value)}
            placeholder={field.placeholder}
          />
        </label>
      ))}

      <p className={adminHintClass}>
        {ru
          ? "Одна сборка — одна строка. Третья колонка — вес файла, можно не заполнять."
          : "One build per line. The third column is the file size and is optional."}
      </p>

      <div className="rounded-xl bg-surface-container p-4">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-on-surface"
        >
          {ru ? "Превью блока загрузки" : "Download block preview"}
          <span className="text-xs text-on-surface-variant">
            {downloads.length} {ru ? "сборок" : "builds"}
          </span>
        </button>

        {open ? (
          <div className="mt-4">
            {downloads.length ? (
              <ProductDownloads
                downloads={downloads}
                title={ru ? "Скачать" : "Download"}
                version={version}
                locale={locale}
              />
            ) : (
              <p className="rounded-lg bg-surface-container-high px-4 py-6 text-center text-xs text-on-surface-variant">
                {ru
                  ? "Пока ни одной сборки — на странице продукта блок загрузки не появится."
                  : "No builds yet — the download block will not appear on the product page."}
              </p>
            )}
            <p className="mt-3 text-[11px] leading-relaxed text-on-surface-variant">
              {ru
                ? "Так блок увидят посетители. Настоящая страница:"
                : "This is what visitors will see. Real page:"}{" "}
              <span className="font-mono">{productName || "(slug)"}</span>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
