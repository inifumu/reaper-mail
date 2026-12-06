import { describe, expect, it } from "vitest";
import { mailboxPath, parseMailboxPath } from "./mailboxPath";

describe("mailbox path", () => {
  it("parses an encoded mailbox path", () => {
    expect(parseMailboxPath("/hello%40raverse.web.id")).toEqual({
      username: "hello",
      domain: "raverse.web.id",
      address: "hello@raverse.web.id",
    });
  });

  it("rejects a non-mailbox path", () => {
    expect(parseMailboxPath("/settings")).toBeNull();
  });

  it("creates an encoded mailbox path", () => {
    expect(mailboxPath("hello@raverse.web.id")).toBe(
      "/hello%40raverse.web.id",
    );
  });
});
