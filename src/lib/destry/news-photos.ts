import "server-only";
import { randomBytes } from "node:crypto";
import { access, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import { isNewsUpload, NEWS_PHOTO_SIZES, type NewsPhotoSize } from "@/components/sites/htmldemo-destry/blog";
import { slugify } from "@/components/sites/htmldemo-destry/catalog";
import { dataPath } from "./data-dir";
import { FORMATS, UNUSED_FOR } from "./photos";

const SIZES = Object.keys(NEWS_PHOTO_SIZES) as NewsPhotoSize[];
const photoPath = (size: string, name: string) => dataPath("photos", `news-${size}`, `${name}.webp`);
const deletePhoto = (name: string) => Promise.all(SIZES.map((size) => rm(photoPath(size, name), { force: true })));

/**
 * Saves a photo for the news in two widths, in its own shape. The name starts with that of the file, because search
 * engines read it. Answers with null when it is not a readable photo.
 */
export async function saveNewsPhoto(file: Buffer, fileName: string) {
  const { default: sharp } = await import("sharp");
  const photo = sharp(file, { limitInputPixels: 60_000_000 });
  const format = await photo.metadata().then((data) => data.format, () => undefined);
  if (!format || !FORMATS.has(format)) return null;

  const words = slugify(fileName.replace(/\.\w+$/, "")).slice(0, 60).replace(/-$/, "") || "anh";
  const name = `${words}-u${randomBytes(6).toString("hex")}`;
  await Promise.all(SIZES.map((size) => mkdir(dataPath("photos", `news-${size}`), { recursive: true })));
  try {
    const upright = await photo.rotate().png().toBuffer();
    const [{ width, height }] = await Promise.all(
      SIZES.map((size) => sharp(upright).resize({ width: NEWS_PHOTO_SIZES[size], height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(photoPath(size, name))),
    );
    return { name, width, height };
  } catch (error) {
    await deletePhoto(name);
    // Broken pictures fail here; a full or read-only disk has an error code and is a different problem.
    if (error instanceof Error && "code" in error) throw error;
    return null;
  }
}

export const newsPhotoExists = (name: string) =>
  isNewsUpload(name) ? access(photoPath("wide", name)).then(() => true, () => false) : Promise.resolve(false);

/** Only names that saveNewsPhoto() makes, so the address cannot reach other files. */
export const readNewsPhoto = (size: string, name: string): Promise<Buffer | null> =>
  size in NEWS_PHOTO_SIZES && isNewsUpload(name) ? readFile(photoPath(size, name)).catch(() => null) : Promise.resolve(null);

/** Deletes uploads that nothing shows, a day after they were uploaded. A failure only leaves the files there. */
export async function removeUnusedNewsPhotos(used: Set<string>) {
  try {
    const files = await readdir(dataPath("photos", "news-wide")).catch(() => []);
    for (const file of files) {
      const name = file.replace(/\.webp$/, "");
      if (!isNewsUpload(name) || used.has(name)) continue;
      const { mtimeMs } = await stat(photoPath("wide", name));
      if (Date.now() - mtimeMs > UNUSED_FOR) await deletePhoto(name);
    }
  } catch (error) {
    console.error("Could not remove unused news photos", error);
  }
}
