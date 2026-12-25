/**
 * When its sender last changed a gift. The clean-up after a sent gift is first opened
 * (storage-cleanup.ts) changes the row too, which moves `updated_at`, so it leaves the sender's own
 * time in its mark. Every edit of a sent gift takes that mark off again; a gift that is a draft again,
 * after a refund, keeps an old one, which says nothing about its edits since.
 */
export const lastChange = (gift: { status: string; updated_at: string; storage_pruned_at: string | null }): string =>
  (gift.status !== "draft" && gift.storage_pruned_at) || gift.updated_at;
