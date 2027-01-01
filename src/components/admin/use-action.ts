"use client";

import { useState, useTransition } from "react";
import type { Result } from "@/app/admin/actions";

/** Runs an action and keeps its error, or calls back when it worked. */
export function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const run = <T,>(action: () => Promise<Result<T>>, onDone?: (result: T) => void) =>
    start(async () => {
      try {
        const result = await action();
        setError(result.ok ? "" : (Object.values(result.errors ?? {}).find(Boolean) ?? result.message));
        if (result.ok) onDone?.(result);
      } catch {
        setError("Chưa lưu được vì mất kết nối tới máy chủ. Hãy thử lại.");
      }
    });
  return { pending, error, run };
}
