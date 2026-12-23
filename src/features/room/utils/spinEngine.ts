import { IAgent } from "../../../types";

export interface SpinCallbacks<T = IAgent> {
  onTick: (item: T) => void;
  onComplete: (item: T) => void;
}

export function createSpinAnimation<T = IAgent>(
  items: T[],
  callbacks: SpinCallbacks<T>,
  winner?: T
): { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let intervalId: ReturnType<typeof setInterval> | null = null;
  let cancelled = false;

  const SPIN_DURATION = 2000;
  const SPIN_INTERVAL = 100;

  function start() {
    intervalId = setInterval(() => {
      if (!cancelled) {
        const randomIndex = Math.floor(Math.random() * items.length);
        callbacks.onTick(items[randomIndex]);
      }
    }, SPIN_INTERVAL);

    timeoutId = setTimeout(() => {
      if (intervalId !== null) clearInterval(intervalId);
      if (!cancelled) {
        if (winner) {
          callbacks.onComplete(winner);
        } else {
          const finalIndex = Math.floor(Math.random() * items.length);
          callbacks.onComplete(items[finalIndex]);
        }
      }
    }, SPIN_DURATION);
  }

  function cancel() {
    cancelled = true;
    if (intervalId !== null) clearInterval(intervalId);
    if (timeoutId !== null) clearTimeout(timeoutId);
  }

  start();

  return { cancel };
}
