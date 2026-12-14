/**
 * Latest-only transition queue: while a transition is running, any mid-transition
 * requests overwrite `pending` so only the latest request executes afterwards.
 */
export function createLatestTransitionQueue<T>() {
  let busy = false;
  let pending: T | null = null;

  return {
    isBusy(): boolean {
      return busy;
    },
    enqueue(item: T): { startNow: boolean } {
      if (busy) {
        pending = item;
        return { startNow: false };
      }
      busy = true;
      return { startNow: true };
    },
    finishCurrent(): T | null {
      const next = pending;
      pending = null;
      if (next !== null) {
        busy = true;
        return next;
      }
      busy = false;
      return null;
    },
    reset(): void {
      busy = false;
      pending = null;
    },
  };
}
