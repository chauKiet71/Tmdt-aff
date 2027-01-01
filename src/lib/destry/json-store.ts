import "server-only";
import { readFile, rename, writeFile } from "node:fs/promises";
import { cache } from "react";
import { dataPath } from "./data-dir";

/** A change that cannot be made; the message is shown to the admin. */
export class ChangeError extends Error {}

/** Shared by all bundles of the server, which may each load their own copy of this module. */
const shared = globalThis as typeof globalThis & { dataQueues?: Map<string, Promise<unknown>> };

/** One JSON file in the data folder. `empty` stands in for a file that is not there yet. */
export function jsonStore<Data>(file: string, { empty, onSaved }: { empty?: () => Data; onSaved?: (data: Data) => Promise<unknown> } = {}) {
  const load = async (): Promise<Data> => {
    try {
      return JSON.parse(await readFile(dataPath(file), "utf8"));
    } catch (error) {
      if (empty && error instanceof Error && "code" in error && error.code === "ENOENT") return empty();
      throw error;
    }
  };

  /** Applies one change at a time, so two changes never overwrite each other. Nothing is saved if the change throws. */
  const update = <T>(change: (data: Data) => T | Promise<T>): Promise<T> => {
    const run = async () => {
      const data = await load();
      const result = await change(data);
      // Written next to the file and moved over it: a reader never sees half a file.
      const draft = dataPath(`${file}.tmp`);
      await writeFile(draft, `${JSON.stringify(data, null, 2)}\n`);
      await rename(draft, dataPath(file));
      await onSaved?.(data);
      return result;
    };
    const queues = (shared.dataQueues ??= new Map());
    const result = (queues.get(file) ?? Promise.resolve()).then(run);
    queues.set(file, result.catch(() => undefined));
    return result;
  };

  /** Read once per request, however many components ask. */
  return { read: cache(load), update };
}
