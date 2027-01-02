/**
 * The twin of a page whose link asks for something sits one segment below it (src/lib/linked-pages.ts
 * says which, and why). On its own because the browser reads it too, through usePathname
 * (src/i18n/navigation.ts), and needs nothing else of it.
 */
export const LINKED = "/linked";

/** The pages that have one. */
export const LINKED_PAGES = ["/", "/dates", "/pricing"] as const;
export type LinkedPage = (typeof LINKED_PAGES)[number];

/** The page a twin stands for: "/pricing" for "/pricing/linked", "/" for "/linked". Null for every other path. */
export function pageOfLinked(path: string): LinkedPage | null {
  if (!path.endsWith(LINKED)) return null;
  const page = path.slice(0, -LINKED.length) || "/";
  return LINKED_PAGES.find((p) => p === page) ?? null;
}
