import { createPersisted } from "./persisted";

const HOUR = 60 * 60 * 1000;

/** When this visitor's hour runs out; kept in storage so that a reload does not restart it. */
const dealEnd = createPersisted<number>("destry-deal-end", 0, (stored) => Number(stored));

const isRunning = (end: number) => end > Date.now() && end <= Date.now() + HOUR;

/** Starts the first hour, and a new one whenever the last has run out. */
function keepRunning() {
  if (!isRunning(dealEnd.get())) dealEnd.update(() => Date.now() + HOUR);
}

/** One clock for every deal on the page, shaped for useSyncExternalStore. */
export const dealClock = {
  /** Seconds left. */
  get() {
    const end = dealEnd.get();
    return Math.ceil((isRunning(end) ? end - Date.now() : HOUR) / 1000);
  },
  getServer: () => HOUR / 1000,
  subscribe(listener: () => void) {
    const unsubscribe = dealEnd.subscribe(listener);
    keepRunning();
    // Twice a second, so that a late timer never makes the clock skip one.
    const timer = setInterval(() => {
      keepRunning();
      listener();
    }, 500);
    return () => {
      clearInterval(timer);
      unsubscribe();
    };
  },
};
