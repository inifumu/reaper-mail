import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createPollingController,
  createRequestGate,
  shouldAutoSync,
} from "./mailState";

afterEach(() => {
  vi.useRealTimers();
});

describe("request ownership", () => {
  it("invalidates an older request when a newer request starts", () => {
    const gate = createRequestGate();
    const first = gate.next();
    const second = gate.next();

    expect(gate.isCurrent(first)).toBe(false);
    expect(gate.isCurrent(second)).toBe(true);
  });

  it("invalidates current requests on reset", () => {
    const gate = createRequestGate();
    const request = gate.next();
    gate.invalidate();
    expect(gate.isCurrent(request)).toBe(false);
  });
});

describe("auto sync eligibility", () => {
  it("runs only after sync with an address, visible tab, and no foreground surface", () => {
    expect(
      shouldAutoSync({ address: "box@raverse.web.id", hasSynced: true, visible: true, detailOpen: false, modalOpen: false }),
    ).toBe(true);
    expect(
      shouldAutoSync({ address: "box@raverse.web.id", hasSynced: false, visible: true, detailOpen: false, modalOpen: false }),
    ).toBe(false);
    expect(
      shouldAutoSync({ address: "box@raverse.web.id", hasSynced: true, visible: false, detailOpen: false, modalOpen: false }),
    ).toBe(false);
    expect(
      shouldAutoSync({ address: "box@raverse.web.id", hasSynced: true, visible: true, detailOpen: true, modalOpen: false }),
    ).toBe(false);
  });
});

describe("adaptive polling", () => {
  function createFakeDocument() {
    const listeners = new Set();
    return {
      visibilityState: "visible",
      addEventListener: vi.fn((event, handler) => event === "visibilitychange" && listeners.add(handler)),
      removeEventListener: vi.fn((event, handler) => event === "visibilitychange" && listeners.delete(handler)),
      emit() {
        for (const handler of listeners) handler();
      },
      listenerCount() {
        return listeners.size;
      },
    };
  }

  it("waits 30 seconds after a successful sync", async () => {
    vi.useFakeTimers();
    const refresh = vi.fn().mockResolvedValue(true);
    const controller = createPollingController({ refresh });
    controller.attach();
    controller.markSynced();
    await vi.advanceTimersByTimeAsync(29999);
    expect(refresh).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(refresh).toHaveBeenCalledTimes(1);
    controller.detach();
  });

  it("backs off background failures and resets after success", async () => {
    vi.useFakeTimers();
    const refresh = vi.fn()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true)
      .mockResolvedValue(true);
    const controller = createPollingController({ refresh });
    controller.attach();
    controller.markSynced();
    await vi.advanceTimersByTimeAsync(30000);
    await vi.advanceTimersByTimeAsync(60000);
    await vi.advanceTimersByTimeAsync(120000);
    expect(refresh).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(29999);
    expect(refresh).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(1);
    expect(refresh).toHaveBeenCalledTimes(4);
    controller.detach();
  });

  it("pauses while hidden and refreshes immediately when visible again", async () => {
    vi.useFakeTimers();
    const document = createFakeDocument();
    const refresh = vi.fn().mockResolvedValue(true);
    const controller = createPollingController({ refresh, document });
    controller.attach();
    controller.markSynced();
    document.visibilityState = "hidden";
    document.emit();
    await vi.advanceTimersByTimeAsync(60000);
    expect(refresh).not.toHaveBeenCalled();
    document.visibilityState = "visible";
    document.emit();
    await vi.runAllTicks();
    expect(refresh).toHaveBeenCalledTimes(1);
    controller.detach();
  });

  it("does not poll before sync and reset clears eligibility", async () => {
    vi.useFakeTimers();
    const refresh = vi.fn().mockResolvedValue(true);
    const controller = createPollingController({ refresh });
    controller.attach();
    await vi.advanceTimersByTimeAsync(60000);
    expect(refresh).not.toHaveBeenCalled();
    controller.markSynced();
    controller.reset();
    await vi.advanceTimersByTimeAsync(60000);
    expect(refresh).not.toHaveBeenCalled();
    controller.detach();
  });

  it("manual sync resets backoff without losing prior sync eligibility", async () => {
    vi.useFakeTimers();
    const refresh = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
    const controller = createPollingController({ refresh });
    controller.attach();
    controller.markSynced();
    await vi.advanceTimersByTimeAsync(30000);
    controller.beginManual();
    controller.resume();
    await vi.advanceTimersByTimeAsync(29999);
    expect(refresh).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(refresh).toHaveBeenCalledTimes(2);
    controller.detach();
  });

  it("ignores a stale background result after manual sync resets the schedule", async () => {
    vi.useFakeTimers();
    let resolveBackground;
    const refresh = vi.fn()
      .mockImplementationOnce(() => new Promise((resolve) => { resolveBackground = resolve; }))
      .mockResolvedValue(true);
    const controller = createPollingController({ refresh });
    controller.attach();
    controller.markSynced();
    await vi.advanceTimersByTimeAsync(30000);
    expect(refresh).toHaveBeenCalledTimes(1);

    controller.beginManual();
    controller.markSynced();
    resolveBackground(false);
    await vi.runAllTicks();

    await vi.advanceTimersByTimeAsync(29999);
    expect(refresh).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(refresh).toHaveBeenCalledTimes(2);
    controller.detach();
  });

  it("attaches one visibility listener and removes it", async () => {
    vi.useFakeTimers();
    const document = createFakeDocument();
    const refresh = vi.fn().mockResolvedValue(true);
    const controller = createPollingController({ refresh, document });
    controller.markSynced();
    await vi.advanceTimersByTimeAsync(60000);
    expect(refresh).not.toHaveBeenCalled();

    controller.attach();
    controller.attach();
    expect(document.listenerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(30000);
    expect(refresh).toHaveBeenCalledTimes(1);

    controller.detach();
    controller.markSynced();
    await vi.advanceTimersByTimeAsync(60000);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(document.listenerCount()).toBe(0);
  });
});
