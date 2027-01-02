"use client";

import { del, get, keys, set } from "idb-keyval";

const PREFIX = "asset:";

/**
 * This tab's own copy of every blob it has been handed.
 *
 * IndexedDB is where a draft's media survives a reload, but it is not always there to write to:
 * a Safari private tab refuses to store a Blob at all, a full disk or blocked site data refuses
 * everything, and the failure arrives as a rejection whose reason is `null`. `putBlob` used to
 * let that escape, so on an iPhone in a private tab every photo, song, voice note and video
 * stopped dead at "Preparing…" — picked, compressed, and then dropped on the floor. (Reproduced
 * in WebKit, 17 Sept 2026.)
 *
 * The same tab does store plain bytes, and keeps them while it visits another site, so a Blob it
 * refuses is written as its bytes and its type instead. Without that, every photo of a guest who paid
 * in a private tab was gone when the payment page sent them back, and the gift went out without them
 * (reproduced in WebKit, 2 Jan 2027).
 *
 * When neither can be written the tab still has the blob itself. Nothing extra is held in memory: the
 * editor already shows each one through an object URL, which pins the same blob. What is lost is a
 * reload, and a trip to pay is one: `onlyInThisTab` names those, and the send sheet doesn't let
 * anyone leave with them (stranded, lib/editor/stranded.ts).
 */
const memory = new Map<string, Blob>();

/** What this tab was handed that the disk hasn't confirmed: still being written, or refused. */
const unwritten = new Set<string>();
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

/** A Blob as its bytes, for a disk that won't take one. */
type Plain = { bytes: ArrayBuffer; type: string; name?: string };

const isPlain = (v: unknown): v is Plain => typeof v === "object" && v !== null && "bytes" in v;

/** True while `id`'s only copy is in this tab's memory: leaving the page would lose it. */
export const onlyInThisTab = (id: string) => unwritten.has(id);

/** Called each time what `onlyInThisTab` answers may have changed. */
export function onDiskChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

async function write(id: string, blob: Blob): Promise<void> {
  // Cropped, or taken out, while this one was being written: the newer word stands.
  const current = () => memory.get(id) === blob;
  try {
    await set(PREFIX + id, blob);
  } catch {
    if (!current()) return;
    const plain: Plain = { bytes: await blob.arrayBuffer(), type: blob.type, ...("name" in blob ? { name: (blob as File).name } : {}) };
    if (!current()) return;
    await set(PREFIX + id, plain);
  }
  if (current() && unwritten.delete(id)) tell();
}

/**
 * How long a caller waits on the disk. A write can also never answer at all, neither done nor
 * failed: an iPhone left a picked 29-second clip that way (12 Nov 2026), and since every caller
 * waits here before showing what was picked, the picker closed on nothing, five tries over. The
 * copy in memory already serves this tab, so past this the write carries on without the caller.
 */
export const DISK_WAIT_MS = 1500;

export async function putBlob(id: string, blob: Blob): Promise<void> {
  memory.set(id, blob);
  unwritten.add(id);
  tell();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([write(id, blob), new Promise<void>((resolve) => (timer = setTimeout(resolve, DISK_WAIT_MS)))]);
  } catch {
    /* kept in memory for this session */
  } finally {
    clearTimeout(timer);
  }
}

export async function getBlob(id: string): Promise<Blob | undefined> {
  const held = memory.get(id);
  if (held) return held;
  try {
    const kept = await get<Blob | Plain>(PREFIX + id);
    if (!isPlain(kept)) return kept;
    return kept.name === undefined ? new Blob([kept.bytes], { type: kept.type }) : new File([kept.bytes], kept.name, { type: kept.type });
  } catch {
    return undefined;
  }
}

export async function deleteBlob(id: string): Promise<void> {
  memory.delete(id);
  if (unwritten.delete(id)) tell();
  try {
    await del(PREFIX + id);
  } catch {
    /* ignore */
  }
}

/** Remove blobs that no draft references anymore (call after loading drafts). */
export async function pruneBlobs(keep: Set<string>): Promise<void> {
  for (const id of memory.keys()) if (!keep.has(id)) {
      memory.delete(id);
      unwritten.delete(id);
    }
  try {
    const all = await keys();
    await Promise.all(
      all
        .filter((k): k is string => typeof k === "string" && k.startsWith(PREFIX) && !keep.has(k.slice(PREFIX.length)))
        .map((k) => del(k)),
    );
  } catch {
    /* ignore */
  }
}
