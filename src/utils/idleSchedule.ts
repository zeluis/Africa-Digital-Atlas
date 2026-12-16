export interface IdleScheduleOptions {
  timeout?: number;
  fallbackDelayMs?: number;
}

/**
 * Schedules work during browser idle periods using `requestIdleCallback` when available,
 * falling back to `setTimeout` when unsupported (e.g. Safari or headless/SSR test environments).
 */
export function scheduleIdleTask<T = void>(
  task: () => T | Promise<T>,
  options: IdleScheduleOptions = {}
): Promise<T> {
  const { timeout = 1200, fallbackDelayMs = 150 } = options;

  return new Promise<T>((resolve, reject) => {
    const run = () => {
      Promise.resolve()
        .then(task)
        .then(resolve, reject);
    };

    if (typeof window !== 'undefined') {
      const ric = (
        window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback;
      if (typeof ric === 'function') {
        ric(run, { timeout });
        return;
      }
    }

    globalThis.setTimeout(run, fallbackDelayMs);
  });
}
