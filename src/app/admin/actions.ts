"use server";

import { redirect } from "next/navigation";
import { slugify } from "@/components/sites/htmldemo-destry/catalog";
import { InputError, saverOf, uniqueSlug, type Result } from "@/lib/destry/admin-save";
import { updateCatalog } from "@/lib/destry/catalog-store";
import { ChangeError } from "@/lib/destry/json-store";
import { photoExists } from "@/lib/destry/photos";
import { formWithChange, MAX_DISCOUNT, parseProduct, pricesAt, QUICK_FIELDS, type ProductErrors, type QuickField } from "@/lib/destry/product-input";
import { loginIsSetUp, signIn, signOut, tooManyFailures } from "@/lib/destry/session";
import type { Category, Group } from "@/types/destry";

export type { Result };

export async function logIn(_previous: string | null, form: FormData): Promise<string | null> {
  if (!loginIsSetUp()) return "Chưa đặt mật khẩu quản trị cho trang web.";
  if (tooManyFailures()) return "Sai mật khẩu quá nhiều lần. Hãy thử lại sau 10 phút.";
  if (!(await signIn(String(form.get("password") ?? "")))) return "Mật khẩu không đúng.";
  redirect("/admin");
}

export async function logOut() {
  await signOut();
  redirect("/admin/login");
}

const save = saverOf(updateCatalog);

/** Adds a product when id is null. */
export async function saveProduct(id: number | null, form: FormData): Promise<Result<{ id: number }>> {
  return save(async (data) => {
    const existing = data.products.find((product) => product.id === id);
    if (id !== null && !existing) throw new ChangeError("Sản phẩm này đã bị xóa.");

    const { input, errors } = parseProduct(form, data);
    const known = await Promise.all(input.photos.map((photo) => existing?.photos.includes(photo) || photoExists(photo)));
    if (known.includes(false)) errors.photos ??= "Có ảnh không còn trên máy chủ. Hãy xóa ảnh đó và tải lên lại.";
    if (Object.keys(errors).length > 0) throw new InputError(errors);

    if (existing) {
      data.products[data.products.indexOf(existing)] = { id: existing.id, slug: existing.slug, ...input };
      return { id: existing.id };
    }
    const added = { id: data.nextId++, slug: uniqueSlug(input.name, "san-pham", new Set(data.products.map(({ slug }) => slug))), ...input };
    data.products.push(added);
    return { id: added.id };
  });
}

/** Changes one field of one product, from the product list. */
export async function changeField(id: number, field: QuickField, value: string): Promise<Result> {
  return save((data) => {
    const index = data.products.findIndex((product) => product.id === id);
    if (index < 0) throw new ChangeError("Sản phẩm này đã bị xóa.");
    if (!QUICK_FIELDS.includes(field)) throw new ChangeError("Không sửa được ô này.");
    const product = data.products[index];
    const { input, errors } = parseProduct(formWithChange(product, field, String(value)), data);
    const [problem] = [errors[field as keyof ProductErrors], ...Object.values(errors)].filter(Boolean);
    if (problem) throw new ChangeError(problem);
    data.products[index] = { id: product.id, slug: product.slug, ...input };
    return {};
  });
}

export type BulkChange = { kind: "group"; group: string } | { kind: "discount"; percent: number } | { kind: "hidden"; hidden: boolean } | { kind: "delete" };

/** Makes the same change to several products and answers with how many there were. */
export async function changeProducts(ids: number[], change: BulkChange): Promise<Result<{ count: number }>> {
  return save((data) => {
    const chosen = new Set(ids);
    const products = data.products.filter(({ id }) => chosen.has(id));
    if (change.kind === "delete") {
      data.products = data.products.filter(({ id }) => !chosen.has(id));
    } else if (change.kind === "group") {
      if (!data.categories.some(({ groups }) => groups.some(({ id }) => id === change.group))) throw new ChangeError("Nhóm này đã bị xóa.");
      for (const product of products) product.group = change.group;
    } else if (change.kind === "discount") {
      if (!(change.percent >= 0 && change.percent <= MAX_DISCOUNT)) throw new ChangeError(`Hãy nhập mức giảm từ 1 đến ${MAX_DISCOUNT}%.`);
      // An undefined oldPrice is left out when the catalogue is written.
      for (const product of products) Object.assign(product, pricesAt(change.percent, product));
    } else {
      for (const product of products) product.hidden = change.hidden || undefined;
    }
    return { count: products.length };
  });
}

function checkLabel(label: unknown, siblings: Group[], id: string | null) {
  const clean = String(label).replace(/\s+/g, " ").trim();
  if (!clean) throw new ChangeError("Hãy nhập tên.");
  if (clean.length > 60) throw new ChangeError("Tên dài quá 60 ký tự.");
  if (siblings.some((other) => other.id !== id && slugify(other.label) === slugify(clean))) throw new ChangeError(`Đã có “${clean}” rồi.`);
  return clean;
}

/** "all" is the shop filter's own word for no category. */
const takenIds = (categories: Category[]) => new Set(["all", ...categories.flatMap(({ id, groups }) => [id, ...groups.map((group) => group.id)])]);

/** Adds a category when id is null. */
export async function saveCategory(id: string | null, label: string, sizes: boolean): Promise<Result> {
  return save(({ categories }) => {
    const clean = checkLabel(label, categories, id);
    let category = categories.find((other) => other.id === id);
    if (id !== null && !category) throw new ChangeError("Danh mục này đã bị xóa.");
    if (!category) {
      category = { id: uniqueSlug(clean, "danh-muc", takenIds(categories)), label: clean, groups: [] };
      categories.push(category);
    }
    category.label = clean;
    if (sizes) category.sizes = true;
    else delete category.sizes;
    return {};
  });
}

/** Adds a group when id is null. */
export async function saveGroup(categoryId: string, id: string | null, label: string): Promise<Result> {
  return save(({ categories }) => {
    const category = categories.find((other) => other.id === categoryId);
    if (!category) throw new ChangeError("Danh mục này đã bị xóa.");
    const clean = checkLabel(label, category.groups, id);
    if (id === null) {
      category.groups.push({ id: uniqueSlug(clean, "nhom", takenIds(categories)), label: clean });
      return {};
    }
    const group = category.groups.find((other) => other.id === id);
    if (!group) throw new ChangeError("Nhóm này đã bị xóa.");
    group.label = clean;
    return {};
  });
}

/** Moves a category or a group one place up or down in the menu. */
export async function moveListing(id: string, by: 1 | -1): Promise<Result> {
  return save(({ categories }) => {
    const list: Group[] | undefined = [categories, ...categories.map(({ groups }) => groups)].find((items) => items.some((item) => item.id === id));
    if (!list) throw new ChangeError("Mục này đã bị xóa.");
    const from = list.findIndex((item) => item.id === id);
    const to = from + (by === 1 ? 1 : -1);
    if (to >= 0 && to < list.length) [list[from], list[to]] = [list[to], list[from]];
    return {};
  });
}

/** Deletes a category with its groups, or one group. Products in it have to go to another group. */
export async function deleteListing(id: string, moveTo: string | null): Promise<Result> {
  return save((data) => {
    const category = data.categories.find((other) => other.id === id);
    const removed = new Set(category ? category.groups.map((group) => group.id) : [id]);
    data.categories = data.categories
      .filter((other) => other.id !== id)
      .map((other) => ({ ...other, groups: other.groups.filter((group) => !removed.has(group.id)) }));

    const homeless = data.products.filter((product) => removed.has(product.group));
    const target = data.categories.flatMap(({ groups }) => groups).find((group) => group.id === moveTo);
    if (homeless.length > 0 && !target) throw new ChangeError(`Còn ${homeless.length} sản phẩm ở đây. Hãy chọn nhóm để chuyển sang.`);
    for (const product of homeless) product.group = target!.id;
    return {};
  });
}
