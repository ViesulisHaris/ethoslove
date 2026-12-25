"use client";

import type { GiftData } from "@/lib/gift/schema";
import { isLocalRef } from "@/lib/gift/assets";
import type { AssetRecord, EditorDraft } from "./types";

const KEY_PREFIX = "ethos:draft:";

export function draftKey(slug: string): string {
  return `${KEY_PREFIX}${slug}`;
}

/** The key under which a reply to a gift of this template keeps its draft (store.ts pageScope). */
export function replyDraftScope(slug: string): string {
  return `${slug}:reply`;
}

/**
 * What a draft saved on this device points at: the copy on this device while there is one, so the
 * preview still works after a reload, otherwise the file in Storage. Where each file already went
 * rides along, so reopening the draft neither sends a file twice nor loses track of it.
 */
export function localRefs(assets: Record<string, AssetRecord>) {
  const byId: Record<string, string | undefined> = {};
  const byUrl: Record<string, string | undefined> = {};
  const uploaded: Record<string, string> = {};
  for (const a of Object.values(assets)) {
    const ref = a.local ? `idb:${a.id}` : a.storagePath;
    byId[a.id] = ref;
    if (a.objectUrl) byUrl[a.objectUrl] = ref;
    if (a.storagePath) uploaded[a.id] = a.storagePath;
  }
  return { byId, byUrl, uploaded };
}

/** `data` with its files pointing where `byId` says, or, for those known only by what they point at now, `byUrl`. */
export function withRefs(data: GiftData, byId: Record<string, string | undefined>, byUrl: Record<string, string | undefined> = {}): GiftData {
  return {
    ...data,
    photos: data.photos.map((p) => ({ ...p, url: byId[p.id] ?? p.url })),
    music: data.music && data.music.source === "upload" ? { ...data.music, url: byId[data.music.trackId ?? ""] ?? data.music.url } : data.music,
    video: data.video
      ? { url: byUrl[data.video.url] ?? data.video.url, poster: data.video.poster ? (byUrl[data.video.poster] ?? data.video.poster) : undefined }
      : undefined,
    // Saved as its object URL, a voice message didn't survive a reload.
    voiceNote: data.voiceNote ? { ...data.voiceNote, url: byUrl[data.voiceNote.url] ?? data.voiceNote.url } : undefined,
    // A group card's notes: each photo is one of the gift's stored files, kept as its path ("c<key>" is its asset).
    ...(data.contributions
      ? { contributions: data.contributions.map((item) => (item.photo ? { ...item, photo: { ...item.photo, url: byId[`c${item.key}`] ?? byUrl[item.photo.url] ?? item.photo.url } } : item)) }
      : {}),
  };
}

/** Replace object URLs with persistent refs so the draft survives reloads. */
export function serializeForLocal(draft: EditorDraft, assetRefs: Record<string, string | undefined>, byUrl: Record<string, string | undefined> = {}): string {
  return JSON.stringify({ ...draft, data: withRefs(draft.data, assetRefs, byUrl) });
}

/** The draft saved under `key`, when it is one of template `slug` (the key itself, by default). */
export function readLocalDraft(key: string, slug: string = key): EditorDraft | null {
  try {
    const raw = localStorage.getItem(draftKey(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EditorDraft;
    if (parsed.version !== 1 || parsed.slug !== slug) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeLocalDraft(slug: string, serialized: string): void {
  try {
    localStorage.setItem(draftKey(slug), serialized);
  } catch {
    /* quota exceeded or private mode — the DB draft is the fallback when logged in */
  }
}

export function clearLocalDraft(slug: string): void {
  try {
    localStorage.removeItem(draftKey(slug));
  } catch {
    /* ignore */
  }
}

/** Ids of every local asset a draft references (for IndexedDB rehydration / pruning). */
export function localAssetIds(data: GiftData): string[] {
  const ids: string[] = [];
  for (const p of data.photos) if (isLocalRef(p.url)) ids.push(p.id);
  if (data.music?.source === "upload" && data.music.trackId && isLocalRef(data.music.url)) ids.push(data.music.trackId);
  if (data.video?.url.startsWith("idb:")) ids.push(data.video.url.slice(4));
  if (data.video?.poster?.startsWith("idb:")) ids.push(data.video.poster.slice(4));
  if (data.voiceNote?.url.startsWith("idb:")) ids.push(data.voiceNote.url.slice(4));
  return ids;
}
