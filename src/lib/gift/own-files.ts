import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/lib/supabase/types";
import { GIFTS_BUCKET, giftIdOfStoragePath, storageObjectKey } from "./assets";
import { giftStoragePathFromKey, giftStoragePaths } from "./storage-paths";

/**
 * Every gift keeps its files in its own folder. A copy of a gift used to point into the folder of the
 * gift it was copied from, so deleting that one took the copy's photos with it, and left a copy that
 * could be neither saved nor sent: a file may only sit in the folder of a gift the account still has
 * (ownsAssets, app/actions/gift.ts). Now a copy gets files of its own when it is made, and a gift
 * about to go hands its files first to the copies made before that.
 */

type Admin = SupabaseClient<Database>;
type Copied = { data: Json; moved: number; failed: number };

const PAGE = 200;
const AT_ONCE = 5;

const notFound = (error: { message: string }) => /not[ _]?found|does not exist/i.test(error.message);
const taken = (error: { message: string }) => /already exists|duplicate/i.test(error.message);

/** The same JSON with every path in `moved` replaced, whichever field holds it. */
function withPaths(value: Json, moved: ReadonlyMap<string, string>): Json {
  if (typeof value === "string") return moved.get(value) ?? value;
  if (Array.isArray(value)) return value.map((item) => withPaths(item, moved));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, item === undefined ? item : withPaths(item, moved)]));
  return value;
}

/**
 * Copies the files `data` uses from the folders in `from` into `giftId`'s own, and answers the data
 * that points at them there. A file that is gone already is left as it is: there is nothing to keep.
 * One that could not be copied keeps its old path and counts as `failed`.
 */
async function copyInto(admin: Admin, giftId: string, data: Json, from: ReadonlySet<string>): Promise<Copied> {
  const paths = giftStoragePaths(data);
  const own = new Set(paths.filter((path) => giftIdOfStoragePath(path) === giftId));
  const queue = paths.filter((path) => from.has(giftIdOfStoragePath(path) ?? "") && !own.has(path));
  const moved = new Map<string, string>();
  const bucket = admin.storage.from(GIFTS_BUCKET);
  let failed = 0;
  const worker = async () => {
    for (let path = queue.shift(); path; path = queue.shift()) {
      const name = path.split("/").slice(2).join("/");
      let key = `${giftId}/${name}`;
      // Two different files under one name (a copy's photo, cropped, beside the one it was): both are kept.
      for (let n = 2; own.has(giftStoragePathFromKey(key)); n++) key = `${giftId}/${name.replace(/(\.[^.]*)?$/, `_${n}$1`)}`;
      const target = giftStoragePathFromKey(key);
      own.add(target);
      let { error } = await bucket.copy(storageObjectKey(path), key);
      if (error && taken(error)) {
        // Left by an earlier try; nothing in this gift points at it.
        await bucket.remove([key]);
        ({ error } = await bucket.copy(storageObjectKey(path), key));
      }
      if (!error) moved.set(path, target);
      else if (!notFound(error)) failed++;
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return { data: moved.size ? withPaths(data, moved) : data, moved: moved.size, failed };
}

/** A gift just copied gets its own files. Any that can't be copied stay shared, and are handed over when the other gift goes. */
export async function giveCopyItsFiles(admin: Admin, { userId, giftId, data }: { userId: string; giftId: string; data: Json }): Promise<void> {
  const folders = [...new Set(giftStoragePaths(data).map(giftIdOfStoragePath))].filter((id): id is string => Boolean(id) && id !== giftId);
  if (!folders.length) return;
  // Only out of this account's own gifts, whatever the data says.
  const { data: owned } = await admin.from("gifts").select("id").eq("user_id", userId).in("id", folders);
  const copied = await copyInto(admin, giftId, data, new Set((owned ?? []).map((gift) => gift.id)));
  if (!copied.moved) return;
  const { error } = await admin.from("gifts").update({ data: copied.data }).eq("id", giftId).eq("user_id", userId);
  if (error) console.error(`[gift-copy] own files not recorded: ${error.message}`);
}

/** The account's other gifts that use a file in this gift's folder. */
async function sharers(admin: Admin, userId: string, giftId: string): Promise<{ gifts: { id: string; data: Json; updated_at: string }[]; error?: string }> {
  const gifts: { id: string; data: Json; updated_at: string }[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await admin.from("gifts").select("id, data, updated_at").eq("user_id", userId).neq("id", giftId).order("id").range(from, from + PAGE - 1);
    if (error) return { gifts: [], error: error.message };
    gifts.push(...(data ?? []).filter((gift) => giftStoragePaths(gift.data).some((path) => giftIdOfStoragePath(path) === giftId)));
    if ((data?.length ?? 0) < PAGE) return { gifts };
  }
}

/** The paths in this gift's folder that another of the account's gifts uses: never leftovers. */
export async function pathsOthersUse(admin: Admin, userId: string, giftId: string): Promise<{ paths: Set<string>; error?: string }> {
  const { gifts, error } = await sharers(admin, userId, giftId);
  return { paths: new Set(gifts.flatMap((gift) => giftStoragePaths(gift.data)).filter((path) => giftIdOfStoragePath(path) === giftId)), error };
}

/**
 * Before a gift and its folder are deleted: every copy still using a file in there gets its own. An
 * error means a copy would lose something, and the gift must stay.
 */
export async function handOverFiles(admin: Admin, { userId, giftId }: { userId: string; giftId: string }): Promise<{ errors: string[] }> {
  // Twice: a copy its sender saved at that very moment isn't written over, but read again.
  for (let attempt = 0; attempt < 2; attempt++) {
    const { gifts, error } = await sharers(admin, userId, giftId);
    if (error) return { errors: [error] };
    let changed = false;
    for (const gift of gifts) {
      const copied = await copyInto(admin, gift.id, gift.data, new Set([giftId]));
      if (copied.failed) return { errors: [`${copied.failed} files of a copy could not be kept`] };
      if (!copied.moved) continue;
      const { data: written, error: refused } = await admin.from("gifts").update({ data: copied.data }).eq("id", gift.id).eq("user_id", userId).eq("updated_at", gift.updated_at).select("id");
      if (refused) return { errors: [refused.message] };
      if (!written?.length) changed = true;
    }
    if (!changed) return { errors: [] };
  }
  return { errors: ["a copy kept changing"] };
}
