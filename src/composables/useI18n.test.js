import { describe, expect, it } from "vitest";
import { detectLocale, translate } from "./useI18n";

describe("locale detection", () => {
  it("selects the first supported browser locale", () => {
    expect(detectLocale(["fr-FR", "id-ID", "en-US"])).toBe("id");
  });

  it("normalizes Chinese locale tags", () => {
    expect(detectLocale(["zh-CN"])).toBe("zh");
  });

  it("falls back to English", () => {
    expect(detectLocale(["fr-FR"])).toBe("en");
  });
});

describe("translations", () => {
  it("defines every English key in every supported locale", async () => {
    const { messages } = await import("../i18n/messages");
    const englishKeys = Object.keys(messages.en).sort();
    for (const [code, dictionary] of Object.entries(messages)) {
      expect(Object.keys(dictionary).sort(), code).toEqual(englishKeys);
    }
  });

  it("interpolates named values", () => {
    expect(translate("id", "confirm.deleteAll", { address: "a@b.com" })).toBe(
      "Hapus semua email untuk a@b.com?",
    );
  });

  it("falls back to English for a missing key", () => {
    expect(translate("es", "missing.key")).toBe("missing.key");
  });
});
