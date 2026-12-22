import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdminClient: () => null }));

import { NextRequest } from "next/server";
import { GET } from "@/app/api/regional-price/route";
import { checkoutErrorKey } from "@/components/pricing/offers";
import { planCheckout, type CheckoutContext, type CheckoutRequest } from "@/lib/commerce/plan";
import { PRODUCTS } from "@/lib/pricing/products";
import { regionalCountries, regionalCountryFor, regionalZoneCountry } from "@/lib/pricing/regional";
import { sessionMetadata, type SessionOptions } from "@/lib/stripe/line-items";

const ON = { REGIONAL_PRICE_COUNTRIES: "PH, pk,BR,AR,MX" };
const from = (country: string | null, traffic?: string) => new Headers({ ...(country ? { "x-vercel-ip-country": country } : {}), ...(traffic ? { "x-vercel-waf-source": traffic } : {}) });

const guest: CheckoutContext = { signedIn: false, ownedForever: [], purchases: [], creatorCode: null, giftCardsOnSale: true };
const inPh: CheckoutContext = { ...guest, regionalPrice: "PH" };
const req = (r: Partial<CheckoutRequest> & Pick<CheckoutRequest, "product">): CheckoutRequest => ({ templateSlugs: ["vinyl"], currency: "eur", regionalPrice: true, ...r });
function ok(r: ReturnType<typeof planCheckout>) {
  if (!r.ok) throw new Error(`expected a plan, got ${r.error}`);
  return r;
}

describe("who gets the regional price", () => {
  it("nobody while no country is switched on", () => {
    expect(regionalCountries({})).toEqual([]);
    expect(regionalCountryFor(from("PH"), "Asia/Manila", {})).toBeNull();
  });

  it("only the countries named, and never one outside the list", () => {
    expect(regionalCountries({ REGIONAL_PRICE_COUNTRIES: "ph, US ,DE,IN,toString" })).toEqual(["PH", "IN"]);
    expect(regionalCountryFor(from("IN"), "Asia/Kolkata", ON)).toBeNull();
  });

  it("a visitor there, whichever name the browser gives the time zone", () => {
    expect(regionalCountryFor(from("PH"), "Asia/Manila", ON)).toBe("PH");
    expect(regionalCountryFor(from("BR"), "America/Manaus", ON)).toBe("BR");
    expect(regionalCountryFor(from("AR"), "America/Buenos_Aires", ON)).toBe("AR");
    expect(regionalZoneCountry("Asia/Calcutta")).toBe("IN");
  });

  it("not a VPN: the connection says the Philippines, the device's clock says home", () => {
    for (const home of ["America/New_York", "Europe/London", "Europe/Riga", "Asia/Karachi", "UTC", "", null, undefined, "constructor"]) expect(regionalCountryFor(from("PH"), home, ON), String(home)).toBeNull();
  });

  it("not somebody who only changes the clock", () => {
    for (const country of ["US", "GB", "LV", null]) expect(regionalCountryFor(from(country), "Asia/Manila", ON), String(country)).toBeNull();
  });

  it("not an address Vercel knows as a VPN, a proxy or Tor, whatever the clock says", () => {
    for (const traffic of ["vpn", "proxy", "tor", "abuse, res-proxy"]) expect(regionalCountryFor(from("PH", traffic), "Asia/Manila", ON), traffic).toBeNull();
    expect(regionalCountryFor(from("PH", "abuse"), "Asia/Manila", ON)).toBe("PH");
  });

  it("a real browser's time zones are all names a browser knows", () => {
    for (const zone of ["Asia/Kolkata", "Asia/Manila", "Asia/Karachi", "Asia/Jakarta", "Asia/Dhaka", "Africa/Cairo", "Africa/Johannesburg", "Africa/Algiers", "America/Bogota", "America/Sao_Paulo", "America/Argentina/Buenos_Aires", "America/Mexico_City", "Africa/Nairobi", "Asia/Kuala_Lumpur", "America/Lima", "America/Santiago", "America/Jamaica"]) {
      const resolved = new Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone;
      expect(regionalZoneCountry(resolved), `${zone} → ${resolved}`).not.toBeNull();
    }
  });
});

describe("GET /api/regional-price", () => {
  beforeEach(() => vi.stubEnv("REGIONAL_PRICE_COUNTRIES", "PH"));
  afterEach(() => vi.unstubAllEnvs());
  it("answers each country its own price", async () => {
    vi.stubEnv("REGIONAL_PRICE_COUNTRIES", "PH,MX");
    expect(await ask("MX", "America/Tijuana")).toEqual({ active: true, amounts: { single: 699, extras: 549 } });
    expect(await ask("PH", "America/Tijuana")).toEqual({ active: false });
  });
  const ask = async (country: string, tz: string) => (await GET(new NextRequest(`https://x.test/api/regional-price?tz=${encodeURIComponent(tz)}`, { headers: { "x-vercel-ip-country": country } }))).json();

  it("answers the price there, and says nothing about one elsewhere", async () => {
    expect(await ask("PH", "Asia/Manila")).toEqual({ active: true, amounts: { single: 499, extras: 499 } });
    expect(await ask("PH", "America/New_York")).toEqual({ active: false });
    expect(await ask("US", "Asia/Manila")).toEqual({ active: false });
  });
});

describe("checkout plan: the regional price", () => {
  it("charges €4.99 for one gift and says whose price it was", () => {
    const single = ok(planCheckout(req({ product: "single" }), inPh));
    expect(single).toMatchObject({ total: 499, currency: "eur", regionalPrice: "PH", personalPrice: null, creatorDiscount: 0 });
    expect(ok(planCheckout(req({ product: "extras", templateSlugs: ["the-letter"] }), inPh)).total).toBe(499);
    expect(sessionMetadata(single, { purchaseId: "p", userId: null, locale: "en" } as SessionOptions).regional_price).toBe("PH");
  });

  it("charges €6.99 and €5.49 where some already buy, always below the usual price", () => {
    for (const country of ["MX", "KE", "MY", "PE", "CL", "JM"] as const) {
      expect(ok(planCheckout(req({ product: "single" }), { ...guest, regionalPrice: country })), country).toMatchObject({ total: 699, regionalPrice: country });
      expect(ok(planCheckout(req({ product: "extras", templateSlugs: ["the-letter"] }), { ...guest, regionalPrice: country })).total, country).toBe(549);
    }
    for (const country of ["IN", "PK", "ID", "BD", "EG", "ZA", "DZ", "CO", "BR", "AR"] as const) expect(ok(planCheckout(req({ product: "single" }), { ...guest, regionalPrice: country })).total, country).toBe(499);
  });

  it("is refused, never charged at another price, when the server's own check fails", () => {
    for (const ctx of [guest, { ...guest, regionalPrice: null }]) expect(planCheckout(req({ product: "single" }), ctx)).toMatchObject({ ok: false, error: "regional_price_unavailable", status: 409 });
    for (const currency of ["usd", "gbp"] as const) expect(planCheckout(req({ product: "single", currency }), inPh)).toMatchObject({ ok: false, error: "regional_price_unavailable", status: 409 });
    expect(checkoutErrorKey("regional_price_unavailable")).toBe("regionalPriceEnded");
  });

  it("goes with nothing else", () => {
    for (const extra of [{ addEverything: true }, { secondSlug: "bloom" }, { addPair: true }, { personalPrice: true }])
      expect(planCheckout(req({ product: "single", ...extra }), { ...inPh, personalPrice: { id: "x" } }), JSON.stringify(extra)).toMatchObject({ ok: false, status: 400 });
    for (const product of ["everything", "pick3", "photos", "pack", "pass", "membership", "pair"] as const)
      expect(planCheckout(req({ product, plan: "yearly" }), inPh), product).toMatchObject({ ok: false, error: "regional_price_unavailable", status: 400 });
  });

  it("takes no creator's code off, but still credits the creator", () => {
    expect(ok(planCheckout(req({ product: "single" }), { ...inPh, creatorCode: "maya", creatorDiscountPct: 15 }))).toMatchObject({ total: 499, creatorCode: "maya", creatorDiscount: 0 });
  });

  it("never raises a price: whoever paid for a note with photos still pays the smaller difference", () => {
    const plan = ok(planCheckout(req({ product: "extras", templateSlugs: ["the-letter"] }), { ...inPh, ownedForever: ["photos:the-letter"] }));
    expect(plan.total).toBe(PRODUCTS.extras.amounts.eur - PRODUCTS.photos.amounts.eur);
    expect(plan.regionalPrice).toBeUndefined();
  });

  it("changes nothing for a page that doesn't ask for it", () => {
    const plan = ok(planCheckout({ product: "single", templateSlugs: ["vinyl"], currency: "eur" }, inPh));
    expect(plan.total).toBe(999);
    expect("regionalPrice" in plan).toBe(false);
  });
});

describe("the documents", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });
  const read = async (countries: string) => {
    vi.resetModules();
    vi.stubEnv("REGIONAL_PRICE_COUNTRIES", countries);
    const legal = await import("@/content/legal");
    return { docs: legal.legalDocs(false), updated: legal.LEGAL_UPDATED };
  };

  it("speak of it only while a country has it", { timeout: 60_000 }, async () => {
    const off = await read("");
    const on = await read("PH");
    expect(off.updated).toBe("2026-12-03");
    expect(on.updated).toBe("2026-12-22");
    for (const locale of ["en", "es"] as const)
      for (const doc of ["terms", "privacy"] as const) {
        const words = locale === "en" ? "Prices in some countries" : "Precios en algunos países";
        expect(JSON.stringify(off.docs[doc][locale]), `${doc} ${locale} off`).not.toContain(words);
        expect(JSON.stringify(on.docs[doc][locale]), `${doc} ${locale} on`).toContain(words);
      }
  });
});
