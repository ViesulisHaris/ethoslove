/**
 * Back in the editor after paying or signing in (`?resume=publish`: resumePath, in
 * components/pricing/offers.ts). Pure, so what goes out without a tap can be checked.
 */

/**
 * Whether the gift goes out without waiting for the button. A draft does, on the device that has its
 * own copy of it: on any other, the date or the password it was paid for would be missing (keptHere,
 * ./store.ts). A gift that is out already never does, whatever was just paid for on it.
 */
export function goesOutByItself({ resume, status, keptHere }: { resume: boolean; status: "draft" | "scheduled" | "live"; keptHere: boolean }): boolean {
  return resume && status === "draft" && keptHere;
}

/**
 * The address for the tab once the gift is out: that gift's own. A phone loads a tab again by itself
 * after a trip to another app, and the address that sent a gift made on the template's page would
 * then open an empty one there. Null for an address that never sent anything by itself.
 */
export function addressOnceSent(href: string, giftId: string): string | null {
  const url = new URL(href);
  if (!url.searchParams.has("resume")) return null;
  url.searchParams.delete("resume");
  url.searchParams.set("gift", giftId);
  return url.toString();
}

/**
 * The address for the tab when the gift waits for the button after all: the one that only opens its
 * send screen. The tab may load again by itself, and this device has a copy of the gift by then.
 */
export function addressThatWaits(href: string): string {
  const url = new URL(href);
  url.searchParams.set("resume", "open");
  return url.toString();
}
