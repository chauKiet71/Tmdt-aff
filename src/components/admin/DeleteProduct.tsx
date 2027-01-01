"use client";

import { useState, useTransition } from "react";
import { changeProducts } from "@/app/admin/actions";
import type { Product } from "@/types/destry";
import { attempt } from "./quick-edit";
import { button } from "./styles";
import { Dialog, ErrorNote } from "./ui";

interface DeleteProductProps {
  /** Null keeps the dialog closed. */
  product: Product | null;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteProduct({ product, onClose, onDeleted }: DeleteProductProps) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const close = () => {
    setError("");
    onClose();
  };
  const remove = () =>
    start(async () => {
      const result = await attempt(changeProducts([product!.id], { kind: "delete" }));
      if (!result.ok) return setError(result.message);
      close();
      onDeleted?.();
    });

  return (
    <Dialog open={product !== null} title="Xóa sản phẩm này?" onClose={close}>
      <p className="mb-5"><strong className="font-semibold text-neutral-900">{product?.name}</strong> sẽ biến mất khỏi cửa hàng. Không thể hoàn tác.</p>
      <ErrorNote>{error}</ErrorNote>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" autoFocus className={button("outline")} onClick={close}>Giữ lại</button>
        <button type="button" disabled={pending} className={button("danger")} onClick={remove}>{pending ? "Đang xóa..." : "Xóa sản phẩm"}</button>
      </div>
    </Dialog>
  );
}
