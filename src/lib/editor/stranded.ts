"use client";

import { useSyncExternalStore } from "react";
import { onDiskChange, onlyInThisTab } from "./blob-store";
import { useEditor } from "./store";

/**
 * How many of the gift's files are only in this tab's memory: not uploaded, and not on the device
 * because the browser wouldn't keep them. Going to pay, or to sign in on another page, loses them.
 */
export function useStranded(): number {
  const assets = useEditor((s) => s.assets);
  const count = () => Object.values(assets).filter((a) => a.local && !a.storagePath && onlyInThisTab(a.id)).length;
  return useSyncExternalStore(onDiskChange, count, () => 0);
}
