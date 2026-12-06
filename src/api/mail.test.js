import { afterEach, describe, expect, it, vi } from "vitest";
import { MailApiError, mailApi } from "./mail";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("mailApi", () => {
  it("falls back to active domains when the domain endpoint is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    await expect(mailApi.getDomains()).resolves.toEqual([
      "raverse.web.id",
      "nurulhudagajahan.web.id",
    ]);
  });

  it("rejects an HTTP error envelope", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: false,
            error: { name: "NotFound", message: "Email not found" },
          }),
          { status: 404, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    await expect(mailApi.deleteSingleEmail("missing")).rejects.toMatchObject({
      name: "NotFound",
      message: "Email not found",
      status: 404,
    });
  });

  it("rejects a success=false response with status 200", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: false,
            error: { name: "DomainError", message: "Domain not supported" },
            note: { supported_domains: ["raverse.web.id"] },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    await expect(mailApi.getEmailDetail("bad")).rejects.toBeInstanceOf(
      MailApiError,
    );
  });

  it("returns aggregate mailbox attachments", async () => {
    const attachments = [{ id: "one", filename: "one.txt" }];
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: true, result: attachments }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(mailApi.getAllAttachments("box@raverse.web.id")).resolves.toEqual(
      attachments,
    );
  });
});
