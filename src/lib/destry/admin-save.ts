import "server-only";
import { revalidatePath } from "next/cache";
import { slugify } from "@/components/sites/htmldemo-destry/catalog";
import { ChangeError } from "./json-store";
import { isAdmin } from "./session";

/** Messages by field name. */
export type FieldErrors = Partial<Record<string, string>>;
export type Result<T = unknown> = ({ ok: true } & T) | { ok: false; message: string; errors?: FieldErrors };

export class InputError extends ChangeError {
  constructor(readonly errors: FieldErrors) {
    super("Có ô chưa đúng. Hãy sửa các ô được đánh dấu rồi lưu lại.");
  }
}

type Update<Data> = <T>(change: (data: Data) => T | Promise<T>) => Promise<T>;

/** Checks the session, saves the change and refreshes every page below `path`: by default the whole shop, which shows its menus everywhere. */
export const saverOf = <Data>(update: Update<Data>, path = "/") => async <T extends object>(change: (data: Data) => T | Promise<T>): Promise<Result<T>> => {
  if (!(await isAdmin())) return { ok: false, message: "Phiên đăng nhập đã hết. Hãy đăng nhập lại ở một thẻ khác rồi lưu lại ở đây." };
  try {
    const result = await update(change);
    revalidatePath(path, "layout");
    return { ok: true, ...result };
  } catch (error) {
    if (error instanceof InputError) return { ok: false, message: error.message, errors: error.errors };
    if (error instanceof ChangeError) return { ok: false, message: error.message };
    console.error("Could not save the change", error);
    return { ok: false, message: "Không lưu được vào máy chủ. Dữ liệu cũ vẫn còn nguyên." };
  }
};

/** Adds -2, -3... until nobody else has it. */
export function uniqueSlug(name: string, fallback: string, taken: Set<string>) {
  const slug = slugify(name) || fallback;
  let unique = slug;
  for (let i = 2; taken.has(unique); i++) unique = `${slug}-${i}`;
  return unique;
}
