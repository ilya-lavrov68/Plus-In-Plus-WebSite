import { rows } from "@/lib/db";
import { cleanupUpload } from "@/lib/uploads";

/**
 * Файл удаляется только после committed mutation и повторной проверки ссылок:
 * картинка может использоваться в другой услуге, обложке поста или галерее.
 */
async function referenced(path: string): Promise<boolean> {
  const found = await rows<{ total: number }>(
    `select (select count(*) from services where cover_image = ?)
          + (select count(*) from posts where cover_image = ?)
          + (select count(*) from products where cover_image = ?)
          + (select count(*) from posts_rels r join media m on m.id = r.media_id where m.url = ?) total`,
    [path, path, path, path],
  );
  if (Number(found[0]?.total ?? 0) > 0) return true;

  /*
   * Витрина продуктов поднимается сама и на старой базе может отсутствовать:
   * тогда ссылки в ней просто нет, а общий запрос падать не должен.
   */
  try {
    const gallery = await rows<{ total: number }>(
      `select (select count(*) from studio_products where preview_url = ?)
            + (select count(*) from studio_products where gallery_json like ?) total`,
      [path, `%${path}%`],
    );
    return Number(gallery[0]?.total ?? 0) > 0;
  } catch {
    return false;
  }
}

export async function cleanupServiceCoverIfUnused(
  publicPath: string | null,
): Promise<void> {
  if (!publicPath) return;
  try {
    if (!(await referenced(publicPath)))
      await cleanupUpload(publicPath, "services");
  } catch (error) {
    console.error(
      "Service cover reference check failed; preserving the upload:",
      error,
    );
  }
}

export async function cleanupPostCoverIfUnused(
  publicPath: string | null,
): Promise<void> {
  if (!publicPath) return;
  try {
    if (!(await referenced(publicPath)))
      await cleanupUpload(publicPath, "blog");
  } catch (error) {
    console.error(
      "Post cover reference check failed; preserving the upload:",
      error,
    );
  }
}

export async function cleanupProductCoverIfUnused(
  publicPath: string | null,
): Promise<void> {
  if (!publicPath) return;
  try {
    if (!(await referenced(publicPath)))
      await cleanupUpload(publicPath, "services");
  } catch (error) {
    console.error(
      "Product cover reference check failed; preserving the upload:",
      error,
    );
  }
}

export async function cleanupGalleryImageIfUnused(
  publicPath: string | null,
): Promise<void> {
  if (!publicPath) return;
  try {
    if (!(await referenced(publicPath)))
      await cleanupUpload(publicPath, "blog");
  } catch (error) {
    console.error(
      "Gallery reference check failed; preserving the upload:",
      error,
    );
  }
}
