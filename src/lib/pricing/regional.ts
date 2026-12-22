import type { Currency, ProductId } from "@/lib/pricing/products";

/**
 * A lower price for one gift in countries where the usual one is a lot of money (the owner's settings,
 * 22 Dec 2026). "low": €4.99 for a premium template or "Make it special". "mid": €6.99 and €5.49.
 * Shown on the editor's pay sheet only, never on a public page, so
 * nobody elsewhere is told there is one. Never with the bump, a second gift, two more gifts, a
 * creator's code or an e-mail's personal price.
 *
 * Off until REGIONAL_PRICE_COUNTRIES names the countries that have it ("PH,PK,ID"), so each one has its
 * own switch. Read on the server only: in the browser it reads
 * as off, and the pay sheet asks GET /api/regional-price instead.
 */
export type RegionalTier = "low" | "mid";
export type RegionalAmounts = Record<"single" | "extras", number>;

export const REGIONAL_PRICE = {
  amounts: { low: { single: 499, extras: 499 }, mid: { single: 699, extras: 549 } } as Record<RegionalTier, RegionalAmounts>,
  currency: "eur" as Currency,
  onto: ["single", "extras"] as readonly ProductId[],
} as const;

/**
 * The countries that can have it, with every time zone a device there reports. Browsers still use some
 * old names (Chrome says Asia/Calcutta), so both spellings are here.
 */
const ZONES = {
  IN: ["Asia/Kolkata", "Asia/Calcutta"],
  PH: ["Asia/Manila"],
  PK: ["Asia/Karachi"],
  ID: ["Asia/Jakarta", "Asia/Pontianak", "Asia/Makassar", "Asia/Ujung_Pandang", "Asia/Jayapura"],
  BD: ["Asia/Dhaka", "Asia/Dacca"],
  EG: ["Africa/Cairo", "Egypt"],
  ZA: ["Africa/Johannesburg"],
  DZ: ["Africa/Algiers"],
  CO: ["America/Bogota"],
  BR: [
    "America/Sao_Paulo", "America/Bahia", "America/Fortaleza", "America/Recife", "America/Belem", "America/Maceio", "America/Araguaina", "America/Santarem", "America/Manaus",
    "America/Cuiaba", "America/Campo_Grande", "America/Porto_Velho", "America/Boa_Vista", "America/Rio_Branco", "America/Porto_Acre", "America/Eirunepe", "America/Noronha",
    "Brazil/East", "Brazil/West", "Brazil/Acre", "Brazil/DeNoronha",
  ],
  AR: [
    "America/Argentina/Buenos_Aires", "America/Argentina/Cordoba", "America/Argentina/Salta", "America/Argentina/Jujuy", "America/Argentina/Tucuman", "America/Argentina/Catamarca",
    "America/Argentina/La_Rioja", "America/Argentina/San_Juan", "America/Argentina/Mendoza", "America/Argentina/San_Luis", "America/Argentina/Rio_Gallegos", "America/Argentina/Ushuaia",
    "America/Argentina/ComodRivadavia", "America/Buenos_Aires", "America/Cordoba", "America/Rosario", "America/Catamarca", "America/Jujuy", "America/Mendoza",
  ],
  MX: [
    "America/Mexico_City", "America/Cancun", "America/Merida", "America/Monterrey", "America/Matamoros", "America/Chihuahua", "America/Ciudad_Juarez", "America/Ojinaga",
    "America/Mazatlan", "America/Bahia_Banderas", "America/Hermosillo", "America/Tijuana", "America/Ensenada", "America/Santa_Isabel", "Mexico/General", "Mexico/BajaSur", "Mexico/BajaNorte",
  ],
  KE: ["Africa/Nairobi"],
  MY: ["Asia/Kuala_Lumpur", "Asia/Kuching"],
  PE: ["America/Lima"],
  CL: ["America/Santiago", "America/Punta_Arenas", "America/Coyhaique", "Pacific/Easter", "Chile/Continental", "Chile/EasterIsland"],
  JM: ["America/Jamaica", "Jamaica"],
} as const satisfies Record<string, readonly string[]>;

export type RegionalCountry = keyof typeof ZONES;

/** The countries at the smaller cut; every other one in the list is "low". */
const MID: readonly RegionalCountry[] = ["MX", "KE", "MY", "PE", "CL", "JM"];

/** What one gift costs in this country. */
export function regionalAmounts(country: RegionalCountry): RegionalAmounts {
  return REGIONAL_PRICE.amounts[MID.includes(country) ? "mid" : "low"];
}

const isRegionalCountry = (v: string): v is RegionalCountry => Object.hasOwn(ZONES, v);

/** The country of the list a device's time zone belongs to, or null. */
export function regionalZoneCountry(timeZone: string | null | undefined): RegionalCountry | null {
  if (!timeZone) return null;
  return (Object.keys(ZONES) as RegionalCountry[]).find((country) => (ZONES[country] as readonly string[]).includes(timeZone)) ?? null;
}

/** The countries switched on. Anything that isn't in the list above is ignored. */
export function regionalCountries(env: Record<string, string | undefined> = process.env): RegionalCountry[] {
  return (env.REGIONAL_PRICE_COUNTRIES ?? "")
    .split(",")
    .map((c) => c.trim().toUpperCase())
    .filter(isRegionalCountry);
}

/**
 * The country whose price this visitor gets, or null for the usual price. Two things have to agree:
 * the country of the connection, which Vercel sets and a visitor can't send, and the time zone of the
 * device. A VPN moves the first and leaves the second at home, so switching one on isn't enough. Where
 * Vercel also names the traffic (x-vercel-waf-source, only on projects that have it), a known VPN, proxy
 * or Tor address is refused as well.
 *
 * Somebody who changes their device's clock too still gets through: nothing read from a browser can
 * stop that. Fulfilment logs the card's country beside the price's, which shows if it ever happens much.
 */
export function regionalCountryFor(
  headers: Pick<Headers, "get">,
  timeZone: string | null | undefined,
  env: Record<string, string | undefined> = process.env,
): RegionalCountry | null {
  const country = (headers.get("x-vercel-ip-country") ?? "").toUpperCase();
  if (!isRegionalCountry(country) || !regionalCountries(env).includes(country)) return null;
  if (regionalZoneCountry(timeZone) !== country) return null;
  const traffic = (headers.get("x-vercel-waf-source") ?? "").split(",").map((v) => v.trim().toLowerCase());
  if (traffic.some((v) => v === "vpn" || v === "proxy" || v === "res-proxy" || v === "tor")) return null;
  return country;
}
