"use client";

import { create } from "zustand";
import { nanoid } from "nanoid";
import type { GiftContribution, GiftData, GiftLocale, GiftPhoto } from "@/lib/gift/schema";
import type { TemplateManifest } from "@/templates/types";
import { LIMITS } from "@/config/site";
import { SUPABASE_CONFIGURED } from "@/lib/supabase/configured";
import {
  GIFTS_BUCKET,
  buildStoragePath,
  extensionForMime,
  isLocalRef,
  isStoragePath,
  storageObjectKey,
} from "@/lib/gift/assets";
import { ensureDraft, saveDraft, signAssetUrls } from "@/app/actions/gift";
import type { CatalogSong } from "@/app/api/music/search/route";
import type { LibraryTrack } from "./music-library";
import type { AssetRecord, EditorDraft, SaveState, ScheduleSettings } from "./types";
import { deleteBlob, getBlob, putBlob } from "./blob-store";
import { UploadError, timeoutFor, uploadBlob } from "./upload";
import { uploadTypeFor } from "./media-types";
import { LASTING_FAILURES, groupOf, isVideoItself, noteAssetId, reasonOf, stuckUploads, type FailedGroup } from "./failed-uploads";
import { processImageFile, transformImage } from "./image";
import { clearLocalDraft, localAssetIds, localRefs, readLocalDraft, replyDraftScope, serializeForLocal, withRefs, writeLocalDraft } from "./persistence";
import { completeGiftData } from "./complete-data";
import { askedArm, pickFreeTier } from "./free-tier-split";
import { NOTE_TEMPLATES, noteForEveryone } from "@/lib/gift/free-tier";
import { giftStoragePaths } from "@/lib/gift/storage-paths";
import { MUSIC_TEXT_MAX, MUSIC_URL_MAX, clipText } from "@/lib/gift/music-limits";
import { freeTestEvent, track } from "@/lib/analytics/track";

/**
 * A server action whose request never gets an answer (the connection dropped, the phone went
 * offline) throws "Failed to fetch" rather than answering { ok: false }. To a save that is a save
 * that failed: the editor shows it and tries again on the next change. Thrown, it left the save
 * "saving" for good, the page asking "Leave site?", and an unhandled rejection in the error log
 * (code 2L9E1J, tests/unit/editor-save-offline.test.ts).
 */
const unreached = <T>(call: () => Promise<T>): Promise<T | { ok: false; error: "unreachable" }> => call().catch(() => ({ ok: false as const, error: "unreachable" as const }));

const LOCAL_DEBOUNCE = 350;
const REMOTE_DEBOUNCE = 1800;

export type EditorState = {
  slug: string;
  manifest: TemplateManifest | null;
  data: GiftData;
  giftId: string | null;
  shortId: string | null;
  status: "draft" | "scheduled" | "live";
  /**
   * The photos a gift that is already out held when the editor opened it, by stored path; null for
   * a draft. For the rule that an old free gift takes no new photos once the note is for everyone
   * (oldFreeGiftAddsPhotos, lib/gift/free-tier.ts).
   */
  heldPhotos: string[] | null;
  schedule: ScheduleSettings;
  /** A password typed here, for the next send. What a send says about it: passwordChoice (./gift-password). */
  password: string;
  /** The gift has one already. Only its hash is stored, so it can be kept, changed or taken off, never shown. */
  hasPassword: boolean;
  /** Its sender took it off here: the next send clears it. */
  passwordOff: boolean;
  /** A send with one typed here broke off: that one may be on the gift by now, or not. */
  passwordTried: boolean;
  removeWatermark: boolean;
  assets: Record<string, AssetRecord>;
  hydrated: boolean;
  authed: boolean;
  userId: string | null;
  save: SaveState;
  savedAt: number | null;
  dirty: boolean;
  /** True for a draft begun in this page load: nothing of it was on this device or the server when the editor opened. */
  fresh: boolean;
  /**
   * The local-draft key this gift was opened under. The store outlives the page, so work that waits on
   * the network for one gift (a row being made, files going up) reads here whether that gift is still
   * the one open, before it writes or sends anything.
   */
  openedAs: string | null;
  /**
   * The gift is as this device left it, so what was chosen for it (the date, the password, the footer)
   * is known. Not so for one opened on the way back from paying that this device has no copy of, or that
   * another device has changed since: it doesn't go out by itself.
   */
  keptHere: boolean;
  /** For a gift that is out (hasUnsentChanges, ./unsent-changes): its last save was refused, never got there or was never asked for. */
  behind: boolean;
  /** And what it went out with that counts only on Publish, as far as this editor knows (`removeWatermark`: it has no footer). Null for a draft. */
  sentWith: Pick<EditorState, "schedule" | "password" | "removeWatermark"> | null;

  init: (args: {
    slug: string;
    manifest: TemplateManifest;
    initial: GiftData;
    authed: boolean;
    userId: string | null;
    remote?: RemoteGift | null;
    /** Opened as a reply ("Send one back"): it keeps its own draft, apart from the template's page. */
    reply?: boolean;
    /** Back from paying or signing in: a gift opened by its id is then as it was left on this device. */
    back?: boolean;
  }) => Promise<void>;
  setAuth: (authed: boolean, userId: string | null) => void;
  patch: (p: Partial<GiftData>) => void;
  patchFields: (p: Record<string, unknown>) => void;
  setSchedule: (p: Partial<ScheduleSettings>) => void;
  setPassword: (v: string) => void;
  /** Take off the password the gift has, or what was typed for it; and put it back before a send has. */
  removePassword: () => void;
  keepPassword: () => void;
  /** The server says the gift has none any more: taken off on another device, or left behind with an old row. */
  passwordGone: () => void;
  passwordMayBeOn: () => void;
  setRemoveWatermark: (v: boolean) => void;

  addPhotos: (files: File[]) => Promise<void>;
  removePhoto: (id: string) => Promise<void>;
  movePhoto: (from: number, to: number) => void;
  updatePhoto: (id: string, p: Partial<GiftPhoto>) => void;
  editPhoto: (
    id: string,
    opts: {
      rotate?: 0 | 90 | 180 | 270;
      crop?: { x: number; y: number; width: number; height: number };
    },
  ) => Promise<void>;

  setLibraryTrack: (track: LibraryTrack | null) => void;
  setCatalogTrack: (song: CatalogSong | null) => void;
  setVoiceNote: (blob: Blob, seconds: number) => Promise<void>;
  clearVoiceNote: () => void;
  setUploadedMusic: (file: File) => Promise<void>;
  setMusicStart: (seconds: number) => void;
  clearMusic: () => void;

  setUploadedVideo: (file: File) => Promise<void>;
  clearVideo: () => void;

  /**
   * A group card's notes (data.contributions, src/lib/group). `addContribution` puts in a note the
   * sender said yes to: `item.photo.url` is the file's path in this gift's own folder, and
   * `previewUrl` a signed address to show it by until the editor is opened again. Adding a key that
   * is already there changes nothing, so the panel can ask for the same note twice.
   */
  addContribution: (item: GiftContribution, previewUrl?: string | null) => void;
  /** Fix a typo in a note's name or words, or take its photo off (`photo: null`). */
  updateContribution: (key: string, patch: { name?: string; note?: string; photo?: null }) => void;
  removeContribution: (key: string) => void;
  moveContribution: (from: number, to: number) => void;

  ensureRemote: () => Promise<string | null>;
  uploadPending: () => Promise<void>;
  /** Give failed uploads another go (a photo the browser has lost cannot be retried). */
  retryUploads: () => Promise<void>;
  /** Take whatever didn't upload out of the gift (or one part of it) so it can be published without it. */
  dropFailedUploads: (only?: FailedGroup) => Promise<void>;
  /** The same, for anything the gift still points at on this device, however it got stuck. */
  dropStuckUploads: (only?: FailedGroup) => Promise<void>;
  syncNow: () => Promise<boolean>;
  /** Write a local save still waiting on its debounce now (the page is going away). */
  flushLocal: () => void;
  /**
   * Would signing in to another account find this gift again? One opened in My gifts is opened by its
   * id, which the other account can't read, so it would have to become the gift /create/<slug> opens
   * on this device: no when another gift is on that page. Only a question. Nothing moves until
   * `keepOnPage`, or a new gift started on that page would open this one instead.
   */
  canKeepOnPage: () => Promise<boolean>;
  /** Makes it that gift, as they leave to sign in. False, and nothing changes, when another gift got there first. */
  keepOnPage: () => boolean;
  /**
   * The id this gift has to be opened by again when its sender comes back from paying or signing in:
   * one opened in My gifts or from an email, or one already sent, isn't the gift the template's page
   * opens. Null for the gift that page does open, which is found there by itself, and without its row
   * when that is gone.
   */
  comesBackBy: () => string | null;
  /**
   * Writes this device's copy of a gift opened by its id as it stands on the screen, changed or not.
   * That is what the way back from paying opens (`back`), and it must never find an older one there,
   * with a password from another day.
   */
  saveHere: () => void;
  serializedForServer: () => GiftData;
  /**
   * `sent`: what it went out with, as it stood when they pressed the button: files can take a minute to
   * go up, and the form is theirs meanwhile. `choice`: what the send said about the password
   * (passwordChoice), left out when that was nothing or "keep it".
   */
  markPublished: (shortId: string, status: "live" | "scheduled", sent?: NonNullable<EditorState["sentWith"]> & { choice?: string | null }) => void;
};

export type RemoteGift = {
  id: string;
  shortId: string;
  status: "draft" | "scheduled" | "live";
  data: GiftData;
  unlockAt: string | null;
  timezone: string | null;
  hasPassword: boolean;
  /** When its sender last changed it, by the server's clock, and what that clock said when it was read. */
  updatedAt?: string;
  readAt?: string;
};

/** This device's own save reaches the row within this long of its copy here: any later, somebody else changed it. */
const OWN_SAVE_MS = 2 * 60_000;

let localTimer: number | undefined;
let remoteTimer: number | undefined;

function defaultTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function assetRefs(state: Pick<EditorState, "assets">): Record<string, string | undefined> {
  const refs: Record<string, string | undefined> = {};
  for (const a of Object.values(state.assets))
    refs[a.id] = a.storagePath ?? (a.local ? `idb:${a.id}` : undefined);
  return refs;
}

/** Object URL → persistent ref, for assets addressed by URL rather than id (video + poster). */
function refsByUrl(state: Pick<EditorState, "assets">): Record<string, string | undefined> {
  const refs: Record<string, string | undefined> = {};
  for (const a of Object.values(state.assets))
    if (a.objectUrl) refs[a.objectUrl] = a.storagePath ?? (a.local ? `idb:${a.id}` : undefined);
  return refs;
}

/**
 * `photos` with `photo` put in: `batch` holds the ids of the files picked together, in the order
 * they were picked, and `photo` is number `index` of them. It goes right after the last one picked
 * before it that is already in, or else right before the first one picked after it, or else at
 * the end. Photos picked together are prepared side by side and each goes in as soon as it is
 * ready, but they finish in any order (a big photo or a HEIC takes longer); each used to go to the
 * end, and the gift took them in the order they finished (Our Timeline, 17 Nov 2026).
 */
function placeInBatch(photos: GiftPhoto[], photo: GiftPhoto, batch: string[], index: number): GiftPhoto[] {
  let after = -1;
  let before = -1;
  photos.forEach((p, k) => {
    const rank = batch.indexOf(p.id);
    if (rank < 0) return;
    if (rank < index) after = k;
    else if (before < 0) before = k;
  });
  const next = [...photos];
  next.splice(after >= 0 ? after + 1 : before >= 0 ? before : photos.length, 0, photo);
  return next;
}

/**
 * A stored gift's contribution photos, made showable: each one that is still a Storage path gets a
 * record in `assets` (so saving writes the path back, never the signed address) and a signed address
 * to preview it by. One that can't be signed keeps its path: it still saves and publishes correctly.
 */
async function withSignedNotes(data: GiftData, assets: Record<string, AssetRecord>): Promise<{ data: GiftData; assets: Record<string, AssetRecord> }> {
  const stored = (data.contributions ?? []).filter((item) => item.photo && isStoragePath(item.photo.url));
  if (stored.length === 0) return { data, assets };
  const signed = await signAssetUrls(stored.map((item) => item.photo!.url)).catch(() => null);
  const map = signed?.ok ? signed.data : {};
  const next = { ...assets };
  const contributions = (data.contributions ?? []).map((item) => {
    if (!item.photo || !isStoragePath(item.photo.url)) return item;
    const objectUrl = map[item.photo.url];
    next[noteAssetId(item.key)] = { id: noteAssetId(item.key), kind: "photo", local: false, storagePath: item.photo.url, status: "uploaded", progress: 1, objectUrl };
    return objectUrl ? { ...item, photo: { ...item.photo, url: objectUrl } } : item;
  });
  return { data: { ...data, contributions }, assets: next };
}

/** How long the poster frame may take; past it the clip simply has no poster. */
export const POSTER_MS = 5000;

/** `work`, or a rejection once `ms` have passed without an answer. */
function within<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => (timer = setTimeout(() => reject(new Error("timeout")), ms)));
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

/**
 * Grabs a frame ~0.6s in as a WebP poster, or null. Within POSTER_MS: an iPhone can leave a
 * <video> that isn't on the page unloaded, with neither `loadedmetadata` nor `error`, and the
 * clip used to wait on it for ever.
 */
async function captureVideoPoster(file: File): Promise<Blob | null> {
  let url: string | null = null;
  try {
    url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    const next = (event: "loadedmetadata" | "seeked") =>
      new Promise<void>((resolve, reject) => {
        video.addEventListener(event, () => resolve(), { once: true });
        video.addEventListener("error", () => reject(new Error("video")), { once: true });
      });
    const loaded = next("loadedmetadata");
    video.src = url;
    return await within(
      (async () => {
        await loaded;
        const seeked = next("seeked");
        video.currentTime = Math.min(0.6, Math.max(0, video.duration / 4));
        await seeked;
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
        return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
      })(),
      POSTER_MS,
    );
  } catch {
    return null;
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
}

export const useEditor = create<EditorState>((set, get) => {
  // The local-draft key this editing session opened: the template's own page, or a gift from the dashboard.
  let sessionKey: string | null = null;
  // The key of the page this session opened when it is not an existing gift: the template's own, or
  // its reply's (pageScope). Null while editing a gift from the dashboard.
  let pageKey: string | null = null;

  const saveLocal = () => {
    localTimer = undefined;
    const s = get();
    if (!s.hydrated) return;
    const refs = localRefs(s.assets);
    const draft: EditorDraft = {
      version: 1,
      slug: s.slug,
      data: s.data,
      giftId: s.giftId,
      shortId: s.shortId,
      status: s.status,
      schedule: s.schedule,
      password: s.password,
      hasPassword: s.hasPassword,
      passwordOff: s.passwordOff,
      passwordTried: s.passwordTried,
      behind: s.status !== "draft" && (s.behind || s.dirty),
      removeWatermark: s.removeWatermark,
      updatedAt: Date.now(),
      uploaded: refs.uploaded,
    };
    const serialized = serializeForLocal(draft, refs.byId, refs.byUrl);
    // Saved where the session opened, so coming back to the same page finds the same gift. It used
    // to be left at the moment before the draft row existed, and every visit made a new row and
    // uploaded every photo again. The gift's own key keeps the dashboard's copy current too.
    const own = draftScope(s.slug, s.giftId);
    // Never under another template's key: while the next editor's init() is still loading, the
    // store holds the old gift and `sessionKey` already names the new one.
    const key = sessionKey && (sessionKey === s.slug || sessionKey.startsWith(`${s.slug}:`)) ? sessionKey : own;
    writeLocalDraft(key, serialized);
    if (s.giftId && key !== own) writeLocalDraft(own, serialized);
    if (!s.authed || !s.giftId)
      set({ save: s.authed ? "saving" : "offline", savedAt: Date.now() });
  };

  const persistLocal = () => {
    window.clearTimeout(localTimer);
    localTimer = window.setTimeout(saveLocal, LOCAL_DEBOUNCE);
  };

  /**
   * A save still waiting out the debounce, written now. Leaving a gift within 350ms of the last
   * keystroke lost that keystroke's save, and worse: the store outlives the page, so the timer went
   * off after the next editor's init() had moved `sessionKey` on, and wrote the old gift under the
   * new one's key. Moving a letter into a Bouquet right after typing did exactly that.
   */
  const flushLocal = () => {
    if (localTimer === undefined) return;
    window.clearTimeout(localTimer);
    saveLocal();
  };

  const persistRemote = () => {
    window.clearTimeout(remoteTimer);
    remoteTimer = window.setTimeout(() => void get().syncNow(), REMOTE_DEBOUNCE);
  };

  const touch = () => {
    const { authed, status } = get();
    // Signed out, a change to a gift that is out stays on this device.
    set({ dirty: true, ...(!authed && status !== "draft" ? { behind: true } : {}) });
    persistLocal();
    // Signed in: sync to the server. The first sync creates the draft row, which is what
    // lets uploads start — so this must run even before a giftId exists.
    if (authed) persistRemote();
  };

  const setAsset = (id: string, patch: Partial<AssetRecord>) =>
    set((st) => (st.assets[id] ? { assets: { ...st.assets, [id]: { ...st.assets[id], ...patch } } } : {}));

  // The publish sheet, the autosave and a retry can all ask for a draft row at once; one row answers
  // all of them, for the gift they asked about: another gift opened meanwhile gets a row of its own.
  let ensuring: { openedAs: string | null; row: Promise<string | null> } | null = null;

  /** Nothing else waits under `key` on this device: it is empty, or holds this very gift. Two without a row are two gifts. */
  const isFree = (key: string, giftId: string | null) => {
    const there = readLocalDraft(key, get().slug);
    return !there || (giftId !== null && there.giftId === giftId);
  };

  /**
   * Leave a draft row that no longer takes this draft, keeping every file this device can send again.
   * `gone`: the row isn't there for this account at all (deleted, tidied away, another account's), and
   * its folder is out of reach with it (leaveFolder).
   */
  const detachFromGift = async (oldGiftId: string, { gone }: { gone: boolean }) => {
    const { slug, openedAs } = get();
    const held = gone ? await copiesHere() : new Map<string, Blob>();
    // The autosave and Publish can both get here, and another gift can be open by now: once is enough.
    if (get().openedAs !== openedAs || get().giftId !== oldGiftId) return;
    const folder = `gifts/${oldGiftId}/`;
    const assets = { ...get().assets };
    for (const a of Object.values(assets)) {
      if (a.local && a.storagePath && (gone || a.storagePath.startsWith(folder))) assets[a.id] = { ...a, storagePath: undefined, status: "local", progress: 0, error: undefined };
    }
    set({ giftId: null, shortId: null, assets });
    if (gone) leaveFolder(folder, held);
    // On the template's page from now on, where a reload finds it. Never over another gift waiting there.
    const page = pageKey ?? slug;
    if (sessionKey === draftScope(slug, oldGiftId) && isFree(page, oldGiftId)) pageKey = sessionKey = page;
    persistLocal();
  };

  /** A stored file is named after the id this device keeps its own copy under. */
  const fileId = (path: string) => path.split("/").pop()!.split(".")[0];

  /** This device's own copies of the gift's stored files, by path. A gift opened in My gifts shows Storage's, and may have been made here. */
  const copiesHere = async () => {
    const held = new Map<string, Blob>();
    await Promise.all(
      giftStoragePaths(get().serializedForServer()).map(async (path) => {
        const blob = await getBlob(fileId(path));
        if (blob) held.set(path, blob);
      }),
    );
    return held;
  };

  /**
   * Every part of the gift this device has a copy of is shown from that copy, and goes up again. One
   * it hasn't, still stored in `folder`, becomes a file it can no longer read: the checklist names it,
   * with the way out it has always had (take it out, add it again; see stuckUploads). Left pointing in
   * there it would be refused at every save and every publish, with nothing on screen to act on. A
   * clip's still frame just goes: the clip plays without one.
   */
  const leaveFolder = (folder: string, held: Map<string, Blob>) => {
    const saved = get().serializedForServer();
    const data = { ...get().data };
    const assets = { ...get().assets };
    const leaves = (path: string | undefined): path is string => Boolean(path && (held.has(path) || path.startsWith(folder)));
    const from = (path: string, id: string, kind: AssetRecord["kind"]) => {
      const blob = held.get(path);
      if (!blob) {
        assets[id] = { id, kind, local: false, status: "error", error: "missing_blob", progress: 0 };
        return `idb:${id}`;
      }
      const objectUrl = URL.createObjectURL(blob);
      assets[id] = { id, kind, local: true, objectUrl, mime: blob.type, bytes: blob.size, status: "local", progress: 0 };
      return objectUrl;
    };
    data.photos = data.photos.map((p, i) => {
      const path = saved.photos[i].url;
      return leaves(path) ? { ...p, url: from(path, p.id, "photo") } : p;
    });
    if (data.music?.source === "upload" && leaves(saved.music?.url)) data.music = { ...data.music, url: from(saved.music.url, data.music.trackId ?? fileId(saved.music.url), "audio") };
    if (data.voiceNote && leaves(saved.voiceNote?.url)) data.voiceNote = { ...data.voiceNote, url: from(saved.voiceNote.url, fileId(saved.voiceNote.url), "audio") };
    if (data.video && saved.video) {
      const { url, poster } = saved.video;
      const frame = !leaves(poster) ? data.video.poster : held.has(poster) ? from(poster, fileId(poster), "photo") : undefined;
      data.video = { url: leaves(url) ? from(url, fileId(url), "video") : data.video.url, poster: frame };
    }
    if (data.contributions) {
      data.contributions = data.contributions.map((item, i) => {
        const path = saved.contributions?.[i].photo?.url;
        return item.photo && leaves(path) ? { ...item, photo: { ...item.photo, url: from(path, noteAssetId(item.key), "photo") } } : item;
      });
    }
    set({ data, assets });
  };

  /** Files on their way up, by id, whichever of the photo picker, the autosave and Publish sent them. */
  const goingUp = new Map<string, Promise<void>>();
  /** How often a photo was cropped or turned here. A trip that set off with an older one counts for nothing. */
  const edits = new Map<string, number>();

  /** Sends a file up, once: whoever asks for it while it is on its way waits for that trip. */
  const uploadAsset = (id: string): Promise<void> => {
    const onItsWay = goingUp.get(id);
    if (get().assets[id]?.status === "uploading") return onItsWay ?? Promise.resolve();
    // A photo cropped while it was going up is sent after that trip, never beside it: both go to the
    // same place in Storage, and on a slow connection the uncropped one could land last and stay.
    const sent = (onItsWay ? onItsWay.then(() => sendUp(id)) : sendUp(id)).finally(() => {
      if (goingUp.get(id) === sent) goingUp.delete(id);
    });
    goingUp.set(id, sent);
    return sent;
  };

  /**
   * Three attempts, each with its own timeout and stall detection, so a phone that loses
   * signal mid-upload ends up on "failed, retry" instead of "uploading" forever. A refusal no
   * retry can change (a type Storage won't take, a file over the limit, a file the browser can
   * no longer read) stops at the first answer, so the sender hears why straight away.
   */
  const sendUp = async (id: string) => {
    const s = get();
    const asset = s.assets[id];
    if (!asset || !s.giftId || !s.authed || !SUPABASE_CONFIGURED || asset.storagePath || asset.status === "uploading") return;
    // Claimed before the first await, so two queues running at once can't both send it.
    setAsset(id, { status: "uploading", progress: 0, error: undefined });
    const edit = edits.get(id);
    const replaced = () => edits.get(id) !== edit;
    const fail = (error: string) => void (replaced() || setAsset(id, { status: "error", error, progress: 0 }));
    // The client library loads here, not with the editor: only a signed-in sender who is
    // uploading has a use for it.
    const { getSupabaseBrowserClient } = await import("@/lib/supabase/client");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return fail("unauthorized");

    const blob = await getBlob(id);
    // The browser dropped the draft's copy (private mode, cleared site data, a different browser),
    // or kept a copy it can no longer read, which would otherwise go up as an empty file.
    if (!blob || !(await readable(blob))) return fail("missing_blob");
    // Storage checks the label, and phones mislabel ordinary files: an iPhone ringtone is "audio/x-m4r".
    const type = uploadTypeFor(asset.kind, blob.type || asset.mime, "name" in blob ? (blob as File).name : undefined);
    if (!type) return fail("unsupported_type");
    if (blob.size > LIMITS.uploadMaxBytes) return fail("too_big");

    const {
      data: { session },
    } = await supabase.auth.getSession();
    const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const apikey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const giftId = get().giftId;
    if (!session?.access_token || !baseUrl || !apikey || !giftId) return fail("unauthorized");
    const path = buildStoragePath(giftId, id, extensionForMime(type));
    const url = `${baseUrl}/storage/v1/object/${GIFTS_BUCKET}/${storageObjectKey(path)}`;
    const headers = {
      authorization: `Bearer ${session.access_token}`,
      apikey,
      "content-type": type,
      "cache-control": "max-age=31536000",
      "x-upsert": "true",
    };
    setAsset(id, { mime: type });
    let failure = "network";
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt) await new Promise((r) => setTimeout(r, attempt === 1 ? 1500 : 4000));
      // Cropped since: the new one is waiting for this trip to end.
      if (replaced()) return;
      try {
        await uploadBlob({ url, headers, blob, timeoutMs: timeoutFor(blob.size), onProgress: (f) => void (replaced() || setAsset(id, { progress: f })) });
        if (replaced()) return;
        setAsset(id, { status: "uploaded", storagePath: path, progress: 1, error: undefined });
        persistLocal();
        persistRemote();
        return;
      } catch (e) {
        failure = e instanceof UploadError ? e.kind : "network";
        if (failure === "unauthorized" || LASTING_FAILURES.has(failure)) break;
      }
    }
    fail(failure);
    // Storage takes a file only into a gift this account has. When that row is gone it refuses every
    // try, until a save finds out and moves the draft (syncNow), which sends the files again.
    if (failure === "unauthorized") persistRemote();
  };

  return {
    slug: "",
    manifest: null,
    data: null as unknown as GiftData,
    giftId: null,
    shortId: null,
    status: "draft",
    heldPhotos: null,
    schedule: { enabled: false, timezone: "UTC" },
    password: "",
    hasPassword: false,
    passwordOff: false,
    passwordTried: false,
    removeWatermark: false,
    assets: {},
    hydrated: false,
    authed: false,
    userId: null,
    save: "idle",
    savedAt: null,
    dirty: false,
    fresh: false,
    openedAs: null,
    keptHere: true,
    behind: false,
    sentWith: null,

    async init({ slug, manifest, initial, authed, userId, remote, reply = false, back = false }) {
      // The gift this editor had open is saved under its own key before the key moves on.
      flushLocal();
      pageKey = remote ? null : pageScope(slug, reply);
      const openedAs = pageKey ?? draftScope(slug, remote?.id ?? null);
      sessionKey = openedAs;
      const timezone = defaultTimezone();
      let data = initial;
      let assets: Record<string, AssetRecord> = {};
      let giftId: string | null = remote?.id ?? null;
      let shortId: string | null = remote?.shortId ?? null;
      let status: EditorState["status"] = remote?.status ?? "draft";
      let schedule: ScheduleSettings = { enabled: false, timezone };
      let password = "";
      let hasPassword = remote?.hasPassword ?? false;
      let passwordOff = false;
      let passwordTried = false;
      let removeWatermark = false;
      let keptHere = !remote || !back;
      let behind = false;
      let sentWith: EditorState["sentWith"] = null;

      // Both made whole first: a draft's row is empty until its first save, and a draft this browser
      // kept from an older version can miss pieces (see completeGiftData).
      // A gift opened by its id is read from its row, and from this device's copy only on the way back
      // from paying (below).
      const saved = pageKey || back ? readLocalDraft(openedAs, slug) : null;
      const local = saved ? { ...saved, data: completeGiftData(initial, saved.data) } : null;

      if (remote) {
        // Editing something already in the database: storage paths need signed URLs for preview.
        const stored = completeGiftData(initial, remote.data);
        const paths = [
          ...stored.photos.map((p) => p.url).filter(isStoragePath),
          ...(stored.music?.source === "upload" && isStoragePath(stored.music.url)
            ? [stored.music.url]
            : []),
          ...(stored.video && isStoragePath(stored.video.url)
            ? [stored.video.url]
            : []),
          ...(stored.video?.poster && isStoragePath(stored.video.poster)
            ? [stored.video.poster]
            : []),
        ];
        // This device's copy, on the way back from paying. Never one of another gift, which a draft that
        // moved to a fresh row leaves under this name, nor a draft's copy of a gift that has gone out since.
        const left = local && local.giftId === remote.id && local.status === remote.status ? local : null;
        // By the server's clock: this device's own may be running behind it.
        const slow = Math.max(0, Date.parse(remote.readAt ?? "") - Date.now()) || 0;
        const changedElsewhere = left !== null && Date.parse(remote.updatedAt ?? "") > left.updatedAt + slow + OWN_SAVE_MS;
        const here = changedElsewhere ? null : left;
        // What went up from here is asked for with the rest: the row doesn't list a photo that is still
        // being paid for on a gift that is out.
        const sentUp = Object.entries(here?.uploaded ?? {});
        const asked = [...new Set([...paths, ...sentUp.map(([, path]) => path)])];
        const signed = asked.length
          ? await signAssetUrls(asked).catch(() => ({ ok: false as const, error: "unreachable" }))
          : { ok: true as const, data: {} as Record<string, string> };
        const map = signed.ok ? signed.data : {};
        const shown = (gift: GiftData): GiftData => ({
          ...gift,
          photos: gift.photos.map((p) => ({ ...p, url: map[p.url] ?? p.url })),
          music:
            gift.music && gift.music.source === "upload"
              ? { ...gift.music, url: map[gift.music.url] ?? gift.music.url }
              : gift.music,
          video: gift.video
            ? {
                url: map[gift.video.url] ?? gift.video.url,
                poster: gift.video.poster
                  ? (map[gift.video.poster] ?? gift.video.poster)
                  : undefined,
              }
            : undefined,
        });
        data = shown(stored);
        if (stored.video && isStoragePath(stored.video.url)) {
          const vid = stored.video.url.split("/").pop()!.split(".")[0];
          assets[vid] = {
            id: vid,
            kind: "video",
            local: false,
            storagePath: stored.video.url,
            status: "uploaded",
            progress: 1,
            objectUrl: map[stored.video.url],
          };
          if (stored.video.poster && isStoragePath(stored.video.poster)) {
            assets[`${vid}p`] = {
              id: `${vid}p`,
              kind: "photo",
              local: false,
              storagePath: stored.video.poster,
              status: "uploaded",
              progress: 1,
              objectUrl: map[stored.video.poster],
            };
          }
        }
        for (const p of stored.photos) {
          if (isStoragePath(p.url))
            assets[p.id] = {
              id: p.id,
              kind: "photo",
              local: false,
              storagePath: p.url,
              status: "uploaded",
              progress: 1,
            };
        }
        if (
          stored.music?.source === "upload" &&
          stored.music.trackId &&
          isStoragePath(stored.music.url)
        ) {
          assets[stored.music.trackId] = {
            id: stored.music.trackId,
            kind: "audio",
            local: false,
            storagePath: stored.music.url,
            status: "uploaded",
            progress: 1,
          };
        }
        if (remote.unlockAt)
          schedule = {
            enabled: true,
            unlockAt: remote.unlockAt,
            timezone: remote.timezone ?? timezone,
          };
        removeWatermark = !stored.watermark;
        if (status !== "draft") sentWith = { schedule, password, removeWatermark };
        // Back from paying, the gift is as it was left here. A draft's row never holds the date, the
        // password or the footer chosen for it, a file still on its way up is on this device alone, and
        // a sent gift's row refuses an edit until it is paid for. The words are the row's all the same
        // once another device has changed it.
        if (here) {
          // One without an address, which the row doesn't list either, has been cleared away since (the
          // daily sweep, after a day): it goes up again from here, or is named as missing.
          const uploaded = { ...here.uploaded };
          const swept: Record<string, string> = {};
          for (const [id, path] of sentUp) {
            if (signed.ok && !map[path] && !paths.includes(path)) {
              delete uploaded[id];
              swept[id] = swept[path] = `idb:${id}`;
            } else assets[id] = { id, kind: assets[id]?.kind ?? "photo", local: false, storagePath: path, status: "uploaded", progress: 1, objectUrl: map[path] };
          }
          const rehydrated = await rehydrate({ ...here, data: withRefs(here.data, swept, swept), uploaded }, assets);
          data = shown(rehydrated.data);
          assets = rehydrated.assets;
          keptHere = true;
          // What they left to pay for: the row refused it. A copy from before 25 Dec 2026 doesn't say.
          behind = status !== "draft" && (here.behind ?? true);
        }
        if (left && (here || status === "draft")) {
          schedule = left.schedule;
          password = left.password;
          passwordOff = left.passwordOff ?? false;
          passwordTried = left.passwordTried ?? false;
          removeWatermark = left.removeWatermark;
        }
      } else if (local) {
        // Named, not dropped: a guest back from paying would otherwise see the gift go out by itself without it.
        const rehydrated = await rehydrate(local, {});
        data = rehydrated.data;
        assets = rehydrated.assets;
        giftId = local.giftId;
        shortId = local.shortId;
        status = local.status;
        schedule = local.schedule.timezone ? local.schedule : { ...local.schedule, timezone };
        password = local.password;
        hasPassword = local.hasPassword ?? false;
        passwordOff = local.passwordOff ?? false;
        passwordTried = local.passwordTried ?? false;
        removeWatermark = local.removeWatermark;
      }

      // A Letter or a Constellations started now is given the free version it is held to
      // (lib/gift/free-tier.ts): the note's rules, or the ones before them. A draft that exists already
      // keeps its own, with two exceptions: once the note is for everyone every draft follows it, as
      // the server will at publish (freeTierAtPublish); and a build that allows `?free=` on the
      // address follows it, for trying a version out. A gift that is already out is never touched.
      if (manifest.tier === "free" && NOTE_TEMPLATES.includes(slug) && status === "draft") {
        const search = typeof window === "undefined" ? "" : window.location.search;
        const asked = askedArm(search);
        const everyone = noteForEveryone();
        const fresh = !remote && !local;
        if (fresh || asked || everyone) {
          const arm = asked ?? (everyone ? "note" : pickFreeTier({ userId, search }));
          const rest: GiftData = { ...data };
          delete rest.freeTier;
          data = arm === "note" ? { ...rest, freeTier: "note" } : rest;
          if (fresh) track(freeTestEvent(slug, "started", arm), { template: slug });
        }
      }

      // A group card's notes come back with their photos as Storage paths, from the server or from
      // this browser's own copy of the draft: both get signed addresses for the preview here.
      const withNotes = await withSignedNotes(data, assets);
      data = withNotes.data;
      assets = withNotes.assets;

      set({
        slug,
        manifest,
        data,
        assets,
        giftId,
        shortId,
        status,
        heldPhotos: remote && remote.status !== "draft" ? completeGiftData(initial, remote.data).photos.map((p) => p.url) : null,
        schedule,
        password,
        hasPassword,
        passwordOff,
        passwordTried,
        removeWatermark,
        authed,
        userId,
        hydrated: true,
        save: authed && giftId ? "saved" : local ? "offline" : "idle",
        dirty: false,
        fresh: !remote && !local,
        openedAs,
        keptHere,
        behind,
        sentWith,
      });
      if (authed && giftId) void get().uploadPending();
    },

    setAuth(authed, userId) {
      set({ authed, userId });
      if (authed && get().giftId) void get().uploadPending();
    },

    patch(p) {
      set((s) => ({ data: { ...s.data, ...p } }));
      touch();
    },
    patchFields(p) {
      set((s) => ({
        data: { ...s.data, fields: { ...(s.data.fields as Record<string, unknown>), ...p } },
      }));
      touch();
    },
    setSchedule(p) {
      set((s) => ({ schedule: { ...s.schedule, ...p } }));
      touch();
    },
    setPassword(v) {
      // An emptied box goes back to the password the gift has, also one put on from another device:
      // taking that off is a choice of its own (removePassword). After a send that broke off, which
      // password is on isn't known here, and empty means none.
      set((s) => ({ password: v, passwordOff: !v.trim() && s.passwordTried }));
      touch();
    },
    removePassword() {
      set({ password: "", passwordOff: true });
      touch();
    },
    keepPassword() {
      set({ passwordOff: false });
      touch();
    },
    passwordGone() {
      set({ hasPassword: false, passwordOff: false, passwordTried: false });
      persistLocal();
    },
    passwordMayBeOn() {
      set({ passwordTried: true });
      persistLocal();
    },
    setRemoveWatermark(v) {
      set({ removeWatermark: v });
      touch();
    },

    async addPhotos(files) {
      const { manifest, data } = get();
      const max = manifest?.features.photos.max ?? 20;
      const accepted = files.slice(0, Math.max(0, max - data.photos.length));
      // Every id up front, in the order the files were picked, so each photo knows its place (placeInBatch).
      const batch = accepted.map(() => nanoid(10));
      await Promise.all(
        accepted.map(async (file, i) => {
          const id = batch[i];
          set((s) => ({
            assets: {
              ...s.assets,
              [id]: { id, kind: "photo", local: false, status: "processing", progress: 0 },
            },
          }));
          try {
            const { blob, width, height } = await processImageFile(file);
            await putBlob(id, blob);
            const objectUrl = URL.createObjectURL(blob);
            set((s) => ({
              assets: {
                ...s.assets,
                [id]: {
                  ...s.assets[id],
                  objectUrl,
                  local: true,
                  status: "local",
                  mime: blob.type,
                  bytes: blob.size,
                },
              },
              data: {
                ...s.data,
                photos: placeInBatch(
                  s.data.photos,
                  {
                    id,
                    url: objectUrl,
                    width,
                    height,
                    caption: "",
                    alt: file.name.replace(/\.[^.]+$/, ""),
                  },
                  batch,
                  i,
                ),
              },
            }));
            touch();
            void uploadAsset(id);
          } catch {
            set((s) => ({
              assets: {
                ...s.assets,
                // Anything that fails here failed to turn the file into a photo: a format this browser
                // can't read, a corrupt file, a decoder that ran out of time. It used to keep the
                // library's own message, which the photos banner read as "try again" or as "no longer
                // on this device" — neither of which was true, and neither helped.
                [id]: { ...s.assets[id], status: "error", error: "processing_failed" },
              },
            }));
          }
        }),
      );
    },

    async removePhoto(id) {
      const asset = get().assets[id];
      if (asset?.objectUrl) URL.revokeObjectURL(asset.objectUrl);
      set((s) => {
        const assets = { ...s.assets };
        delete assets[id];
        return { assets, data: { ...s.data, photos: s.data.photos.filter((p) => p.id !== id) } };
      });
      await deleteBlob(id);
      touch();
    },

    movePhoto(from, to) {
      set((s) => {
        const photos = [...s.data.photos];
        const [item] = photos.splice(from, 1);
        photos.splice(to, 0, item);
        return { data: { ...s.data, photos } };
      });
      touch();
    },

    updatePhoto(id, p) {
      set((s) => ({
        data: {
          ...s.data,
          photos: s.data.photos.map((ph) => (ph.id === id ? { ...ph, ...p } : ph)),
        },
      }));
      touch();
    },

    async editPhoto(id, opts) {
      const asset = get().assets[id];
      const blob = asset?.local
        ? await getBlob(id)
        : await fetch(get().data.photos.find((p) => p.id === id)!.url).then((r) => r.blob());
      if (!blob) return;
      const { blob: out, width, height } = await transformImage(blob, opts);
      await putBlob(id, out);
      edits.set(id, (edits.get(id) ?? 0) + 1);
      if (asset?.objectUrl) URL.revokeObjectURL(asset.objectUrl);
      const objectUrl = URL.createObjectURL(out);
      set((s) => ({
        assets: {
          ...s.assets,
          [id]: {
            ...s.assets[id],
            objectUrl,
            local: true,
            storagePath: undefined,
            status: "local",
            mime: out.type,
            bytes: out.size,
          },
        },
        data: {
          ...s.data,
          photos: s.data.photos.map((ph) =>
            ph.id === id ? { ...ph, url: objectUrl, width, height } : ph,
          ),
        },
      }));
      touch();
      void uploadAsset(id);
    },

    setLibraryTrack(track) {
      get().clearMusic();
      if (track)
        set((s) => ({
          data: {
            ...s.data,
            music: {
              source: "library",
              url: track.url,
              trackId: track.id,
              title: track.title,
              startAt: 0,
            },
          },
        }));
      touch();
    },

    setCatalogTrack(song) {
      get().clearMusic();
      if (song) {
        set((s) => ({
          data: {
            ...s.data,
            music: {
              source: "catalog",
              url: song.previewUrl,
              trackId: song.id,
              // Cut to what a gift can hold, whatever the search answered (lib/gift/music-limits).
              title: clipText(song.title, MUSIC_TEXT_MAX),
              artist: clipText(song.artist, MUSIC_TEXT_MAX),
              artwork: song.artwork.length > MUSIC_URL_MAX ? undefined : song.artwork,
              provider: "itunes",
              externalUrl: song.url.length > MUSIC_URL_MAX ? undefined : song.url,
              startAt: 0,
            },
          },
        }));
      }
      touch();
    },

    async setVoiceNote(blob, seconds) {
      get().clearVoiceNote();
      const id = nanoid(10);
      const mime = (blob.type || "audio/webm").split(";")[0];
      await putBlob(id, blob);
      const objectUrl = URL.createObjectURL(blob);
      set((s) => ({
        assets: {
          ...s.assets,
          [id]: {
            id,
            kind: "audio",
            local: true,
            objectUrl,
            mime,
            bytes: blob.size,
            status: "local",
            progress: 0,
          },
        },
        data: { ...s.data, voiceNote: { url: objectUrl, duration: Math.round(seconds) } },
      }));
      touch();
      void uploadAsset(id);
    },

    clearVoiceNote() {
      const s = get();
      const note = s.data.voiceNote;
      if (!note) return;
      const ids = Object.values(s.assets)
        .filter((a) => a.objectUrl && a.objectUrl === note.url)
        .map((a) => a.id);
      set((st) => {
        const assets = { ...st.assets };
        for (const id of ids) {
          if (assets[id]?.objectUrl) URL.revokeObjectURL(assets[id].objectUrl!);
          delete assets[id];
          void deleteBlob(id);
        }
        return { assets, data: { ...st.data, voiceNote: undefined } };
      });
      touch();
    },

    async setUploadedMusic(file) {
      get().clearMusic();
      const id = nanoid(10);
      const mime = uploadTypeFor("audio", file.type, file.name) ?? (file.type || "audio/mpeg");
      await putBlob(id, file);
      const objectUrl = URL.createObjectURL(file);
      set((s) => ({
        assets: {
          ...s.assets,
          [id]: {
            id,
            kind: "audio",
            local: true,
            objectUrl,
            mime,
            bytes: file.size,
            status: "local",
            progress: 0,
          },
        },
        data: {
          ...s.data,
          music: {
            source: "upload",
            url: objectUrl,
            trackId: id,
            title: file.name.replace(/\.[^.]+$/, ""),
            startAt: 0,
          },
        },
      }));
      touch();
      void uploadAsset(id);
    },

    setMusicStart(seconds) {
      set((s) =>
        s.data.music
          ? { data: { ...s.data, music: { ...s.data.music, startAt: Math.max(0, seconds) } } }
          : {},
      );
      touch();
    },

    async setUploadedVideo(file) {
      get().clearVideo();
      const id = nanoid(10);
      const posterId = `${id}p`;
      const mime = uploadTypeFor("video", file.type, file.name) ?? (file.type || "video/mp4");
      // The clip shows the moment it's picked: neither the copy to disk nor the poster frame holds
      // it back. On 12 Nov 2026 a sender's iPhone left one of them unanswered, and the picker
      // closed on nothing, from Photos, Files and a CapCut export alike, with no word of why.
      // (putBlob holds the clip in memory before its first await, so the upload can start now.)
      void putBlob(id, file);
      const objectUrl = URL.createObjectURL(file);
      set((s) => ({
        assets: {
          ...s.assets,
          [id]: { id, kind: "video", local: true, objectUrl, mime, bytes: file.size, status: "local", progress: 0 },
        },
        data: { ...s.data, video: { url: objectUrl } },
      }));
      touch();
      void uploadAsset(id);

      const poster = await captureVideoPoster(file);
      // Removed or swapped while the frame was being taken: the poster belongs to nothing now.
      if (!poster || get().data.video?.url !== objectUrl) return;
      void putBlob(posterId, poster);
      const posterUrl = URL.createObjectURL(poster);
      set((s) => ({
        assets: {
          ...s.assets,
          [posterId]: {
            id: posterId,
            kind: "photo" as const,
            local: true,
            objectUrl: posterUrl,
            // Whatever the canvas actually wrote: Safari has handed back PNG for "image/webp".
            mime: poster.type || "image/webp",
            bytes: poster.size,
            status: "local" as const,
            progress: 0,
          },
        },
        data: { ...s.data, video: s.data.video ? { ...s.data.video, poster: posterUrl } : s.data.video },
      }));
      touch();
      void uploadAsset(posterId);
    },

    clearVideo() {
      const s = get();
      const video = s.data.video;
      if (!video) return;
      const ids = Object.values(s.assets)
        .filter((a) => a.objectUrl && (a.objectUrl === video.url || a.objectUrl === video.poster))
        .map((a) => a.id);
      set((st) => {
        const assets = { ...st.assets };
        for (const id of ids) {
          if (assets[id]?.objectUrl) URL.revokeObjectURL(assets[id].objectUrl!);
          delete assets[id];
          void deleteBlob(id);
        }
        return { assets, data: { ...st.data, video: undefined } };
      });
      touch();
    },

    addContribution(item, previewUrl) {
      const s = get();
      const list = s.data.contributions ?? [];
      if (list.some((existing) => existing.key === item.key)) return;
      const assets = { ...s.assets };
      let stored = item;
      if (item.photo && isStoragePath(item.photo.url)) {
        const id = noteAssetId(item.key);
        assets[id] = { id, kind: "photo", local: false, storagePath: item.photo.url, status: "uploaded", progress: 1, objectUrl: previewUrl ?? undefined };
        if (previewUrl) stored = { ...item, photo: { ...item.photo, url: previewUrl } };
      }
      set({ assets, data: { ...s.data, contributions: [...list, stored] } });
      touch();
    },

    updateContribution(key, patch) {
      const s = get();
      const list = s.data.contributions;
      if (!list?.some((item) => item.key === key)) return;
      const assets = { ...s.assets };
      const contributions = list.map((item) => {
        if (item.key !== key) return item;
        const next: GiftContribution = { ...item, ...(patch.name !== undefined ? { name: patch.name } : {}), ...(patch.note !== undefined ? { note: patch.note } : {}) };
        if (patch.photo === null) {
          delete next.photo;
          delete assets[noteAssetId(key)];
        }
        return next;
      });
      set({ assets, data: { ...s.data, contributions } });
      touch();
    },

    removeContribution(key) {
      const s = get();
      const list = s.data.contributions;
      if (!list?.some((item) => item.key === key)) return;
      const assets = { ...s.assets };
      delete assets[noteAssetId(key)];
      set({ assets, data: { ...s.data, contributions: list.filter((item) => item.key !== key) } });
      touch();
    },

    moveContribution(from, to) {
      const list = [...(get().data.contributions ?? [])];
      if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return;
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item);
      set((s) => ({ data: { ...s.data, contributions: list } }));
      touch();
    },

    clearMusic() {
      const s = get();
      const id = s.data.music?.source === "upload" ? s.data.music.trackId : undefined;
      if (id) {
        const asset = s.assets[id];
        if (asset?.objectUrl) URL.revokeObjectURL(asset.objectUrl);
        void deleteBlob(id);
      }
      set((st) => {
        const assets = { ...st.assets };
        if (id) delete assets[id];
        return { assets, data: { ...st.data, music: undefined } };
      });
      touch();
    },

    async ensureRemote() {
      const s = get();
      if (!s.authed) return null;
      if (s.giftId) return s.giftId;
      if (ensuring?.openedAs === s.openedAs) return ensuring.row;
      const row: Promise<string | null> = (async () => {
        const result = await unreached(() =>
          ensureDraft({
            templateSlug: s.slug,
            locale: s.data.locale as GiftLocale,
          }),
        );
        // Another gift is open by now: this row was not made for it.
        if (get().openedAs !== s.openedAs) return null;
        if (!result.ok) {
          set({ save: "error" });
          return null;
        }
        set({ giftId: result.data.giftId, shortId: result.data.shortId });
        persistLocal();
        await get().uploadPending();
        return result.data.giftId;
      })().finally(() => {
        if (ensuring?.row === row) ensuring = null;
      });
      ensuring = { openedAs: s.openedAs, row };
      return row;
    },

    async uploadPending() {
      const s = get();
      if (!s.authed || !s.giftId) return;
      // Earlier failures get another go here too; a lost blob is the one thing a retry can't fix. The
      // ones on their way up already are waited for: Publish needs every file there.
      const queue = Object.values(s.assets).filter((a) => a.local && !a.storagePath && !(a.status === "error" && LASTING_FAILURES.has(a.error ?? "")));
      // Three at a time: a phone on mobile data chokes when a dozen photos go up at once.
      const worker = async () => {
        while (queue.length) await uploadAsset(queue.shift()!.id);
      };
      await Promise.all(Array.from({ length: Math.min(3, queue.length) }, worker));
    },

    async retryUploads() {
      set((st) => {
        const assets = { ...st.assets };
        for (const a of Object.values(assets))
          if (a.status === "error" && !a.storagePath && reasonOf(a.error) === "network") assets[a.id] = { ...a, status: "local", error: undefined, progress: 0 };
        return { assets };
      });
      if (!get().giftId) await get().ensureRemote();
      else await get().uploadPending();
    },

    async dropFailedUploads(only) {
      const failed = Object.values(get().assets).filter((a) => a.status === "error" && !a.storagePath);
      for (const a of failed) {
        const { data } = get();
        const group = groupOf(data, a);
        if (only && group !== only) continue;
        if (group === "photos") await get().removePhoto(a.id);
        else if (group === "song") get().clearMusic();
        else if (group === "voice") get().clearVoiceNote();
        else if (group === "video" && isVideoItself(data, a)) get().clearVideo();
        else {
          // A still frame that didn't go up (the clip plays without one), or a leftover nothing uses.
          if (a.objectUrl) URL.revokeObjectURL(a.objectUrl);
          set((st) => {
            const assets = { ...st.assets };
            delete assets[a.id];
            const video = group === "video" && st.data.video ? { ...st.data.video, poster: undefined } : st.data.video;
            return { assets, data: { ...st.data, video } };
          });
          await deleteBlob(a.id);
          touch();
        }
      }
    },

    async dropStuckUploads(only) {
      for (const item of stuckUploads(get().data, get().assets)) {
        if (only && item.group !== only) continue;
        if (item.group === "song") get().clearMusic();
        else if (item.group === "voice") get().clearVoiceNote();
        else if (item.group === "video") get().clearVideo();
        // Photos go one by one: the ones already in Storage stay in the gift.
        else {
          for (const photo of get().data.photos.filter((p) => isLocalRef(p.url) && !get().assets[p.id]?.storagePath)) await get().removePhoto(photo.id);
          // Off a group card's note, whose words stay.
          for (const note of get().data.contributions ?? []) if (note.photo && isLocalRef(note.photo.url)) get().updateContribution(note.key, { photo: null });
        }
      }
    },

    async syncNow() {
      const s = get();
      if (!s.authed || !s.hydrated) return false;
      const giftId = s.giftId ?? (await get().ensureRemote());
      // A row just made waits for its first files, and another gift can be open by the time they are up.
      if (!giftId || get().openedAs !== s.openedAs) return false;
      set({ save: "saving" });
      let result = await unreached(() => saveDraft({ giftId, data: get().serializedForServer(), expectDraft: get().status === "draft" }));
      if (!result.ok && (result.error === "not_found" || result.error === "not_draft") && get().status === "draft" && get().giftId === giftId) {
        // The row this device remembered is gone (tidied away after a week, deleted, another account
        // signed in) or was published from somewhere else: carry on in a fresh draft, never over it.
        await detachFromGift(giftId, { gone: result.error === "not_found" });
        const fresh = await get().ensureRemote();
        // Its files went up first, and another gift can be open by now, whose words are not for this row.
        if (fresh && get().openedAs === s.openedAs) result = await unreached(() => saveDraft({ giftId: fresh, data: get().serializedForServer(), expectDraft: true }));
      }
      if (!result.ok && result.error === "not_draft" && s.status === "draft" && get().status !== "draft" && get().giftId === giftId && get().openedAs === s.openedAs)
        // It went out from here while this save waited its turn behind Publish: again, as a change to a gift that is out.
        result = await unreached(() => saveDraft({ giftId, data: get().serializedForServer(), expectDraft: false }));
      if (get().openedAs !== s.openedAs) return false;
      const out = get().status !== "draft";
      set({
        save: result.ok ? "saved" : "error",
        savedAt: Date.now(),
        dirty: result.ok ? false : get().dirty,
        behind: !result.ok && out,
      });
      // This device's copy says so too: it is what the way back from paying reads.
      if (out) persistLocal();
      return result.ok;
    },

    flushLocal,

    async canKeepOnPage() {
      if (pageKey) return true;
      const { slug, giftId, openedAs } = get();
      if (!isFree(slug, giftId)) return false;
      // Its files are shown from Storage, where the other account can't read them. The ones this
      // device has are its own to send again from there (detachFromGift).
      for (const a of Object.values(get().assets)) if (!a.local && (await getBlob(a.id))) setAsset(a.id, { local: true });
      return get().openedAs === openedAs;
    },

    keepOnPage() {
      if (pageKey) return true;
      const { slug, giftId } = get();
      if (!isFree(slug, giftId)) return false;
      pageKey = sessionKey = slug;
      saveLocal();
      return true;
    },

    saveHere() {
      if (pageKey) return;
      window.clearTimeout(localTimer);
      saveLocal();
    },

    comesBackBy() {
      return pageKey && sessionKey === pageKey ? null : get().giftId;
    },

    serializedForServer() {
      const s = get();
      if (!s.data) return s.data;
      const refs = assetRefs(s);
      const byUrl = refsByUrl(s);
      return {
        ...s.data,
        video: s.data.video
          ? {
              url: byUrl[s.data.video.url] ?? s.data.video.url,
              poster: s.data.video.poster
                ? (byUrl[s.data.video.poster] ?? s.data.video.poster)
                : undefined,
            }
          : undefined,
        voiceNote: s.data.voiceNote
          ? { ...s.data.voiceNote, url: byUrl[s.data.voiceNote.url] ?? s.data.voiceNote.url }
          : undefined,
        photos: s.data.photos.map((p) => ({
          ...p,
          url: refs[p.id] ?? (isLocalRef(p.url) ? `idb:${p.id}` : p.url),
        })),
        music:
          s.data.music && s.data.music.source === "upload" && s.data.music.trackId
            ? { ...s.data.music, url: refs[s.data.music.trackId] ?? `idb:${s.data.music.trackId}` }
            : s.data.music,
        // A note's photo goes back as its Storage path, never as the signed address it is shown by.
        ...(s.data.contributions
          ? { contributions: s.data.contributions.map((item) => (item.photo ? { ...item, photo: { ...item.photo, url: refs[noteAssetId(item.key)] ?? byUrl[item.photo.url] ?? item.photo.url } } : item)) }
          : {}),
      };
    },

    markPublished(shortId, status, sent) {
      // The answer came after another gift was opened: that one is still a draft, and keeps its copy here.
      if (get().shortId !== shortId) return;
      const { slug, giftId } = get();
      if (giftId) {
        // The template's page starts the next gift fresh; this one stays editable from the dashboard.
        if (pageKey && sessionKey === pageKey) clearLocalDraft(pageKey);
        if (readLocalDraft(slug)?.giftId === giftId) clearLocalDraft(slug);
        const replyKey = pageScope(slug, true);
        if (readLocalDraft(replyKey, slug)?.giftId === giftId) clearLocalDraft(replyKey);
        sessionKey = draftScope(slug, giftId);
      }
      const { schedule, password, removeWatermark } = sent ?? get();
      const choice = sent?.choice;
      set({
        shortId,
        status,
        dirty: false,
        save: "saved",
        savedAt: Date.now(),
        behind: false,
        sentWith: { schedule, password, removeWatermark },
        // One taken off since they pressed the button is still on the gift, and still to be taken off.
        ...(choice === undefined ? {} : { hasPassword: choice !== null, passwordOff: choice !== null && get().passwordOff }),
        passwordTried: false,
      });
      persistLocal();
    },
  };
});

/**
 * Whether the store holds the gift this page is for (`opened`: its id, when the address names it). Its
 * row alone doesn't say: a gift whose draft is gone moves to a fresh row under the sender's hands, and
 * the form, which is drawn only while this holds, used to vanish then.
 */
export function holdsGift(s: Pick<EditorState, "hydrated" | "slug" | "giftId" | "openedAs">, slug: string, opened: string | null): boolean {
  return s.hydrated && s.slug === slug && (!opened || s.giftId === opened || s.openedAs === draftScope(slug, opened));
}

/** A few bytes are enough to tell whether the browser can still read a stored file. */
async function readable(blob: Blob): Promise<boolean> {
  if (blob.size === 0) return false;
  try {
    await blob.slice(0, Math.min(blob.size, 64 * 1024)).arrayBuffer();
    return true;
  } catch {
    return false;
  }
}

export function draftScope(slug: string, giftId: string | null): string {
  return giftId ? `${slug}:${giftId}` : slug;
}

/**
 * The draft a new gift's editor opens: the template's own page, or, opened as a reply ("Send one
 * back", lib/editor/reply-seed.ts), a draft of the reply's own. Sharing one, a reply in one tab and a
 * gift for someone else of the same template in another wrote over each other, and a reply opened
 * on an older draft of the template instead of the swapped names.
 */
export function pageScope(slug: string, reply: boolean): string {
  return reply ? replyDraftScope(slug) : slug;
}

/**
 * Turn a stored draft (idb refs) back into previewable object URLs. A file whose blob is gone
 * is left pointing at it, so the checklist names it (stuckUploads).
 */
async function rehydrate(local: EditorDraft, existing: Record<string, AssetRecord>) {
  const assets: Record<string, AssetRecord> = { ...existing };
  const ids = localAssetIds(local.data);
  const blobs = new Map<string, Blob>();
  await Promise.all(
    ids.map(async (id) => {
      const b = await getBlob(id);
      if (b) blobs.set(id, b);
    }),
  );
  /** This device's copy while it has one (a working preview, nothing sent twice), else the stored file. */
  const place = (id: string, kind: AssetRecord["kind"]): string | undefined => {
    const blob = blobs.get(id);
    // Whether the copy here is up already only this device's own record can say: the row's file of that
    // name can be the photo as it was before a crop.
    const stored = local.uploaded?.[id] ?? (blob ? undefined : existing[id]?.storagePath);
    if (!blob) {
      if (!stored) {
        assets[id] = { id, kind, local: false, status: "error", error: "missing_blob", progress: 0 };
        return `idb:${id}`;
      }
      // With the address it is shown by: a save finds a clip and its still frame by it (refsByUrl).
      assets[id] = { ...existing[id], id, kind, local: false, storagePath: stored, status: "uploaded", progress: 1 };
      return stored;
    }
    const objectUrl = URL.createObjectURL(blob);
    assets[id] = { id, kind, local: true, objectUrl, mime: blob.type, bytes: blob.size, storagePath: stored, status: stored ? "uploaded" : "local", progress: stored ? 1 : 0 };
    return objectUrl;
  };

  const photos = local.data.photos
    .map((p) => {
      if (isStoragePath(p.url)) {
        assets[p.id] = {
          id: p.id,
          kind: "photo",
          local: false,
          storagePath: p.url,
          status: "uploaded",
          progress: 1,
        };
        return p;
      }
      const url = isLocalRef(p.url) ? place(p.id, "photo") : undefined;
      return url ? { ...p, url } : null;
    })
    .filter((p): p is GiftPhoto => p !== null);

  let music = local.data.music;
  if (music?.source === "upload" && music.trackId) {
    if (isStoragePath(music.url)) {
      assets[music.trackId] = {
        id: music.trackId,
        kind: "audio",
        local: false,
        storagePath: music.url,
        status: "uploaded",
        progress: 1,
      };
    } else {
      const url = place(music.trackId, "audio");
      music = url ? { ...music, url } : undefined;
    }
  }
  const resolve = (ref: string | undefined, kind: AssetRecord["kind"]): string | undefined => {
    if (!ref) return undefined;
    if (isStoragePath(ref)) return ref;
    if (!ref.startsWith("idb:")) return ref;
    return place(ref.slice(4), kind);
  };
  let voiceNote = local.data.voiceNote;
  if (voiceNote) {
    const url = resolve(voiceNote.url, "audio");
    voiceNote = url ? { ...voiceNote, url } : undefined;
    if (voiceNote && isStoragePath(voiceNote.url)) {
      const id = voiceNote.url.split("/").pop()!.split(".")[0];
      assets[id] = {
        id,
        kind: "audio",
        local: false,
        storagePath: voiceNote.url,
        status: "uploaded",
        progress: 1,
      };
    }
  }
  let video = local.data.video;
  if (video) {
    const url = resolve(video.url, "video");
    const poster = resolve(video.poster, "photo");
    // A still frame that is nowhere any more just goes: the clip plays without one, and no list could name it.
    video = url ? { url, poster: poster?.startsWith("idb:") ? undefined : poster } : undefined;
    if (video && isStoragePath(video.url)) {
      const id = video.url.split("/").pop()!.split(".")[0];
      assets[id] = {
        ...existing[id],
        id,
        kind: "video",
        local: false,
        storagePath: video.url,
        status: "uploaded",
        progress: 1,
      };
    }
  }
  return { data: { ...local.data, photos, music, video, voiceNote }, assets };
}

/**
 * Preview data: whatever the store has, with sample names until the real ones are typed, so
 * templates render. A sample name rather than a dash, which made the preview read "Made by — for
 * Ana" and "Send — a reaction".
 */
export function previewData(data: GiftData, fallbackRecipient: string, fallbackSender: string): GiftData {
  return {
    ...data,
    recipientName: data.recipientName || fallbackRecipient,
    senderName: data.senderName || fallbackSender,
  };
}

/** Signed-URL-free storage paths for photos that are uploaded; used by the publish sheet. */
export function readyForPublish(state: EditorState): boolean {
  return Object.values(state.assets).every(
    (a) => a.status === "uploaded" || (!a.local && Boolean(a.storagePath)),
  );
}
