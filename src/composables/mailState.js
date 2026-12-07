const BASE_POLL_DELAY = 30_000;
const MAX_POLL_DELAY = 300_000;

export function createRequestGate() {
  let version = 0;
  return {
    next() {
      version += 1;
      return version;
    },
    invalidate() {
      version += 1;
    },
    isCurrent(token) {
      return token === version;
    },
  };
}

export function shouldAutoSync({ address, hasSynced, visible, detailOpen, modalOpen }) {
  return Boolean(address) && hasSynced && visible && !detailOpen && !modalOpen;
}

export function createPollingController({
  refresh,
  isEligible = () => true,
  document = globalThis.document,
  setTimer = globalThis.setTimeout,
  clearTimer = globalThis.clearTimeout,
} = {}) {
  let timer = null;
  let attached = false;
  let hasSynced = false;
  let failureCount = 0;
  let generation = 0;

  const visible = () => !document || document.visibilityState !== "hidden";
  const eligible = () => attached && hasSynced && visible() && isEligible();

  function stop() {
    if (timer !== null) clearTimer(timer);
    timer = null;
  }

  function nextDelay() {
    if (failureCount === 0) return BASE_POLL_DELAY;
    return Math.min(BASE_POLL_DELAY * 2 ** failureCount, MAX_POLL_DELAY);
  }

  function schedule() {
    stop();
    if (!eligible()) return;
    timer = setTimer(run, nextDelay());
  }

  async function run() {
    timer = null;
    if (!eligible()) return;
    const runGeneration = generation;
    const success = await refresh();
    if (runGeneration !== generation) return;
    failureCount = success ? 0 : Math.min(failureCount + 1, 4);
    schedule();
  }

  function markSynced() {
    hasSynced = true;
    failureCount = 0;
    schedule();
  }

  function beginManual() {
    generation += 1;
    failureCount = 0;
    stop();
  }

  function reset() {
    generation += 1;
    hasSynced = false;
    failureCount = 0;
    stop();
  }

  function pause() {
    generation += 1;
    stop();
  }

  function resume() {
    schedule();
  }

  function onVisibilityChange() {
    if (!visible()) {
      generation += 1;
      stop();
      return;
    }
    if (eligible()) void run();
  }

  function attach() {
    if (attached) return;
    attached = true;
    document?.addEventListener("visibilitychange", onVisibilityChange);
    schedule();
  }

  function detach() {
    if (!attached) return;
    attached = false;
    generation += 1;
    stop();
    document?.removeEventListener("visibilitychange", onVisibilityChange);
  }

  return { attach, beginManual, detach, markSynced, pause, reset, resume, stop };
}
