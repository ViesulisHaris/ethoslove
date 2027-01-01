import "server-only";

import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";
import { GIFTS_BUCKET, REACTIONS_BUCKET } from "./assets";
import { giftStorageObjectKeys } from "./storage-paths";

type AdminClient = NonNullable<ReturnType<typeof getSupabaseAdminClient>>;
type Bucket = typeof GIFTS_BUCKET | typeof REACTIONS_BUCKET;
type ListedObject = { name: string; id?: string | null; metadata?: unknown; created_at?: string | null; updated_at?: string | null };
/** A file in Storage, and when it was last put there (0 when Storage doesn't say). */
type StoredFile = { key: string; putAt: number };

const LIST_PAGE_SIZE = 1000;
const REMOVE_BATCH_SIZE = 100;
/** A file no gift lists is left alone until it is this old, as in the daily sweep (storage_orphans, migration 0006). */
const LEFTOVER_AFTER_MS = 24 * 3_600_000;

export type StorageCleanupResult = {
  deleted: number;
  kept: number;
  errors: string[];
  skipped?: "already_pruned" | "not_found" | "not_live" | "scheduled" | "unopened";
};

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function isFolderLike(item: ListedObject): boolean {
  return item.id == null && item.metadata == null;
}

async function listStorageFiles(admin: AdminClient, bucket: Bucket, prefix: string): Promise<{ files: StoredFile[]; errors: string[] }> {
  const files: StoredFile[] = [];
  const errors: string[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await admin.storage.from(bucket).list(prefix, {
      limit: LIST_PAGE_SIZE,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) {
      errors.push(`${bucket}/${prefix}: ${error.message}`);
      break;
    }

    const page = (data ?? []) as ListedObject[];
    for (const item of page) {
      const key = `${prefix}/${item.name}`;
      if (isFolderLike(item)) {
        const nested = await listStorageFiles(admin, bucket, key);
        files.push(...nested.files);
        errors.push(...nested.errors);
      } else {
        files.push({ key, putAt: Date.parse(item.updated_at ?? item.created_at ?? "") || 0 });
      }
    }

    if (page.length < LIST_PAGE_SIZE) break;
    offset += LIST_PAGE_SIZE;
  }

  return { files, errors };
}

async function removeStorageKeys(admin: AdminClient, bucket: Bucket, keys: string[]): Promise<string[]> {
  const errors: string[] = [];
  for (const batch of chunks(keys, REMOVE_BATCH_SIZE)) {
    const { error } = await admin.storage.from(bucket).remove(batch);
    if (error) errors.push(`${bucket}: ${error.message}`);
  }
  return errors;
}

export async function deleteGiftStorage(giftId: string): Promise<StorageCleanupResult> {
  const admin = getSupabaseAdminClient();
  if (!admin) return { deleted: 0, kept: 0, errors: ["supabase_admin_not_configured"] };

  let deleted = 0;
  const errors: string[] = [];

  for (const bucket of [GIFTS_BUCKET, REACTIONS_BUCKET] as const) {
    const listed = await listStorageFiles(admin, bucket, giftId);
    errors.push(...listed.errors);
    if (listed.files.length === 0) continue;
    const removeErrors = await removeStorageKeys(admin, bucket, listed.files.map((file) => file.key));
    errors.push(...removeErrors);
    if (removeErrors.length === 0) deleted += listed.files.length;
  }

  return { deleted, kept: 0, errors };
}

/**
 * After a live gift has been opened, remove upload leftovers that are no longer referenced
 * by the published gift JSON. Scheduled gifts are skipped until they become live.
 *
 * A leftover less than a day old stays: its sender can be adding it to this very gift, and the row
 * takes a photo that has to be paid for only once it is. The first opening often comes while they are
 * at the checkout, and the gift then went out again with a photo that wasn't there.
 */
export async function pruneOpenedGiftStorage(giftId: string): Promise<StorageCleanupResult> {
  const admin = getSupabaseAdminClient();
  if (!admin) return { deleted: 0, kept: 0, errors: ["supabase_admin_not_configured"] };

  // Whether there is anything to do, before the gift itself is read: this runs on every new opening,
  // and all but the first few find it done already.
  const { data: state, error: stateError } = await admin.from("gifts").select("status, storage_pruned_at").eq("id", giftId).maybeSingle();
  if (stateError) return { deleted: 0, kept: 0, errors: [stateError.message] };
  if (!state) return { deleted: 0, kept: 0, errors: [], skipped: "not_found" };
  if (state.status === "scheduled") return { deleted: 0, kept: 0, errors: [], skipped: "scheduled" };
  if (state.status !== "live") return { deleted: 0, kept: 0, errors: [], skipped: "not_live" };
  if (state.storage_pruned_at) return { deleted: 0, kept: 0, errors: [], skipped: "already_pruned" };

  const { count, error: countError } = await admin
    .from("gift_views")
    .select("id", { count: "exact", head: true })
    .eq("gift_id", giftId);
  if (countError) return { deleted: 0, kept: 0, errors: [countError.message] };
  if ((count ?? 0) < 1) return { deleted: 0, kept: 0, errors: [], skipped: "unopened" };

  // What it lists and when it was last changed, read together: the mark below holds only for this copy.
  const { data: gift, error } = await admin.from("gifts").select("data, updated_at").eq("id", giftId).maybeSingle();
  if (error) return { deleted: 0, kept: 0, errors: [error.message] };
  if (!gift) return { deleted: 0, kept: 0, errors: [], skipped: "not_found" };

  const keep = new Set(giftStorageObjectKeys(gift.data as Database["public"]["Tables"]["gifts"]["Row"]["data"]));
  const listed = await listStorageFiles(admin, GIFTS_BUCKET, giftId);
  if (listed.errors.length) return { deleted: 0, kept: keep.size, errors: listed.errors };

  const leftovers = listed.files.filter((file) => !keep.has(file.key));
  const stale = leftovers.filter((file) => file.putAt <= Date.now() - LEFTOVER_AFTER_MS).map((file) => file.key);
  const removeErrors = await removeStorageKeys(admin, GIFTS_BUCKET, stale);
  if (removeErrors.length) return { deleted: 0, kept: keep.size, errors: removeErrors };

  // Marked as done once nothing is left waiting: until then a later opening, or the daily job, looks again.
  // The mark is when its sender last changed it (last-change.ts), and only if that is still so: an edit
  // made meanwhile keeps its own time, and is looked at the next time round.
  const waiting = leftovers.length - stale.length;
  if (waiting === 0)
    await admin
      .from("gifts")
      .update({ storage_pruned_at: gift.updated_at })
      .eq("id", giftId)
      .eq("updated_at", gift.updated_at);

  return { deleted: stale.length, kept: keep.size + waiting, errors: [] };
}
