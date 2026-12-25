/**
 * An address with a dot in it skips the proxy, so a file this site doesn't have reaches the front page
 * as a currency and a language: Android asks for /.well-known/assetlinks.json. The answer was already
 * a 404 (the layout sees to that), but a page is run beside its layout, not after it, and this one went
 * on to write its price in "assetlinks.json": 308 errors in the live log on 24 December 2026.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next-intl/server", () => ({ getTranslations: async () => Object.assign((key: string) => key, { rich: (key: string) => key, raw: () => [], has: () => false }), setRequestLocale: () => {}, getLocale: async () => "en" }));

const { default: HomePage, generateMetadata } = await import("@/app/[currency]/[locale]/(marketing)/page");

const asked = (currency: string, locale: string) => ({ params: Promise.resolve({ currency, locale }), searchParams: Promise.resolve({}) }) as Parameters<typeof HomePage>[0];
/** How Next marks "answer 404", whatever its message says. */
const notFound = expect.objectContaining({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });

describe("the front page, asked for in a language that isn't one", () => {
  it("is not found, before its title and price are written", async () => {
    await expect(generateMetadata(asked(".well-known", "assetlinks.json"))).rejects.toEqual(notFound);
  });
  it("is not found, before anything on it is put together", async () => {
    await expect(HomePage(asked(".well-known", "assetlinks.json"))).rejects.toEqual(notFound);
  });
  it("still opens in the languages it has", async () => {
    for (const locale of ["en", "es"]) {
      expect((await generateMetadata(asked("eur", locale))).title).toBeTruthy();
      expect(await HomePage(asked("eur", locale))).toBeTruthy();
    }
  });
});
