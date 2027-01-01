"use client";

import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { deleteListing, moveListing, saveCategory, saveGroup } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import type { Category, Group } from "@/types/destry";
import { GroupOptions } from "./GroupOptions";
import { button, heading, iconButton, input, panel } from "./styles";
import { Dialog, ErrorNote, Field } from "./ui";
import { useAction } from "./use-action";

type Editing =
  | { kind: "category"; category?: Category }
  | { kind: "group"; category: Category; group?: Group };

interface CategoryManagerProps {
  categories: Category[];
  /** Number of products in each group, by group id. */
  counts: Record<string, number>;
}

function EditDialogContent({ editing, onClose }: { editing: Editing; onClose: () => void }) {
  const { pending, error, run } = useAction();
  const current = editing.kind === "category" ? editing.category : editing.group;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const label = String(form.get("label"));
    run(
      () => (editing.kind === "category" ? saveCategory(current?.id ?? null, label, form.has("sizes")) : saveGroup(editing.category.id, current?.id ?? null, label)),
      onClose,
    );
  };
  return (
    <form onSubmit={submit} noValidate className="mt-4 grid gap-4">
      <Field label="Tên" error={error}>
        {(props) => <input {...props} name="label" defaultValue={current?.label} maxLength={60} autoFocus autoComplete="off" className={input} />}
      </Field>
      {editing.kind === "category" && (
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-neutral-700">
          <input type="checkbox" name="sizes" defaultChecked={editing.category?.sizes} className="mt-0.5 size-4 accent-[#212121]" />
          Hiện bảng kích cỡ ở trang sản phẩm (dành cho quần áo)
        </label>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" className={button("outline")} onClick={onClose}>Hủy</button>
        <button disabled={pending} className={button()}>{pending ? "Đang lưu..." : "Lưu"}</button>
      </div>
    </form>
  );
}

interface Removing {
  id: string;
  label: string;
  /** Ids of the groups that go. */
  groups: string[];
  isCategory: boolean;
}

function DeleteDialogContent({ removing, categories, counts, onClose }: CategoryManagerProps & { removing: Removing; onClose: () => void }) {
  const { pending, error, run } = useAction();
  const [moveTo, setMoveTo] = useState("");
  const count = removing.groups.reduce((sum, id) => sum + (counts[id] ?? 0), 0);
  const targets = categories.map((category) => ({ ...category, groups: category.groups.filter(({ id }) => !removing.groups.includes(id)) }));
  const canMove = targets.some(({ groups }) => groups.length > 0);
  return (
    <>
      <p>
        <strong className="font-semibold text-neutral-900">{removing.label}</strong>
        {removing.isCategory && removing.groups.length > 0 ? ` và ${removing.groups.length} nhóm bên trong sẽ bị xóa.` : " sẽ bị xóa."} Không thể hoàn tác.
      </p>
      {count > 0 && (
        <div className="mt-4">
          {canMove ? (
            <Field label={`Chuyển ${count} sản phẩm sang`}>
              {(props) => (
                <select {...props} value={moveTo} onChange={(event) => setMoveTo(event.target.value)} className={input}>
                  <option value="" disabled>Chọn nhóm</option>
                  <GroupOptions categories={targets} />
                </select>
              )}
            </Field>
          ) : `Còn ${count} sản phẩm ở đây và không có nhóm nào khác để chuyển sang. Hãy tạo nhóm mới trước.`}
        </div>
      )}
      <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" autoFocus className={button("outline")} onClick={onClose}>Giữ lại</button>
        <button type="button" disabled={pending || (count > 0 && !moveTo)} className={button("danger")} onClick={() => run(() => deleteListing(removing.id, moveTo || null), onClose)}>{pending ? "Đang xóa..." : count > 0 ? "Chuyển và xóa" : "Xóa"}</button>
      </div>
    </>
  );
}

const titleOf = (editing: Editing) => {
  if (editing.kind === "category") return editing.category ? "Sửa danh mục" : "Thêm danh mục";
  return editing.group ? "Sửa nhóm" : `Thêm nhóm vào ${editing.category.label}`;
};

export function CategoryManager({ categories, counts }: CategoryManagerProps) {
  const [editing, setEditing] = useState<Editing | null>(null);
  const [removing, setRemoving] = useState<Removing | null>(null);
  const { pending, error, run } = useAction();

  const actions = (item: Group, index: number, length: number, onEdit: () => void, onDelete: () => void): ReactNode => (
    <div className="flex shrink-0">
      <button type="button" className={iconButton} disabled={pending || index === 0} aria-label={`Đưa ${item.label} lên`} title="Đưa lên" onClick={() => run(() => moveListing(item.id, -1))}><ArrowUp /></button>
      <button type="button" className={iconButton} disabled={pending || index === length - 1} aria-label={`Đưa ${item.label} xuống`} title="Đưa xuống" onClick={() => run(() => moveListing(item.id, 1))}><ArrowDown /></button>
      <button type="button" className={iconButton} aria-label={`Sửa ${item.label}`} title="Sửa" onClick={onEdit}><Pencil /></button>
      <button type="button" className={cn(iconButton, "hover:text-[#d92d2d]")} aria-label={`Xóa ${item.label}`} title="Xóa" onClick={onDelete}><Trash2 /></button>
    </div>
  );
  const countLink = (id: string, count: number) =>
    count > 0
      ? <Link href={`/admin/products?nhom=${id}`} className="text-[13px] whitespace-nowrap text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline">{count} sản phẩm</Link>
      : <span className="text-[13px] whitespace-nowrap text-neutral-400">Trống, đang ẩn</span>;

  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-4">
        <h1 className={cn(heading, "text-2xl")}>Danh mục</h1>
        <button type="button" className={button()} onClick={() => setEditing({ kind: "category" })}><Plus /> Thêm danh mục</button>
      </div>
      <p className="mb-5 max-w-2xl text-[15px] leading-6 text-neutral-500">Menu của cửa hàng theo đúng thứ tự này. Mỗi sản phẩm thuộc một nhóm; danh mục và nhóm chưa có sản phẩm thì cửa hàng chưa hiện.</p>
      <div className="mb-4 empty:hidden">{error && <ErrorNote>{error}</ErrorNote>}</div>

      <div className="grid gap-4">
        {categories.map((category, i) => (
          <section key={category.id} className={panel} aria-label={category.label}>
            <div className="flex items-center justify-between gap-2 border-b border-neutral-200 py-2 pr-2 pl-4">
              <div className="min-w-0 sm:flex sm:items-baseline sm:gap-3">
                <h2 className={cn(heading, "text-base")}>{category.label}</h2>
                {countLink(category.id, category.groups.reduce((sum, { id }) => sum + (counts[id] ?? 0), 0))}
              </div>
              {actions(category, i, categories.length, () => setEditing({ kind: "category", category }), () => setRemoving({ id: category.id, label: category.label, groups: category.groups.map(({ id }) => id), isCategory: true }))}
            </div>
            <ul className="divide-y divide-neutral-100">
              {category.groups.map((group, j) => (
                <li key={group.id} className="flex items-center justify-between gap-2 py-1 pr-2 pl-4 sm:pl-8">
                  <div className="min-w-0 text-[15px] leading-5 text-neutral-800 sm:flex sm:items-baseline sm:gap-3">
                    <span className="block">{group.label}</span>
                    {countLink(group.id, counts[group.id] ?? 0)}
                  </div>
                  {actions(group, j, category.groups.length, () => setEditing({ kind: "group", category, group }), () => setRemoving({ id: group.id, label: group.label, groups: [group.id], isCategory: false }))}
                </li>
              ))}
              <li className="px-2 py-1 sm:pl-6">
                <button type="button" className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm font-medium text-neutral-600 hover:text-[#ff4545] focus-visible:outline-2 focus-visible:outline-[#ff4545]" onClick={() => setEditing({ kind: "group", category })}><Plus className="size-4" /> Thêm nhóm</button>
              </li>
            </ul>
          </section>
        ))}
      </div>
      {categories.length === 0 && <p className={cn(panel, "px-4 py-14 text-center text-neutral-500")}>Chưa có danh mục nào. Bấm “Thêm danh mục” để bắt đầu.</p>}

      <Dialog open={editing !== null} title={editing ? titleOf(editing) : ""} onClose={() => setEditing(null)}>
        {editing && <EditDialogContent editing={editing} onClose={() => setEditing(null)} />}
      </Dialog>
      <Dialog open={removing !== null} title={removing?.isCategory ? "Xóa danh mục này?" : "Xóa nhóm này?"} onClose={() => setRemoving(null)}>
        {removing && <DeleteDialogContent removing={removing} categories={categories} counts={counts} onClose={() => setRemoving(null)} />}
      </Dialog>
    </>
  );
}
