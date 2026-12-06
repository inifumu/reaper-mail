import { nextTick } from "vue";
import { describe, expect, it, vi } from "vitest";
import { useMail } from "./useMail";

describe("mailbox identity changes", () => {
  it("clears foreground loading when a mailbox changes during sync", async () => {
    const mail = useMail();
    mail.username.value = "first";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) => {
        if (String(url).endsWith("/domains")) {
          return new Response(
            JSON.stringify({ success: true, result: ["raverse.web.id"] }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }
        return new Promise(() => {});
      }),
    );

    await mail.initialize();
    void mail.fetchEmails({ updateHistory: false });
    expect(mail.isLoadingEmails.value).toBe(true);

    mail.username.value = "second";
    await nextTick();

    expect(mail.isLoadingEmails.value).toBe(false);
    vi.unstubAllGlobals();
  });
});
