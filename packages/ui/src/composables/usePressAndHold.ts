import { onScopeDispose } from "vue";

/**
 * Runs an action on press, and repeats it while the press is held.
 *
 * The action returns whether it can go on, so that the repeat stops when there is nothing left to do (e.g. a value reached its bound).
 */
export function usePressAndHold(delay: number, interval: number) {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;

  function stop() {
    clearTimeout(timeout);
    clearInterval(timer);
  }

  function start(action: () => boolean) {
    stop();
    if (!action()) return;

    timeout = setTimeout(() => {
      timer = setInterval(() => {
        if (!action()) stop();
      }, interval);
    }, delay);
  }

  onScopeDispose(stop);

  return { start, stop };
}
