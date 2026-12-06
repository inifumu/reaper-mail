import { describe, expect, it } from "vitest";
import { createRequestGate, shouldAutoSync } from "./mailState";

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
  it("runs only with an address and no foreground surface", () => {
    expect(
      shouldAutoSync({ address: "box@raverse.web.id", detailOpen: false, modalOpen: false }),
    ).toBe(true);
    expect(
      shouldAutoSync({ address: "box@raverse.web.id", detailOpen: true, modalOpen: false }),
    ).toBe(false);
    expect(
      shouldAutoSync({ address: "", detailOpen: false, modalOpen: false }),
    ).toBe(false);
  });
});
