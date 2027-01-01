import "server-only";
import path from "node:path";

/**
 * Everything the admin changes: catalog.json and the uploaded photos. Set DATA_DIR when the shop runs somewhere
 * that replaces the project folder on each release, so the changes survive it.
 */
export const dataPath = (...parts: string[]) =>
  path.join(/* turbopackIgnore: true */ process.env.DATA_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), "data"), ...parts);
