import { describe, expect, it } from "vitest";
import { giftDataBaseSchema } from "@/lib/gift/schema";
import { missingNames, withoutEmptyNames } from "@/lib/gift/draft-names";

const draftRules = giftDataBaseSchema.partial({ recipientName: true, senderName: true });
const draft = (extra: Record<string, unknown>) => ({ version: 1, templateSlug: "bouquet", locale: "en", message: "The letter, written first.", ...extra });

describe("a draft with a name box still empty", () => {
  it("was refused as the editor sends it", () => {
    const refused = draftRules.safeParse(draft({ recipientName: "Maya", senderName: "" }));
    expect(refused.success).toBe(false);
  });

  it("saves, with the empty name left out", () => {
    const parsed = draftRules.safeParse(withoutEmptyNames(draft({ recipientName: "Maya", senderName: "" })));
    expect(parsed.success).toBe(true);
    expect(parsed.data?.recipientName).toBe("Maya");
    expect(parsed.data && "senderName" in parsed.data).toBe(false);
    expect(parsed.data?.message).toBe("The letter, written first.");
  });

  it("saves with neither name, and with a name of spaces", () => {
    expect(draftRules.safeParse(withoutEmptyNames(draft({ recipientName: "", senderName: "   " }))).success).toBe(true);
  });

  it("keeps names that are written, and still refuses one too long", () => {
    expect(withoutEmptyNames(draft({ recipientName: "Maya", senderName: "Leo" }))).toMatchObject({ recipientName: "Maya", senderName: "Leo" });
    expect(draftRules.safeParse(withoutEmptyNames(draft({ recipientName: "M".repeat(41), senderName: "Leo" }))).success).toBe(false);
  });

  it("leaves anything that is not a gift alone", () => {
    expect(withoutEmptyNames(null)).toBeNull();
    expect(withoutEmptyNames("x")).toBe("x");
  });
});

describe("a gift that is already out", () => {
  it("must keep both names", () => {
    expect(missingNames({ recipientName: "Maya" })).toEqual(["senderName"]);
    expect(missingNames({ recipientName: " ", senderName: "Leo" })).toEqual(["recipientName"]);
    expect(missingNames({ recipientName: "Maya", senderName: "Leo" })).toEqual([]);
  });
});
