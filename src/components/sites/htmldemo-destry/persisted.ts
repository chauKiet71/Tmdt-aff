/** State kept in localStorage and shared by all open tabs, shaped for useSyncExternalStore. */
export function createPersisted<T>(key: string, initial: T, parse: (stored: string) => T) {
  let state: T | null = null;
  const listeners = new Set<() => void>();

  function refresh(next: T | null) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  /** Storage can be blocked and its content edited by hand; both fall back to the initial state. */
  function read() {
    try {
      const stored = localStorage.getItem(key);
      return stored ? parse(stored) : initial;
    } catch {
      return initial;
    }
  }

  const get = () => (state ??= read());

  return {
    get,
    getServer: () => initial,
    update(change: (current: T) => T) {
      const next = change(get());
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage is full or blocked: the state still works until the page is reloaded.
      }
      refresh(next);
    },
    subscribe(listener: () => void) {
      const onStorage = (event: StorageEvent) => {
        if (event.key === key || event.key === null) refresh(null);
      };
      listeners.add(listener);
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}
