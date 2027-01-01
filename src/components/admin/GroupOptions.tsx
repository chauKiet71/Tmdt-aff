import type { Category } from "@/types/destry";

/** Groups under their category, for a select. A category without groups cannot hold products, so it is left out. */
export function GroupOptions({ categories, whole }: { categories: Category[]; /** Lets a whole category be chosen too. */ whole?: boolean }) {
  return categories.filter(({ groups }) => groups.length > 0).map(({ id, label, groups }) => (
    <optgroup key={id} label={label}>
      {whole && <option value={id}>Tất cả {label}</option>}
      {groups.map((group) => <option key={group.id} value={group.id}>{group.label}</option>)}
    </optgroup>
  ));
}
