import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { creatorMonths, type CreatorSale } from "@/lib/commerce/creator-stats";
import { signToken, verifyToken } from "@/lib/lifecycle/links";

const sale = (at: string, amount: number, currency = "usd", refunded = false): CreatorSale => ({ at, product: "single", kind: "single", amount, currency, discount: 0, refunded });

describe("creator sales page: months", () => {
  it("adds up each month's standing sales and the creator's share, newest month first", () => {
    const months = creatorMonths(
      [sale("2026-12-02T10:00:00Z", 1019), sale("2026-12-01T09:00:00Z", 849, "eur"), sale("2026-11-20T09:00:00Z", 1019), sale("2026-11-21T09:00:00Z", 1019, "usd", true)],
      30,
    );
    expect(months.map((m) => m.month)).toEqual(["2026-12", "2026-11"]);
    expect(months[0]).toEqual({ month: "2026-12", sales: 2, refunded: 0, paid: { usd: 1019, eur: 849 }, earned: { usd: 306, eur: 255 } });
    // A refunded sale is counted as refunded and earns nothing.
    expect(months[1]).toEqual({ month: "2026-11", sales: 1, refunded: 1, paid: { usd: 1019 }, earned: { usd: 306 } });
  });
});

describe("creator sales page: its link", () => {
  it("opens with a link made by the script, for that creator only", async () => {
    const secret = "test-secret";
    // What scripts/creator-stats-link.mjs prints, worked out the same way.
    const fromScript = `maria.${createHmac("sha256", secret).update("creator-stats:maria").digest("base64url")}`;
    expect(await verifyToken("creator-stats", fromScript, secret)).toBe("maria");
    expect(await signToken("creator-stats", "maria", secret)).toBe(fromScript);
    // Another creator's code with Maria's signature, or another purpose's token, opens nothing.
    expect(await verifyToken("creator-stats", fromScript.replace("maria.", "anna."), secret)).toBeNull();
    expect(await verifyToken("creator-stats", await signToken("keep-stop", "00000000-0000-4000-8000-000000000000", secret), secret)).toBeNull();
  });
});
