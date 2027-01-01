import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { pageOfLinked } from "@/lib/linked-path";
import { PRICING_QUERY, linkedSegment } from "@/lib/linked-pages";
import { publicPathname } from "@/i18n/navigation";

/**
 * The front page, /dates and /pricing are built ahead and served from the cache; the links that ask
 * one of them for something get its twin (src/lib/linked-pages.ts). Read a query inside one of the
 * three again and every visit, and every other page's link to it, is back to a render on the server.
 */
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/proxy", () => ({ refreshSupabaseSession: async (_request: unknown, response: unknown) => response }));

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_PRICE_CURRENCIES", undefined));
afterEach(() => vi.unstubAllEnvs());

async function ask(path: string) {
  const { proxy } = await import("@/proxy");
  const response = await proxy(new NextRequest(`https://tryethos.io${path}`));
  const rewrite = response.headers.get("x-middleware-rewrite");
  const to = response.headers.get("location");
  return { inside: rewrite ? new URL(rewrite).pathname : null, redirect: to ? to.replace("https://tryethos.io", "") : null };
}

describe("a page built ahead, and its twin for the links that ask for something", () => {
  it("serves the built page to everybody else, whatever campaign their link names", async () => {
    for (const query of ["", "?ref=tt-couple", "?utm_source=tiktok&fbclid=x"]) {
      expect((await ask(`/${query}`)).inside, query).toBe("/eur/en");
      expect((await ask(`/es${query}`)).inside, query).toBe("/eur/es");
      expect((await ask(`/dates${query}`)).inside, query).toBe("/eur/en/dates");
      expect((await ask(`/es/pricing${query}`)).inside, query).toBe("/eur/es/pricing");
    }
    // The map reads its town in the browser: no render for it.
    expect((await ask("/dates?lat=38.7&lng=-9.1&q=Lisbon&idea=picnic")).inside).toBe("/eur/en/dates");
  });

  it("serves the twin to a link that asks", async () => {
    expect((await ask("/?ref=dates-lisbon")).inside).toBe("/eur/en/linked");
    expect((await ask("/es?ref=dates")).inside).toBe("/eur/es/linked");
    expect((await ask("/dates?lat=1&lng=1&t=Caf%C3%A9")).inside).toBe("/eur/en/dates/linked");
    for (const key of PRICING_QUERY) expect((await ask(`/es/pricing?${key}=x`)).inside, key).toBe("/eur/es/pricing/linked");
  });

  it("leaves every other page alone", () => {
    for (const path of ["/gifts", "/dates/lisbon", "/plan", "/constructor"]) expect(linkedSegment(path, new URLSearchParams("ref=dates&t=x&plan=pick3")), path).toBe("");
  });

  it("gives a twin no address of its own", async () => {
    expect((await ask("/linked")).redirect).toBe("/");
    expect((await ask("/es/linked")).redirect).toBe("/es");
    expect((await ask("/pricing/linked?plan=pick3")).redirect).toBe("/pricing?plan=pick3");
    expect((await ask("/es/dates/linked")).redirect).toBe("/es/dates");
    expect(pageOfLinked("/gifts/linked")).toBeNull();
    expect(pageOfLinked("/unlinked")).toBeNull();
  });

  it("draws a twin at the path the address bar shows, so the browser finds the same page", () => {
    expect(publicPathname("/usd/en/pricing/linked")).toBe("/pricing");
    expect(publicPathname("/eur/es/linked")).toBe("/");
    expect(publicPathname("/eur/en/pricing")).toBe("/pricing");
  });

  it("lists every key /pricing reads", () => {
    const body = readFileSync("src/components/pricing/pricing-body.tsx", "utf8");
    const read = new Set([...body.matchAll(/\bquery\.(\w+)/g)].map((m) => m[1]));
    expect([...read].sort()).toEqual([...PRICING_QUERY].sort());
  });

  it("the built pages never read their query", () => {
    const pages = ["page.tsx", "linked/page.tsx", "dates/page.tsx", "pricing/page.tsx"];
    for (const page of pages) {
      const source = readFileSync(`src/app/[currency]/[locale]/(marketing)/${page}`, "utf8").replaceAll('"searchParams">', "");
      expect(source, page).not.toMatch(/searchParams|headers\(\)|cookies\(\)/);
    }
  });
});
