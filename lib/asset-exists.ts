import fs from "node:fs";
import path from "node:path";

/**
 * Есть ли файл в `public/`.
 *
 * Кадры работ и продукта владелец готовит сам и загружает вручную. Пока файла
 * нет, страница показывает нейтральную заглушку (`MediaPlaceholder`), а не
 * битую картинку. Как только файл появляется по тому же пути — он подхватывается
 * без правок кода.
 */
export function hasPublicAsset(src?: string | null): boolean {
  if (!src || !src.startsWith("/")) return false;
  try {
    return fs.existsSync(path.join(process.cwd(), "public", src));
  } catch {
    return false;
  }
}
