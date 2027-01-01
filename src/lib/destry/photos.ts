import "server-only";
import { randomBytes } from "node:crypto";
import { access, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import { isUpload, PHOTO_SIZES, photoSrc, type PhotoSize } from "@/components/sites/htmldemo-destry/catalog";
import { dataPath } from "./data-dir";

const SIZES = Object.keys(PHOTO_SIZES) as PhotoSize[];
export const FORMATS = new Set(["jpeg", "png", "webp", "gif", "heif"]);
/** Photos of a product that is still being filled in are not in the catalogue yet. */
export const UNUSED_FOR = 24 * 60 * 60 * 1000;

const photoPath = (size: string, name: string) => dataPath("photos", size, `${name}.webp`);
const isSize = (size: string): size is PhotoSize => size in PHOTO_SIZES;

/** Saves a photo in the shop's three sizes and returns its name, or null when it is not a readable photo. */
export async function savePhoto(file: Buffer): Promise<string | null> {
  // Loaded only here: the rest of the admin keeps working on a server where this library is missing.
  const { default: sharp } = await import("sharp");
  const photo = sharp(file, { limitInputPixels: 60_000_000 });
  const format = await photo.metadata().then((data) => data.format, () => undefined);
  if (!format || !FORMATS.has(format)) return null;

  const name = `u-${randomBytes(8).toString("hex")}`;
  await Promise.all(SIZES.map((size) => mkdir(dataPath("photos", size), { recursive: true })));
  try {
    // The shop shows square photos. White bars keep the whole product in view, where cropping would cut into it.
    const square = await photo.rotate().resize(800, 800, { fit: "contain", background: "#fff" }).flatten({ background: "#fff" }).png().toBuffer();
    await Promise.all(SIZES.map((size) => sharp(square).resize(PHOTO_SIZES[size]).webp({ quality: 82 }).toFile(photoPath(size, name))));
    return name;
  } catch (error) {
    await deletePhoto(name);
    // Broken pictures fail here; a full or read-only disk has an error code and is a different problem.
    if (error instanceof Error && "code" in error) throw error;
    return null;
  }
}

const deletePhoto = (name: string) => Promise.all(SIZES.map((size) => rm(photoPath(size, name), { force: true })));

export const photoExists = (name: string) =>
  isUpload(name) ? access(photoPath("large-size", name)).then(() => true, () => false) : Promise.resolve(false);

/** Only names that savePhoto() makes, so the address cannot reach other files. */
export const readPhoto = (size: string, name: string): Promise<Buffer | null> =>
  isSize(size) && isUpload(name) ? readFile(photoPath(size, name)).catch(() => null) : Promise.resolve(null);

/** The large photo of a product, uploaded or one of those that came with the shop. */
export const readProductPhoto = (name: string): Promise<Buffer | null> =>
  isUpload(name)
    ? readPhoto("large-size", name)
    : readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "public", photoSrc(name, "large-size"))).catch(() => null);

/** Deletes uploads that no product has, a day after they were uploaded. A failure only leaves the files there. */
export async function removeUnusedPhotos(used: Set<string>) {
  try {
    const files = await readdir(dataPath("photos", "large-size")).catch(() => []);
    for (const file of files) {
      const name = file.replace(/\.webp$/, "");
      if (!isUpload(name) || used.has(name)) continue;
      const { mtimeMs } = await stat(photoPath("large-size", name));
      if (Date.now() - mtimeMs > UNUSED_FOR) await deletePhoto(name);
    }
  } catch (error) {
    console.error("Could not remove unused photos", error);
  }
}
